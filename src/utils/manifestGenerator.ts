import { KubernetesDocsService } from './kubernetesDocsService';

export function generateManifest(resource: string, formData: Record<string, any>): string {
  // Check for custom requirements that need enhanced generation
  if (formData.customRequirements) {
    const enhancedManifest = KubernetesDocsService.generateEnhancedManifest(
      resource, 
      formData, 
      formData.customRequirements
    );
    if (enhancedManifest) {
      return enhancedManifest;
    }
  }

  const { name, namespace = 'default' } = formData;

  const parseLabels = (labelString: string) => {
    if (!labelString) return { app: name };
    const labels = { app: name };
    labelString.split(',').forEach(label => {
      const [key, value] = label.split('=');
      if (key && value) {
        labels[key.trim()] = value.trim();
      }
    });
    return labels;
  };

  const parseAnnotations = (annotationString: string) => {
    if (!annotationString) return {};
    const annotations = {};
    annotationString.split(',').forEach(annotation => {
      const [key, value] = annotation.split('=');
      if (key && value) {
        annotations[key.trim()] = value.trim();
      }
    });
    return annotations;
  };

  const generateDeployment = () => {
    const labels = parseLabels(formData.labels);
    const annotations = parseAnnotations(formData.annotations);
    return `apiVersion: apps/v1
kind: Deployment
metadata:
  name: ${name}
  namespace: ${namespace}
  labels:
${Object.entries(labels).map(([k, v]) => `    ${k}: ${v}`).join('\n')}${Object.keys(annotations).length > 0 ? `
  annotations:
${Object.entries(annotations).map(([k, v]) => `    ${k}: ${v}`).join('\n')}` : ''}
spec:
  replicas: ${formData.replicas || 3}
  selector:
    matchLabels:
      app: ${name}
  template:
    metadata:
      labels:
${Object.entries(labels).map(([k, v]) => `        ${k}: ${v}`).join('\n')}
    spec:
      containers:
      - name: ${name}
        image: ${formData.image}
        ports:
        - containerPort: ${formData.containerPort || 80}
          protocol: ${formData.protocol || 'TCP'}
        resources:
          requests:
            memory: "64Mi"
            cpu: "250m"
          limits:
            memory: "128Mi"
            cpu: "500m"`;
  };

  const generateService = () => {
    const annotations = parseAnnotations(formData.annotations);
    return `apiVersion: v1
kind: Service
metadata:
  name: ${name}
  namespace: ${namespace}
  labels:
    app: ${name}${Object.keys(annotations).length > 0 ? `
  annotations:
${Object.entries(annotations).map(([k, v]) => `    ${k}: ${v}`).join('\n')}` : ''}
spec:
  type: ${formData.serviceType || 'ClusterIP'}
  selector:
    app: ${formData.selector || name}
  ports:
  - port: ${formData.port || 80}
    targetPort: ${formData.targetPort || 80}
    protocol: TCP${formData.serviceType === 'NodePort' ? `
    nodePort: ${formData.nodePort || 30080}` : ''}`;
  };

  const generateConfigMap = () => {
    const dataLines = (formData.data || 'key1: value1\nkey2: value2').split('\n');
    const dataObj = dataLines.reduce((acc, line) => {
      const [key, ...valueParts] = line.split(':');
      if (key && valueParts.length > 0) {
        acc[key.trim()] = valueParts.join(':').trim();
      }
      return acc;
    }, {} as Record<string, string>);

    return `apiVersion: v1
kind: ConfigMap
metadata:
  name: ${name}
  namespace: ${namespace}
data:
${Object.entries(dataObj).map(([key, value]) => `  ${key}: "${value}"`).join('\n')}`;
  };

  const generateSecret = () => {
    const dataLines = (formData.secretData || 'username: admin\npassword: secret').split('\n');
    const dataObj = dataLines.reduce((acc, line) => {
      const [key, ...valueParts] = line.split(':');
      if (key && valueParts.length > 0) {
        // Base64 encode the value
        const value = valueParts.join(':').trim();
        acc[key.trim()] = btoa(value);
      }
      return acc;
    }, {} as Record<string, string>);

    return `apiVersion: v1
kind: Secret
metadata:
  name: ${name}
  namespace: ${namespace}
type: ${formData.secretType || 'Opaque'}
data:
${Object.entries(dataObj).map(([key, value]) => `  ${key}: ${value}`).join('\n')}`;
  };

  const generateIngress = () => `apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: ${name}
  namespace: ${namespace}
  annotations:
    nginx.ingress.kubernetes.io/rewrite-target: /
spec:${formData.tls ? `
  tls:
  - hosts:
    - ${formData.host}
    secretName: ${name}-tls` : ''}
  rules:
  - host: ${formData.host}
    http:
      paths:
      - path: ${formData.path || '/'}
        pathType: Prefix
        backend:
          service:
            name: ${formData.serviceName}
            port:
              number: ${formData.servicePort || 80}`;

  const generateNamespace = () => `apiVersion: v1
kind: Namespace
metadata:
  name: ${name}
  labels:
    name: ${name}`;

  const generateStatefulSet = () => `apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: ${name}
  namespace: ${namespace}
  labels:
    app: ${name}
spec:
  serviceName: ${name}
  replicas: ${formData.replicas || 3}
  selector:
    matchLabels:
      app: ${name}
  template:
    metadata:
      labels:
        app: ${name}
    spec:
      containers:
      - name: ${name}
        image: ${formData.image}
        ports:
        - containerPort: ${formData.containerPort || 80}
          protocol: ${formData.protocol || 'TCP'}
        resources:
          requests:
            memory: "64Mi"
            cpu: "250m"
          limits:
            memory: "128Mi"
            cpu: "500m"
  volumeClaimTemplates:
  - metadata:
      name: ${name}-storage
    spec:
      accessModes: ["ReadWriteOnce"]
      resources:
        requests:
          storage: 1Gi`;

  const generateLimitRange = () => `apiVersion: v1
kind: LimitRange
metadata:
  name: ${name}
  namespace: ${namespace}
spec:
  limits:
  - default:
      cpu: "500m"
      memory: "512Mi"
    defaultRequest:
      cpu: "100m"
      memory: "128Mi"
    type: Container`;

  const generateResourceQuota = () => `apiVersion: v1
kind: ResourceQuota
metadata:
  name: ${name}
  namespace: ${namespace}
spec:
  hard:
    requests.cpu: "4"
    requests.memory: 8Gi
    limits.cpu: "8"
    limits.memory: 16Gi
    persistentvolumeclaims: "10"
    pods: "10"
    services: "5"`;

  const generatePersistentVolume = () => `apiVersion: v1
kind: PersistentVolume
metadata:
  name: ${name}
  labels:
    type: local
spec:
  storageClassName: ${formData.storageClass || 'standard'}
  capacity:
    storage: ${formData.capacity || '10Gi'}
  accessModes:
    - ReadWriteOnce
  hostPath:
    path: "/mnt/data"`;

  const generatePersistentVolumeClaim = () => `apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: ${name}
  namespace: ${namespace}
spec:
  storageClassName: ${formData.storageClass || 'standard'}
  accessModes:
    - ReadWriteOnce
  resources:
    requests:
      storage: ${formData.capacity || '10Gi'}`;

  const generateStorageClass = () => `apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: ${name}
provisioner: kubernetes.io/no-provisioner
volumeBindingMode: WaitForFirstConsumer`;

  const generateNetworkPolicy = () => `apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: ${name}
  namespace: ${namespace}
spec:
  podSelector:
    matchLabels:
      app: ${name}
  policyTypes:
  - Ingress
  - Egress
  ingress:
  - from:
    - podSelector:
        matchLabels:
          app: allowed-app
    ports:
    - protocol: TCP
      port: 80
  egress:
  - to: []
    ports:
    - protocol: TCP
      port: 53
    - protocol: UDP
      port: 53`;

  const generatePod = () => {
    const containers = (formData.containers || 'nginx:latest:web').split(',').map(container => {
      const [image, tag = 'latest', containerName] = container.trim().split(':');
      return {
        name: containerName || image.split('/').pop(),
        image: `${image}:${tag}`
      };
    });

    return `apiVersion: v1
kind: Pod
metadata:
  name: ${name}
  namespace: ${namespace}
  labels:
    app: ${name}
spec:
  containers:
${containers.map(c => `  - name: ${c.name}
    image: ${c.image}
    ports:
    - containerPort: 80`).join('\n')}`;
  };

  const generateDaemonSet = () => `apiVersion: apps/v1
kind: DaemonSet
metadata:
  name: ${name}
  namespace: ${namespace}
  labels:
    app: ${name}
spec:
  selector:
    matchLabels:
      app: ${name}
  template:
    metadata:
      labels:
        app: ${name}
    spec:
      containers:
      - name: ${name}
        image: ${formData.image}
        resources:
          limits:
            memory: "200Mi"
          requests:
            cpu: "100m"
            memory: "200Mi"`;

  const generateJob = () => {
    const commands = formData.command ? formData.command.split(',').map(c => c.trim()) : [];
    return `apiVersion: batch/v1
kind: Job
metadata:
  name: ${name}
  namespace: ${namespace}
spec:
  completions: ${formData.completions || 1}
  parallelism: ${formData.parallelism || 1}
  template:
    spec:
      containers:
      - name: ${name}
        image: ${formData.image}${commands.length > 0 ? `
        command: [${commands.map(c => `"${c}"`).join(', ')}]` : ''}
      restartPolicy: Never
  backoffLimit: 4`;
  };

  const generateRole = () => {
    let rules;
    try {
      rules = JSON.parse(formData.rules || '[]');
    } catch {
      rules = [{ apiGroups: [""], resources: ["pods"], verbs: ["get", "list"] }];
    }
    
    return `apiVersion: rbac.authorization.k8s.io/v1
kind: ${resource === 'clusterrole' ? 'ClusterRole' : 'Role'}
metadata:
  name: ${name}${resource !== 'clusterrole' ? `
  namespace: ${namespace}` : ''}
rules:
${rules.map(rule => `- apiGroups: [${rule.apiGroups?.map(g => `"${g}"`).join(', ') || '""'}]
  resources: [${rule.resources?.map(r => `"${r}"`).join(', ') || ''}]
  verbs: [${rule.verbs?.map(v => `"${v}"`).join(', ') || ''}]`).join('\n')}`;
  };

  const generateRoleBinding = () => `apiVersion: rbac.authorization.k8s.io/v1
kind: ${resource === 'clusterrolebinding' ? 'ClusterRoleBinding' : 'RoleBinding'}
metadata:
  name: ${name}${resource !== 'clusterrolebinding' ? `
  namespace: ${namespace}` : ''}
subjects:
- kind: ${formData.subjectKind || 'User'}
  name: ${formData.subjectName || 'user@example.com'}
  apiGroup: rbac.authorization.k8s.io
roleRef:
  kind: ${resource === 'clusterrolebinding' ? 'ClusterRole' : 'Role'}
  name: ${formData.roleName || name}
  apiGroup: rbac.authorization.k8s.io`;

  const generateCSR = () => `apiVersion: certificates.k8s.io/v1
kind: CertificateSigningRequest
metadata:
  name: ${name}
spec:
  request: ${formData.request || 'LS0tLS1CRUdJTi...'}
  signerName: kubernetes.io/kube-apiserver-client
  usages:
${(formData.usages || 'digital signature,key encipherment').split(',').map(u => `  - ${u.trim()}`).join('\n')}`;

  const generateNode = () => `apiVersion: v1
kind: Node
metadata:
  name: ${name}
  labels:
    kubernetes.io/hostname: ${name}
    node.kubernetes.io/instance-type: m5.large
spec:
  podCIDR: 10.244.0.0/24
  providerID: aws:///us-west-2b/i-1234567890abcdef0`;

  switch (resource) {
    case 'deployment':
      return generateDeployment();
    case 'pod':
      return generatePod();
    case 'daemonset':
      return generateDaemonSet();
    case 'job':
      return generateJob();
    case 'service':
      return generateService();
    case 'configmap':
      return generateConfigMap();
    case 'secret':
      return generateSecret();
    case 'ingress':
      return generateIngress();
    case 'namespace':
      return generateNamespace();
    case 'statefulset':
      return generateStatefulSet();
    case 'limitrange':
      return generateLimitRange();
    case 'resourcequota':
      return generateResourceQuota();
    case 'persistentvolume':
      return generatePersistentVolume();
    case 'persistentvolumeclaim':
      return generatePersistentVolumeClaim();
    case 'storageclass':
      return generateStorageClass();
    case 'networkpolicy':
      return generateNetworkPolicy();
    case 'role':
    case 'clusterrole':
      return generateRole();
    case 'rolebinding':
    case 'clusterrolebinding':
      return generateRoleBinding();
    case 'csr':
      return generateCSR();
    case 'node':
      return generateNode();
    default:
      return `# Unsupported resource type: ${resource}`;
  }
}
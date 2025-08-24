interface KubernetesDocReference {
  title: string;
  content: string;
  url: string;
}

export class KubernetesDocsService {
  private static readonly DOCS_BASE_URL = 'https://kubernetes.io/docs/';
  
  static async searchDocumentation(query: string): Promise<KubernetesDocReference[]> {
    try {
      // Get comprehensive documentation for all resource types
      return await this.getRelevantDocs(query);
    } catch (error) {
      console.error('Error fetching Kubernetes documentation:', error);
      return [];
    }
  }

  private static async getRelevantDocs(query: string): Promise<KubernetesDocReference[]> {
    const lowerQuery = query.toLowerCase();
    const docs: KubernetesDocReference[] = [];
    
    // Deployment scenarios
    if (lowerQuery.includes('deployment') || lowerQuery.includes('deploy')) {
      docs.push({
        title: 'Deployments',
        content: `Deployments provide declarative updates for Pods and ReplicaSets. Essential fields:
        
• apiVersion: apps/v1 (required)
• kind: Deployment (required)
• metadata.name: unique name for deployment
• spec.replicas: number of pod replicas (default: 1)
• spec.selector.matchLabels: label selector for pods
• spec.template: pod template with containers
• spec.template.spec.containers[].image: container image (required)
• spec.template.spec.containers[].ports: exposed ports
• spec.template.spec.containers[].resources: CPU/memory limits`,
        url: 'https://kubernetes.io/docs/concepts/workloads/controllers/deployment/'
      });
    }

    // Service scenarios
    if (lowerQuery.includes('service') || lowerQuery.includes('svc')) {
      docs.push({
        title: 'Services',
        content: `Services expose pods with stable network endpoints. Essential fields:
        
• apiVersion: v1 (required)
• kind: Service (required)
• metadata.name: service name (required)
• spec.type: ClusterIP (default), NodePort, LoadBalancer, ExternalName
• spec.selector: labels to select pods
• spec.ports[].port: service port (required)
• spec.ports[].targetPort: pod port
• spec.ports[].protocol: TCP (default) or UDP
• spec.ports[].nodePort: for NodePort type (30000-32767)`,
        url: 'https://kubernetes.io/docs/concepts/services-networking/service/'
      });
    }

    // Persistent Volume scenarios
    if (lowerQuery.includes('persistent volume') || lowerQuery.includes('pv') || lowerQuery.includes('storage')) {
      docs.push({
        title: 'Persistent Volumes',
        content: `Persistent storage in Kubernetes. Essential fields:
        
PersistentVolume:
• apiVersion: v1 (required)
• kind: PersistentVolume (required)
• metadata.name: PV name (required)
• spec.capacity.storage: storage size (e.g., "10Gi")
• spec.accessModes: ReadWriteOnce, ReadOnlyMany, ReadWriteMany
• spec.persistentVolumeReclaimPolicy: Retain, Delete, Recycle
• spec.storageClassName: storage class name
• spec.hostPath.path: host directory path

PersistentVolumeClaim:
• apiVersion: v1 (required)
• kind: PersistentVolumeClaim (required)
• spec.accessModes: must match PV
• spec.resources.requests.storage: requested storage size`,
        url: 'https://kubernetes.io/docs/concepts/storage/persistent-volumes/'
      });
    }

    // StatefulSet scenarios
    if (lowerQuery.includes('statefulset') || lowerQuery.includes('database') || lowerQuery.includes('stateful')) {
      docs.push({
        title: 'StatefulSets',
        content: `StatefulSets manage stateful applications. Essential fields:
        
• apiVersion: apps/v1 (required)
• kind: StatefulSet (required)
• metadata.name: StatefulSet name (required)
• spec.serviceName: governing service name (required)
• spec.replicas: number of replicas
• spec.selector.matchLabels: pod selector
• spec.template: pod template (like Deployment)
• spec.volumeClaimTemplates: PVC templates for storage
• spec.updateStrategy: RollingUpdate (default) or OnDelete
• spec.podManagementPolicy: OrderedReady (default) or Parallel`,
        url: 'https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/'
      });
    }

    // ConfigMap scenarios
    if (lowerQuery.includes('config') || lowerQuery.includes('configmap')) {
      docs.push({
        title: 'ConfigMaps',
        content: `ConfigMaps store non-sensitive configuration data. Essential fields:
        
• apiVersion: v1 (required)
• kind: ConfigMap (required)
• metadata.name: ConfigMap name (required)
• data: key-value pairs (string values)
• binaryData: key-value pairs (binary values, base64 encoded)

Usage in Pods:
• env[].valueFrom.configMapKeyRef: as environment variables
• volumes[].configMap: as mounted files
• envFrom[].configMapRef: all keys as env vars`,
        url: 'https://kubernetes.io/docs/concepts/configuration/configmap/'
      });
    }

    // Secret scenarios
    if (lowerQuery.includes('secret')) {
      docs.push({
        title: 'Secrets',
        content: `Secrets store sensitive data (base64 encoded). Essential fields:
        
• apiVersion: v1 (required)
• kind: Secret (required)
• metadata.name: Secret name (required)
• type: Opaque (default), kubernetes.io/dockerconfigjson, kubernetes.io/tls
• data: key-value pairs (base64 encoded)
• stringData: key-value pairs (plain text, auto-encoded)

Usage in Pods:
• env[].valueFrom.secretKeyRef: as environment variables
• volumes[].secret: as mounted files
• imagePullSecrets: for private registries`,
        url: 'https://kubernetes.io/docs/concepts/configuration/secret/'
      });
    }

    // Ingress scenarios
    if (lowerQuery.includes('ingress')) {
      docs.push({
        title: 'Ingress',
        content: `Ingress manages external access to services. Essential fields:
        
• apiVersion: networking.k8s.io/v1 (required)
• kind: Ingress (required)
• metadata.name: Ingress name (required)
• metadata.annotations: ingress controller specific settings
• spec.ingressClassName: ingress class name
• spec.tls[].hosts: TLS hostnames
• spec.tls[].secretName: TLS secret name
• spec.rules[].host: hostname (optional)
• spec.rules[].http.paths[].path: URL path
• spec.rules[].http.paths[].pathType: Exact, Prefix, ImplementationSpecific
• spec.rules[].http.paths[].backend.service: target service`,
        url: 'https://kubernetes.io/docs/concepts/services-networking/ingress/'
      });
    }

    // Namespace scenarios
    if (lowerQuery.includes('namespace')) {
      docs.push({
        title: 'Namespaces',
        content: `Namespaces provide resource isolation. Essential fields:
        
• apiVersion: v1 (required)
• kind: Namespace (required)
• metadata.name: namespace name (required, DNS label format)
• metadata.labels: optional labels

Reserved namespaces:
• default: default namespace for objects
• kube-system: system components
• kube-public: public resources
• kube-node-lease: node heartbeats`,
        url: 'https://kubernetes.io/docs/concepts/overview/working-with-objects/namespaces/'
      });
    }

    return docs;
  }

  static generateEnhancedManifest(resourceType: string, formData: any, customRequirements?: string): string {
    // Enhanced manifest generation based on documentation references
    if (customRequirements && customRequirements.toLowerCase().includes('persistent volume')) {
      return this.generatePodWithPersistentVolume(formData, customRequirements);
    }
    
    return ''; // Fallback to regular generation
  }

  private static generatePodWithPersistentVolume(formData: any, requirements: string): string {
    const name = formData.name || 'example-pod';
    const namespace = formData.namespace || 'default';
    const storageSize = formData.storageSize || '1Gi';
    const image = formData.image || 'nginx:latest';
    
    return `# Pod with Persistent Volume - Enhanced by Kubernetes Documentation
apiVersion: v1
kind: PersistentVolume
metadata:
  name: ${name}-pv
  namespace: ${namespace}
spec:
  capacity:
    storage: ${storageSize}
  accessModes:
    - ReadWriteOnce
  persistentVolumeReclaimPolicy: Retain
  storageClassName: standard
  hostPath:
    path: /mnt/data/${name}
---
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: ${name}-pvc
  namespace: ${namespace}
spec:
  accessModes:
    - ReadWriteOnce
  resources:
    requests:
      storage: ${storageSize}
  storageClassName: standard
---
apiVersion: v1
kind: Pod
metadata:
  name: ${name}
  namespace: ${namespace}
  labels:
    app: ${name}
spec:
  containers:
  - name: ${name}
    image: ${image}
    ports:
    - containerPort: 80
    volumeMounts:
    - name: ${name}-storage
      mountPath: /data
  volumes:
  - name: ${name}-storage
    persistentVolumeClaim:
      claimName: ${name}-pvc`;
  }
}
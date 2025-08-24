import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface ConfigurationFormProps {
  resource: string;
  formData: Record<string, any>;
  onFormChange: (field: string, value: any) => void;
}

export function ConfigurationForm({ resource, formData, onFormChange }: ConfigurationFormProps) {
  const renderCommonFields = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="space-y-2">
        <Label htmlFor="name">Name *</Label>
        <Input
          id="name"
          value={formData.name || ''}
          onChange={(e) => onFormChange('name', e.target.value)}
          placeholder="Enter resource name"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="namespace">Namespace</Label>
        <Input
          id="namespace"
          value={formData.namespace || 'default'}
          onChange={(e) => onFormChange('namespace', e.target.value)}
          placeholder="default"
        />
      </div>
    </div>
  );

  const renderDeploymentFields = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="image">Container Image *</Label>
          <Input
            id="image"
            value={formData.image || ''}
            onChange={(e) => onFormChange('image', e.target.value)}
            placeholder="nginx:latest"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="replicas">Replicas</Label>
          <Input
            id="replicas"
            type="number"
            min="1"
            value={formData.replicas || 3}
            onChange={(e) => onFormChange('replicas', parseInt(e.target.value))}
          />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="containerPort">Container Port</Label>
          <Input
            id="containerPort"
            type="number"
            min="1"
            max="65535"
            value={formData.containerPort || 80}
            onChange={(e) => onFormChange('containerPort', parseInt(e.target.value))}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="protocol">Protocol</Label>
          <Select value={formData.protocol || 'TCP'} onValueChange={(value) => onFormChange('protocol', value)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="TCP">TCP</SelectItem>
              <SelectItem value="UDP">UDP</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="labels">Labels (key=value, comma-separated)</Label>
          <Input
            id="labels"
            value={formData.labels || ''}
            onChange={(e) => onFormChange('labels', e.target.value)}
            placeholder="environment=production,tier=frontend"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="annotations">Annotations (key=value, comma-separated)</Label>
          <Input
            id="annotations"
            value={formData.annotations || ''}
            onChange={(e) => onFormChange('annotations', e.target.value)}
            placeholder="deployment.kubernetes.io/revision=1"
          />
        </div>
      </div>
    </div>
  );

  const renderServiceFields = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label htmlFor="serviceType">Service Type</Label>
          <Select value={formData.serviceType || 'ClusterIP'} onValueChange={(value) => onFormChange('serviceType', value)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ClusterIP">ClusterIP</SelectItem>
              <SelectItem value="NodePort">NodePort</SelectItem>
              <SelectItem value="LoadBalancer">LoadBalancer</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="port">Port</Label>
          <Input
            id="port"
            type="number"
            min="1"
            max="65535"
            value={formData.port || 80}
            onChange={(e) => onFormChange('port', parseInt(e.target.value))}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="targetPort">Target Port</Label>
          <Input
            id="targetPort"
            type="number"
            min="1"
            max="65535"
            value={formData.targetPort || 80}
            onChange={(e) => onFormChange('targetPort', parseInt(e.target.value))}
          />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="selector">Selector (app label)</Label>
        <Input
          id="selector"
          value={formData.selector || ''}
          onChange={(e) => onFormChange('selector', e.target.value)}
          placeholder="my-app"
        />
      </div>
    </div>
  );

  const renderConfigMapFields = () => (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="data">Configuration Data</Label>
        <Textarea
          id="data"
          value={formData.data || 'key1: value1\nkey2: value2'}
          onChange={(e) => onFormChange('data', e.target.value)}
          placeholder="key1: value1&#10;key2: value2"
          className="min-h-[100px]"
        />
        <p className="text-sm text-muted-foreground">Enter key-value pairs, one per line (key: value)</p>
      </div>
    </div>
  );

  const renderSecretFields = () => (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="secretType">Secret Type</Label>
        <Select value={formData.secretType || 'Opaque'} onValueChange={(value) => onFormChange('secretType', value)}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Opaque">Opaque</SelectItem>
            <SelectItem value="kubernetes.io/dockerconfigjson">Docker Registry</SelectItem>
            <SelectItem value="kubernetes.io/tls">TLS</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="secretData">Secret Data</Label>
        <Textarea
          id="secretData"
          value={formData.secretData || 'username: admin\npassword: secret'}
          onChange={(e) => onFormChange('secretData', e.target.value)}
          placeholder="username: admin&#10;password: secret"
          className="min-h-[100px]"
        />
        <p className="text-sm text-muted-foreground">Enter key-value pairs, one per line (will be base64 encoded)</p>
      </div>
    </div>
  );

  const renderIngressFields = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="host">Host</Label>
          <Input
            id="host"
            value={formData.host || ''}
            onChange={(e) => onFormChange('host', e.target.value)}
            placeholder="example.com"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="path">Path</Label>
          <Input
            id="path"
            value={formData.path || '/'}
            onChange={(e) => onFormChange('path', e.target.value)}
            placeholder="/"
          />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="serviceName">Service Name</Label>
          <Input
            id="serviceName"
            value={formData.serviceName || ''}
            onChange={(e) => onFormChange('serviceName', e.target.value)}
            placeholder="my-service"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="servicePort">Service Port</Label>
          <Input
            id="servicePort"
            type="number"
            min="1"
            max="65535"
            value={formData.servicePort || 80}
            onChange={(e) => onFormChange('servicePort', parseInt(e.target.value))}
          />
        </div>
      </div>
      <div className="flex items-center space-x-2">
        <Switch
          id="tls"
          checked={formData.tls || false}
          onCheckedChange={(checked) => onFormChange('tls', checked)}
        />
        <Label htmlFor="tls">Enable TLS</Label>
      </div>
    </div>
  );

  const renderPodFields = () => (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="containers">Containers (image:name, comma-separated)</Label>
        <Textarea
          id="containers"
          value={formData.containers || 'nginx:latest:web,redis:alpine:cache'}
          onChange={(e) => onFormChange('containers', e.target.value)}
          placeholder="nginx:latest:web,redis:alpine:cache,postgres:13:db"
          className="min-h-[80px]"
        />
        <p className="text-sm text-muted-foreground">Format: image:tag:containerName</p>
      </div>
    </div>
  );

  const renderRoleFields = () => (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="rules">Rules (JSON format)</Label>
        <Textarea
          id="rules"
          value={formData.rules || JSON.stringify([{
            apiGroups: [""],
            resources: ["pods"],
            verbs: ["get", "list"]
          }], null, 2)}
          onChange={(e) => onFormChange('rules', e.target.value)}
          className="min-h-[120px] font-mono text-sm"
        />
      </div>
    </div>
  );

  const renderRoleBindingFields = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="roleName">Role Name</Label>
          <Input
            id="roleName"
            value={formData.roleName || ''}
            onChange={(e) => onFormChange('roleName', e.target.value)}
            placeholder="my-role"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="subjectKind">Subject Kind</Label>
          <Select value={formData.subjectKind || 'User'} onValueChange={(value) => onFormChange('subjectKind', value)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="User">User</SelectItem>
              <SelectItem value="Group">Group</SelectItem>
              <SelectItem value="ServiceAccount">ServiceAccount</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="subjectName">Subject Name</Label>
        <Input
          id="subjectName"
          value={formData.subjectName || ''}
          onChange={(e) => onFormChange('subjectName', e.target.value)}
          placeholder="user@example.com"
        />
      </div>
    </div>
  );

  const renderJobFields = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="completions">Completions</Label>
          <Input
            id="completions"
            type="number"
            min="1"
            value={formData.completions || 1}
            onChange={(e) => onFormChange('completions', parseInt(e.target.value))}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="parallelism">Parallelism</Label>
          <Input
            id="parallelism"
            type="number"
            min="1"
            value={formData.parallelism || 1}
            onChange={(e) => onFormChange('parallelism', parseInt(e.target.value))}
          />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="image">Container Image *</Label>
        <Input
          id="image"
          value={formData.image || ''}
          onChange={(e) => onFormChange('image', e.target.value)}
          placeholder="busybox:latest"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="command">Command</Label>
        <Input
          id="command"
          value={formData.command || ''}
          onChange={(e) => onFormChange('command', e.target.value)}
          placeholder="echo,hello,world"
        />
        <p className="text-sm text-muted-foreground">Comma-separated command parts</p>
      </div>
    </div>
  );

  const renderCSRFields = () => (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="request">Certificate Request (Base64)</Label>
        <Textarea
          id="request"
          value={formData.request || ''}
          onChange={(e) => onFormChange('request', e.target.value)}
          placeholder="LS0tLS1CRUdJTi..."
          className="min-h-[100px] font-mono text-sm"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="usages">Usages (comma-separated)</Label>
        <Input
          id="usages"
          value={formData.usages || 'digital signature,key encipherment'}
          onChange={(e) => onFormChange('usages', e.target.value)}
        />
      </div>
    </div>
  );

  const renderResourceSpecificFields = () => {
    switch (resource) {
      case 'deployment':
        return renderDeploymentFields();
      case 'pod':
        return renderPodFields();
      case 'service':
        return renderServiceFields();
      case 'configmap':
        return renderConfigMapFields();
      case 'secret':
        return renderSecretFields();
      case 'ingress':
        return renderIngressFields();
      case 'namespace':
        return null; // Only common fields needed
      case 'statefulset':
        return renderDeploymentFields(); // Similar to deployment
      case 'daemonset':
        return renderDeploymentFields(); // Similar to deployment
      case 'job':
        return renderJobFields();
      case 'role':
      case 'clusterrole':
        return renderRoleFields();
      case 'rolebinding':
      case 'clusterrolebinding':
        return renderRoleBindingFields();
      case 'csr':
        return renderCSRFields();
      case 'persistentvolume':
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="storageClass">Storage Class</Label>
                <Input
                  id="storageClass"
                  value={formData.storageClass || 'standard'}
                  onChange={(e) => onFormChange('storageClass', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="capacity">Capacity</Label>
                <Input
                  id="capacity"
                  value={formData.capacity || '10Gi'}
                  onChange={(e) => onFormChange('capacity', e.target.value)}
                  placeholder="10Gi"
                />
              </div>
            </div>
          </div>
        );
      default:
        return (
          <div className="text-center text-muted-foreground py-8">
            <p>Basic configuration for {resource}</p>
          </div>
        );
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Configure {resource.charAt(0).toUpperCase() + resource.slice(1)}</CardTitle>
        <CardDescription>
          Set the configuration parameters for your Kubernetes {resource}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {renderCommonFields()}
        {renderResourceSpecificFields()}
        
        {/* Custom Requirements Field */}
        <div className="space-y-2">
          <Label htmlFor="customRequirements">Custom Requirements (Optional)</Label>
          <Textarea
            id="customRequirements"
            placeholder="Describe any specific requirements (e.g., 'pod with persistent volume', 'StatefulSet with database')"
            value={formData.customRequirements || ""}
            onChange={(e) => onFormChange("customRequirements", e.target.value)}
            className="min-h-[80px]"
          />
          <p className="text-xs text-muted-foreground">
            Our AI will reference Kubernetes documentation to enhance your manifest based on these requirements.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
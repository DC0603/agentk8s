import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Server, 
  Globe, 
  Settings, 
  Key, 
  Route, 
  FolderOpen, 
  Database,
  Gauge,
  BarChart3,
  HardDrive,
  Archive,
  Shield
} from "lucide-react";

interface ResourceSelectorProps {
  selectedResource: string;
  onResourceChange: (resource: string) => void;
}

const resources = [
  {
    id: "deployment",
    name: "Deployment", 
    description: "https://kubernetes.io/docs/concepts/workloads/controllers/deployment/",
    icon: Server,
    category: "Workloads",
    complexity: "Medium"
  },
  {
    id: "pod",
    name: "Pod (Multi-Container)",
    description: "https://kubernetes.io/docs/concepts/workloads/pods/",
    icon: Server,
    category: "Workloads", 
    complexity: "Medium"
  },
  {
    id: "daemonset",
    name: "DaemonSet",
    description: "https://kubernetes.io/docs/concepts/workloads/controllers/daemonset/",
    icon: Server,
    category: "Workloads",
    complexity: "Medium"
  },
  {
    id: "job",
    name: "Job", 
    description: "https://kubernetes.io/docs/concepts/workloads/controllers/job/",
    icon: Server,
    category: "Workloads",
    complexity: "Low"
  },
  {
    id: "service", 
    name: "Service",
    description: "https://kubernetes.io/docs/concepts/services-networking/service/",
    icon: Globe,
    category: "Network",
    complexity: "Low"
  },
  {
    id: "configmap",
    name: "ConfigMap", 
    description: "https://kubernetes.io/docs/concepts/configuration/configmap/",
    icon: Settings,
    category: "Config",
    complexity: "Low"
  },
  {
    id: "secret",
    name: "Secret",
    description: "https://kubernetes.io/docs/concepts/configuration/secret/", 
    icon: Key,
    category: "Config",
    complexity: "Low"
  },
  {
    id: "ingress",
    name: "Ingress",
    description: "https://kubernetes.io/docs/concepts/services-networking/ingress/",
    icon: Route,
    category: "Network", 
    complexity: "High"
  },
  {
    id: "namespace",
    name: "Namespace",
    description: "https://kubernetes.io/docs/concepts/overview/working-with-objects/namespaces/",
    icon: FolderOpen,
    category: "Cluster",
    complexity: "Low"
  },
  {
    id: "statefulset",
    name: "StatefulSet", 
    description: "https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/",
    icon: Database,
    category: "Workloads",
    complexity: "High"
  },
  {
    id: "limitrange",
    name: "LimitRange",
    description: "https://kubernetes.io/docs/concepts/policy/limit-range/",
    icon: Gauge,
    category: "Policy",
    complexity: "Medium"
  },
  {
    id: "resourcequota", 
    name: "ResourceQuota",
    description: "https://kubernetes.io/docs/concepts/policy/resource-quotas/",
    icon: BarChart3,
    category: "Policy",
    complexity: "Medium"
  },
  {
    id: "persistentvolume",
    name: "PersistentVolume",
    description: "https://kubernetes.io/docs/concepts/storage/persistent-volumes/",
    icon: HardDrive,
    category: "Storage",
    complexity: "High"
  },
  {
    id: "persistentvolumeclaim",
    name: "PersistentVolumeClaim", 
    description: "https://kubernetes.io/docs/concepts/storage/persistent-volumes/#persistentvolumeclaims",
    icon: Archive,
    category: "Storage",
    complexity: "Medium"
  },
  {
    id: "networkpolicy",
    name: "NetworkPolicy", 
    description: "https://kubernetes.io/docs/concepts/services-networking/network-policies/",
    icon: Shield,
    category: "Network",
    complexity: "High"
  },
  {
    id: "role",
    name: "Role",
    description: "https://kubernetes.io/docs/reference/access-authn-authz/rbac/#role-and-clusterrole", 
    icon: Shield,
    category: "RBAC",
    complexity: "Medium"
  },
  {
    id: "rolebinding", 
    name: "RoleBinding",
    description: "https://kubernetes.io/docs/reference/access-authn-authz/rbac/#rolebinding-and-clusterrolebinding",
    icon: Shield,
    category: "RBAC", 
    complexity: "Medium"
  },
  {
    id: "clusterrole",
    name: "ClusterRole",
    description: "https://kubernetes.io/docs/reference/access-authn-authz/rbac/#role-and-clusterrole",
    icon: Shield,
    category: "RBAC",
    complexity: "High"
  },
  {
    id: "clusterrolebinding",
    name: "ClusterRoleBinding", 
    description: "https://kubernetes.io/docs/reference/access-authn-authz/rbac/#rolebinding-and-clusterrolebinding",
    icon: Shield,
    category: "RBAC",
    complexity: "High"
  },
  {
    id: "csr",
    name: "CertificateSigningRequest",
    description: "https://kubernetes.io/docs/reference/access-authn-authz/certificate-signing-requests/", 
    icon: Key,
    category: "Security",
    complexity: "High"
  },
  {
    id: "node",
    name: "Node",
    description: "https://kubernetes.io/docs/concepts/architecture/nodes/",
    icon: Server,
    category: "Cluster", 
    complexity: "High"
  }
];

const complexityColors = {
  Low: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  Medium: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200", 
  High: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
};

export function ResourceSelector({ selectedResource, onResourceChange }: ResourceSelectorProps) {
  const categories = [...new Set(resources.map(r => r.category))];

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Kubernetes Resource</CardTitle>
        <CardDescription>Select the type of resource to generate with complete field documentation</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {categories.map(category => (
            <div key={category} className="space-y-3">
              <h3 className="text-sm font-medium text-primary">{category}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {resources
                  .filter(resource => resource.category === category)
                  .map((resource) => {
                    const Icon = resource.icon;
                    return (
                      <Card 
                        key={resource.id}
                        className={`cursor-pointer transition-all hover:shadow-sm ${
                          selectedResource === resource.id ? 'ring-2 ring-ring' : ''
                        }`}
                        onClick={() => onResourceChange(resource.id)}
                      >
                        <CardContent className="pt-3 pb-3">
                          <div className="flex items-center gap-2 mb-1">
                            <div className="p-1 rounded bg-primary text-primary-foreground">
                              <Icon className="h-3 w-3" />
                            </div>
                            <span className="text-sm font-medium">{resource.name}</span>
                            <Badge 
                              variant="secondary" 
                              className={`text-xs ml-auto ${complexityColors[resource.complexity as keyof typeof complexityColors]}`}
                            >
                              {resource.complexity}
                            </Badge>
                          </div>
                          <a 
                            href={resource.description} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-xs text-primary hover:underline"
                            onClick={(e) => e.stopPropagation()}
                          >
                            View Official Documentation →
                          </a>
                        </CardContent>
                      </Card>
                    );
                  })}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
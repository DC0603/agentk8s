import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ExternalLink, Container } from "lucide-react";

interface DockerIntegrationProps {
  onImageSelect: (image: string) => void;
}

const popularImages = [
  // Core Infrastructure
  { name: "nginx", description: "High-performance web server", tags: ["latest", "alpine", "1.25"], verified: true },
  { name: "redis", description: "In-memory database", tags: ["latest", "alpine", "7.2"], verified: true },
  { name: "postgres", description: "PostgreSQL database", tags: ["latest", "15", "14"], verified: true },
  { name: "mysql", description: "MySQL database", tags: ["latest", "8.0", "5.7"], verified: true },
  { name: "mongo", description: "MongoDB NoSQL database", tags: ["latest", "7.0", "6.0"], verified: true },
  { name: "elasticsearch", description: "Search and analytics", tags: ["latest", "8.11", "7.17"], verified: true },
  
  // Runtime Environments
  { name: "node", description: "Node.js runtime", tags: ["latest", "18-alpine", "20"], verified: true },
  { name: "python", description: "Python runtime", tags: ["latest", "3.11", "3.10-slim"], verified: true },
  { name: "openjdk", description: "Java development kit", tags: ["latest", "17", "11"], verified: true },
  { name: "golang", description: "Go programming language", tags: ["latest", "1.21", "alpine"], verified: true },
  
  // Operating Systems & Base Images
  { name: "ubuntu", description: "Ubuntu Linux base image", tags: ["latest", "22.04", "20.04"], verified: true },
  { name: "alpine", description: "Security-oriented Linux", tags: ["latest", "3.18", "3.17"], verified: true },
  { name: "busybox", description: "Minimal Unix utilities", tags: ["latest", "stable", "musl"], verified: true },
  { name: "debian", description: "Debian Linux", tags: ["latest", "bookworm", "bullseye"], verified: true },
  
  // ML & AI Frameworks
  { name: "tensorflow/tensorflow", description: "TensorFlow ML framework", tags: ["latest", "2.14.0", "latest-gpu"], verified: true },
  { name: "pytorch/pytorch", description: "PyTorch deep learning", tags: ["latest", "2.1.0", "1.13.1"], verified: true },
  { name: "jupyter/scipy-notebook", description: "Scientific Python notebook", tags: ["latest", "python-3.11"], verified: true },
  
  // Build Tools & DevOps
  { name: "gradle", description: "Gradle build automation", tags: ["latest", "8.4", "jdk17"], verified: true },
  { name: "maven", description: "Apache Maven build tool", tags: ["latest", "3.9", "openjdk-17"], verified: true },
  { name: "docker", description: "Docker-in-Docker", tags: ["latest", "dind", "24"], verified: true },
  { name: "jenkins/jenkins", description: "Jenkins automation server", tags: ["latest", "lts", "alpine"], verified: true },
  
  // Web Servers & Proxies
  { name: "httpd", description: "Apache HTTP Server", tags: ["latest", "2.4", "alpine"], verified: true },
  { name: "traefik", description: "Modern reverse proxy", tags: ["latest", "v3.0", "v2.10"], verified: true },
  { name: "caddy", description: "Fast web server with HTTPS", tags: ["latest", "2.7", "alpine"], verified: true }
];

export function DockerIntegration({ onImageSelect }: DockerIntegrationProps) {

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Container className="h-5 w-5" />
          Docker Hub Integration
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Popular & Verified Images</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => window.open('https://hub.docker.com', '_blank')}
              className="text-xs"
            >
              <ExternalLink className="h-3 w-3 mr-1" />
              Docker Hub
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 max-h-[300px] overflow-y-auto">
            {popularImages.map((image) => (
              <Card key={image.name} className="p-3 hover:bg-muted/50 cursor-pointer">
                <div className="flex items-start justify-between mb-2">
                  <div className="min-w-0 flex-1">
                    <h4 className="font-medium text-sm truncate">{image.name}</h4>
                    <p className="text-xs text-muted-foreground line-clamp-2">{image.description}</p>
                    {image.verified && (
                      <Badge variant="default" className="text-xs mt-1">Verified</Badge>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap gap-1">
                  {image.tags.slice(0, 2).map((tag) => (
                    <Badge
                      key={tag}
                      variant="secondary"
                      className="text-xs cursor-pointer hover:bg-primary hover:text-primary-foreground"
                      onClick={() => onImageSelect(`${image.name}:${tag}`)}
                    >
                      {tag}
                    </Badge>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
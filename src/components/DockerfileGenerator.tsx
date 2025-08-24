import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { Download, FileText, Copy } from "lucide-react";
import { toast } from "sonner";

interface DockerfileGeneratorProps {
  onDockerfileGenerate: (dockerfile: string) => void;
}


const commonCommands = {
  node: [
    "WORKDIR /app",
    "COPY package*.json ./",
    "RUN npm ci --only=production",
    "COPY . .",
    "EXPOSE 3000",
    'CMD ["npm", "start"]'
  ],
  python: [
    "WORKDIR /app",
    "COPY requirements.txt .",
    "RUN pip install --no-cache-dir -r requirements.txt",
    "COPY . .",
    "EXPOSE 8000",
    'CMD ["python", "app.py"]'
  ],
  java: [
    "WORKDIR /app",
    "COPY *.jar app.jar",
    "EXPOSE 8080",
    'ENTRYPOINT ["java", "-jar", "app.jar"]'
  ],
  golang: [
    "WORKDIR /app",
    "COPY go.mod go.sum ./",
    "RUN go mod download",
    "COPY . .",
    "RUN go build -o main .",
    "EXPOSE 8080",
    'CMD ["./main"]'
  ],
  nginx: [
    "COPY nginx.conf /etc/nginx/nginx.conf",
    "COPY . /usr/share/nginx/html",
    "EXPOSE 80",
    'CMD ["nginx", "-g", "daemon off;"]'
  ]
};

export function DockerfileGenerator({ onDockerfileGenerate }: DockerfileGeneratorProps) {
  const [selectedBaseImage, setSelectedBaseImage] = useState("");
  const [selectedTag, setSelectedTag] = useState("");
  const [exposedPort, setExposedPort] = useState("3000");
  const [workingDir, setWorkingDir] = useState("/app");
  const [customCommands, setCustomCommands] = useState("");
  const [generatedDockerfile, setGeneratedDockerfile] = useState("");

  const generateDockerfile = () => {
    if (!selectedBaseImage) {
      toast.error("Please select a base image");
      return;
    }

    const baseImageName = selectedBaseImage.split("-")[0] || selectedBaseImage;
    const dockerfile = generateDockerfileContent(baseImageName);
    setGeneratedDockerfile(dockerfile);
    onDockerfileGenerate(dockerfile);
    toast.success("Dockerfile generated successfully!");
  };

  const generateDockerfileContent = (imageType: string) => {
    const fromImage = selectedTag ? `${selectedBaseImage}:${selectedTag}` : `${selectedBaseImage}:latest`;
    let dockerfile = `FROM ${fromImage}\n\n`;

    // Add maintainer/label
    dockerfile += `LABEL maintainer="Your Name <your.email@example.com>"\n`;
    dockerfile += `LABEL description="Generated Dockerfile for ${imageType} application"\n\n`;

    // Add working directory
    if (workingDir) {
      dockerfile += `WORKDIR ${workingDir}\n\n`;
    }

    // Add environment-specific commands
    const commands = commonCommands[imageType as keyof typeof commonCommands];
    if (commands) {
      const filteredCommands = commands.filter(cmd => 
        !cmd.includes('WORKDIR') && !cmd.includes('EXPOSE')
      );
      dockerfile += filteredCommands.join('\n') + '\n\n';
    }

    // Add custom commands if provided
    if (customCommands.trim()) {
      dockerfile += "# Custom commands\n";
      dockerfile += customCommands.trim() + '\n\n';
    }

    // Add exposed port
    if (exposedPort) {
      dockerfile += `EXPOSE ${exposedPort}\n\n`;
    }

    // Add default CMD if not already present
    if (!dockerfile.includes('CMD') && !dockerfile.includes('ENTRYPOINT')) {
      dockerfile += `CMD ["echo", "Container started successfully"]\n`;
    }

    return dockerfile;
  };

  const downloadDockerfile = () => {
    if (!generatedDockerfile) return;
    
    const blob = new Blob([generatedDockerfile], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Dockerfile';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("Dockerfile downloaded successfully!");
  };

  const copyToClipboard = () => {
    if (!generatedDockerfile) return;
    
    navigator.clipboard.writeText(generatedDockerfile).then(() => {
      toast.success("Dockerfile copied to clipboard!");
    }).catch(() => {
      toast.error("Failed to copy to clipboard");
    });
  };

  

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          Dockerfile Generator
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="base-image">Base Image</Label>
            <Input
              id="base-image"
              value={selectedBaseImage}
              onChange={(e) => setSelectedBaseImage(e.target.value)}
              placeholder="e.g., node, python, nginx, ubuntu"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="tag">Tag</Label>
            <Input
              id="tag"
              value={selectedTag}
              onChange={(e) => setSelectedTag(e.target.value)}
              placeholder="e.g., latest, alpine, 18-alpine"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="working-dir">Working Directory</Label>
            <Input
              id="working-dir"
              value={workingDir}
              onChange={(e) => setWorkingDir(e.target.value)}
              placeholder="/app"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="port">Exposed Port</Label>
            <Input
              id="port"
              value={exposedPort}
              onChange={(e) => setExposedPort(e.target.value)}
              placeholder="3000"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="custom-commands">Custom Commands</Label>
          <Textarea
            id="custom-commands"
            value={customCommands}
            onChange={(e) => setCustomCommands(e.target.value)}
            placeholder="RUN apt-get update && apt-get install -y curl&#10;ENV NODE_ENV=production&#10;COPY --chown=node:node . ."
            rows={4}
          />
        </div>

        <div className="flex gap-2">
          <Button onClick={generateDockerfile} className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Generate Dockerfile
          </Button>
          {generatedDockerfile && (
            <>
              <Button variant="outline" onClick={copyToClipboard} size="sm">
                <Copy className="h-4 w-4" />
                Copy
              </Button>
              <Button variant="outline" onClick={downloadDockerfile} size="sm">
                <Download className="h-4 w-4" />
                Download
              </Button>
            </>
          )}
        </div>

        {generatedDockerfile && (
          <div className="space-y-2">
            <Label>Generated Dockerfile</Label>
            <div className="relative">
              <pre className="bg-muted p-4 rounded-lg text-sm overflow-x-auto max-h-60 overflow-y-auto">
                <code>{generatedDockerfile}</code>
              </pre>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CrewSelector } from "@/components/CrewSelector";
import { ResourceSelector } from "@/components/ResourceSelector";
import { ConfigurationForm } from "@/components/ConfigurationForm";
import { YamlPreview } from "@/components/YamlPreview";
import { generateManifest } from "@/utils/manifestGenerator";
import { DockerIntegration } from "@/components/DockerIntegration";
import { DockerfileGenerator } from "@/components/DockerfileGenerator";
import { KubernetesReleases } from "@/components/KubernetesReleases";
import { VoiceCommands } from "@/components/VoiceCommands";
import { Sparkles, Container, Download } from "lucide-react";
import { toast } from "sonner";

const Index = () => {
  const [selectedCrew, setSelectedCrew] = useState("production");
  const [selectedResource, setSelectedResource] = useState("deployment");
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [generatedManifest, setGeneratedManifest] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  const handleFormChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleImageSelect = (image: string) => {
    handleFormChange('image', image);
    toast.success(`Selected image: ${image}`);
  };

  const handleDockerfileGenerate = (dockerfile: string) => {
    toast.success("Dockerfile generated successfully!");
  };

  const handleVoiceResourceSelect = (resource: string) => {
    setSelectedResource(resource);
    toast.success(`Voice command: Selected ${resource}`);
  };

  const generateYamlManifest = async () => {
    if (!formData.name) {
      toast.error("Please provide a resource name");
      return;
    }

    setIsGenerating(true);
    
    // Simulate AI processing time
    setTimeout(() => {
      const manifest = generateManifest(selectedResource, formData);
      setGeneratedManifest(manifest);
      setIsGenerating(false);
      toast.success("Manifest generated successfully!");
    }, 1000);
  };

  const downloadManifest = () => {
    if (!generatedManifest) return;
    
    const blob = new Blob([generatedManifest], { type: 'text/yaml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${formData.name || 'kubernetes'}-manifest.yaml`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("Manifest downloaded successfully!");
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary rounded-lg">
                <Container className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">MyK8sCrew</h1>
                <p className="text-muted-foreground">Advanced Kubernetes resource generator with AI assistance</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="gap-1">
                <Sparkles className="h-3 w-3" />
                AI Powered
              </Badge>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          {/* Top Row - AI Crew and Resource Selection (Stacked Vertically) */}
          <div className="grid grid-cols-1 gap-6 mb-8">
            {/* AI Crew Selection */}
            <div className="min-h-[300px]">
              <CrewSelector
                selectedCrew={selectedCrew}
                onCrewChange={setSelectedCrew}
              />
            </div>

            {/* Resource Type Selection */}
            <div className="min-h-[300px]">
              <ResourceSelector
                selectedResource={selectedResource}
                onResourceChange={setSelectedResource}
              />
            </div>
          </div>

          {/* Docker Integration Row - Side by Side */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <DockerIntegration onImageSelect={handleImageSelect} />
            <DockerfileGenerator onDockerfileGenerate={handleDockerfileGenerate} />
          </div>

          {/* Bottom Row - Two Column Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column - Configuration */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>Resource Configuration</CardTitle>
                  <CardDescription>Configure your {selectedResource} parameters</CardDescription>
                </CardHeader>
                <CardContent>
                  <ConfigurationForm
                    resource={selectedResource}
                    formData={formData}
                    onFormChange={handleFormChange}
                  />
                  <div className="flex gap-2 mt-6">
                    <Button
                      onClick={generateYamlManifest}
                      disabled={!formData.name || isGenerating}
                      className="flex items-center gap-2"
                    >
                      <Sparkles className="h-4 w-4" />
                      {isGenerating ? "Generating..." : "Generate Manifest"}
                    </Button>
                    {generatedManifest && (
                      <Button
                        variant="outline"
                        onClick={downloadManifest}
                        className="flex items-center gap-2"
                      >
                        <Download className="h-4 w-4" />
                        Download
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right Column - Generated Manifest */}
            <div>
              <Card className="h-full">
                <CardHeader>
                  <CardTitle>Generated Manifest</CardTitle>
                  <CardDescription>Your Kubernetes YAML manifest</CardDescription>
                </CardHeader>
                <CardContent>
                  <YamlPreview
                    manifest={generatedManifest}
                    isGenerating={isGenerating}
                  />
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Bottom Row - Kubernetes Releases and Voice Commands */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
            <KubernetesReleases />
            <VoiceCommands
              onResourceSelect={handleVoiceResourceSelect}
              onFormUpdate={handleFormChange}
              generatedManifest={generatedManifest}
              onDockerfileGenerate={() => toast.info("Dockerfile generator is available in the Docker section above")}
            />
          </div>
        </div>
      </main>
    </div>
  );
};

export default Index;

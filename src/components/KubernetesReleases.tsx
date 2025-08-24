import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ExternalLink, GitBranch, Calendar, Star } from "lucide-react";

interface Release {
  tag_name: string;
  name: string;
  published_at: string;
  prerelease: boolean;
  html_url: string;
  body: string;
}

export function KubernetesReleases() {
  const [releases, setReleases] = useState<Release[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReleases = async () => {
      try {
        const response = await fetch('https://api.github.com/repos/kubernetes/kubernetes/releases?per_page=5');
        const data = await response.json();
        setReleases(data);
      } catch (error) {
        console.error('Failed to fetch Kubernetes releases:', error);
        // Fallback data
        setReleases([
          {
            tag_name: "v1.29.0",
            name: "v1.29.0",
            published_at: "2023-12-13T17:43:25Z",
            prerelease: false,
            html_url: "https://github.com/kubernetes/kubernetes/releases/tag/v1.29.0",
            body: "Latest stable release with new features and improvements."
          }
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchReleases();
  }, []);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <Card className="h-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <GitBranch className="h-5 w-5" />
            Kubernetes Releases
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            Loading latest releases...
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <GitBranch className="h-5 w-5" />
          Kubernetes Releases
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4 max-h-[400px] overflow-y-auto">
          {releases.slice(0, 4).map((release) => (
            <Card key={release.tag_name} className="p-3">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Badge variant={release.prerelease ? "secondary" : "default"}>
                    {release.tag_name}
                  </Badge>
                  {!release.prerelease && (
                    <Star className="h-3 w-3 text-yellow-500" />
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => window.open(release.html_url, '_blank')}
                >
                  <ExternalLink className="h-3 w-3" />
                </Button>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
                <Calendar className="h-3 w-3" />
                {formatDate(release.published_at)}
              </div>
              <p className="text-xs text-muted-foreground line-clamp-2">
                {release.body ? release.body.split('\n')[0] : 'Release notes available on GitHub'}
              </p>
            </Card>
          ))}
          <Button
            variant="outline"
            className="w-full text-xs"
            onClick={() => window.open('https://github.com/kubernetes/kubernetes/releases', '_blank')}
          >
            <ExternalLink className="h-3 w-3 mr-2" />
            View All Releases
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
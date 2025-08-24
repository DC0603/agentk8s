import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Users } from "lucide-react";

interface CrewSelectorProps {
  selectedCrew: string;
  onCrewChange: (crew: string) => void;
}

const crews = [
  {
    id: "production",
    name: "Production Ready",
    description: "Full validation and optimization with Kubernetes.io documentation reference",
    icon: Users,
    features: ["Full Validation", "Resource Optimization", "Security Checks", "K8s Documentation", "Best Practices"],
    color: "bg-primary text-primary-foreground"
  }
];

export function CrewSelector({ selectedCrew, onCrewChange }: CrewSelectorProps) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          AI Crew Configuration
        </CardTitle>
        <CardDescription>Production-ready manifest generation with Kubernetes.io documentation</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {crews.map((crew) => {
            const Icon = crew.icon;
            return (
              <Card 
                key={crew.id}
                className={`cursor-pointer transition-all hover:shadow-md ${
                  selectedCrew === crew.id ? 'ring-2 ring-ring' : ''
                }`}
                onClick={() => onCrewChange(crew.id)}
              >
                <CardContent className="pt-4">
                  <div className="flex items-center gap-3 mb-3">
                    <div className={`p-2 rounded-md ${crew.color}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold">{crew.name}</h3>
                      <p className="text-sm text-muted-foreground">{crew.description}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {crew.features.map((feature) => (
                      <Badge key={feature} variant="secondary" className="text-xs">
                        {feature}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
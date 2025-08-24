import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Mic, MicOff, Volume2, VolumeX } from "lucide-react";
import { toast } from "sonner";

interface VoiceCommandsProps {
  onResourceSelect: (resource: string) => void;
  onFormUpdate: (field: string, value: any) => void;
  generatedManifest: string;
  onDockerfileGenerate?: () => void;
}

// Declare speech recognition interface for TypeScript
interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  onresult: ((event: any) => void) | null;
  onerror: ((event: any) => void) | null;
  onend: (() => void) | null;
}

declare global {
  interface Window {
    SpeechRecognition: {
      new(): SpeechRecognition;
    };
    webkitSpeechRecognition: {
      new(): SpeechRecognition;
    };
  }
}

export function VoiceCommands({ onResourceSelect, onFormUpdate, generatedManifest, onDockerfileGenerate }: VoiceCommandsProps) {
  const [isListening, setIsListening] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);

  useEffect(() => {
    // Check for Web Speech API support
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const speechSynthesis = window.speechSynthesis;
    
    if (SpeechRecognition && speechSynthesis) {
      setIsSupported(true);
      synthRef.current = speechSynthesis;
      
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        const current = event.resultIndex;
        const transcript = event.results[current][0].transcript;
        setTranscript(transcript);
        
        if (event.results[current].isFinal) {
          processVoiceCommand(transcript.toLowerCase().trim());
        }
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
        toast.error(`Voice recognition error: ${event.error}`);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }
  }, []);

  const processVoiceCommand = (command: string) => {
    console.log('Processing command:', command);
    
    // Resource selection commands
    if (command.includes('create') || command.includes('generate')) {
      if (command.includes('deployment')) {
        onResourceSelect('deployment');
        speak('Deployment selected');
      } else if (command.includes('service')) {
        onResourceSelect('service');
        speak('Service selected');
      } else if (command.includes('pod')) {
        onResourceSelect('pod');
        speak('Pod selected');
      } else if (command.includes('secret')) {
        onResourceSelect('secret');
        speak('Secret selected');
      } else if (command.includes('config map') || command.includes('configmap')) {
        onResourceSelect('configmap');
        speak('ConfigMap selected');
      } else if (command.includes('ingress')) {
        onResourceSelect('ingress');
        speak('Ingress selected');
      } else if (command.includes('job')) {
        onResourceSelect('job');
        speak('Job selected');
      } else if (command.includes('daemon set') || command.includes('daemonset')) {
        onResourceSelect('daemonset');
        speak('DaemonSet selected');
      }
    }

    // Form field commands
    if (command.includes('set name')) {
      const nameMatch = command.match(/set name (?:to )?(.+)/);
      if (nameMatch) {
        onFormUpdate('name', nameMatch[1]);
        speak(`Name set to ${nameMatch[1]}`);
      }
    }

    if (command.includes('set namespace')) {
      const namespaceMatch = command.match(/set namespace (?:to )?(.+)/);
      if (namespaceMatch) {
        onFormUpdate('namespace', namespaceMatch[1]);
        speak(`Namespace set to ${namespaceMatch[1]}`);
      }
    }

    if (command.includes('set image')) {
      const imageMatch = command.match(/set image (?:to )?(.+)/);
      if (imageMatch) {
        onFormUpdate('image', imageMatch[1]);
        speak(`Image set to ${imageMatch[1]}`);
      }
    }

    // Read manifest command
    if (command.includes('read manifest') || command.includes('speak manifest')) {
      if (generatedManifest) {
        const summary = `Generated ${generatedManifest.split('kind:')[1]?.split('\n')[0]?.trim() || 'resource'} manifest ready`;
        speak(summary);
      } else {
        speak('No manifest generated yet');
      }
    }

    // Dockerfile generation command
    if (command.includes('generate dockerfile') || command.includes('create dockerfile')) {
      if (onDockerfileGenerate) {
        onDockerfileGenerate();
        speak('Dockerfile generator activated');
      }
    }

    // Help command
    if (command.includes('help') || command.includes('commands')) {
      speak('Available commands: Create deployment, set name to, set namespace to, set image to, generate dockerfile, read manifest, and more');
    }
  };

  const speak = (text: string) => {
    if (!synthRef.current) return;
    
    synthRef.current.cancel(); // Stop any ongoing speech
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.volume = 0.8;
    
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    
    synthRef.current.speak(utterance);
  };

  const toggleListening = () => {
    if (!recognitionRef.current) return;

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      recognitionRef.current.start();
      setIsListening(true);
      toast.success('Voice recognition started');
    }
  };

  const stopSpeaking = () => {
    if (synthRef.current) {
      synthRef.current.cancel();
      setIsSpeaking(false);
    }
  };

  if (!isSupported) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mic className="h-5 w-5 text-muted-foreground" />
            Voice Commands
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Voice commands are not supported in your browser. Please use Chrome, Edge, or Safari for voice features.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Mic className="h-5 w-5" />
          Voice Commands
          <Badge variant="outline" className="ml-auto text-xs">Beta</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Button
            variant={isListening ? "destructive" : "default"}
            onClick={toggleListening}
            className="flex items-center gap-2"
          >
            {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            {isListening ? "Stop Listening" : "Start Listening"}
          </Button>
          
          {isSpeaking && (
            <Button
              variant="outline"
              onClick={stopSpeaking}
              className="flex items-center gap-2"
            >
              <VolumeX className="h-4 w-4" />
              Stop Speaking
            </Button>
          )}
        </div>

        {isListening && (
          <div className="p-3 bg-muted rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Volume2 className="h-4 w-4 text-primary animate-pulse" />
              <Badge variant="secondary">Listening...</Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              {transcript || "Speak your command..."}
            </p>
          </div>
        )}

        <div className="space-y-2">
          <h4 className="text-sm font-medium">Sample Commands:</h4>
          <div className="text-xs text-muted-foreground space-y-1">
            <p>• "Create deployment"</p>
            <p>• "Set name to my-app"</p>
            <p>• "Set image to nginx latest"</p>
            <p>• "Set namespace to production"</p>
            <p>• "Generate dockerfile"</p>
            <p>• "Read manifest"</p>
            <p>• "Help" or "Commands"</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
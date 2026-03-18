import { useState } from "react";
import { useRoute, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  FileCode,
  BarChart3,
  Settings,
  Brain,
  Rocket,
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  Loader2,
} from "lucide-react";
import type { Repo } from "@shared/schema";

const steps = [
  { label: "Target", icon: FileCode },
  { label: "Metric", icon: BarChart3 },
  { label: "Execution", icon: Settings },
  { label: "LLM", icon: Brain },
  { label: "Review", icon: Rocket },
];

const mockFiles = [
  "train.py",
  "model.py",
  "data.py",
  "config.py",
  "utils.py",
  "eval.py",
];

const llmProviders = [
  { id: "claude", name: "Claude", model: "claude-sonnet-4-20250514", color: "hsl(var(--chart-1))" },
  { id: "gpt4", name: "GPT-4", model: "gpt-4-turbo", color: "hsl(var(--chart-2))" },
  { id: "gemini", name: "Gemini", model: "gemini-1.5-pro", color: "hsl(var(--chart-4))" },
  { id: "llama", name: "Llama (Local)", model: "llama-3.1-70b", color: "hsl(var(--chart-5))" },
];

export default function ConfigureExperiment() {
  const [, params] = useRoute("/configure/:repoId");
  const [, navigate] = useLocation();
  const repoId = params?.repoId ?? "";

  const { data: repo } = useQuery<Repo>({
    queryKey: [`/api/repos/${repoId}`],
    enabled: !!repoId,
  });

  const [currentStep, setCurrentStep] = useState(0);

  // Form state
  const [targetFile, setTargetFile] = useState("train.py");
  const [readOnlyFiles, setReadOnlyFiles] = useState<string[]>(["config.py", "utils.py"]);
  const [metricName, setMetricName] = useState("val_bpb");
  const [metricDirection, setMetricDirection] = useState("lower");
  const [metricPattern, setMetricPattern] = useState('grep -oP "val_bpb: \\K[0-9.]+"');
  const [runCommand, setRunCommand] = useState("python train.py");
  const [timeBudget, setTimeBudget] = useState([5]);
  const [maxFailures, setMaxFailures] = useState([3]);
  const [llmProvider, setLlmProvider] = useState("claude");
  const [apiKey, setApiKey] = useState("");

  const createMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/experiments", {
        repoId,
        name: `Optimize ${metricName} on ${repo?.name ?? "repo"}`,
        status: "configured",
        metricName,
        metricDirection,
        targetFile,
        runCommand,
        timeBudgetMinutes: timeBudget[0],
        llmProvider,
        totalRuns: 0,
        bestScore: null,
        createdAt: new Date().toISOString(),
      });
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/experiments"] });
      navigate(`/experiments/${data.id}`);
    },
  });

  const toggleReadOnly = (file: string) => {
    setReadOnlyFiles((prev) =>
      prev.includes(file) ? prev.filter((f) => f !== file) : [...prev, file]
    );
  };

  const canProceed = () => {
    switch (currentStep) {
      case 0: return !!targetFile;
      case 1: return !!metricName && !!metricDirection;
      case 2: return !!runCommand;
      case 3: return !!llmProvider;
      case 4: return true;
      default: return false;
    }
  };

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6" data-testid="configure-experiment-page">
      <div>
        <h1 className="text-2xl font-mono font-bold tracking-tight">
          Configure Experiment
        </h1>
        {repo && (
          <p className="text-sm text-muted-foreground mt-1">
            Setting up experiment for{" "}
            <span className="font-mono text-foreground">{repo.fullName}</span>
          </p>
        )}
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-1">
        {steps.map((step, i) => (
          <div key={i} className="flex items-center">
            <button
              onClick={() => i < currentStep && setCurrentStep(i)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-mono transition-colors ${
                i === currentStep
                  ? "bg-primary text-primary-foreground"
                  : i < currentStep
                  ? "bg-primary/10 text-primary cursor-pointer"
                  : "bg-muted text-muted-foreground"
              }`}
              data-testid={`step-${i}`}
              disabled={i > currentStep}
            >
              {i < currentStep ? (
                <CheckCircle className="h-3.5 w-3.5" />
              ) : (
                <step.icon className="h-3.5 w-3.5" />
              )}
              <span className="hidden sm:inline">{step.label}</span>
            </button>
            {i < steps.length - 1 && (
              <div className="w-4 h-px bg-border mx-1" />
            )}
          </div>
        ))}
      </div>

      {/* Step content */}
      <Card>
        <CardContent className="p-6">
          {/* Step 0: Target Selection */}
          {currentStep === 0 && (
            <div className="space-y-5" data-testid="step-target">
              <div>
                <h2 className="font-mono font-semibold mb-1">Target Selection</h2>
                <p className="text-xs text-muted-foreground">
                  Choose which file(s) the AI will modify and which are read-only.
                </p>
              </div>

              <div className="space-y-3">
                <Label className="font-mono text-xs">Primary target file</Label>
                <div className="grid grid-cols-2 gap-2">
                  {mockFiles.map((file) => (
                    <button
                      key={file}
                      onClick={() => setTargetFile(file)}
                      className={`p-3 rounded-lg border text-left text-xs font-mono transition-colors ${
                        targetFile === file
                          ? "border-primary bg-primary/5 text-primary"
                          : "border-border hover:border-primary/30"
                      }`}
                      data-testid={`target-file-${file}`}
                    >
                      <FileCode className="h-4 w-4 mb-1" />
                      {file}
                    </button>
                  ))}
                </div>
              </div>

              <Separator />

              <div className="space-y-3">
                <Label className="font-mono text-xs">Read-only files (AI can reference but not modify)</Label>
                <div className="grid grid-cols-2 gap-2">
                  {mockFiles
                    .filter((f) => f !== targetFile)
                    .map((file) => (
                      <button
                        key={file}
                        onClick={() => toggleReadOnly(file)}
                        className={`p-2.5 rounded-lg border text-left text-xs font-mono transition-colors ${
                          readOnlyFiles.includes(file)
                            ? "border-chart-3/50 bg-chart-3/5 text-chart-3"
                            : "border-border hover:border-muted-foreground/30"
                        }`}
                        data-testid={`readonly-${file}`}
                      >
                        {file}
                        {readOnlyFiles.includes(file) && (
                          <Badge variant="secondary" className="ml-2 text-[9px]">
                            read-only
                          </Badge>
                        )}
                      </button>
                    ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 1: Metric Configuration */}
          {currentStep === 1 && (
            <div className="space-y-5" data-testid="step-metric">
              <div>
                <h2 className="font-mono font-semibold mb-1">Metric Configuration</h2>
                <p className="text-xs text-muted-foreground">
                  Define the quantitative metric the AI will optimize.
                </p>
              </div>

              <div className="space-y-3">
                <Label htmlFor="metric-name" className="font-mono text-xs">Metric name</Label>
                <Input
                  id="metric-name"
                  placeholder="e.g., val_bpb, loss, accuracy"
                  value={metricName}
                  onChange={(e) => setMetricName(e.target.value)}
                  className="font-mono text-sm"
                  data-testid="metric-name-input"
                />
              </div>

              <div className="space-y-3">
                <Label className="font-mono text-xs">Direction</Label>
                <RadioGroup
                  value={metricDirection}
                  onValueChange={setMetricDirection}
                  className="flex gap-4"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="lower" id="lower" data-testid="direction-lower" />
                    <Label htmlFor="lower" className="text-xs">Lower is better</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="higher" id="higher" data-testid="direction-higher" />
                    <Label htmlFor="higher" className="text-xs">Higher is better</Label>
                  </div>
                </RadioGroup>
              </div>

              <div className="space-y-3">
                <Label htmlFor="metric-pattern" className="font-mono text-xs">
                  Extraction pattern (how to get the metric from output)
                </Label>
                <Input
                  id="metric-pattern"
                  placeholder='grep -oP "metric: \K[0-9.]+"'
                  value={metricPattern}
                  onChange={(e) => setMetricPattern(e.target.value)}
                  className="font-mono text-sm"
                  data-testid="metric-pattern-input"
                />
                <p className="text-[10px] text-muted-foreground">
                  Regex or grep command to extract the numeric metric from stdout.
                </p>
              </div>
            </div>
          )}

          {/* Step 2: Execution Settings */}
          {currentStep === 2 && (
            <div className="space-y-5" data-testid="step-execution">
              <div>
                <h2 className="font-mono font-semibold mb-1">Execution Settings</h2>
                <p className="text-xs text-muted-foreground">
                  Configure how the experiment runs.
                </p>
              </div>

              <div className="space-y-3">
                <Label htmlFor="run-command" className="font-mono text-xs">Run command</Label>
                <Input
                  id="run-command"
                  placeholder="python train.py"
                  value={runCommand}
                  onChange={(e) => setRunCommand(e.target.value)}
                  className="font-mono text-sm"
                  data-testid="run-command-input"
                />
              </div>

              <div className="space-y-3">
                <Label className="font-mono text-xs">
                  Time budget per run: <span className="text-primary">{timeBudget[0]} min</span>
                </Label>
                <Slider
                  value={timeBudget}
                  onValueChange={setTimeBudget}
                  min={1}
                  max={30}
                  step={1}
                  data-testid="time-budget-slider"
                />
                <div className="flex justify-between text-[10px] text-muted-foreground font-mono">
                  <span>1 min</span>
                  <span>30 min</span>
                </div>
              </div>

              <div className="space-y-3">
                <Label className="font-mono text-xs">
                  Max consecutive failures before pause:{" "}
                  <span className="text-primary">{maxFailures[0]}</span>
                </Label>
                <Slider
                  value={maxFailures}
                  onValueChange={setMaxFailures}
                  min={1}
                  max={10}
                  step={1}
                  data-testid="max-failures-slider"
                />
                <div className="flex justify-between text-[10px] text-muted-foreground font-mono">
                  <span>1</span>
                  <span>10</span>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: LLM Selection */}
          {currentStep === 3 && (
            <div className="space-y-5" data-testid="step-llm">
              <div>
                <h2 className="font-mono font-semibold mb-1">LLM Selection</h2>
                <p className="text-xs text-muted-foreground">
                  Choose which AI model will propose code changes.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {llmProviders.map((provider) => (
                  <button
                    key={provider.id}
                    onClick={() => setLlmProvider(provider.id)}
                    className={`p-4 rounded-lg border text-left transition-colors ${
                      llmProvider === provider.id
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/30"
                    }`}
                    data-testid={`llm-${provider.id}`}
                  >
                    <div
                      className="h-8 w-8 rounded-md mb-2 flex items-center justify-center"
                      style={{ backgroundColor: provider.color + "22" }}
                    >
                      <Brain className="h-4 w-4" style={{ color: provider.color }} />
                    </div>
                    <h3 className="font-mono font-semibold text-sm">{provider.name}</h3>
                    <p className="text-[10px] text-muted-foreground font-mono mt-0.5">
                      {provider.model}
                    </p>
                  </button>
                ))}
              </div>

              <div className="space-y-3">
                <Label htmlFor="api-key" className="font-mono text-xs">
                  API Key {llmProvider === "llama" && "(optional for local)"}
                </Label>
                <Input
                  id="api-key"
                  type="password"
                  placeholder="sk-..."
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  className="font-mono text-sm"
                  data-testid="api-key-input"
                />
              </div>
            </div>
          )}

          {/* Step 4: Review & Launch */}
          {currentStep === 4 && (
            <div className="space-y-5" data-testid="step-review">
              <div>
                <h2 className="font-mono font-semibold mb-1">Review & Launch</h2>
                <p className="text-xs text-muted-foreground">
                  Confirm your experiment configuration.
                </p>
              </div>

              <div className="space-y-3">
                {[
                  { label: "Repository", value: repo?.fullName ?? repoId },
                  { label: "Target File", value: targetFile },
                  { label: "Read-Only Files", value: readOnlyFiles.join(", ") || "None" },
                  { label: "Metric", value: `${metricName} (${metricDirection} is better)` },
                  { label: "Extraction", value: metricPattern },
                  { label: "Run Command", value: runCommand },
                  { label: "Time Budget", value: `${timeBudget[0]} minutes per run` },
                  { label: "Max Failures", value: `${maxFailures[0]} consecutive before pause` },
                  { label: "LLM Provider", value: llmProviders.find((p) => p.id === llmProvider)?.name ?? llmProvider },
                  { label: "Model", value: llmProviders.find((p) => p.id === llmProvider)?.model ?? "" },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between py-2 border-b border-border/50 last:border-0"
                  >
                    <span className="text-xs text-muted-foreground font-mono">
                      {item.label}
                    </span>
                    <span className="text-xs font-mono font-medium text-right max-w-[60%] truncate">
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>

              <Button
                onClick={() => createMutation.mutate()}
                disabled={createMutation.isPending}
                className="w-full font-mono text-xs"
                data-testid="start-experiment-btn"
              >
                {createMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : (
                  <Rocket className="h-4 w-4 mr-2" />
                )}
                Start Experiment
              </Button>
            </div>
          )}

          {/* Navigation */}
          {currentStep < 4 && (
            <div className="flex justify-between mt-6 pt-4 border-t">
              <Button
                variant="ghost"
                onClick={() => setCurrentStep((s) => Math.max(0, s - 1))}
                disabled={currentStep === 0}
                className="text-xs font-mono"
                data-testid="prev-step-btn"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
              <Button
                onClick={() => setCurrentStep((s) => Math.min(4, s + 1))}
                disabled={!canProceed()}
                className="text-xs font-mono"
                data-testid="next-step-btn"
              >
                Next
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

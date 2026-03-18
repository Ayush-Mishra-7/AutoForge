import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";
import {
  GitBranch,
  Search,
  FileCode,
  BarChart3,
  Puzzle,
  CheckCircle,
  XCircle,
  ArrowRight,
  Loader2,
  AlertTriangle,
} from "lucide-react";

interface ValidationResult {
  eligible: boolean;
  repoId?: string;
  repoName: string;
  fullName: string;
  alreadyConnected?: boolean;
  checks: {
    hasRunnableScript: boolean;
    hasQuantifiableMetric: boolean;
    hasModifiableTarget: boolean;
    reasonableSize: boolean;
    appropriateForIteration: boolean;
  };
  reason: string;
}

const analysisSteps = [
  { label: "Checking repository structure...", icon: GitBranch, delay: 0 },
  { label: "Scanning for runnable scripts...", icon: FileCode, delay: 600 },
  { label: "Looking for metric outputs...", icon: BarChart3, delay: 1200 },
  { label: "Evaluating modifiable files...", icon: Search, delay: 1800 },
  { label: "Checking complexity and size...", icon: Puzzle, delay: 2400 },
];

export default function ConnectRepo() {
  const [, navigate] = useLocation();
  const [url, setUrl] = useState("");
  const [analysisProgress, setAnalysisProgress] = useState(-1);
  const [result, setResult] = useState<ValidationResult | null>(null);

  const validateMutation = useMutation({
    mutationFn: async (repoUrl: string) => {
      // Animate the analysis steps
      for (let i = 0; i < analysisSteps.length; i++) {
        setAnalysisProgress(i);
        await new Promise((r) => setTimeout(r, 700));
      }

      const res = await apiRequest("POST", "/api/repos/validate", { url: repoUrl });
      return (await res.json()) as ValidationResult;
    },
    onSuccess: (data) => {
      setResult(data);
      setAnalysisProgress(-1);
      queryClient.invalidateQueries({ queryKey: ["/api/repos"] });
    },
    onError: () => {
      setAnalysisProgress(-1);
    },
  });

  const isAnalyzing = validateMutation.isPending;

  const checkItems = result
    ? [
        { label: "Has runnable script?", pass: result.checks.hasRunnableScript },
        { label: "Has quantifiable metric?", pass: result.checks.hasQuantifiableMetric },
        { label: "Has modifiable target files?", pass: result.checks.hasModifiableTarget },
        { label: "Reasonable codebase size?", pass: result.checks.reasonableSize },
        { label: "Appropriate for iterative optimization?", pass: result.checks.appropriateForIteration },
      ]
    : [];

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6" data-testid="connect-repo-page">
      <div>
        <h1 className="text-2xl font-mono font-bold tracking-tight">Connect Repository</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Paste a GitHub repository URL to analyze it for autonomous iteration suitability.
        </p>
      </div>

      {/* URL Input */}
      <Card>
        <CardContent className="p-5 space-y-4">
          <div className="flex gap-3">
            <Input
              placeholder="https://github.com/owner/repo"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                setResult(null);
              }}
              className="font-mono text-sm"
              data-testid="repo-url-input"
              disabled={isAnalyzing}
            />
            <Button
              onClick={() => validateMutation.mutate(url)}
              disabled={!url.trim() || isAnalyzing}
              className="font-mono text-xs shrink-0"
              data-testid="validate-btn"
            >
              {isAnalyzing ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <Search className="h-4 w-4 mr-2" />
              )}
              Validate
            </Button>
          </div>

          {/* Analysis Progress */}
          <AnimatePresence>
            {isAnalyzing && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-2"
              >
                {analysisSteps.map((step, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    animate={
                      analysisProgress >= i
                        ? { opacity: 1, x: 0 }
                        : { opacity: 0.3, x: 0 }
                    }
                    transition={{ delay: 0.1, duration: 0.3 }}
                    className="flex items-center gap-3 py-1.5"
                  >
                    {analysisProgress > i ? (
                      <CheckCircle className="h-4 w-4 text-primary shrink-0" />
                    ) : analysisProgress === i ? (
                      <Loader2 className="h-4 w-4 text-primary animate-spin shrink-0" />
                    ) : (
                      <div className="h-4 w-4 rounded-full border border-muted-foreground/30 shrink-0" />
                    )}
                    <span
                      className={`text-xs font-mono ${
                        analysisProgress >= i ? "text-foreground" : "text-muted-foreground"
                      }`}
                    >
                      {step.label}
                    </span>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </CardContent>
      </Card>

      {/* Results */}
      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <Card
              className={
                result.eligible
                  ? "border-primary/30"
                  : "border-destructive/30"
              }
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="font-mono text-base flex items-center gap-2">
                    {result.eligible ? (
                      <CheckCircle className="h-5 w-5 text-primary" />
                    ) : (
                      <XCircle className="h-5 w-5 text-destructive" />
                    )}
                    {result.fullName}
                  </CardTitle>
                  <Badge
                    variant={result.eligible ? "default" : "destructive"}
                    className="text-xs"
                  >
                    {result.eligible ? "Eligible" : "Not Eligible"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {result.alreadyConnected && (
                  <div className="p-2.5 rounded-md bg-chart-3/10 border border-chart-3/20 flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-chart-3 shrink-0" />
                    <span className="text-xs text-chart-3">
                      This repository is already connected.
                    </span>
                  </div>
                )}

                {/* Eligibility checks */}
                <div className="space-y-2">
                  {checkItems.map((item, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-3 py-1"
                      data-testid={`check-${i}`}
                    >
                      {item.pass ? (
                        <CheckCircle className="h-4 w-4 text-primary shrink-0" />
                      ) : (
                        <XCircle className="h-4 w-4 text-destructive shrink-0" />
                      )}
                      <span className="text-xs font-mono">{item.label}</span>
                    </div>
                  ))}
                </div>

                {/* Reason */}
                <div
                  className={`p-3 rounded-md text-xs ${
                    result.eligible
                      ? "bg-primary/5 border border-primary/10 text-primary"
                      : "bg-destructive/5 border border-destructive/10 text-destructive"
                  }`}
                >
                  {result.reason}
                </div>

                {/* Actions */}
                {result.eligible && result.repoId && (
                  <Button
                    onClick={() => navigate(`/configure/${result.repoId}`)}
                    className="w-full font-mono text-xs"
                    data-testid="proceed-to-configure"
                  >
                    Proceed to Configuration
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

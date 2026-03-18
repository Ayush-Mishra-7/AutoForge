import { useState, useEffect } from "react";
import { useRoute } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { motion } from "framer-motion";
import {
  Pause,
  Square,
  SkipForward,
  Brain,
  Clock,
  Hash,
  TrendingDown,
  ChevronDown,
  ChevronRight,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Loader2,
  Play,
  FileCode,
  ArrowRight,
} from "lucide-react";
import type { Experiment, Run } from "@shared/schema";

interface ExperimentWithRuns extends Experiment {
  runs: Run[];
}

const statusColors: Record<string, string> = {
  keep: "hsl(155, 65%, 50%)",
  discard: "hsl(0, 84%, 50%)",
  crash: "hsl(40, 85%, 60%)",
};

const statusIcons: Record<string, React.ElementType> = {
  keep: CheckCircle,
  discard: XCircle,
  crash: AlertTriangle,
};

const aiThoughts = [
  "Analyzing current model architecture for bottlenecks...",
  "Reviewing gradient flow patterns across layers...",
  "Considering learning rate schedule adjustments...",
  "Evaluating normalization layer alternatives...",
  "Examining attention mechanism efficiency...",
  "Testing hypothesis: wider layers with adjusted scaling...",
  "Computing optimal batch size for memory constraints...",
  "Checking convergence properties of current config...",
];

function CustomDot(props: any) {
  const { cx, cy, payload } = props;
  if (!cx || !cy) return null;
  const color = statusColors[payload.status] || "hsl(220, 10%, 55%)";
  return (
    <circle
      cx={cx}
      cy={cy}
      r={5}
      fill={color}
      stroke="hsl(220, 15%, 9%)"
      strokeWidth={2}
    />
  );
}

function CustomTooltipContent({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const data = payload[0].payload;
  return (
    <div className="bg-card border border-border rounded-lg p-3 shadow-lg">
      <p className="font-mono text-xs font-bold mb-1">Run #{data.runNumber}</p>
      <p className="text-xs text-muted-foreground">{data.description}</p>
      <Separator className="my-2" />
      <div className="space-y-1 text-xs font-mono">
        {data.score !== null && (
          <p>
            Score: <span className="text-foreground font-bold">{data.score}</span>
          </p>
        )}
        {data.previousScore !== null && (
          <p>
            Previous: <span className="text-muted-foreground">{data.previousScore}</span>
          </p>
        )}
        <p>
          Status:{" "}
          <span style={{ color: statusColors[data.status] }}>
            {data.status}
          </span>
        </p>
        <p>Duration: {data.duration}s</p>
      </div>
    </div>
  );
}

function LoopTimeline({ step }: { step: number }) {
  const stages = [
    { label: "Propose", icon: Brain },
    { label: "Run", icon: Play },
    { label: "Evaluate", icon: FileCode },
    { label: "Decide", icon: CheckCircle },
  ];

  return (
    <div className="flex items-center justify-between gap-1">
      {stages.map((stage, i) => (
        <div key={i} className="flex items-center gap-1 flex-1">
          <motion.div
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[10px] font-mono transition-all w-full justify-center ${
              i === step
                ? "bg-primary text-primary-foreground"
                : i < step
                ? "bg-primary/10 text-primary"
                : "bg-muted text-muted-foreground"
            }`}
            animate={i === step ? { scale: [1, 1.03, 1] } : {}}
            transition={{ repeat: Infinity, duration: 2 }}
          >
            <stage.icon className="h-3 w-3" />
            {stage.label}
          </motion.div>
          {i < stages.length - 1 && (
            <ArrowRight className="h-3 w-3 text-muted-foreground shrink-0" />
          )}
        </div>
      ))}
    </div>
  );
}

export default function ExperimentDashboard() {
  const [, params] = useRoute("/experiments/:id");
  const expId = params?.id ?? "";

  const { data: experiment, isLoading } = useQuery<ExperimentWithRuns>({
    queryKey: [`/api/experiments/${expId}`],
    enabled: !!expId,
  });

  const [expandedRun, setExpandedRun] = useState<string | null>(null);
  const [aiThoughtIndex, setAiThoughtIndex] = useState(0);
  const [loopStep, setLoopStep] = useState(0);

  // Cycle through AI thoughts
  useEffect(() => {
    const interval = setInterval(() => {
      setAiThoughtIndex((i) => (i + 1) % aiThoughts.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // Cycle through loop steps
  useEffect(() => {
    const interval = setInterval(() => {
      setLoopStep((s) => (s + 1) % 4);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  if (isLoading || !experiment) {
    return (
      <div className="p-6 space-y-4">
        <div className="h-8 w-64 bg-muted animate-pulse rounded" />
        <div className="h-64 bg-muted animate-pulse rounded-lg" />
      </div>
    );
  }

  const runs = experiment.runs ?? [];
  const chartData = runs.map((r) => ({
    ...r,
    label: `#${r.runNumber}`,
    displayScore: r.score ?? undefined,
  }));

  const keptRuns = runs.filter((r) => r.status === "keep");
  const baseline = runs[0]?.previousScore ?? runs[0]?.score ?? 0;
  const bestScore = experiment.bestScore ?? baseline;
  const improvementPct =
    baseline > 0 ? (((baseline - bestScore) / baseline) * 100).toFixed(2) : "0.00";
  const elapsed = runs.reduce((sum, r) => sum + (r.duration ?? 0), 0);
  const elapsedMin = Math.floor(elapsed / 60);
  const elapsedSec = elapsed % 60;

  const statusBadgeVariant = experiment.status === "running" ? "default" : "secondary";

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto" data-testid="experiment-dashboard">
      {/* Top bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-mono font-bold tracking-tight flex items-center gap-2">
            {experiment.name}
            <Badge variant={statusBadgeVariant} className="text-xs" data-testid="experiment-status">
              {experiment.status === "running" && (
                <Loader2 className="h-3 w-3 animate-spin mr-1" />
              )}
              {experiment.status}
            </Badge>
          </h1>
          <p className="text-xs text-muted-foreground font-mono mt-1">
            {experiment.targetFile} &middot; {experiment.metricName} ({experiment.metricDirection} is better)
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground">
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {elapsedMin}m {elapsedSec}s
          </span>
          <span className="flex items-center gap-1">
            <Hash className="h-3.5 w-3.5" />
            {runs.length} runs
          </span>
        </div>
      </div>

      {/* Main content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left panel - Chart + Table */}
        <div className="lg:col-span-2 space-y-4">
          {/* Metric Chart */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="font-mono text-sm flex items-center gap-2">
                <TrendingDown className="h-4 w-4 text-primary" />
                {experiment.metricName} over Runs
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64" data-testid="metric-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 10 }}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="hsl(220, 10%, 18%)"
                    />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 10, fontFamily: "JetBrains Mono" }}
                      stroke="hsl(220, 10%, 35%)"
                    />
                    <YAxis
                      domain={["auto", "auto"]}
                      tick={{ fontSize: 10, fontFamily: "JetBrains Mono" }}
                      stroke="hsl(220, 10%, 35%)"
                    />
                    <Tooltip content={<CustomTooltipContent />} />
                    <ReferenceLine
                      y={baseline}
                      stroke="hsl(220, 10%, 35%)"
                      strokeDasharray="5 5"
                      label={{
                        value: "baseline",
                        position: "insideTopRight",
                        fill: "hsl(220, 10%, 55%)",
                        fontSize: 10,
                        fontFamily: "JetBrains Mono",
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="displayScore"
                      stroke="hsl(155, 65%, 50%)"
                      strokeWidth={2}
                      dot={<CustomDot />}
                      connectNulls
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div className="flex items-center gap-4 mt-3 text-[10px] font-mono text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: statusColors.keep }} />
                  Keep
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: statusColors.discard }} />
                  Discard
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: statusColors.crash }} />
                  Crash
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Run History Table */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="font-mono text-sm">Run History</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-xs" data-testid="run-history-table">
                  <thead>
                    <tr className="text-left text-muted-foreground font-mono border-b border-border">
                      <th className="pb-2 pr-3 w-8">#</th>
                      <th className="pb-2 pr-3">Commit</th>
                      <th className="pb-2 pr-3">Score</th>
                      <th className="pb-2 pr-3">Delta</th>
                      <th className="pb-2 pr-3">Status</th>
                      <th className="pb-2 pr-3">Description</th>
                      <th className="pb-2 text-right">Duration</th>
                    </tr>
                  </thead>
                  <tbody>
                    {runs.map((run) => {
                      const Icon = statusIcons[run.status] ?? AlertTriangle;
                      const delta =
                        run.score !== null && run.previousScore !== null
                          ? run.score - run.previousScore
                          : null;
                      const isExpanded = expandedRun === run.id;

                      return (
                        <tbody key={run.id}>
                          <tr
                            className="border-b border-border/50 hover:bg-muted/30 cursor-pointer transition-colors"
                            onClick={() => setExpandedRun(isExpanded ? null : run.id)}
                            data-testid={`run-row-${run.runNumber}`}
                          >
                            <td className="py-2.5 pr-3 font-mono text-muted-foreground">
                              <span className="flex items-center gap-1">
                                {isExpanded ? (
                                  <ChevronDown className="h-3 w-3" />
                                ) : (
                                  <ChevronRight className="h-3 w-3" />
                                )}
                                {run.runNumber}
                              </span>
                            </td>
                            <td className="py-2.5 pr-3 font-mono text-muted-foreground">
                              {run.commitHash ? (
                                <code className="text-[10px] bg-muted px-1.5 py-0.5 rounded">
                                  {run.commitHash}
                                </code>
                              ) : (
                                <span className="text-muted-foreground/50">-</span>
                              )}
                            </td>
                            <td className="py-2.5 pr-3 font-mono font-bold">
                              {run.score !== null ? run.score.toFixed(3) : "-"}
                            </td>
                            <td className="py-2.5 pr-3 font-mono">
                              {delta !== null ? (
                                <span
                                  className={
                                    delta < 0
                                      ? "text-primary"
                                      : delta > 0
                                      ? "text-destructive"
                                      : "text-muted-foreground"
                                  }
                                >
                                  {delta > 0 ? "+" : ""}
                                  {delta.toFixed(3)}
                                </span>
                              ) : (
                                "-"
                              )}
                            </td>
                            <td className="py-2.5 pr-3">
                              <span
                                className="inline-flex items-center gap-1"
                                style={{ color: statusColors[run.status] }}
                              >
                                <Icon className="h-3.5 w-3.5" />
                                {run.status}
                              </span>
                            </td>
                            <td className="py-2.5 pr-3 max-w-[200px] truncate text-muted-foreground">
                              {run.description}
                            </td>
                            <td className="py-2.5 text-right font-mono text-muted-foreground">
                              {run.duration}s
                            </td>
                          </tr>
                          {isExpanded && run.diff && (
                            <tr>
                              <td colSpan={7} className="pb-3 pt-0">
                                <div className="bg-muted/30 rounded-md p-3 mt-1 border border-border/50">
                                  <pre className="text-[11px] font-mono overflow-x-auto whitespace-pre leading-relaxed">
                                    <code>
                                      {run.diff.split("\n").map((line, i) => (
                                        <span
                                          key={i}
                                          className={
                                            line.startsWith("+")
                                              ? "text-primary"
                                              : line.startsWith("-")
                                              ? "text-destructive"
                                              : line.startsWith("@@")
                                              ? "text-chart-2"
                                              : "text-muted-foreground"
                                          }
                                        >
                                          {line}
                                          {"\n"}
                                        </span>
                                      ))}
                                    </code>
                                  </pre>
                                </div>
                              </td>
                            </tr>
                          )}
                        </tbody>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right panel */}
        <div className="space-y-4">
          {/* Best Score */}
          <Card>
            <CardContent className="p-5 text-center">
              <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider mb-1">
                Current Best
              </p>
              <p className="text-3xl font-mono font-bold text-primary" data-testid="best-score">
                {bestScore.toFixed(3)}
              </p>
              <p className="text-xs text-muted-foreground mt-1 font-mono">
                {experiment.metricName}
              </p>
            </CardContent>
          </Card>

          {/* Improvement */}
          <Card>
            <CardContent className="p-5 text-center">
              <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider mb-1">
                Improvement from Baseline
              </p>
              <p className="text-2xl font-mono font-bold text-primary" data-testid="improvement">
                {improvementPct}%
              </p>
              <p className="text-[10px] text-muted-foreground font-mono">
                {baseline.toFixed(3)} &rarr; {bestScore.toFixed(3)}
              </p>
            </CardContent>
          </Card>

          {/* Current Run Status */}
          {experiment.status === "running" && (
            <Card className="border-primary/20">
              <CardContent className="p-5">
                <div className="flex items-center gap-2 mb-3">
                  <Loader2 className="h-4 w-4 text-primary animate-spin" />
                  <p className="text-xs font-mono font-semibold">AI is thinking...</p>
                </div>
                <div className="bg-muted/50 rounded-md p-3 font-mono text-[11px] text-muted-foreground min-h-[60px]">
                  <motion.span
                    key={aiThoughtIndex}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5 }}
                  >
                    &gt; {aiThoughts[aiThoughtIndex]}
                  </motion.span>
                  <span className="animate-pulse ml-0.5">|</span>
                </div>
              </CardContent>
            </Card>
          )}

          {/* LLM Info */}
          <Card>
            <CardContent className="p-5">
              <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider mb-2">
                LLM Provider
              </p>
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-md bg-primary/10 flex items-center justify-center">
                  <Brain className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="text-xs font-mono font-semibold capitalize">
                    {experiment.llmProvider}
                  </p>
                  <p className="text-[10px] text-muted-foreground font-mono">
                    {experiment.llmProvider === "claude" ? "claude-sonnet-4-20250514" : experiment.llmProvider}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardContent className="p-5 space-y-2">
              <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider mb-2">
                Actions
              </p>
              <Button
                variant="secondary"
                size="sm"
                className="w-full text-xs font-mono justify-start"
                data-testid="pause-btn"
              >
                <Pause className="h-3.5 w-3.5 mr-2" /> Pause
              </Button>
              <Button
                variant="secondary"
                size="sm"
                className="w-full text-xs font-mono justify-start"
                data-testid="stop-btn"
              >
                <Square className="h-3.5 w-3.5 mr-2" /> Stop
              </Button>
              <Button
                variant="secondary"
                size="sm"
                className="w-full text-xs font-mono justify-start"
                data-testid="skip-btn"
              >
                <SkipForward className="h-3.5 w-3.5 mr-2" /> Skip to next
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Bottom: Loop Timeline */}
      {experiment.status === "running" && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="font-mono text-sm">Iteration Loop</CardTitle>
          </CardHeader>
          <CardContent>
            <LoopTimeline step={loopStep} />
          </CardContent>
        </Card>
      )}
    </div>
  );
}

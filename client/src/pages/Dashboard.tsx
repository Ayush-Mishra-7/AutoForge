import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  GitFork,
  FlaskConical,
  Play,
  TrendingUp,
  Plus,
  ArrowRight,
  GitBranch,
  Search,
  Settings,
  RotateCcw,
  CheckCircle,
  XCircle,
  AlertTriangle,
} from "lucide-react";
import type { Repo, Experiment, Run } from "@shared/schema";

function StatCard({
  title,
  value,
  icon: Icon,
  description,
}: {
  title: string;
  value: string | number;
  icon: React.ElementType;
  description: string;
}) {
  return (
    <Card data-testid={`stat-${title.toLowerCase().replace(/\s+/g, "-")}`}>
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider">
              {title}
            </p>
            <p className="text-2xl font-mono font-bold mt-1">{value}</p>
            <p className="text-xs text-muted-foreground mt-1">{description}</p>
          </div>
          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <Icon className="h-5 w-5 text-primary" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function HowItWorksStep({
  step,
  title,
  description,
  icon: Icon,
}: {
  step: number;
  title: string;
  description: string;
  icon: React.ElementType;
}) {
  return (
    <div className="flex flex-col items-center text-center space-y-3">
      <div className="relative">
        <div className="h-14 w-14 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
          <Icon className="h-6 w-6 text-primary" />
        </div>
        <span className="absolute -top-2 -right-2 h-5 w-5 rounded-full bg-primary text-primary-foreground text-[10px] font-mono font-bold flex items-center justify-center">
          {step}
        </span>
      </div>
      <h3 className="font-mono font-semibold text-sm">{title}</h3>
      <p className="text-xs text-muted-foreground leading-relaxed max-w-[180px]">
        {description}
      </p>
    </div>
  );
}

export default function Dashboard() {
  const { data: repos } = useQuery<Repo[]>({ queryKey: ["/api/repos"] });
  const { data: experiments } = useQuery<Experiment[]>({ queryKey: ["/api/experiments"] });
  const { data: runs } = useQuery<Run[]>({ queryKey: ["/api/runs/exp-1"] });

  const eligibleRepos = repos?.filter((r) => r.isEligible).length ?? 0;
  const activeExperiments = experiments?.filter((e) => e.status === "running").length ?? 0;
  const totalRuns = runs?.length ?? 0;
  const keptRuns = runs?.filter((r) => r.status === "keep") ?? [];
  const bestImprovement = keptRuns.length > 0
    ? (((runs?.[0]?.score ?? 0) - (keptRuns[keptRuns.length - 1]?.score ?? 0)) / (runs?.[0]?.score ?? 1) * 100).toFixed(1)
    : "0.0";

  return (
    <div className="p-6 space-y-8 max-w-6xl mx-auto" data-testid="dashboard-page">
      {/* Welcome */}
      <div className="space-y-2">
        <h1 className="text-2xl font-mono font-bold tracking-tight">
          Welcome to AutoForge
        </h1>
        <p className="text-sm text-muted-foreground max-w-2xl leading-relaxed">
          Autonomous AI iteration engine. Connect a GitHub repo with a quantifiable metric,
          and let AI propose changes, run experiments, and keep improvements automatically.
          Inspired by{" "}
          <span className="text-foreground font-medium">Karpathy's autoresearch</span>.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Repos"
          value={repos?.length ?? 0}
          icon={GitFork}
          description={`${eligibleRepos} eligible for iteration`}
        />
        <StatCard
          title="Active Experiments"
          value={activeExperiments}
          icon={FlaskConical}
          description="Currently running"
        />
        <StatCard
          title="Total Runs"
          value={totalRuns}
          icon={Play}
          description={`${keptRuns.length} kept, ${totalRuns - keptRuns.length} discarded/crashed`}
        />
        <StatCard
          title="Best Improvement"
          value={`${bestImprovement}%`}
          icon={TrendingUp}
          description="val_bpb on autoresearch"
        />
      </div>

      {/* How It Works */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="font-mono text-base">How It Works</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 py-4">
            <HowItWorksStep
              step={1}
              title="Connect"
              description="Link a GitHub repository with code you want to optimize"
              icon={GitBranch}
            />
            <HowItWorksStep
              step={2}
              title="Validate"
              description="System checks for a runnable script and quantifiable metric"
              icon={Search}
            />
            <HowItWorksStep
              step={3}
              title="Configure"
              description="Pick the target file, metric, run command, and LLM provider"
              icon={Settings}
            />
            <HowItWorksStep
              step={4}
              title="Iterate"
              description="AI proposes changes, runs code, evaluates, and keeps improvements"
              icon={RotateCcw}
            />
          </div>
        </CardContent>
      </Card>

      {/* Recent Activity + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activity */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="font-mono text-base">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {runs?.slice(-8).reverse().map((run) => (
              <div
                key={run.id}
                className="flex items-center gap-3 p-2.5 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
                data-testid={`activity-run-${run.runNumber}`}
              >
                {run.status === "keep" && <CheckCircle className="h-4 w-4 text-primary shrink-0" />}
                {run.status === "discard" && <XCircle className="h-4 w-4 text-destructive shrink-0" />}
                {run.status === "crash" && <AlertTriangle className="h-4 w-4 text-chart-3 shrink-0" />}
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium truncate">{run.description}</p>
                  <p className="text-[10px] text-muted-foreground font-mono">
                    Run #{run.runNumber} &middot; {run.score !== null ? `Score: ${run.score}` : "Crashed"} &middot; {run.duration}s
                  </p>
                </div>
                <Badge
                  variant={run.status === "keep" ? "default" : "secondary"}
                  className="text-[10px] shrink-0"
                >
                  {run.status}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="font-mono text-base">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Link href="/connect">
              <Button
                className="w-full justify-between font-mono text-xs"
                data-testid="quick-connect-repo"
              >
                <span className="flex items-center gap-2">
                  <Plus className="h-4 w-4" />
                  Connect Repository
                </span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/repos">
              <Button
                variant="secondary"
                className="w-full justify-between font-mono text-xs"
                data-testid="quick-view-repos"
              >
                <span className="flex items-center gap-2">
                  <GitFork className="h-4 w-4" />
                  View Repositories
                </span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            {experiments?.find((e) => e.status === "running") && (
              <Link href={`/experiments/${experiments.find((e) => e.status === "running")!.id}`}>
                <Button
                  variant="secondary"
                  className="w-full justify-between font-mono text-xs"
                  data-testid="quick-view-experiment"
                >
                  <span className="flex items-center gap-2">
                    <FlaskConical className="h-4 w-4" />
                    View Running Experiment
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

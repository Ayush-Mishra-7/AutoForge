import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  GitFork,
  Star,
  CheckCircle,
  XCircle,
  Plus,
  ArrowRight,
  FlaskConical,
  ExternalLink,
} from "lucide-react";
import type { Repo, Experiment } from "@shared/schema";

export default function Repos() {
  const { data: repos, isLoading } = useQuery<Repo[]>({ queryKey: ["/api/repos"] });
  const { data: experiments } = useQuery<Experiment[]>({ queryKey: ["/api/experiments"] });

  const getExperimentsForRepo = (repoId: string) =>
    experiments?.filter((e) => e.repoId === repoId) ?? [];

  if (isLoading) {
    return (
      <div className="p-6 space-y-4 max-w-6xl mx-auto">
        <div className="h-8 w-48 bg-muted animate-pulse rounded" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-48 bg-muted animate-pulse rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-w-6xl mx-auto" data-testid="repos-page">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-mono font-bold tracking-tight">Repositories</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {repos?.length ?? 0} connected &middot;{" "}
            {repos?.filter((r) => r.isEligible).length ?? 0} eligible for iteration
          </p>
        </div>
        <Link href="/connect">
          <Button className="font-mono text-xs" data-testid="connect-repo-btn">
            <Plus className="h-4 w-4 mr-2" />
            Connect New Repository
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {repos?.map((repo) => {
          const repoExperiments = getExperimentsForRepo(repo.id);
          const hasRunning = repoExperiments.some((e) => e.status === "running");

          return (
            <Card
              key={repo.id}
              className="hover:border-primary/30 transition-colors"
              data-testid={`repo-card-${repo.id}`}
            >
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="h-9 w-9 rounded-lg bg-muted flex items-center justify-center">
                      <GitFork className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div>
                      <h3 className="font-mono font-semibold text-sm">{repo.fullName}</h3>
                      <div className="flex items-center gap-2 mt-0.5">
                        {repo.language && (
                          <span className="text-[10px] text-muted-foreground font-mono">
                            {repo.language}
                          </span>
                        )}
                        <span className="flex items-center gap-0.5 text-[10px] text-muted-foreground">
                          <Star className="h-2.5 w-2.5" />
                          {(repo.stars ?? 0).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                  <Badge
                    variant={repo.isEligible ? "default" : "secondary"}
                    className="text-[10px] shrink-0"
                  >
                    {repo.isEligible ? (
                      <span className="flex items-center gap-1">
                        <CheckCircle className="h-3 w-3" /> Eligible
                      </span>
                    ) : (
                      <span className="flex items-center gap-1">
                        <XCircle className="h-3 w-3" /> Not Eligible
                      </span>
                    )}
                  </Badge>
                </div>

                <p className="text-xs text-muted-foreground leading-relaxed mb-3 line-clamp-2">
                  {repo.description}
                </p>

                {!repo.isEligible && (
                  <div className="p-2.5 rounded-md bg-destructive/5 border border-destructive/10 mb-3">
                    <p className="text-[11px] text-destructive/80">
                      {repo.eligibilityReason}
                    </p>
                  </div>
                )}

                {repo.isEligible && repoExperiments.length > 0 && (
                  <div className="space-y-1.5 mb-3">
                    {repoExperiments.map((exp) => (
                      <Link
                        key={exp.id}
                        href={`/experiments/${exp.id}`}
                        className="flex items-center gap-2 p-2 rounded-md bg-muted/50 hover:bg-muted transition-colors no-underline"
                      >
                        <FlaskConical className="h-3.5 w-3.5 text-primary" />
                        <span className="text-xs font-medium flex-1 truncate">{exp.name}</span>
                        <Badge
                          variant="secondary"
                          className={`text-[10px] ${hasRunning && exp.status === "running" ? "bg-primary/20 text-primary" : ""}`}
                        >
                          {exp.status}
                        </Badge>
                      </Link>
                    ))}
                  </div>
                )}

                <div className="flex items-center gap-2">
                  {repo.isEligible && (
                    <Link href={`/configure/${repo.id}`}>
                      <Button
                        size="sm"
                        variant="default"
                        className="text-xs font-mono"
                        data-testid={`configure-${repo.id}`}
                      >
                        Configure Experiment
                        <ArrowRight className="h-3.5 w-3.5 ml-1" />
                      </Button>
                    </Link>
                  )}
                  <a
                    href={repo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button size="sm" variant="ghost" className="text-xs">
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Button>
                  </a>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

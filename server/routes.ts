import type { Express } from "express";
import { type Server } from "http";
import { storage } from "./storage";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // --- Repos ---
  app.get("/api/repos", async (_req, res) => {
    const repos = await storage.getRepos();
    res.json(repos);
  });

  app.get("/api/repos/:id", async (req, res) => {
    const repo = await storage.getRepo(req.params.id);
    if (!repo) return res.status(404).json({ message: "Repo not found" });
    res.json(repo);
  });

  app.post("/api/repos/validate", async (req, res) => {
    const { url } = req.body;
    if (!url || typeof url !== "string") {
      return res.status(400).json({ message: "URL is required" });
    }

    // Simulate validation based on URL patterns
    const urlLower = url.toLowerCase();

    // Check if it looks like a GitHub URL
    const match = urlLower.match(/github\.com\/([^/]+)\/([^/]+)/);
    if (!match) {
      return res.json({
        eligible: false,
        repoName: "unknown",
        fullName: "unknown/unknown",
        checks: {
          hasRunnableScript: false,
          hasQuantifiableMetric: false,
          hasModifiableTarget: false,
          reasonableSize: false,
          appropriateForIteration: false,
        },
        reason: "Invalid GitHub URL. Please provide a URL in the format: https://github.com/owner/repo",
      });
    }

    const owner = match[1];
    const repoName = match[2].replace(/\.git$/, "");
    const fullName = `${owner}/${repoName}`;

    // Check if already connected
    const existingRepos = await storage.getRepos();
    const existing = existingRepos.find(r => r.fullName.toLowerCase() === fullName.toLowerCase());
    if (existing) {
      return res.json({
        eligible: existing.isEligible,
        repoId: existing.id,
        repoName: existing.name,
        fullName: existing.fullName,
        alreadyConnected: true,
        checks: {
          hasRunnableScript: existing.isEligible,
          hasQuantifiableMetric: existing.isEligible,
          hasModifiableTarget: existing.isEligible,
          reasonableSize: true,
          appropriateForIteration: existing.isEligible,
        },
        reason: existing.eligibilityReason,
      });
    }

    // Simulate analysis for unknown repos — mostly succeed for Python ML-looking repos
    const isPythonML = urlLower.includes("train") || urlLower.includes("model") ||
                       urlLower.includes("optim") || urlLower.includes("experiment") ||
                       urlLower.includes("ml") || urlLower.includes("nn");
    const isLargeProject = urlLower.includes("react") || urlLower.includes("vue") ||
                           urlLower.includes("angular") || urlLower.includes("linux") ||
                           urlLower.includes("kernel");
    const isStatic = urlLower.includes("portfolio") || urlLower.includes("blog") ||
                     urlLower.includes("landing") || urlLower.includes("static");

    let eligible = true;
    let reason = "Repository appears suitable for autonomous optimization.";
    const checks = {
      hasRunnableScript: true,
      hasQuantifiableMetric: true,
      hasModifiableTarget: true,
      reasonableSize: true,
      appropriateForIteration: true,
    };

    if (isLargeProject) {
      eligible = false;
      reason = "Repository is too large and complex for autonomous iteration. No single quantifiable metric detected.";
      checks.hasQuantifiableMetric = false;
      checks.reasonableSize = false;
      checks.appropriateForIteration = false;
    } else if (isStatic) {
      eligible = false;
      reason = "Static website with no runnable script or quantifiable metric.";
      checks.hasRunnableScript = false;
      checks.hasQuantifiableMetric = false;
      checks.appropriateForIteration = false;
    } else if (!isPythonML) {
      // For generic repos, give a moderate success
      eligible = true;
      reason = "Repository structure looks compatible. Detected potential optimization targets.";
    }

    // If eligible, create the repo
    if (eligible) {
      const newRepo = await storage.createRepo({
        name: repoName,
        fullName,
        owner,
        description: `Auto-detected repository from ${fullName}`,
        language: isPythonML ? "Python" : "Unknown",
        stars: Math.floor(Math.random() * 500),
        url,
        isEligible: true,
        eligibilityReason: reason,
        connectedAt: new Date().toISOString(),
      });
      return res.json({
        eligible: true,
        repoId: newRepo.id,
        repoName: newRepo.name,
        fullName: newRepo.fullName,
        checks,
        reason,
      });
    }

    return res.json({
      eligible: false,
      repoName,
      fullName,
      checks,
      reason,
    });
  });

  // --- Experiments ---
  app.get("/api/experiments", async (req, res) => {
    const repoId = req.query.repoId as string | undefined;
    const experiments = await storage.getExperiments(repoId);
    res.json(experiments);
  });

  app.get("/api/experiments/:id", async (req, res) => {
    const experiment = await storage.getExperiment(req.params.id);
    if (!experiment) return res.status(404).json({ message: "Experiment not found" });
    const runs = await storage.getRuns(experiment.id);
    res.json({ ...experiment, runs });
  });

  app.post("/api/experiments", async (req, res) => {
    const experiment = await storage.createExperiment(req.body);
    res.status(201).json(experiment);
  });

  // --- Runs ---
  app.get("/api/runs/:experimentId", async (req, res) => {
    const runs = await storage.getRuns(req.params.experimentId);
    res.json(runs);
  });

  return httpServer;
}

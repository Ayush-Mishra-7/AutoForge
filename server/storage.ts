import {
  type User, type InsertUser,
  type Repo, type InsertRepo,
  type Experiment, type InsertExperiment,
  type Run, type InsertRun,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  getRepos(): Promise<Repo[]>;
  getRepo(id: string): Promise<Repo | undefined>;
  createRepo(repo: InsertRepo): Promise<Repo>;

  getExperiments(repoId?: string): Promise<Experiment[]>;
  getExperiment(id: string): Promise<Experiment | undefined>;
  createExperiment(experiment: InsertExperiment): Promise<Experiment>;

  getRuns(experimentId: string): Promise<Run[]>;
  getRun(id: string): Promise<Run | undefined>;
  createRun(run: InsertRun): Promise<Run>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private repos: Map<string, Repo>;
  private experiments: Map<string, Experiment>;
  private runs: Map<string, Run>;

  constructor() {
    this.users = new Map();
    this.repos = new Map();
    this.experiments = new Map();
    this.runs = new Map();
    this.seed();
  }

  private seed() {
    // --- Repos ---
    const repo1: Repo = {
      id: "repo-1",
      name: "autoresearch",
      fullName: "karpathy/autoresearch",
      owner: "karpathy",
      description: "Autonomous research agent that iteratively improves a neural network training script by proposing modifications, evaluating them, and keeping improvements.",
      language: "Python",
      stars: 12400,
      url: "https://github.com/karpathy/autoresearch",
      isEligible: true,
      eligibilityReason: "Has train.py with val_bpb metric output. Clean structure suitable for iterative optimization.",
      connectedAt: "2026-03-10T08:30:00Z",
    };
    const repo2: Repo = {
      id: "repo-2",
      name: "nano-gpt-experiment",
      fullName: "user/nano-gpt-experiment",
      owner: "user",
      description: "A minimal GPT implementation for experimenting with transformer architectures and training techniques.",
      language: "Python",
      stars: 342,
      url: "https://github.com/user/nano-gpt-experiment",
      isEligible: true,
      eligibilityReason: "Has train.py with loss metric. Single file modification target. Well-suited for autonomous optimization.",
      connectedAt: "2026-03-12T14:15:00Z",
    };
    const repo3: Repo = {
      id: "repo-3",
      name: "chip-design-optimizer",
      fullName: "user/chip-design-optimizer",
      owner: "user",
      description: "Optimizes chip floorplan layouts using simulated annealing with timing and area constraints.",
      language: "Python",
      stars: 87,
      url: "https://github.com/user/chip-design-optimizer",
      isEligible: true,
      eligibilityReason: "Has simulate.py with timing_score metric. Clear optimization target with quantifiable output.",
      connectedAt: "2026-03-14T09:45:00Z",
    };
    const repo4: Repo = {
      id: "repo-4",
      name: "react",
      fullName: "facebook/react",
      owner: "facebook",
      description: "The library for web and native user interfaces.",
      language: "JavaScript",
      stars: 228000,
      url: "https://github.com/facebook/react",
      isEligible: false,
      eligibilityReason: "Library/framework with no single quantifiable metric. Too large and complex for autonomous iteration. No clear optimization target.",
      connectedAt: "2026-03-15T11:00:00Z",
    };
    const repo5: Repo = {
      id: "repo-5",
      name: "linux",
      fullName: "torvalds/linux",
      owner: "torvalds",
      description: "Linux kernel source tree.",
      language: "C",
      stars: 182000,
      url: "https://github.com/torvalds/linux",
      isEligible: false,
      eligibilityReason: "OS kernel — far too large and complex. No single runnable script or quantifiable metric. Modifications could be dangerous.",
      connectedAt: "2026-03-15T11:30:00Z",
    };
    const repo6: Repo = {
      id: "repo-6",
      name: "my-portfolio",
      fullName: "user/my-portfolio",
      owner: "user",
      description: "Personal portfolio website built with HTML, CSS, and JavaScript.",
      language: "HTML",
      stars: 3,
      url: "https://github.com/user/my-portfolio",
      isEligible: false,
      eligibilityReason: "Static website with no runnable script, no quantifiable metric, and no optimization target. Not suitable for iterative improvement.",
      connectedAt: "2026-03-16T16:00:00Z",
    };

    [repo1, repo2, repo3, repo4, repo5, repo6].forEach(r => this.repos.set(r.id, r));

    // --- Experiment for autoresearch ---
    const exp1: Experiment = {
      id: "exp-1",
      repoId: "repo-1",
      name: "Optimize val_bpb on autoresearch",
      status: "running",
      metricName: "val_bpb",
      metricDirection: "lower",
      targetFile: "train.py",
      runCommand: "python train.py",
      timeBudgetMinutes: 10,
      llmProvider: "claude",
      totalRuns: 15,
      bestScore: 0.951,
      createdAt: "2026-03-10T09:00:00Z",
    };
    this.experiments.set(exp1.id, exp1);

    // --- 15 mock runs showing progression ---
    const mockRuns: Run[] = [
      {
        id: "run-1", experimentId: "exp-1", runNumber: 1, status: "keep",
        score: 0.993, previousScore: 0.997,
        description: "Adjusted learning rate warmup schedule from 200 to 500 steps",
        diff: `--- a/train.py\n+++ b/train.py\n@@ -42,7 +42,7 @@\n-warmup_steps = 200\n+warmup_steps = 500\n # Linear warmup then cosine decay`,
        duration: 145, memoryMb: 2048, commitHash: "a1b2c3d", createdAt: "2026-03-10T09:12:00Z",
      },
      {
        id: "run-2", experimentId: "exp-1", runNumber: 2, status: "keep",
        score: 0.988, previousScore: 0.993,
        description: "Increased embedding dimension from 384 to 512",
        diff: `--- a/train.py\n+++ b/train.py\n@@ -18,7 +18,7 @@\n-n_embd = 384\n+n_embd = 512\n n_head = 6`,
        duration: 198, memoryMb: 2560, commitHash: "e4f5g6h", createdAt: "2026-03-10T09:16:00Z",
      },
      {
        id: "run-3", experimentId: "exp-1", runNumber: 3, status: "discard",
        score: 0.995, previousScore: 0.988,
        description: "Tried replacing GELU with SiLU activation function",
        diff: `--- a/train.py\n+++ b/train.py\n@@ -67,7 +67,7 @@\n-self.act = nn.GELU()\n+self.act = nn.SiLU()`,
        duration: 152, memoryMb: 2560, commitHash: "i7j8k9l", createdAt: "2026-03-10T09:20:00Z",
      },
      {
        id: "run-4", experimentId: "exp-1", runNumber: 4, status: "keep",
        score: 0.982, previousScore: 0.988,
        description: "Added gradient clipping at max_norm=1.0",
        diff: `--- a/train.py\n+++ b/train.py\n@@ -130,6 +130,7 @@\n loss.backward()\n+torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=1.0)\n optimizer.step()`,
        duration: 155, memoryMb: 2560, commitHash: "m0n1o2p", createdAt: "2026-03-10T09:25:00Z",
      },
      {
        id: "run-5", experimentId: "exp-1", runNumber: 5, status: "discard",
        score: 0.984, previousScore: 0.982,
        description: "Experimented with dropout rate increase from 0.1 to 0.2",
        diff: `--- a/train.py\n+++ b/train.py\n@@ -22,7 +22,7 @@\n-dropout = 0.1\n+dropout = 0.2`,
        duration: 160, memoryMb: 2560, commitHash: "q3r4s5t", createdAt: "2026-03-10T09:30:00Z",
      },
      {
        id: "run-6", experimentId: "exp-1", runNumber: 6, status: "keep",
        score: 0.978, previousScore: 0.982,
        description: "Switched to cosine annealing with warm restarts",
        diff: `--- a/train.py\n+++ b/train.py\n@@ -95,7 +95,8 @@\n-scheduler = CosineAnnealingLR(optimizer, T_max=max_iters)\n+scheduler = CosineAnnealingWarmRestarts(\n+    optimizer, T_0=1000, T_mult=2, eta_min=1e-5)`,
        duration: 170, memoryMb: 2560, commitHash: "u6v7w8x", createdAt: "2026-03-10T09:35:00Z",
      },
      {
        id: "run-7", experimentId: "exp-1", runNumber: 7, status: "crash",
        score: null, previousScore: 0.978,
        description: "Attempted to add flash attention — import error on current PyTorch version",
        diff: `--- a/train.py\n+++ b/train.py\n@@ -5,6 +5,7 @@\n+from flash_attn import flash_attn_func\n import torch`,
        duration: 12, memoryMb: 512, commitHash: null, createdAt: "2026-03-10T09:37:00Z",
      },
      {
        id: "run-8", experimentId: "exp-1", runNumber: 8, status: "keep",
        score: 0.974, previousScore: 0.978,
        description: "Increased number of attention heads from 6 to 8",
        diff: `--- a/train.py\n+++ b/train.py\n@@ -19,7 +19,7 @@\n-n_head = 6\n+n_head = 8`,
        duration: 185, memoryMb: 2680, commitHash: "y9z0a1b", createdAt: "2026-03-10T09:42:00Z",
      },
      {
        id: "run-9", experimentId: "exp-1", runNumber: 9, status: "discard",
        score: 0.976, previousScore: 0.974,
        description: "Tried weight decay reduction from 0.1 to 0.01",
        diff: `--- a/train.py\n+++ b/train.py\n@@ -88,7 +88,7 @@\n-weight_decay = 0.1\n+weight_decay = 0.01`,
        duration: 178, memoryMb: 2680, commitHash: "c2d3e4f", createdAt: "2026-03-10T09:47:00Z",
      },
      {
        id: "run-10", experimentId: "exp-1", runNumber: 10, status: "keep",
        score: 0.969, previousScore: 0.974,
        description: "Added RMSNorm pre-normalization instead of LayerNorm",
        diff: `--- a/train.py\n+++ b/train.py\n@@ -55,7 +55,12 @@\n-self.ln1 = nn.LayerNorm(n_embd)\n+class RMSNorm(nn.Module):\n+    def __init__(self, dim, eps=1e-6):\n+        super().__init__()\n+        self.weight = nn.Parameter(torch.ones(dim))\n+        self.eps = eps\n+    def forward(self, x):\n+        return x * torch.rsqrt(x.pow(2).mean(-1, keepdim=True) + self.eps) * self.weight\n+self.ln1 = RMSNorm(n_embd)`,
        duration: 192, memoryMb: 2700, commitHash: "g5h6i7j", createdAt: "2026-03-10T09:52:00Z",
      },
      {
        id: "run-11", experimentId: "exp-1", runNumber: 11, status: "keep",
        score: 0.965, previousScore: 0.969,
        description: "Extended context length from 256 to 512 tokens",
        diff: `--- a/train.py\n+++ b/train.py\n@@ -16,7 +16,7 @@\n-block_size = 256\n+block_size = 512`,
        duration: 245, memoryMb: 3200, commitHash: "k8l9m0n", createdAt: "2026-03-10T09:58:00Z",
      },
      {
        id: "run-12", experimentId: "exp-1", runNumber: 12, status: "discard",
        score: 0.967, previousScore: 0.965,
        description: "Tried adding rotary position embeddings (RoPE) — marginal regression",
        diff: `--- a/train.py\n+++ b/train.py\n@@ -60,6 +60,15 @@\n+def apply_rotary_emb(x, cos, sin):\n+    x1, x2 = x[..., :x.shape[-1]//2], x[..., x.shape[-1]//2:]\n+    return torch.cat([x1*cos - x2*sin, x2*cos + x1*sin], dim=-1)`,
        duration: 210, memoryMb: 3200, commitHash: "o1p2q3r", createdAt: "2026-03-10T10:03:00Z",
      },
      {
        id: "run-13", experimentId: "exp-1", runNumber: 13, status: "keep",
        score: 0.959, previousScore: 0.965,
        description: "Implemented KV-cache for more efficient inference during evaluation",
        diff: `--- a/train.py\n+++ b/train.py\n@@ -72,8 +72,14 @@\n def forward(self, x):\n-    B, T, C = x.size()\n-    k = self.key(x)\n-    q = self.query(x)\n-    v = self.value(x)\n+    B, T, C = x.size()\n+    q, k, v = self.query(x), self.key(x), self.value(x)\n+    if hasattr(self, '_kv_cache') and self._kv_cache is not None:\n+        k = torch.cat([self._kv_cache[0], k], dim=1)\n+        v = torch.cat([self._kv_cache[1], v], dim=1)\n+    if self.training:\n+        self._kv_cache = None\n+    else:\n+        self._kv_cache = (k.detach(), v.detach())`,
        duration: 230, memoryMb: 3400, commitHash: "s4t5u6v", createdAt: "2026-03-10T10:08:00Z",
      },
      {
        id: "run-14", experimentId: "exp-1", runNumber: 14, status: "keep",
        score: 0.955, previousScore: 0.959,
        description: "Fine-tuned batch size from 64 to 48 with accumulation steps=2",
        diff: `--- a/train.py\n+++ b/train.py\n@@ -24,8 +24,9 @@\n-batch_size = 64\n+batch_size = 48\n+gradient_accumulation_steps = 2\n # effective batch size remains similar`,
        duration: 195, memoryMb: 2900, commitHash: "w7x8y9z", createdAt: "2026-03-10T10:14:00Z",
      },
      {
        id: "run-15", experimentId: "exp-1", runNumber: 15, status: "keep",
        score: 0.951, previousScore: 0.955,
        description: "Applied μP (maximal update parameterization) scaling to learning rates",
        diff: `--- a/train.py\n+++ b/train.py\n@@ -85,7 +85,12 @@\n-learning_rate = 3e-4\n+# μP scaling: scale lr by 1/width for hidden layers\n+base_lr = 3e-4\n+mup_scale = 384 / n_embd  # reference width / actual width\n+param_groups = [\n+    {'params': embed_params, 'lr': base_lr},\n+    {'params': hidden_params, 'lr': base_lr * mup_scale},\n+    {'params': output_params, 'lr': base_lr * mup_scale},\n+]`,
        duration: 200, memoryMb: 2900, commitHash: "a0b1c2d", createdAt: "2026-03-10T10:20:00Z",
      },
    ];

    mockRuns.forEach(r => this.runs.set(r.id, r));
  }

  // --- Users ---
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(u => u.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // --- Repos ---
  async getRepos(): Promise<Repo[]> {
    return Array.from(this.repos.values());
  }

  async getRepo(id: string): Promise<Repo | undefined> {
    return this.repos.get(id);
  }

  async createRepo(insertRepo: InsertRepo): Promise<Repo> {
    const id = randomUUID();
    const repo: Repo = {
      id,
      name: insertRepo.name,
      fullName: insertRepo.fullName,
      owner: insertRepo.owner,
      description: insertRepo.description ?? null,
      language: insertRepo.language ?? null,
      stars: insertRepo.stars ?? null,
      url: insertRepo.url,
      isEligible: insertRepo.isEligible ?? null,
      eligibilityReason: insertRepo.eligibilityReason ?? null,
      connectedAt: insertRepo.connectedAt ?? null,
    };
    this.repos.set(id, repo);
    return repo;
  }

  // --- Experiments ---
  async getExperiments(repoId?: string): Promise<Experiment[]> {
    const all = Array.from(this.experiments.values());
    if (repoId) return all.filter(e => e.repoId === repoId);
    return all;
  }

  async getExperiment(id: string): Promise<Experiment | undefined> {
    return this.experiments.get(id);
  }

  async createExperiment(insertExperiment: InsertExperiment): Promise<Experiment> {
    const id = randomUUID();
    const experiment: Experiment = {
      id,
      repoId: insertExperiment.repoId,
      name: insertExperiment.name,
      status: insertExperiment.status ?? "configured",
      metricName: insertExperiment.metricName,
      metricDirection: insertExperiment.metricDirection ?? "lower",
      targetFile: insertExperiment.targetFile,
      runCommand: insertExperiment.runCommand,
      timeBudgetMinutes: insertExperiment.timeBudgetMinutes ?? null,
      llmProvider: insertExperiment.llmProvider ?? "claude",
      totalRuns: insertExperiment.totalRuns ?? null,
      bestScore: insertExperiment.bestScore ?? null,
      createdAt: insertExperiment.createdAt ?? null,
    };
    this.experiments.set(id, experiment);
    return experiment;
  }

  // --- Runs ---
  async getRuns(experimentId: string): Promise<Run[]> {
    return Array.from(this.runs.values())
      .filter(r => r.experimentId === experimentId)
      .sort((a, b) => a.runNumber - b.runNumber);
  }

  async getRun(id: string): Promise<Run | undefined> {
    return this.runs.get(id);
  }

  async createRun(insertRun: InsertRun): Promise<Run> {
    const id = randomUUID();
    const run: Run = {
      id,
      experimentId: insertRun.experimentId,
      runNumber: insertRun.runNumber,
      status: insertRun.status,
      score: insertRun.score ?? null,
      previousScore: insertRun.previousScore ?? null,
      description: insertRun.description ?? null,
      diff: insertRun.diff ?? null,
      duration: insertRun.duration ?? null,
      memoryMb: insertRun.memoryMb ?? null,
      commitHash: insertRun.commitHash ?? null,
      createdAt: insertRun.createdAt ?? null,
    };
    this.runs.set(id, run);
    return run;
  }
}

export const storage = new MemStorage();

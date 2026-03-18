import { Switch, Route, Router } from "wouter";
import { useHashLocation } from "wouter/use-hash-location";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { PerplexityAttribution } from "@/components/PerplexityAttribution";
import Dashboard from "@/pages/Dashboard";
import Repos from "@/pages/Repos";
import ConnectRepo from "@/pages/ConnectRepo";
import ConfigureExperiment from "@/pages/ConfigureExperiment";
import ExperimentDashboard from "@/pages/ExperimentDashboard";
import NotFound from "@/pages/not-found";
import { useEffect } from "react";

function AppRouter() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/repos" component={Repos} />
      <Route path="/repos/:id" component={Repos} />
      <Route path="/connect" component={ConnectRepo} />
      <Route path="/configure/:repoId" component={ConfigureExperiment} />
      <Route path="/experiments/:id" component={ExperimentDashboard} />
      <Route component={NotFound} />
    </Switch>
  );
}

function AppLayout() {
  useEffect(() => {
    document.documentElement.classList.add("dark");
  }, []);

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-12 items-center gap-2 border-b px-4">
          <SidebarTrigger data-testid="sidebar-trigger" />
        </header>
        <div className="flex-1 overflow-auto">
          <AppRouter />
          <PerplexityAttribution />
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router hook={useHashLocation}>
          <AppLayout />
        </Router>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

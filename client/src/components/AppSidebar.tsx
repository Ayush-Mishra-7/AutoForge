import { Link, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
} from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";
import {
  LayoutDashboard,
  GitFork,
  Plus,
  FlaskConical,
  Moon,
  Sun,
  Monitor,
} from "lucide-react";
import { useState, useEffect } from "react";
import type { Experiment } from "@shared/schema";

function ForgeLogo() {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
    >
      <rect width="28" height="28" rx="6" className="fill-primary" />
      <path
        d="M7 20L14 6L21 20H7Z"
        stroke="currentColor"
        strokeWidth="1.5"
        fill="none"
        className="stroke-primary-foreground"
      />
      <circle cx="14" cy="15" r="2" className="fill-primary-foreground" />
      <path
        d="M10 18H18"
        stroke="currentColor"
        strokeWidth="1"
        className="stroke-primary-foreground"
        strokeDasharray="2 1"
      />
      <path
        d="M11 20H17"
        stroke="currentColor"
        strokeWidth="1"
        className="stroke-primary-foreground"
        strokeDasharray="2 1"
      />
    </svg>
  );
}

const navItems = [
  { label: "Dashboard", path: "/", icon: LayoutDashboard },
  { label: "Repositories", path: "/repos", icon: GitFork },
  { label: "Connect Repo", path: "/connect", icon: Plus },
];

export function AppSidebar() {
  const [location] = useLocation();
  const [isDark, setIsDark] = useState(true);

  const { data: experiments } = useQuery<Experiment[]>({
    queryKey: ["/api/experiments"],
  });

  const activeExperiments = experiments?.filter(e => e.status === "running") ?? [];

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDark]);

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <Link href="/" className="flex items-center gap-3 no-underline">
          <ForgeLogo />
          <div>
            <h1 className="font-mono text-base font-bold text-sidebar-foreground tracking-tight">
              AutoForge
            </h1>
            <p className="text-[10px] text-muted-foreground font-mono tracking-wider uppercase">
              AI Iteration Engine
            </p>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarSeparator />

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="font-mono text-[11px] uppercase tracking-wider">
            Navigation
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.path}>
                  <SidebarMenuButton
                    asChild
                    isActive={
                      item.path === "/"
                        ? location === "/"
                        : location.startsWith(item.path)
                    }
                    data-testid={`nav-${item.label.toLowerCase().replace(/\s+/g, "-")}`}
                  >
                    <Link href={item.path}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.label}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {activeExperiments.length > 0 && (
          <>
            <SidebarSeparator />
            <SidebarGroup>
              <SidebarGroupLabel className="font-mono text-[11px] uppercase tracking-wider">
                Active Experiments
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {activeExperiments.map((exp) => (
                    <SidebarMenuItem key={exp.id}>
                      <SidebarMenuButton
                        asChild
                        isActive={location === `/experiments/${exp.id}`}
                        data-testid={`experiment-${exp.id}`}
                      >
                        <Link href={`/experiments/${exp.id}`}>
                          <FlaskConical className="h-4 w-4" />
                          <span className="truncate text-xs">{exp.name}</span>
                          <Badge
                            variant="secondary"
                            className="ml-auto text-[10px] px-1.5 py-0 bg-primary/20 text-primary border-0"
                          >
                            Live
                          </Badge>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </>
        )}
      </SidebarContent>

      <SidebarSeparator />

      <SidebarFooter className="p-3 space-y-3">
        <button
          onClick={() => setIsDark(!isDark)}
          className="flex items-center gap-2 w-full px-2 py-1.5 rounded-md text-xs text-muted-foreground hover:text-sidebar-foreground hover:bg-sidebar-accent transition-colors"
          data-testid="theme-toggle"
        >
          {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          <span>{isDark ? "Light Mode" : "Dark Mode"}</span>
        </button>
        <div className="flex items-center gap-1.5 px-2 py-1.5 rounded-md bg-muted/50">
          <Monitor className="h-3 w-3 text-muted-foreground" />
          <span className="text-[10px] text-muted-foreground font-mono">
            Desktop App Coming Soon
          </span>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}

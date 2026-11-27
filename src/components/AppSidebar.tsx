"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import {
  Calculator,
  Car,
  FileText,
  LayoutDashboard,
  Leaf,
  Moon,
  Recycle,
  ShoppingBag,
  Sun,
} from "lucide-react";
import { Button } from "@/components/ui/button";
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
  useSidebar,
} from "@/components/ui/sidebar";

const workspaceItems = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Home Energy Calculator",
    url: "/calculator",
    icon: Calculator,
  },
  {
    title: "Reports & Export",
    url: "/reports",
    icon: FileText,
  },
];

const upcomingCategories = [
  {
    title: "Transport",
    phase: "Phase 2",
    icon: Car,
  },
  {
    title: "Food & Shopping",
    phase: "Phase 3",
    icon: ShoppingBag,
  },
  {
    title: "Waste & Recycling",
    phase: "Phase 4",
    icon: Recycle,
  },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();

  const toggleTheme = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  };

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-b border-sidebar-border px-4 py-3.5">
        <Link
          href="/"
          className="flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md"
        >
          <div className="size-8 bg-primary rounded-lg flex items-center justify-center shrink-0">
            <Leaf className="size-4 text-primary-foreground" aria-hidden="true" />
          </div>
          {state === "expanded" && (
            <span className="font-display text-lg font-bold tracking-tight text-sidebar-foreground whitespace-nowrap">
              EcoTrack
            </span>
          )}
        </Link>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Household MVP</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {workspaceItems.map((item) => {
                const IconComponent = item.icon;
                const active =
                  pathname === item.url ||
                  (item.url !== "/" && pathname.startsWith(`${item.url}/`));

                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      isActive={active}
                      tooltip={item.title}
                    >
                      <Link
                        href={item.url}
                        aria-current={active ? "page" : undefined}
                        className="flex items-center gap-3 w-full"
                      >
                        <IconComponent className="size-4" aria-hidden="true" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Upcoming Categories</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {upcomingCategories.map((item) => {
                const IconComponent = item.icon;
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      disabled
                      aria-disabled="true"
                      tooltip={`${item.title} (${item.phase} — Coming Soon)`}
                      className="opacity-55 cursor-not-allowed"
                    >
                      <IconComponent className="size-4" aria-hidden="true" />
                      <span className="flex-1 truncate">{item.title}</span>
                      {state === "expanded" && (
                        <span className="text-[11px] font-mono text-muted-foreground">
                          {item.phase}
                        </span>
                      )}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-3">
        <Button
          variant="ghost"
          size={state === "expanded" ? "sm" : "icon"}
          onClick={toggleTheme}
          aria-label="Toggle light or dark color theme"
          className={
            state === "expanded"
              ? "w-full justify-start gap-2.5 text-sidebar-foreground"
              : "mx-auto text-sidebar-foreground"
          }
        >
          <Sun className="size-4 hidden dark:block" aria-hidden="true" />
          <Moon className="size-4 block dark:hidden" aria-hidden="true" />
          {state === "expanded" && <span>Switch Theme</span>}
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
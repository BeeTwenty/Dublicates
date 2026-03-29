"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useVaultStore } from "@/lib/store";
import {
  LayoutDashboard,
  Upload,
  Copy,
  GitCompareArrows,
  KeyRound,
  Globe,
  AlertTriangle,
  Download,
  Shield,
} from "lucide-react";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/import", label: "Import", icon: Upload },
  { href: "/review/exact-duplicates", label: "Exact Duplicates", icon: Copy },
  { href: "/review/near-duplicates", label: "Near Duplicates", icon: GitCompareArrows },
  { href: "/review/reused-passwords", label: "Reused Passwords", icon: KeyRound },
  { href: "/review/by-website", label: "By Website", icon: Globe },
  { href: "/review/incomplete", label: "Incomplete", icon: AlertTriangle },
  { href: "/export", label: "Export", icon: Download },
];

export function Sidebar() {
  const pathname = usePathname();
  const analysis = useVaultStore((s) => s.analysis);

  const counts: Record<string, number> = {};
  if (analysis) {
    counts["/review/exact-duplicates"] = analysis.exactDuplicates.length;
    counts["/review/near-duplicates"] = analysis.nearDuplicates.length;
    counts["/review/reused-passwords"] = analysis.reusedPasswords.length;
    counts["/review/by-website"] = analysis.websiteGroups.length;
    counts["/review/incomplete"] = analysis.incompleteEntries.length;
  }

  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-64 flex-col border-r border-[hsl(var(--border))] bg-[hsl(var(--card))]">
      <div className="flex h-16 items-center gap-2 border-b border-[hsl(var(--border))] px-6">
        <Shield className="h-6 w-6 text-[hsl(var(--primary))]" />
        <Link href="/" className="text-lg font-bold tracking-tight">
          Vault Review
        </Link>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname?.startsWith(item.href + "/");
          const count = counts[item.href];
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-[hsl(var(--primary))]/10 text-[hsl(var(--primary))]"
                  : "text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--accent))] hover:text-[hsl(var(--foreground))]"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="flex-1">{item.label}</span>
              {count !== undefined && count > 0 && (
                <span className={cn(
                  "ml-auto flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-[10px] font-bold",
                  isActive
                    ? "bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]"
                    : "bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))]"
                )}>
                  {count}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-[hsl(var(--border))] p-4">
        <div className="rounded-lg bg-[hsl(var(--muted))]/50 p-3">
          <p className="text-xs font-medium text-[hsl(var(--muted-foreground))]">
            🔒 All data stays on your machine.
          </p>
          <p className="mt-1 text-[10px] text-[hsl(var(--muted-foreground))]/70">
            Nothing is sent to external servers.
          </p>
        </div>
      </div>
    </aside>
  );
}

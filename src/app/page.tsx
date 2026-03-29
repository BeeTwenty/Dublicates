"use client";

import Link from "next/link";
import { Shield, Upload, Search, Download, Lock, Eye, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const features = [
  {
    icon: Upload,
    title: "Import from Anywhere",
    description: "Supports Bitwarden, Chrome, 1Password CSV exports, and generic CSV files.",
  },
  {
    icon: Search,
    title: "Smart Detection",
    description: "Finds exact duplicates, near-matches, reused passwords, and incomplete entries.",
  },
  {
    icon: Eye,
    title: "Visual Review",
    description: "Side-by-side comparison, grouped views, confidence scores, and bulk actions.",
  },
  {
    icon: Download,
    title: "Clean Export",
    description: "Export your cleaned vault as CSV or JSON, with a full review report.",
  },
  {
    icon: Lock,
    title: "Privacy First",
    description: "Everything runs locally. Your passwords never leave your machine.",
  },
  {
    icon: Zap,
    title: "Fast & Simple",
    description: "No signup, no cloud dependency. Upload, review, export — done.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[hsl(var(--background))]">
      {/* Hero */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[hsl(var(--primary))]/5 via-transparent to-[hsl(var(--primary))]/5" />
        <div className="relative mx-auto max-w-5xl px-6 pb-20 pt-24 text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[hsl(var(--border))] bg-[hsl(var(--card))] px-4 py-1.5 text-sm text-[hsl(var(--muted-foreground))]">
            <Lock className="h-3.5 w-3.5" />
            100% local processing — your data never leaves your machine
          </div>

          <h1 className="text-5xl font-bold tracking-tight sm:text-6xl">
            <span className="text-[hsl(var(--primary))]">Vault</span> Duplicate Review
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg text-[hsl(var(--muted-foreground))]">
            Import your password vault exports, detect duplicates and reused passwords,
            review entries, and export a clean version. All without sending a single byte
            to the cloud.
          </p>

          <div className="mt-10 flex items-center justify-center gap-4">
            <Link href="/import">
              <Button size="lg" className="gap-2">
                <Upload className="h-4 w-4" />
                Import Vault
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button variant="outline" size="lg" className="gap-2">
                <Shield className="h-4 w-4" />
                Try Demo Data
              </Button>
            </Link>
          </div>

          <div className="mt-6 text-xs text-[hsl(var(--muted-foreground))]/60">
            ⚠️ Remember to delete exported vault files from your system after use.
          </div>
        </div>
      </div>

      {/* Features */}
      <div className="mx-auto max-w-5xl px-6 pb-24">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <Card key={feature.title} className="border-[hsl(var(--border))]/50 bg-[hsl(var(--card))]/50 backdrop-blur-sm">
                <CardContent className="pt-6">
                  <div className="mb-4 inline-flex rounded-lg bg-[hsl(var(--primary))]/10 p-2.5">
                    <Icon className="h-5 w-5 text-[hsl(var(--primary))]" />
                  </div>
                  <h3 className="mb-2 font-semibold">{feature.title}</h3>
                  <p className="text-sm text-[hsl(var(--muted-foreground))]">{feature.description}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* How it works */}
      <div className="border-t border-[hsl(var(--border))] bg-[hsl(var(--card))]/30">
        <div className="mx-auto max-w-5xl px-6 py-20">
          <h2 className="mb-12 text-center text-3xl font-bold">How It Works</h2>
          <div className="grid gap-8 md:grid-cols-4">
            {[
              { step: "1", title: "Upload", desc: "Import your vault export file" },
              { step: "2", title: "Analyze", desc: "Automatic duplicate detection" },
              { step: "3", title: "Review", desc: "Decide what to keep or remove" },
              { step: "4", title: "Export", desc: "Download your cleaned vault" },
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[hsl(var(--primary))] text-lg font-bold text-[hsl(var(--primary-foreground))]">
                  {item.step}
                </div>
                <h3 className="mb-1 font-semibold">{item.title}</h3>
                <p className="text-sm text-[hsl(var(--muted-foreground))]">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-[hsl(var(--border))] py-8 text-center text-sm text-[hsl(var(--muted-foreground))]">
        <p>Vault Duplicate Review — Open source, privacy-first password vault cleanup tool.</p>
      </footer>
    </div>
  );
}

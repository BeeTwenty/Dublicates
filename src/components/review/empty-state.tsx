"use client";

import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Upload } from "lucide-react";

export function EmptyReviewState() {
  return (
    <AppShell>
      <div className="flex h-[60vh] items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="pt-6 text-center">
            <Upload className="mx-auto h-12 w-12 text-[hsl(var(--muted-foreground))]" />
            <h2 className="mt-4 text-lg font-semibold">No Data Loaded</h2>
            <p className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">
              Import a vault export or load demo data to start reviewing.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Link href="/import">
                <Button>Import Vault</Button>
              </Link>
              <Link href="/dashboard">
                <Button variant="outline">Load Demo</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}

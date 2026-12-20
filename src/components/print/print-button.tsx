"use client";

import { Printer } from "lucide-react";
import { Button } from "@/components/ui/primitives";

export function PrintButton({ label = "ພິມເອກະສານ A4" }: { label?: string }) {
  return (
    <Button onClick={() => window.print()} variant="primary">
      <Printer className="h-4 w-4" />
      {label}
    </Button>
  );
}

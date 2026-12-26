"use client";

import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";

export function PrintQuotationButton() {
  return (
    <Button type="button" size="sm" variant="outline" onClick={() => window.print()}>
      <Printer className="h-3.5 w-3.5" aria-hidden="true" />
      Print / Save as PDF
    </Button>
  );
}

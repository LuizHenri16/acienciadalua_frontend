"use client";

import { useState } from "react";
import { CreditCard } from "lucide-react";
import { PaymentForm } from "@/components/checkout/payment-form";
import { Button } from "@/components/ui/button";
import type { Material } from "@/types/material";

export function PurchaseAction({ product }: { product: Material }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        type="button"
        variant="primary"
        size="lg"
        onClick={() => setOpen(true)}
        className="gap-3 font-semibold text-base"
      >
        <CreditCard size={24} strokeWidth={2.3} aria-hidden="true" />
        <span>Comprar agora</span>
      </Button>
      {open && <PaymentForm product={product} onClose={() => setOpen(false)} />}
    </>
  );
}

"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BOXING_DAY_SALE_DISCOUNT, BOXING_DAY_SALE_PATH } from "@/lib/boxing-day-sale";
import { useBoxingDaySaleLive } from "@/lib/use-membership-sale-status";

export function BoxingDaySaleBanner() {
  if (!useBoxingDaySaleLive()) return null;

  return (
    <aside aria-label="Boxing Day announcement" data-boxing-day-announcement className="bg-[#20362d] text-[#fffefa]">
      <Link
        href={BOXING_DAY_SALE_PATH}
        aria-label={`Boxing Day Sale, ${BOXING_DAY_SALE_DISCOUNT}% off 10-class passes`}
        className="group flex min-h-11 items-center justify-center gap-2 px-3 py-2 text-center text-xs leading-snug hover:bg-white/10 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[#d7e7b5] sm:text-sm"
      >
        <span>
          <strong className="font-semibold">Boxing Day Sale</strong>
          <span aria-hidden="true" className="mx-1.5 text-[#d7e7b5]">·</span>
          <span className="underline decoration-[#d7e7b5]/60 underline-offset-4">
            {BOXING_DAY_SALE_DISCOUNT}% off 10-class passes
          </span>
        </span>
        <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-[#d7e7b5] motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5" />
      </Link>
    </aside>
  );
}

"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BOXING_DAY_SALE_DISCOUNT, BOXING_DAY_SALE_PATH } from "@/lib/boxing-day-sale";
import { useBoxingDaySaleLive } from "@/lib/use-membership-sale-status";

const GARLAND = "/images-in-use/boxing-day-garland.webp";
const garlandClass = "h-5 w-9 shrink-0 object-contain sm:h-6 sm:w-16";

export function BoxingDaySaleBanner() {
  if (!useBoxingDaySaleLive()) return null;

  return (
    <aside aria-label="Boxing Day announcement" data-boxing-day-announcement className="bg-[#20362d] text-[#fffefa]">
      <Link
        href={BOXING_DAY_SALE_PATH}
        aria-label={`Boxing Day Sale, ${BOXING_DAY_SALE_DISCOUNT}% off 10-class passes`}
        className="group flex min-h-11 items-center justify-center gap-1.5 px-3 py-2 text-center text-xs leading-snug hover:bg-white/10 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[#d7e7b5] sm:gap-3 sm:text-sm"
      >
        <Image src={GARLAND} alt="" width={72} height={28} className={garlandClass} loading="eager" unoptimized />
        <span className="flex min-w-0 items-center gap-1.5 sm:gap-2">
          <span>
            <strong className="font-semibold">Boxing Day Sale</strong>
            <span aria-hidden="true" className="mx-1.5 text-[#d7e7b5]">·</span>
            <span className="underline decoration-[#d7e7b5]/60 underline-offset-4">
              {BOXING_DAY_SALE_DISCOUNT}% off 10-class passes
            </span>
          </span>
          <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-[#d7e7b5] motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5" />
        </span>
        <Image src={GARLAND} alt="" width={72} height={28} className={`${garlandClass} -scale-x-100`} loading="eager" unoptimized />
      </Link>
    </aside>
  );
}

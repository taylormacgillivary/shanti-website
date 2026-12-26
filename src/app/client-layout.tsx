"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { Navigation } from "@/components/navigation";
import { MembershipSaleAnnouncement } from "@/components/membership-sale-announcement";
import { SitePromotionPopup } from "@/components/site-promotion-popup";
import { BoxingDaySaleBanner } from "@/components/boxing-day-sale-banner";
import { BOXING_DAY_SALE_PATH } from "@/lib/boxing-day-sale";
import { Footer } from "@/components/footer";
import { NewsletterSignup } from "@/components/newsletter-signup";
import { MembershipSaleBanner } from "@/components/membership-sale-banner";
import { MembershipSaleClockProvider, useBoxingDaySaleLive, useMembershipSaleStatus } from "@/lib/use-membership-sale-status";
import { isMembershipSalePromotionVisible } from "@/lib/membership-sale-window";
import { usePathname } from "next/navigation";
import type { MouseEvent } from "react";

const queryClient = new QueryClient();

function SitePromotion({ pathname }: { pathname: string }) {
  const saleStatus = useMembershipSaleStatus();
  const boxingDayLive = useBoxingDaySaleLive();

  if (boxingDayLive) {
    return pathname === BOXING_DAY_SALE_PATH ? null : <SitePromotionPopup key="boxingDay" promotion="boxingDay" />;
  }

  return isMembershipSalePromotionVisible(saleStatus)
    ? <MembershipSaleAnnouncement />
    : <SitePromotionPopup key="giftCard" promotion="giftCard" />;
}

export function RootLayoutClient({
  children,
  allowSalePreview = false,
}: {
  children: React.ReactNode;
  allowSalePreview?: boolean;
}) {
  const pathname = usePathname()?.replace(/\/$/, "") ?? "";
  const isYttApplication = pathname === "/teacher-training/ytt-200-hour/apply";
  const isGiftCardsLanding = pathname === "/gift-cards";

  function leaveApplication(event: MouseEvent<HTMLDivElement>) {
    // CSP belongs to the document, not a Next.js client route. Leave this
    // private document behind so ordinary pages can load their own widgets.
    if (!isYttApplication || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const anchor = event.target instanceof Element ? event.target.closest("a") : null;
    if (!anchor || anchor.hasAttribute("download") || (anchor.target && anchor.target !== "_self")) return;
    const destination = new URL(anchor.href);
    if (destination.origin === window.location.origin && destination.pathname.replace(/\/$/, "") !== "/teacher-training/ytt-200-hour/apply") {
      event.preventDefault();
      window.location.assign(destination.href);
    }
  }

  return (
    <QueryClientProvider client={queryClient}>
      <MembershipSaleClockProvider allowPreview={allowSalePreview}>
        <div className="contents" onClickCapture={leaveApplication}>
        <div className="sticky top-0 z-[100] w-full">
          <BoxingDaySaleBanner />
          <MembershipSaleBanner />
          <Navigation />
        </div>
        {!isYttApplication && !isGiftCardsLanding && <SitePromotion pathname={pathname} />}
        <main className="flex-grow">{children}</main>
        {!isYttApplication && !isGiftCardsLanding && <NewsletterSignup
          variant="section"
          title="Stay Connected"
          subtitle="Get updates on classes, workshops, retreats, and special events delivered to your inbox."
          buttonText="Subscribe"
        />}
        <Footer />
        <Toaster position="top-center" richColors />
        </div>
      </MembershipSaleClockProvider>
    </QueryClientProvider>
  );
}



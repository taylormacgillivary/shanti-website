"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Gift, Sparkles } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { GIFT_CARD_CHECKOUT_URL } from "@/config/site";
import { BOXING_DAY_SALE_DISCOUNT, BOXING_DAY_SALE_IMAGE, BOXING_DAY_SALE_PATH } from "@/lib/boxing-day-sale";
import styles from "./site-promotion-popup.module.css";

const REPEAT_INTERVAL_MS = 36 * 60 * 60 * 1000;
const OPEN_DELAY_MS = 1500;

const promotions = {
  giftCard: {
    timestampKey: "giftCardPopupTimestamp",
    title: "Give the gift",
    emphasis: "of yoga.",
    description: "Choose any amount for class passes, memberships, or workshops at all three Shanti studios.",
    image: "/images-in-use/21.jpg",
    icon: Gift,
    href: GIFT_CARD_CHECKOUT_URL,
    button: "Purchase Gift Card",
    external: true,
  },
  boxingDay: {
    timestampKey: "boxingDay2026PopupTimestamp",
    title: "Boxing Day",
    emphasis: "Sale",
    description: `Save ${BOXING_DAY_SALE_DISCOUNT}% on all 10-class passes for yoga and Pilates at all three Shanti studios.`,
    image: BOXING_DAY_SALE_IMAGE,
    icon: Sparkles,
    href: BOXING_DAY_SALE_PATH,
    button: "Shop the sale",
    external: false,
  },
};

export function SitePromotionPopup({ promotion }: { promotion: keyof typeof promotions }) {
  const { timestampKey, title, emphasis, description, image, icon: Icon, href, button, external } = promotions[promotion];
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const now = Date.now();
        const shownAt = Number(window.localStorage.getItem(timestampKey));
        const age = now - shownAt;
        if (shownAt > 0 && age >= 0 && age < REPEAT_INTERVAL_MS) return;
        window.localStorage.setItem(timestampKey, String(now));
      } catch {
        // The pop-up still works when the browser blocks storage.
      }
      setOpen(true);
    }, OPEN_DELAY_MS);

    return () => window.clearTimeout(timer);
  }, [timestampKey]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className={styles.dialog}>
        <div>
          <DialogTitle className={styles.title}>
            {title} <em>{emphasis}</em>
          </DialogTitle>
          <DialogDescription className={styles.description}>{description}</DialogDescription>
          <Link
            className={styles.purchase}
            href={href}
            target={external ? "_blank" : undefined}
            rel={external ? "noopener noreferrer" : undefined}
            onClick={() => setOpen(false)}
          >
            {button}
            <ArrowUpRight aria-hidden="true" size={17} />
          </Link>
        </div>
        <div className={styles.art} aria-hidden="true">
          <div className={styles.photo}>
            <Image src={image} alt="" fill sizes="(max-width: 600px) 152px, 216px" />
          </div>
          <div className={styles.promotionIcon}><Icon size={24} /></div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

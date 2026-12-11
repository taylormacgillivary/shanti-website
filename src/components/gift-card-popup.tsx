"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Gift } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { GIFT_CARD_CHECKOUT_URL } from "@/config/site";
import styles from "./gift-card-popup.module.css";

const POPUP_TIMESTAMP_KEY = "giftCardPopupTimestamp";
const REPEAT_INTERVAL_MS = 36 * 60 * 60 * 1000;
const OPEN_DELAY_MS = 1500;

export function GiftCardPopup() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const now = Date.now();
        const shownAt = Number(window.localStorage.getItem(POPUP_TIMESTAMP_KEY));
        const age = now - shownAt;
        if (shownAt > 0 && age >= 0 && age < REPEAT_INTERVAL_MS) return;
        window.localStorage.setItem(POPUP_TIMESTAMP_KEY, String(now));
      } catch {
        // The pop-up still works when the browser blocks storage.
      }
      setOpen(true);
    }, OPEN_DELAY_MS);

    return () => window.clearTimeout(timer);
  }, []);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className={styles.dialog}>
        <div className={styles.copy}>
          <DialogTitle className={styles.title}>
            Give the gift <em>of yoga.</em>
          </DialogTitle>
          <DialogDescription className={styles.description}>
            Choose any amount for class passes, memberships, or workshops at all three Shanti studios.
          </DialogDescription>
          <a
            className={styles.purchase}
            href={GIFT_CARD_CHECKOUT_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
          >
            Purchase Gift Card
            <ArrowUpRight aria-hidden="true" size={17} />
          </a>
        </div>
        <div className={styles.art} aria-hidden="true">
          <div className={styles.photo}>
            <Image src="/images-in-use/21.jpg" alt="" fill sizes="(max-width: 600px) 152px, 216px" />
          </div>
          <div className={styles.giftIcon}><Gift size={24} /></div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import styles from "./sale.module.css";

export function CopyCode({ code }: { code: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
  }

  return (
    <div className={styles.promo}>
      <div>
        <p className={styles.promoLabel}>Use at checkout</p>
        <code>{code}</code>
      </div>
      <button type="button" onClick={copyCode} aria-label={`Copy promo code ${code}`}>
        {status === "copied" ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
        {status === "copied" ? "Copied" : "Copy code"}
      </button>
      <span className={status === "failed" ? styles.copyError : "sr-only"} role="status">
        {status === "copied" && "Promo code copied."}
        {status === "failed" && "Select the code to copy it manually."}
      </span>
    </div>
  );
}

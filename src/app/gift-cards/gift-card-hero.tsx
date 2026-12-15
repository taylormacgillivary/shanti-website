import Image from "next/image";
import { ArrowRight, Gift } from "lucide-react";
import { GIFT_CARD_CHECKOUT_URL } from "@/config/site";
import styles from "./gift-cards.module.css";

export function GiftCardHero({ onHomepage = false }: { onHomepage?: boolean }) {
  const Heading = onHomepage ? "h2" : "h1";

  return (
    <section id="gift-card-hero" className={styles.hero} aria-labelledby="gift-cards-title">
      <div className={styles.heroInner}>
        <div>
          <p className={styles.eyebrow}>Shanti Hot Yoga gift cards</p>
          <Heading id="gift-cards-title" className={styles.title}>
            Give the gift <em>of yoga.</em>
          </Heading>
          <p className={styles.lead}>
            Choose any dollar amount for in-studio class passes, memberships, and workshops in Halifax, Bedford, and Dartmouth.
          </p>
          <div className={styles.purchaseGroup}>
            <a className={styles.purchase} href={GIFT_CARD_CHECKOUT_URL}>
              Buy a gift card <ArrowRight aria-hidden="true" size={20} />
            </a>
            <p className={styles.delivery}>Send it by email or print it yourself.</p>
          </div>
        </div>
        <div className={styles.art}>
          <div className={styles.photo}>
            <Image
              src="/images-in-use/21.jpg"
              alt="A student reaching overhead during a yoga class at Shanti"
              fill
              priority={!onHomepage}
              sizes="(max-width: 650px) 260px, (max-width: 950px) 34vw, 350px"
            />
          </div>
          <div className={styles.giftIcon} aria-hidden="true"><Gift size={34} /></div>
        </div>
      </div>
    </section>
  );
}

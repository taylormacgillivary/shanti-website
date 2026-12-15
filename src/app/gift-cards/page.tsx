import type { Metadata } from "next";
import Image from "next/image";
import { ArrowRight, Gift } from "lucide-react";
import { GIFT_CARD_CHECKOUT_URL } from "@/config/site";
import styles from "./gift-cards.module.css";

const title = "Gift Cards | Shanti Hot Yoga";
const description = "Choose any amount for a Shanti gift card. Send it by email or print it for classes, memberships, and workshops at our three studios.";
const pageUrl = "https://www.shantihotyoga.ca/gift-cards";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: pageUrl },
  openGraph: {
    title,
    description,
    url: pageUrl,
    type: "website",
    locale: "en_CA",
    images: [{
      url: "https://www.shantihotyoga.ca/images-in-use/21.jpg",
      alt: "A student practicing yoga at Shanti Hot Yoga",
    }],
  },
};

export default function GiftCardsPage() {
  return (
    <article className={styles.page}>
      <header className={styles.hero} aria-labelledby="gift-cards-title">
        <div className={styles.heroInner}>
          <div className={styles.intro}>
            <p className={styles.eyebrow}>Shanti Hot Yoga gift cards</p>
            <h1 id="gift-cards-title" className={styles.title}>
              Give the gift <em>of yoga.</em>
            </h1>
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
                priority
                sizes="(max-width: 650px) 260px, (max-width: 950px) 34vw, 350px"
              />
            </div>
            <div className={styles.giftIcon} aria-hidden="true"><Gift size={34} /></div>
          </div>
        </div>
      </header>

      <section className={styles.details} aria-labelledby="gift-card-details">
        <h2 id="gift-card-details">How it works</h2>
        <dl className={styles.steps}>
          <div>
            <dt>Choose an amount</dt>
            <dd>Enter the amount you’d like to give when you check out in Mindbody.</dd>
          </div>
          <div>
            <dt>Send or print it</dt>
            <dd>Have Mindbody email the card to your recipient, or print a copy to give in person.</dd>
          </div>
          <div>
            <dt>Let them choose</dt>
            <dd>They can put it toward an in-studio class pass, membership, workshop, or program at any Shanti studio.</dd>
          </div>
        </dl>
        <p className={styles.terms}>
          Gift cards are for in-studio offerings. Shanti Yoga Online, teacher trainings, and retreats are excluded.
          {" "}<a href="mailto:info@shantihotyoga.ca">Questions? Email the studio.</a>
        </p>
      </section>
    </article>
  );
}

import type { Metadata } from "next";
import { GiftCardHero } from "./gift-card-hero";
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
      <GiftCardHero />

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

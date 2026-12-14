import type { Metadata, Viewport } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Script from "next/script";
import { ArrowDown, CalendarDays, Clock3, MapPin, Sparkles } from "lucide-react";
import { cache } from "react";
import { CopyCode } from "./copy-code";
import styles from "./sale.module.css";

// Evaluate the publication window on every request.
export const dynamic = "force-dynamic";

const publishAt = Date.parse("2026-12-26T00:01:00-04:00"); // Halifax time
const unpublishAt = Date.parse("2026-12-30T23:59:00-04:00"); // Halifax time
const isSalePageLive = cache(() => {
  const now = Date.now();
  return now >= publishAt && now < unpublishAt;
});

const discount = 20;
const promoCode = "BOXING20";
const dateLabel = "December 26–28, 2026";
const image = "/images-in-use/boxing-day-sale-2025.jpg";
const title = "Boxing Day Sale | Shanti Hot Yoga";
const description = `${discount}% off all 10-class passes, online only on ${dateLabel}.`;

export function generateMetadata(): Metadata {
  if (!isSalePageLive()) return {};

  return {
    title,
    description,
    openGraph: { title, description, type: "website", locale: "en_CA", images: [{ url: `https://shantihotyoga.ca${image}` }] },
  };
}

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

const passes = [
  { name: "Regular 10-class pass", price: 189, serviceId: 291, button: "Buy regular pass" },
  { name: "Student / senior 10-class pass", price: 149, serviceId: 292, button: "Buy student / senior pass" },
];

const priceFormat = new Intl.NumberFormat("en-CA", {
  style: "currency",
  currency: "CAD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export default function BoxingDaySalePage() {
  if (!isSalePageLive()) notFound();

  return (
    <article className={styles.page}>
      <header className={styles.hero}>
        <div className={`${styles.wrap} ${styles.heroInner}`}>
          <div className={styles.intro}>
            <p className={styles.saleDate}>
              <CalendarDays size={17} aria-hidden="true" />
              <span>{dateLabel}</span>
              <span className={styles.dateDot} aria-hidden="true" />
              <span>Online only</span>
            </p>
            <h1>Boxing Day <em>Sale</em></h1>
            <p className={styles.offer}>{discount}% off all 10-class passes</p>
            <p className={styles.heroCopy}>Make time for yoga and Pilates in the new year, wherever you practice with Shanti.</p>
            <a className={styles.button} href="#offers">
              Explore the passes <ArrowDown size={17} aria-hidden="true" />
            </a>
          </div>
          <figure className={styles.heroImage}>
            <Image
              src={image}
              alt="A Shanti yoga class in a studio decorated with evergreen garlands and wrapped gifts"
              width={2528}
              height={1696}
              sizes="(max-width: 720px) 94vw, (max-width: 1200px) 49vw, 610px"
              priority
            />
          </figure>
        </div>
      </header>

      <section id="offers" className={`${styles.wrap} ${styles.offers}`} aria-labelledby="passes-title">
        <div className={styles.offersHeading}>
          <h2 id="passes-title">Choose your pass</h2>
          <CopyCode code={promoCode} />
        </div>

        <div className={styles.passGrid}>
          {passes.map(({ name, price, serviceId, button }) => (
            <article className={styles.pass} key={serviceId}>
              <h3>{name}</h3>
              <p className={styles.prices}>
                <strong><span className="sr-only">Sale price </span>{priceFormat.format(price * (100 - discount) / 100)}</strong>
                <span className={styles.originalPrice}><span className="sr-only">Regular price </span><del>{priceFormat.format(price)}</del></span>
              </p>
              <div
                className={styles.checkout}
                dangerouslySetInnerHTML={{
                  __html: `<healcode-widget data-version="0.2" data-link-class="healcode-pricing-option-text-link" data-site-id="1889" data-mb-site-id="11233" data-service-id="${serviceId}" data-bw-identity-site="true" data-type="pricing-link" data-inner-html="${button}"></healcode-widget>`,
                }}
              />
            </article>
          ))}
        </div>

        <div className={styles.benefits}>
          <h2>Included with both passes</h2>
          <ul>
            <li><Sparkles size={19} aria-hidden="true" /> <span>10 yoga or Pilates classes</span></li>
            <li><MapPin size={19} aria-hidden="true" /> <span>Halifax, Bedford and Dartmouth</span></li>
            <li><Clock3 size={19} aria-hidden="true" /> <span>One year to use your classes</span></li>
          </ul>
        </div>
      </section>

      <aside className={`${styles.wrap} ${styles.help}`} aria-labelledby="sale-help">
        <div>
          <h2 id="sale-help">Questions about your pass?</h2>
          <p>Get in touch with the studio or explore all our membership options.</p>
        </div>
        <div className={styles.helpLinks}>
          <a href="mailto:info@shantihotyoga.ca">Email the studio</a>
          <Link href="/memberships">View memberships</Link>
        </div>
      </aside>

      <Script src="https://widgets.mindbodyonline.com/javascripts/healcode.js" strategy="afterInteractive" />
    </article>
  );
}

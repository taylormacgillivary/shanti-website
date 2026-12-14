import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { isShantiAppPublished } from "@/lib/shanti-app-release";
import { ShantiAppHero } from "./app-hero";
import { BookingTour } from "./booking-tour";
import styles from "./guide.module.css";

const title = "The Shanti app | Shanti Hot Yoga";
const description = "Download the Shanti Hot Yoga Studio app and learn how to book classes, check your passes, browse workshops, and manage your profile.";
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title, description,
  robots: { index: false, follow: false },
  openGraph: { title, description, type: "website", locale: "en_CA" },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, maximumScale: 5, userScalable: true };

export default function AppGuide() {
  if (!isShantiAppPublished("guide")) {
    notFound();
  }

  return (
    <article className={styles.page}>
      <ShantiAppHero />
      <BookingTour />
      <section className={styles.additionalFeatures} id="additional-features" aria-labelledby="features-title">
        <h2 id="features-title">Additional features</h2>
        <div className={styles.featureGrid}>
          <div className={styles.feature} id="cancel-a-class">
            <h3>Cancel a class</h3>
            <ol>
              <li>Open the Shanti app and tap <strong>Profile</strong>, then <strong>Schedule</strong>.</li>
              <li>Under <strong>Upcoming</strong>, find your class and tap <strong>Cancel</strong>.</li>
              <li>Tap <strong>Yes</strong> when the app asks you to confirm.</li>
            </ol>
          </div>
          <div className={styles.feature}>
            <h3>Buy or manage a membership</h3>
            <p>Tap <strong>Buy</strong> to see which memberships you can purchase in the app. You can also <a className={styles.inlineLink} href="/memberships">browse Shanti’s memberships online</a>.</p>
            <p>To cancel, look under <strong>More</strong> for <strong>Manage or cancel contracts</strong>. If your plan shows <strong>Terminate</strong>, follow the prompts. You can also <a className={styles.inlineLink} href="/memberships/suspend-or-cancel">request a cancellation on the Shanti website</a>.</p>
          </div>
          <div className={styles.feature}>
            <h3>Get alerts for sales and studio news</h3>
            <p>Go to <strong>More → Settings → Push Notifications</strong> and turn on <strong>Promotions, news, events, and more</strong> for your studio. Allow Shanti notifications in your phone’s settings to hear about upcoming membership sales and other studio updates.</p>
            <p>Turn on <strong>Booking &amp; waitlist status</strong> to get an alert when you move off the waitlist and into a class.</p>
          </div>
          <div className={styles.feature}>
            <h3>Add booked classes to your calendar</h3>
            <p>First, go to <strong>More → Settings</strong>. Under <strong>Permissions</strong>, tap <strong>Access to Calendar</strong> and allow the Shanti app to access your calendar.</p>
            <p>After booking, tap <strong>Add to Calendar</strong> to save the class to your phone’s calendar.</p>
            <p>Set how early you’d like a reminder under <strong>More → Settings → Calendar reminder</strong>. That reminder is included when you add a class to your calendar.</p>
          </div>
        </div>
      </section>
      <aside className={styles.help}>
        <div><h2>Need a hand?</h2><p>If you’re unsure which email is on your account or can’t find your pass, we can help you get set up.</p></div>
        <a href="mailto:info@shantihotyoga.ca">Email the studio</a>
      </aside>
    </article>
  );
}

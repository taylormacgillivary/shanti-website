import type { Metadata, Viewport } from "next";
import { Smartphone, Play } from "lucide-react";
import { BookingTour } from "./booking-tour";
import styles from "./guide.module.css";

const title = "The Shanti app | Shanti Hot Yoga";
const description = "Download the Shanti Hot Yoga Studio app and learn how to book classes, check your passes, browse workshops, and manage your profile.";

export const metadata: Metadata = {
  title, description,
  robots: { index: false, follow: false },
  openGraph: { title, description, type: "website", locale: "en_CA" },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, maximumScale: 5, userScalable: true };

export default function AppGuide() {
  return (
    <article className={styles.page}>
      <header className={styles.hero}>
        <div className={styles.heroInner}>
          <div className={styles.intro}>
            <p className={styles.eyebrow}>Shanti Hot Yoga Studio app</p>
            <h1>Your next class,<br /><em>at your fingertips.</em></h1>
            <p className={styles.lead}>Find a class in Halifax, Bedford or Dartmouth, check your passes, and see what workshops are coming up.</p>
            <div className={styles.stores} aria-label="Download the app">
              <a href="https://apps.apple.com/ca/app/shanti-hot-yoga-studio/id6833935400"><Smartphone aria-hidden="true" /><span>Get it for iPhone</span></a>
              <a href="https://play.google.com/store/apps/details?id=com.fitnessmobileapps.shantihotyoga"><Play aria-hidden="true" /><span>Get it for Android</span></a>
            </div>
            <a className={styles.tourLink} href="#walkthrough">Explore the app walkthrough</a>
          </div>
          <div className={styles.heroArt} aria-hidden="true">
            <div className={styles.orbit} />
            <div className={styles.photoPhone}><img src="/images-in-use/app-guide/studio.jpg" alt="" width="720" height="1561" /></div>
            <div className={styles.schedulePhone}><img src="/images-in-use/app-guide/schedule.jpg" alt="" width="720" height="1561" /></div>
          </div>
        </div>
      </header>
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
            <p>After booking, look for <strong>Add to Calendar</strong>. Tap it to save the class to your phone’s calendar and allow calendar access if prompted.</p>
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

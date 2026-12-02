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
      <section className={styles.cancellation} id="cancel-a-class" aria-labelledby="cancel-class-title">
        <h2 id="cancel-class-title">How to cancel a class</h2>
        <ol>
          <li>Open the Shanti app and tap <strong>Profile</strong>, then <strong>Schedule</strong>.</li>
          <li>Under <strong>Upcoming</strong>, find your class and tap <strong>Cancel</strong>.</li>
          <li>Tap <strong>Yes</strong> when the app asks you to confirm.</li>
        </ol>
      </section>
      <aside className={styles.help}>
        <div><h2>Need a hand?</h2><p>If you’re unsure which email is on your account or can’t find your pass, we can help you get set up.</p></div>
        <a href="mailto:info@shantihotyoga.ca">Email the studio</a>
      </aside>
    </article>
  );
}

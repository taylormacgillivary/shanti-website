import { Play, Smartphone } from "lucide-react";
import styles from "./guide.module.css";

export function ShantiAppHero({ onHomepage = false }: { onHomepage?: boolean }) {
  const Container = onHomepage ? "section" : "header";
  const Heading = onHomepage ? "h2" : "h1";

  return (
    <Container className={styles.hero} id={onHomepage ? "shanti-app" : undefined} aria-labelledby="shanti-app-title">
      <div className={styles.heroInner}>
        <div className={styles.intro}>
          <p className={styles.eyebrow}>Shanti Hot Yoga Studio app</p>
          <Heading className={styles.heroTitle} id="shanti-app-title">Your next class,<br /><em>at your fingertips.</em></Heading>
          <p className={styles.lead}>Find a class in Halifax, Bedford or Dartmouth, check your passes, and see what workshops are coming up.</p>
          <div className={styles.stores} aria-label="Download the app">
            <a href="https://apps.apple.com/ca/app/shanti-hot-yoga-studio/id6833935400"><Smartphone aria-hidden="true" /><span>Get it for iPhone</span></a>
            <a href="https://play.google.com/store/apps/details?id=com.fitnessmobileapps.shantihotyoga"><Play aria-hidden="true" /><span>Get it for Android</span></a>
          </div>
          <a className={styles.tourLink} href={onHomepage ? "/app-guide#walkthrough" : "#walkthrough"}>Explore the app walkthrough</a>
        </div>
        <div className={styles.heroArt} aria-hidden="true">
          <div className={styles.orbit} />
          <div className={styles.photoPhone}><img src="/images-in-use/app-guide/studio.jpg" alt="" width="720" height="1561" /></div>
          <div className={styles.schedulePhone}><img src="/images-in-use/app-guide/schedule.jpg" alt="" width="720" height="1561" /></div>
        </div>
      </div>
    </Container>
  );
}

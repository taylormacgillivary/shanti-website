"use client";

import { useState } from "react";
import styles from "./guide.module.css";

const screens = {
  studio: { file: "studio.jpg", width: 720, height: 1561 },
  schedule: { file: "schedule.jpg", width: 720, height: 1561 },
  class: { file: "class.jpg", width: 720, height: 1561 },
  passes: { file: "passes.webp", width: 402, height: 874 },
  workshops: { file: "workshops.webp", width: 804, height: 1748 },
  editProfile: { file: "edit-profile.webp", width: 402, height: 874 },
};

const steps = [
  {
    label: "Sign in", title: "Start with your Shanti account.",
    text: <>Open <strong>Shanti Hot Yoga Studio</strong> and use your existing Mindbody login when prompted. If you’re unsure which email you use with Shanti, ask us at the front desk.</>,
    image: "studio", alt: "The Shanti app’s opening photo shows students practising side angle pose in the studio.", caption: "The opening screen", highlight: "",
  },
  {
    label: "Find a class", title: "Choose your studio and day.",
    text: <>Tap <strong>Book</strong> in the bottom menu. Tap the studio name at the top to choose your location, then pick a day. Under <strong>Classes</strong>, tap a class to see the details.</>,
    image: "schedule", alt: "Bedford’s Book screen has a studio selector above the dates and a list of classes with their times and teachers.", caption: "The class schedule · Bedford example", highlight: "location",
  },
  {
    label: "Book your spot", title: "See what’s on the mat.",
    text: <>Check the time, teacher, studio and available spots. In this example, Louise is teaching an hour of Vinyasa in Bedford. Tap the green <strong>Book</strong> button and follow the prompts to finish your booking.</>,
    image: "class", alt: "Vinyasa class details show Louise Angel, Bedford, availability and a green Book button near the bottom.", caption: "Class details · Vinyasa example", highlight: "book",
  },
  {
    label: "Check your booking", title: "See your upcoming classes.",
    text: <>Tap <strong>Profile</strong> in the bottom menu, then open <strong>Schedule</strong>. Look for your class among your upcoming visits and check the studio and time before you head out.</>,
    image: "schedule", alt: "On the Shanti schedule screen, Profile is the fourth item in the bottom menu.", caption: "Where to find Profile", highlight: "profile",
  },
  {
    label: "Check your passes", title: "See what’s left on your pass.",
    text: <>Tap <strong>Profile</strong>, then <strong>Passes</strong>. Look under <strong>Active</strong> for your passes, how many classes are left on a class pack, and when it expires.</>,
    image: "passes", alt: "Shanti’s Profile screen with Passes selected and an Active section below.", caption: "Profile → Passes", highlight: "passes",
  },
  {
    label: "Browse workshops", title: "See what workshops are coming up.",
    text: <>Tap <strong>Book</strong>, choose a studio, then tap <strong>Workshops</strong>. If you see “No enrollments available,” try another studio or <a className={styles.inlineLink} href="/workshops">browse upcoming workshops on the Shanti website</a>.</>,
    image: "workshops", alt: "The Halifax Workshops tab showing a fictional Yoga Foundations workshop.", caption: "Book → Workshops · Sample listing", highlight: "workshops",
  },
  {
    label: "Manage your profile", title: "Keep your account details up to date.",
    text: <>Tap <strong>Profile</strong>, then <strong>Edit</strong> at the top right. Update your details and tap <strong>Save</strong> when you’re done.</>,
    image: "editProfile", alt: "Shanti’s Edit Profile screen with contact fields and a Save button. Personal details are hidden.", caption: "Edit Profile · personal details hidden", highlight: "",
  },
] as const;

export function BookingTour() {
  const [current, setCurrent] = useState(0);
  const step = steps[current];
  const screen = screens[step.image];
  return (
    <section className={styles.tour} id="walkthrough" aria-labelledby="guide-title">
      <header className={styles.tourHeader}>
        <div className={styles.signInNote}>
          <p><strong>Already have a Shanti Mindbody login? You’re all set.</strong></p>
          <p>Sign in to the app with the same email and password you use to book with Shanti.</p>
        </div>
        <h2 id="guide-title">Walk through the app.</h2>
      </header>
      <div className={styles.stepNav} role="group" aria-label="Choose a walkthrough step">
        {steps.map((item, index) => <button key={item.label} type="button" aria-pressed={current === index} onClick={() => setCurrent(index)}><span>{index + 1}</span>{item.label}</button>)}
      </div>
      <div className={styles.spread}>
        <div className={styles.instructions}>
          <div aria-live="polite" aria-atomic="true">
            <p className={styles.stepCount}>Step {current + 1} of {steps.length}</p>
            <h3>{step.title}</h3>
            <p className={styles.copy}>{step.text}</p>
          </div>
          <div className={styles.controls}>
            {current > 0 && <button type="button" onClick={() => setCurrent(current - 1)}>Back</button>}
            <button type="button" onClick={() => setCurrent((current + 1) % steps.length)}>{current === steps.length - 1 ? "Start again" : "Next step"}</button>
          </div>
        </div>
        <figure className={styles.figure}>
          <div className={styles.tourPhone}>
            <img src={`/images-in-use/app-guide/${screen.file}`} alt={step.alt} width={screen.width} height={screen.height} />
            {step.highlight && <span aria-hidden="true" className={`${styles.highlight} ${styles[step.highlight]}`} />}
          </div>
          <figcaption>{step.caption}</figcaption>
        </figure>
      </div>
    </section>
  );
}

"use client"

import Image from "next/image";
import Script from "next/script";

// The IntroPassSection component displays a hero section for the intro pass offer.
export function GiftCardSection() {
  return (
    <section className="relative h-[50vh] min-h-[400px] flex items-center justify-center text-white">
      <Image
        src="/images-in-use/08.jpg"
        alt="Yoga practice"
        fill
        sizes="100vw"
        className="absolute inset-0 -z-10 object-cover"
      />
      <div className="absolute inset-0 bg-black/60 -z-10" />
      <div className="container relative z-10 mx-auto px-4 text-center">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight">
            Your First Two Weeks for Only <span className="gradient-sage-text">$39</span>
          </h1>
          <p className="mt-6 text-lg md:text-xl max-w-2xl mx-auto">
            Our aim is to serve you and what you need. We have teachers of all different backgrounds and trainings, and offer a wide range of yoga classes as well as Pilates. Try them all with your intro pass and find what you love.
          </p>
          <div className="mt-8">
            <div 
              dangerouslySetInnerHTML={{
                __html: `<healcode-widget data-version="0.2" data-link-class="healcode-pricing-option-text-link inline-flex items-center justify-center whitespace-nowrap rounded-md text-lg font-medium gradient-sage hover:opacity-90 text-white px-8 py-4 shadow-lg cursor-pointer" data-site-id="1889" data-mb-site-id="11233" data-service-id="1364" data-bw-identity-site="true" data-type="pricing-link" data-inner-html="Buy Intro Pass"></healcode-widget>`
              }}
            />
          </div>
        </div>
      </div>
      <Script
        src="https://widgets.mindbodyonline.com/javascripts/healcode.js"
        strategy="afterInteractive"
      />
    </section>
  );
}


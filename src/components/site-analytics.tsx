"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { Analytics } from "@vercel/analytics/next";
import { GoogleAnalytics } from "@next/third-parties/google";

export function SiteAnalytics({ gaId }: { gaId?: string }) {
  // Application answers include private support information. The application
  // links use full document navigation so trackers from other pages cannot
  // remain resident while someone fills out this form.
  const pathname = usePathname();
  if (pathname?.replace(/\/$/, "") === "/teacher-training/ytt-200-hour/apply") return null;

  return <>
    <Analytics />
    {gaId ? <GoogleAnalytics gaId={gaId} /> : null}
    <Script id="meta-pixel" strategy="afterInteractive">
      {`
        !function(f,b,e,v,n,t,s)
        {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
        n.callMethod.apply(n,arguments):n.queue.push(arguments)};
        if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
        n.queue=[];t=b.createElement(e);t.async=!0;
        t.src=v;s=b.getElementsByTagName(e)[0];
        s.parentNode.insertBefore(t,s)}(window, document,'script',
        'https://connect.facebook.net/en_US/fbevents.js');
        fbq('init', '1420709487999562');
        fbq('track', 'PageView');
      `}
    </Script>
    <noscript>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img height="1" width="1" style={{ display: "none" }}
        src="https://www.facebook.com/tr?id=1420709487999562&ev=PageView&noscript=1" alt="" />
    </noscript>
  </>;
}

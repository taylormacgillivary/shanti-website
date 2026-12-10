'use client';

import * as React from "react";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageHero } from "@/components/page-hero";
import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

// Declare HealCode on window object
declare global {
  interface Window {
    HealCode?: {
      init: () => void;
    };
  }
}


type WorkshopSession = {
  location: string;
  date: string;
  time?: string;
} & (
  | { enrollmentId: number; registrationUrl?: never }
  | { registrationUrl: string; enrollmentId?: never }
);

interface Workshop {
  id?: string;
  title: string;
  description: string;
  fullDescription?: string;
  location: string;
  dates: string[];
  image: string;
  imageAlt?: string;
  instructor?: string;
  instructorBio?: string;
  duration?: string;
  dropIn?: string;
  discount?: string;
  cost?: string;
  featured?: boolean;
  imagePosition?: string;
  widgetId?: string;
  sessions?: WorkshopSession[];
  registrationClosed?: boolean;
  hasMultipleOptions?: boolean;
  takeHome?: string;
  hideLocationBadge?: boolean;
  donation?: {
    description: string;
    links: { href: string; label: string }[];
  };
}

type WorkshopRegistration = Pick<Workshop, "title" | "dates" | "widgetId" | "registrationClosed" | "hasMultipleOptions"> & {
  enrollmentId?: number;
};

const aliceHouseTitle = "Gather & Give | Holiday Yoga for Alice House";

function aliceHouseRegistrationUrl(enrollmentId: number, locationId: number, sessionInfo: string) {
  const url = new URL("https://cart.mindbodyonline.com/sites/1889/cart/add_booking");
  url.search = new URLSearchParams({
    "item[class_schedule_id]": String(enrollmentId),
    "item[info]": sessionInfo,
    "item[mbo_id]": String(enrollmentId),
    "item[mbo_location_id]": String(locationId),
    "item[name]": `${aliceHouseTitle}.`,
    "item[type]": "Enrollment",
    theme: "modern",
    widget_type: "enrollment",
  }).toString();
  return url.toString();
}

const workshops: Workshop[] = [
  {
    id: "holiday-yoga-for-alice-house",
    title: aliceHouseTitle,
    instructor: "Louise Angel",
    description: "Take a pause in the holiday rush and join us for 75 minutes of Yinyasa and Yoga Nidra. We’ll begin with slow holds and breath-led movement, then settle into guided Yoga Nidra to give your body and mind time to rest.",
    dropIn: "Bring your favourite restorative props, such as an eye pillow, a warm sweater, or cozy socks.",
    donation: {
      description: "Bring an item from Alice House’s essential items list or make a cash donation of any amount. Your donation supports safe housing and services for women and families affected by intimate partner violence.",
      links: [
        { href: "https://alicehouse.ca/donate/essential-items/", label: "View the essential items list" },
        { href: "https://alicehouse.ca/donate/", label: "Learn more about Alice House" },
      ],
    },
    location: "Dartmouth & Bedford",
    dates: [],
    image: "/images-in-use/teachers-used/Louise Angel.jpeg",
    imageAlt: "Louise Angel practising yoga on the beach",
    sessions: [
      {
        location: "Dartmouth",
        date: "Friday, December 25, 2026",
        time: "12:00–1:15 p.m.",
        registrationUrl: aliceHouseRegistrationUrl(4307, 1, "Fri. Dec 25, 2026 12:00 pm"),
      },
      {
        location: "Bedford",
        date: "Saturday, December 26, 2026",
        time: "11:00 a.m.–12:15 p.m.",
        registrationUrl: aliceHouseRegistrationUrl(4308, 2, "Sat. Dec 26, 2026 11:00 am"),
      },
    ],
    featured: true,
    hideLocationBadge: true,
  },
  {
    title: "Prenatal Yoga",
    description: "Prenatal Yoga is an incredible way to tune into your body in an intimate way as it undergoes a very challenging and magical transformation. Prenatal Yoga will help strengthen both the body and mind during your pregnancy and in preparation for labour while connecting you to a like-minded group. With everyone at a different stage of pregnancy, the community building aspect can be extremely valuable, while at the same time, building a closer connection to the little one in your belly!",
    location: "Bedford & Dartmouth",
    dates: [],
    duration: "4-week series",
    discount: "$80 + tax per series",
    image: "/images-in-use/prenatal-2017.jpg",
    widgetId: "689767685be",
    sessions: [
      {
        location: "Bedford",
        date: "Starts Monday, January 4, 2027",
        enrollmentId: 4306,
      },
      {
        location: "Dartmouth",
        date: "Starts Thursday, January 7, 2027",
        enrollmentId: 4305,
      },
    ],
  },
  {
    title: "New Year’s Day Yoga",
    instructor: "Emilie Fabre",
    description: "Start your new year by inviting a release of the old, a curiosity about the new, and a grounding into what is right now. This two-hour practice begins with vinyasa, settles into yin, and closes with a meditation to bring your whole self into 2027.",
    location: "Dartmouth",
    dates: [
      "<strong>Date:</strong> Friday, January 1, 2027",
      "<strong>Time:</strong> 10:30 am–12:30 pm",
    ],
    discount: "$15 + tax for members · $25 + tax for non-members",
    image: "/images-in-use/teachers-used/emilie-fabre.jpg",
    widgetId: "6811032385be",
  },
  {
    title: "“The Gift of Flowers” Art Meditation: Pressed Flowers Workshop",
    instructor: "Sasha Sheppard",
    description: "Join artist Sasha Sheppard for a two-hour introduction to Oshibana, the Japanese art of creating pictures with pressed flowers. We’ll begin with a short guided meditation, then arrange pressed flowers and leaves to create a framed piece of botanical art to take home. All materials are provided and no art experience is needed.",
    fullDescription: "All materials are provided, including fresh and hand-pressed local flowers, watercolour paper, a brush, glue, and a frame. Sasha will offer gentle guidance as you create your own framed botanical artwork to take home.",
    location: "Bedford",
    dates: [
      "<strong>Date:</strong> Sunday, January 24, 2027",
      "<strong>Time:</strong> 2:00–4:00 pm",
    ],
    cost: "$90 + tax",
    discount: "$90 + tax",
    image: "/images-in-use/sasha-sheppard-pressed-flowers.jpg",
    widgetId: "6811247685be",
  },
];

// Saved for later — move entries back into `workshops` to restore cards
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const savedWorkshops: Workshop[] = [
  {
    title: "Summer Solstice Sound Bath: Ignite & Align",
    instructor: "Amanda Savoie",
    description: "Celebrate the height of the sun and the turning of the season with a deeply immersive sound bath experience rooted in intention, energy, and quiet ritual with Amanda Savoie.",
    fullDescription: "We&apos;ll begin with a guided journaling practice, inviting you to connect with what you&apos;re ready to call in, expand, and embody as the light reaches its peak. From there, you&apos;ll be carried through a restorative sound journey with crystal singing bowls and other resonant instruments, supporting release, alignment, and inner awakening.<br><br>We&apos;ll close with a gentle tea ritual and intentional moment to ground, integrate, and honour the shift into a new season.<br><br>This is a space to soften, reconnect, and step into your light.",
    location: "Bedford",
    dates: [
      "<strong>Date:</strong> Saturday, June 20th, 2026",
      "<strong>From:</strong> 6:00 pm - 7:30 pm"
    ],
    cost: "$30 + tax (10% off for Shanti members)",
    image: "/images-in-use/sound-bath.webp",
    widgetId: "6810924285be"
  },
];

export default function WorkshopsPage() {
  const [selectedWorkshop, setSelectedWorkshop] = useState<WorkshopRegistration | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [descriptionWorkshop, setDescriptionWorkshop] = useState<Workshop | null>(null);
  const [isDescriptionModalOpen, setIsDescriptionModalOpen] = useState(false);
  const [expandedBioIndex, setExpandedBioIndex] = useState<number | null>(null);

  const handleReadMore = (workshop: Workshop) => {
    setDescriptionWorkshop(workshop);
    setIsDescriptionModalOpen(true);
  };

  useEffect(() => {
    // Load Mindbody widget script
    const script = document.createElement('script');
    script.src = 'https://widgets.mindbodyonline.com/javascripts/healcode.js';
    script.type = 'text/javascript';
    script.async = true;
    script.onload = () => {
      window.HealCode?.init();
    };
    document.body.appendChild(script);

    return () => {
      // Cleanup: remove script when component unmounts
      if (document.body.contains(script)) {
        document.body.removeChild(script);
      }
    };
  }, []);

  useEffect(() => {
    window.HealCode?.init();
  }, []);

  // Re-initialize Mindbody widget when modal opens with a widget
  useEffect(() => {
    if (isModalOpen && selectedWorkshop?.widgetId) {
      setTimeout(() => {
        window.HealCode?.init();
      }, 100);
    }
  }, [isModalOpen, selectedWorkshop?.widgetId]);

  // Close our modal when user clicks on Mindbody widget's register button
  useEffect(() => {
    if (!isModalOpen) return;

    const handleWidgetButtonClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      
      // Check if the clicked element is a Mindbody register/signup button
      if (
        target.closest('a[data-hc-open-modal="modal-iframe"]') ||
        target.closest('.hc-button.signup_now') ||
        target.closest('[data-hc-open-modal]')
      ) {
        // Close our modal so Mindbody's modal can be fully interactive
        setTimeout(() => {
          setIsModalOpen(false);
        }, 100);
      }
    };

    // Add click listener to document
    document.addEventListener('click', handleWidgetButtonClick, true);

    return () => {
      document.removeEventListener('click', handleWidgetButtonClick, true);
    };
  }, [isModalOpen]);

  // Helper function to check if workshop registration is closed based on dates
  const isRegistrationClosed = (workshop: Pick<Workshop, "dates" | "registrationClosed">): boolean => {
    // If manually set, use that
    if (workshop.registrationClosed !== undefined) {
      return workshop.registrationClosed;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0); // Reset to start of day for comparison
    
    // Map month names to numbers
    const monthMap: { [key: string]: number } = {
      'january': 0, 'jan': 0, 'february': 1, 'feb': 1, 'march': 2, 'mar': 2,
      'april': 3, 'apr': 3, 'may': 4, 'june': 5, 'jun': 5,
      'july': 6, 'jul': 6, 'august': 7, 'aug': 7, 'september': 8, 'sep': 8,
      'october': 9, 'oct': 9, 'november': 10, 'nov': 10, 'december': 11, 'dec': 11
    };

    // Check all dates - registration is only closed if ALL dates have passed
    for (const dateString of workshop.dates) {
      // Extract date patterns like "October 16th", "Nov 29", "January 1st, 2026", etc.
      const dateMatch = dateString.match(/(January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+(\d+)(?:st|nd|rd|th)?(?:,?\s*(\d{4}))?/i);
      
      if (dateMatch) {
        const monthStr = dateMatch[1];
        const day = parseInt(dateMatch[2]);
        // Use parsed year if present, otherwise default to current year
        const year = dateMatch[3] ? parseInt(dateMatch[3]) : new Date().getFullYear();
        
        const month = monthMap[monthStr.toLowerCase()];
        const eventDate = new Date(year, month, day);
        
        // If any date is today or in the future, registration is still open
        if (eventDate >= today) {
          return false;
        }
      }
    }
    
    // All dates have passed (or no valid dates found), registration is closed
    return true;
  };

  const handleRegisterClick = (workshop: WorkshopRegistration) => {
    setSelectedWorkshop(workshop);
    setIsModalOpen(true);
  };

  function renderSessionRegistration(workshop: Workshop, session: WorkshopSession, className = "") {
    if (isRegistrationClosed({ dates: [session.date] })) {
      return (
        <p className="text-sm text-muted-foreground">
          {session.registrationUrl ? "Registration has closed" : `The ${session.location} series has started`}
        </p>
      );
    }

    const buttonClassName = `gradient-sage text-white hover:opacity-90 ${className}`;

    if (session.registrationUrl) {
      return (
        <Button asChild className={buttonClassName}>
          <a href={session.registrationUrl} target="_blank" rel="noopener noreferrer">
            Register for {session.location}
          </a>
        </Button>
      );
    }

    return (
      <Button
        onClick={() => handleRegisterClick({
          title: `${workshop.title} — ${session.location}`,
          dates: [session.date],
          widgetId: workshop.widgetId,
          enrollmentId: session.enrollmentId,
        })}
        className={buttonClassName}
      >
        Register for {session.location}
      </Button>
    );
  }

  return (
    <>
      <PageHero
        badge="Deepen Your Practice"
        title={<>Workshops & <span className="gradient-sage-text">Special Events</span></>}
        subtitle="Join us for special workshops and events designed to deepen your practice and expand your understanding of yoga. From traditional Ashtanga to specialized techniques, we offer a variety of opportunities to grow."
        note="Please note: all events require registration in advance"
      />

      {/* Featured Workshop */}
      {workshops.filter(w => w.featured).map((workshop) => (
        <section key={workshop.title} id={workshop.id} className="scroll-mt-24 pt-24 pb-12 bg-gradient-to-b from-background to-muted/30">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-1 items-start gap-y-8 lg:grid-cols-2 lg:grid-rows-[auto_1fr] lg:gap-x-12 lg:gap-y-5">
              {workshop.image ? (
                <div className="relative aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl">
                  <Image
                    src={workshop.image}
                    alt={workshop.imageAlt ?? workshop.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover"
                    style={workshop.imagePosition ? { objectPosition: workshop.imagePosition } : undefined}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                  
                  {/* Location Badge */}
                  {!workshop.hideLocationBadge && (
                    <div className="absolute top-6 right-6 bg-white/95 backdrop-blur-sm px-6 py-4 rounded-2xl shadow-xl">
                      <div className="text-center">
                        <div className="text-lg font-bold text-sage-green">{workshop.location}</div>
                        <div className="text-sm text-muted-foreground" dangerouslySetInnerHTML={{ __html: workshop.dates[0] }} />
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="relative aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl bg-gradient-to-br from-sage-green/20 to-sage-green/5 flex items-center justify-center">
                  <div className="text-center p-8">
                    <div className="text-lg font-bold text-sage-green">{workshop.location}</div>
                    <div className="text-sm text-muted-foreground mt-2" dangerouslySetInnerHTML={{ __html: workshop.dates[0] }} />
                  </div>
                </div>
              )}

              <div className="space-y-6 lg:col-start-2 lg:row-start-1 lg:space-y-4 xl:space-y-6">
                <Badge variant="secondary" className="mb-4 bg-sage-green/10 text-sage-green border-sage-green/20 lg:mb-2 xl:mb-4">
                  Featured Workshop
                </Badge>

                <h2 className="text-4xl font-bold lg:text-3xl xl:text-4xl">
                  {workshop.title}
                </h2>

                {workshop.instructor && (
                  <p className="text-sage-green text-xl font-medium">with {workshop.instructor}</p>
                )}

                <p className="text-xl text-muted-foreground leading-relaxed lg:text-lg xl:text-xl">
                  {workshop.description}
                </p>

                {workshop.fullDescription && (
                  <button
                    onClick={() => handleReadMore(workshop)}
                    className="text-sage-green hover:text-sage-green/80 text-sm font-medium underline underline-offset-2 text-left transition-colors"
                  >
                    Read Full Description →
                  </button>
                )}

                {(workshop.dates.length > 0 || workshop.duration) && (
                  <div className="space-y-2">
                    {workshop.dates.map((date, i) => (
                      <div key={i} className="text-muted-foreground" dangerouslySetInnerHTML={{ __html: date }} />
                    ))}
                    {workshop.duration && (
                      <div className="font-medium text-sage-green">
                        {workshop.duration}
                      </div>
                    )}
                  </div>
                )}

                {workshop.dropIn && (
                  <div className="text-sm text-muted-foreground italic">
                    {workshop.dropIn}
                  </div>
                )}

                {workshop.discount && (
                  <div className="text-sm text-sage-green font-medium">
                    {workshop.discount}
                  </div>
                )}

                {!workshop.sessions && (
                  <Button
                    onClick={() => handleRegisterClick(workshop)}
                    className="gradient-sage text-white hover:opacity-90 shadow-lg"
                  >
                    Register Now
                  </Button>
                )}
              </div>

              {workshop.donation && (
                <div className="space-y-2 rounded-xl border border-sage-green/20 bg-sage-green/5 p-4 lg:col-start-2 lg:row-start-2">
                  <h3 className="font-semibold">By donation</h3>
                  <p className="text-sm text-muted-foreground">{workshop.donation.description}</p>
                  <ul className="flex flex-wrap gap-x-4 gap-y-2 text-sm font-medium">
                    {workshop.donation.links.map(({ href, label }) => (
                      <li key={href}>
                        <a href={href} className="underline underline-offset-4 hover:text-sage-green">{label}</a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {workshop.sessions && (
                <ul className="grid gap-4 sm:grid-cols-2 lg:col-start-1 lg:row-start-2">
                  {workshop.sessions.map((session) => (
                    <li key={session.location} className="flex flex-col items-start gap-3 rounded-xl border border-sage-green/20 p-4">
                      <div className="flex-1 space-y-1">
                        <h3 className="font-semibold">{session.location}</h3>
                        <p className="text-sm text-muted-foreground">{session.date}</p>
                        {session.time && <p className="text-sm text-muted-foreground">{session.time}</p>}
                      </div>
                      {renderSessionRegistration(workshop, session)}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
      ))}

      {/* Other Workshops Grid */}
      <section className="pt-12 pb-24 bg-gradient-to-b from-muted/30 to-background">
        <div className="container mx-auto px-4">
          <div className="mx-auto grid max-w-2xl grid-cols-1 items-stretch gap-8 lg:max-w-none lg:grid-cols-3">
            {workshops.filter(w => !w.featured).map((workshop, index) => (
              <div key={index} className="bg-white rounded-xl overflow-hidden shadow-lg flex flex-col">
                {workshop.image ? (
                  <div className="aspect-[3/2] relative">
                    <Image
                      src={workshop.image}
                      alt={workshop.title}
                      fill
                      sizes="(min-width: 1024px) 33vw, (min-width: 768px) 672px, 100vw"
                      className="object-cover"
                      style={workshop.imagePosition ? { objectPosition: workshop.imagePosition } : undefined}
                    />
                    <div className="absolute top-4 right-4">
                      <Badge className="bg-white/90 text-gray-900 backdrop-blur-sm">
                        {workshop.location}
                      </Badge>
                    </div>
                  </div>
                ) : (
                  <div className="aspect-[3/2] relative bg-gradient-to-br from-sage-green/20 to-sage-green/5 flex items-center justify-center">
                    <div className="text-center p-4">
                      <Badge className="bg-white/90 text-gray-900 backdrop-blur-sm">
                        {workshop.location}
                      </Badge>
                    </div>
                  </div>
                )}
                <div className="p-6 space-y-4 flex flex-col flex-grow">
                  <h3 className="text-2xl font-bold">{workshop.title}</h3>
                  {workshop.instructor && (
                    <p className="text-sage-green font-medium">with {workshop.instructor}</p>
                  )}
                  <p className="text-muted-foreground">{workshop.description}</p>
                  {workshop.fullDescription && (
                    <button
                      onClick={() => handleReadMore(workshop)}
                      className="text-sage-green hover:text-sage-green/80 text-sm font-medium underline underline-offset-2 text-left transition-colors"
                    >
                      Read Full Description →
                    </button>
                  )}
                  {workshop.instructorBio && (
                    <div className="space-y-2">
                      <button
                        onClick={() => setExpandedBioIndex(expandedBioIndex === index ? null : index)}
                        className="text-sage-green hover:text-sage-green/80 text-sm font-medium underline underline-offset-2 text-left transition-colors flex items-center gap-1"
                      >
                        {expandedBioIndex === index ? "Hide" : "Read"} {workshop.instructor?.split(' ')[0]}&apos;s full bio
                        <span className={`transition-transform duration-200 ${expandedBioIndex === index ? 'rotate-180' : ''}`}>
                          ▼
                        </span>
                      </button>
                      {expandedBioIndex === index && (
                        <div className="text-sm text-muted-foreground bg-muted/30 p-4 rounded-lg border border-sage-green/10 animate-in fade-in slide-in-from-top-2 duration-200">
                          {workshop.instructorBio}
                        </div>
                      )}
                    </div>
                  )}
                  <div className="space-y-1">
                    {workshop.dates.map((date, i) => (
                      <div key={i} className="text-sm text-muted-foreground" dangerouslySetInnerHTML={{ __html: date }} />
                    ))}
                    {workshop.duration && (
                      <div className="text-sm font-medium text-sage-green">
                        {workshop.duration}
                      </div>
                    )}
                  </div>
                  {workshop.dropIn && (
                    <div className="text-xs text-muted-foreground italic">
                      {workshop.dropIn}
                    </div>
                  )}
                  {workshop.discount && (
                    <div className="text-xs text-sage-green font-medium">
                      {workshop.discount}
                    </div>
                  )}
                  <div className="mt-auto pt-2">
                    {workshop.sessions ? (
                      <div className="space-y-2">
                        {workshop.sessions.some(({ date }) => !isRegistrationClosed({ dates: [date] })) && (
                          <p className="text-sm text-muted-foreground">
                            Click the registration buttons for date and time information.
                          </p>
                        )}
                        <ul className="grid grid-cols-2 gap-2">
                          {workshop.sessions.map((session) => (
                            <li key={session.location}>
                              {renderSessionRegistration(workshop, session, "h-full min-h-9 w-full whitespace-normal px-1 text-center leading-tight")}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : (
                      <Button
                        onClick={() => handleRegisterClick(workshop)}
                        className="w-full gradient-sage text-white hover:opacity-90"
                      >
                        Register Now
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Registration Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto" aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle className="text-3xl font-bold mb-2">
              {selectedWorkshop?.title}
            </DialogTitle>
            {selectedWorkshop?.hasMultipleOptions && selectedWorkshop && !isRegistrationClosed(selectedWorkshop) && (
              <p className="text-sage-green text-lg font-medium">
                Select your preferred location and time below
              </p>
            )}
          </DialogHeader>
          <div className="mt-6">
            {selectedWorkshop && isRegistrationClosed(selectedWorkshop) ? (
              <div className="text-center py-12 px-4 bg-muted/30 rounded-lg">
                <p className="text-xl text-muted-foreground mb-8 leading-relaxed max-w-2xl mx-auto">
                  Registration for this event has already closed. If you would like to request to join this event late, please contact us using the button below.
                </p>
                <Button 
                  asChild
                  className="gradient-sage text-white hover:opacity-90 text-lg px-8 py-6"
                >
                  <a
                    href={`mailto:info@shantihotyoga.ca?subject=Join ${encodeURIComponent(selectedWorkshop.title)} Late`}
                  >
                    Contact Us
                  </a>
                </Button>
              </div>
            ) : selectedWorkshop?.widgetId ? (
              <div
                className="bg-gradient-to-b from-muted/20 to-background p-6 rounded-lg border border-sage-green/20"
                data-enrollment-id={selectedWorkshop.enrollmentId}
              >
                {selectedWorkshop.enrollmentId && (
                  <style>{`
                    [data-enrollment-id="${selectedWorkshop.enrollmentId}"] .healcode.enrollments > :is(.header, .navigation),
                    [data-enrollment-id="${selectedWorkshop.enrollmentId}"] [data-hc-mbo-class-id]:not([data-hc-mbo-class-id="${selectedWorkshop.enrollmentId}"]) {
                      display: none !important;
                    }
                  `}</style>
                )}
                <div 
                  dangerouslySetInnerHTML={{ 
                    __html: `<healcode-widget data-type="enrollments" data-widget-partner="object" data-widget-id="${selectedWorkshop.widgetId}" data-widget-version="0"></healcode-widget>` 
                  }} 
                />
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-muted-foreground mb-4">Registration widget not configured for this workshop.</p>
                <Button 
                  asChild
                  className="mt-4 gradient-sage text-white hover:opacity-90"
                >
                  <a
                    href="https://clients.mindbodyonline.com/classic/mainclass?studioid=11233"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Register on Mindbody
                  </a>
                </Button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Full Description Modal */}
      <Dialog open={isDescriptionModalOpen} onOpenChange={setIsDescriptionModalOpen}>
        <DialogContent className="max-w-2xl max-h-[75vh] overflow-y-auto my-8">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold mb-1">
              {descriptionWorkshop?.title}
            </DialogTitle>
            {descriptionWorkshop?.instructor && (
              <p className="text-sage-green font-medium">
                with {descriptionWorkshop.instructor}
              </p>
            )}
          </DialogHeader>
          <div className="mt-4 space-y-4">
            {descriptionWorkshop?.fullDescription && (
              <DialogDescription asChild>
                <div
                  className="text-muted-foreground leading-relaxed prose prose-sage max-w-none"
                  dangerouslySetInnerHTML={{ __html: descriptionWorkshop.fullDescription }}
                />
              </DialogDescription>
            )}
            <div className="pt-4 border-t border-sage-green/20 space-y-2">
              {descriptionWorkshop?.dates.map((date, i) => (
                <div key={i} className="text-sm text-muted-foreground" dangerouslySetInnerHTML={{ __html: date }} />
              ))}
              <div className="text-sm text-muted-foreground">
                <strong>Location:</strong> {descriptionWorkshop?.location}
              </div>
              {descriptionWorkshop?.cost && (
                <div className="text-sm font-medium text-sage-green">
                  <strong>Cost:</strong> {descriptionWorkshop.cost}
                </div>
              )}
            </div>
            <div className="pt-4">
              <Button 
                onClick={() => {
                  setIsDescriptionModalOpen(false);
                  if (descriptionWorkshop) {
                    handleRegisterClick(descriptionWorkshop);
                  }
                }}
                className="w-full gradient-sage text-white hover:opacity-90"
              >
                Register Now
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

    </>
  );
}

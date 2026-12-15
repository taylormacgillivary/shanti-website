import { type NavItem } from "@/types";

export const GIFT_CARD_CHECKOUT_URL = "https://clients.mindbodyonline.com/classic/ws?studioid=11233&stype=42&giftCardID=364";

export const siteConfig = {
    name: "Shanti Hot Yoga",
    description: "A hot yoga studio in your neighborhood.",
    url: "https://shantihotyoga.com",
    ogImage: "https://shantihotyoga.com/og.jpg",
    links: {
        twitter: "https://twitter.com/shantihotyoga",
        facebook: "https://facebook.com/shantihotyoga",
    },
    mainNav: [
        {
            title: "Schedule",
            href: "/schedule",
        },
        {
            title: "Membership",
            items: [
                {
                    title: "View All Passes & Memberships",
                    href: "/memberships",
                    description: "Browse our membership options and class passes.",
                },
                {
                    title: "Gift Cards",
                    href: "/gift-cards",
                    description: "Give a Shanti Hot Yoga gift card.",
                },
                {
                    title: "Suspend or Cancel Your Membership",
                    href: "/memberships/suspend-or-cancel",
                    description: "Manage your membership status.",
                },
            ],
        },
        {
            title: "Workshops",
            href: "/workshops",
        },
        {
            title: "Retreats",
            href: "/retreats/patagonia",
        },
    ] satisfies NavItem[],
    studiosNav: [
        {
            title: "Teachers",
            href: "/teachers",
            description: "Meet our experienced yoga instructors.",
        },
        {
            title: "All Retreats",
            href: "/retreats",
            description: "Join us on an adventure to beautiful destinations around the world.",
            featured: true,
            image: "/images-in-use/Retreats/windhorse-farm-canada.jpeg",
        },
        {
            title: "Ayurvedic Treatments",
            href: "https://www.mohanayurveda.com/",
            description: "Book treatments with our Ayurvedic partner, Mohan Ayurveda",
            external: true,
        },
        {
            title: "Energy Exchange",
            href: "/energy-exchange",
            description: "Practice yoga in exchange for your time.",
        },
        {
            title: "About Us",
            href: "/about",
            description: "Learn more about our story and mission.",
        },
        {
            title: "Shanti Online",
            href: "/shanti-online",
            description: "Your virtual yoga studio.",
        },
        {
            title: "Contact",
            href: "/contact",
            description: "Get in touch with any of our locations.",
        }
    ] satisfies NavItem[],
    trainingsNav: [
        {
            title: "YTT 200 Hour",
            href: "/teacher-training/ytt-200-hour",
            description: "Our foundational yoga teacher training program.",
        },
        {
            title: "YTT 500 Hour",
            href: "/teacher-training/ytt-500-hour",
            description: "Advanced certification for experienced yoga teachers.",
        },
        {
            title: "Teaching Mentorship",
            href: "/teacher-training/mentorship-program",
            description: "Receive guidance and feedback to grow as a teacher.",
        },
        {
            title: "Yin Yoga",
            href: "/teacher-training/yin-teacher-training",
            description: "Deepen your practice and learn to teach yin yoga.",
        },
        {
            title: "Yoga Nidra",
            href: "/teacher-training/yoga-nidra",
            description: "Learn to guide the ancient practice of yogic sleep.",
        },
        {
            title: "Vinyasa Krama",
            href: "/teacher-training/vinyasa-krama",
            description: "The Integration of Movement, Prana & Sequencing.",
        },
        {
            title: "Kundalini Yoga",
            href: "/teacher-training/kundalini-yoga",
            description: "Uncover your full potential to Teach, to Practice, to Live.",
        },
        {
            title: "Chair Yoga",
            href: "/teacher-training/chair-yoga-teacher-training",
            description: "Learn to teach accessible yoga for all mobilities.",
        },
        {
            title: "Pranayama Yoga",
            href: "/teacher-training/pranayama-yoga-teacher-training",
            description: "Explore the power of breath in your practice.",
        },
        {
            title: "Myofascial Release",
            href: "/teacher-training/myofascial-release",
            description: "Dive into the web-like connective tissue that wraps every muscle, organ, and bone.",
        },
    ] as NavItem[],
    coursesNav: [
        {
            title: "Chanting | Mantras | Sanskrit",
            href: "/teacher-training/courses/chanting-mantras-sanskrit",
            description: "Sacred sounds and ancient language in yoga practice.",
        },
        {
            title: "Yoga In Action",
            href: "/teacher-training/courses/yoga-in-action",
            description: "Bringing yoga principles into daily life.",
        },
        {
            title: "The Art of Presence",
            href: "/teacher-training/courses/meditation",
            description: "Meditation for modern life.",
        },
        {
            title: "Advanced Asana Practice",
            href: "/teacher-training/courses/advanced-asana",
            description: "Exploring advanced yoga postures.",
        },
        {
            title: "Beating Burnout",
            href: "/teacher-training/courses/beating-burnout",
            description: "Using yoga to prevent and recover from burnout.",
        },
        {
            title: "Development & Promotion",
            href: "/teacher-training/courses/development-promotion",
            description: "Growing your yoga teaching career.",
        },
    ] as NavItem[],
};

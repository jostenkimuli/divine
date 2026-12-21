export type ServiceSchedule = {
  id: string;
  category: "Sunday Service" | "Midweek Programme";
  day: string;
  title: string;
  time: string;
  endTime?: string;
  note?: string;
  needsReview?: boolean;
};

export type MinistryArea = {
  id: string;
  title: string;
  eyebrow: string;
  description: string;
  meeting?: string;
  icon: "youth" | "children" | "games";
};

export const siteConfig = {
  name: "Annointed Divine Word Ministries International",
  shortName: "ADWMI",
  description:
    "A welcoming ministry in Kampala, Uganda, for worship, healing, deliverance, prophetic worship, discipleship and purposeful leadership.",
  url: process.env.APP_URL ?? "http://localhost:3000",
  timezone: "Africa/Kampala",
  timezoneLabel: "East Africa Time (EAT)",
  currency: "UGX",
  vision:
    "Restoring lives, Equipping leaders & Transforming generations.",
  mission:
    "To demonstrate God's divine power through healing, deliverance, and prophetic worship while discipling and supporting people of all ages to fulfill their destiny.",
  location: {
    address: "Kawempe – Nakamilo, behind Europet petrol station, opposite NIRA",
    city: "Kampala, Uganda",
  },
  contact: {
    email: "adwminternationalkampala@gmail.com",
    phones: [
      { label: "070 202 1438", href: "tel:+256702021438" },
      { label: "070 120 4710", href: "tel:+256701204710" },
      { label: "075 582 1097", href: "tel:+256755821097" },
      { label: "078 544 1246", href: "tel:+256785441246" },
    ],
  },
  languages: ["English", "Luganda", "Kiswahili", "Others"],
  schedules: [
    {
      id: "sunday-morning",
      category: "Sunday Service",
      day: "Sunday",
      title: "Morning Service",
      time: "7:00 AM",
      endTime: "10:00 AM",
    },
    {
      id: "sunday-second",
      category: "Sunday Service",
      day: "Sunday",
      title: "Second Service",
      time: "10:00 AM",
      endTime: "2:00 PM",
      needsReview: true,
    },
    {
      id: "sunday-evening",
      category: "Sunday Service",
      day: "Sunday",
      title: "Evening Service",
      time: "5:00 PM",
      endTime: "8:30 PM",
    },
    {
      id: "monday-fellowship",
      category: "Midweek Programme",
      day: "Monday",
      title: "Youth & Married(s) Fellowship",
      time: "5:00 PM",
    },
    {
      id: "tuesday-service",
      category: "Midweek Programme",
      day: "Tuesday",
      title: "Tuesday Service",
      time: "5:00 PM",
      endTime: "8:00 PM",
    },
    {
      id: "wednesday-study",
      category: "Midweek Programme",
      day: "Wednesday",
      title: "Bible Study",
      time: "6:00 PM",
      endTime: "9:00 PM",
    },
    {
      id: "friday-prayer",
      category: "Midweek Programme",
      day: "Friday",
      title: "Prayer Altar",
      time: "5:00 PM",
      endTime: "9:00 PM",
    },
  ] satisfies ServiceSchedule[],
  ministries: [
    {
      id: "youth-fellowship",
      title: "Youth & Married(s) Fellowship",
      eyebrow: "Monday gathering",
      description:
        "A midweek fellowship for young people and married couples, with time for connection, biblical learning and prayer.",
      meeting: "Mondays · 5:00 PM",
      icon: "youth",
    },
    {
      id: "children-hub",
      title: "Children Hub",
      eyebrow: "For children",
      description:
        "A welcoming place for children to learn, grow and take part in age-appropriate ministry activities.",
      icon: "children",
    },
    {
      id: "youth-games",
      title: "Youth Games",
      eyebrow: "Fellowship in action",
      description:
        "An activity-filled opportunity for young people to connect, build friendships and serve together.",
      icon: "games",
    },
  ] satisfies MinistryArea[],
} as const;

export type NavItem = {
  label: string;
  href: string;
  children?: NavItem[];
  isExternal?: boolean;
  openInNewTab?: boolean;
};

const staticNavigation: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  {
    label: "Services",
    href: "/services",
    children: [
      { label: "All services", href: "/services" },
      { label: "Morning Service", href: "/services/morning-service" },
      { label: "Second Service", href: "/services/second-service" },
      { label: "Deliverance Service", href: "/services/deliverance-service" },
      { label: "Tuesday Divine Connection Service", href: "/services/tuesday-divine-connection-service" },
      { label: "Friday International Altar Service", href: "/services/friday-international-altar-service" },
    ],
  },
  { label: "Ministries", href: "/ministries" },
  { label: "Worship", href: "/worship" },
  { label: "Events", href: "/events" },
  { label: "Contact", href: "/contact" },
];

export const primaryNavigation = staticNavigation;

export function buildPrimaryNavigation(
  ministryPages: Array<{ name: string; slug: string }>,
): NavItem[] {
  return staticNavigation.map((item) =>
    item.label === "Ministries"
      ? {
          ...item,
          children: [
            { label: "All ministries", href: "/ministries" },
            ...ministryPages.map((ministry) => ({
              label: ministry.name,
              href: `/ministries/${ministry.slug}`,
            })),
          ],
        }
      : item,
  );
}

export const footerNavigation = [
  {
    title: "Discover",
    links: [
      { label: "About the ministry", href: "/about" },
      { label: "Service schedule", href: "/services" },
      { label: "Our ministries", href: "/ministries" },
      { label: "Sermons & worship", href: "/worship" },
      { label: "Events", href: "/events" },
    ],
  },
  {
    title: "Connect",
    links: [
      { label: "Give", href: "/give" },
      { label: "Prayer & care", href: "/prayer" },
      { label: "Contact us", href: "/contact" },
      { label: "Member login", href: "/login" },
    ],
  },
] as const;

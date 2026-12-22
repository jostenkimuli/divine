import { siteConfig } from "@/lib/site-config";

export type CmsContentSeed = {
  key: string;
  page: string;
  section: string;
  eyebrow?: string;
  title?: string;
  summary?: string;
  body?: string;
  primaryLabel?: string;
  primaryHref?: string;
  secondaryLabel?: string;
  secondaryHref?: string;
  imageKey?: string;
  videoUrl?: string;
  sortOrder?: number;
};

export type CmsItemSeed = {
  contentKey: string;
  title?: string;
  label?: string;
  value?: string;
  body?: string;
  href?: string;
  icon?: string;
  imageKey?: string;
  imageUrl?: string;
  sortOrder?: number;
};

export type CmsMediaLinkSeed = {
  key: string;
  kind: "image" | "youtube" | "link";
  title?: string;
  url?: string;
  imageKey?: string;
  alt?: string;
  caption?: string;
  sortOrder?: number;
};

export type CmsNavGroupSeed = {
  key: string;
  label: string;
  scope: string;
  sortOrder?: number;
};

export type CmsNavItemSeed = {
  key: string;
  scope: string;
  label: string;
  href: string;
  groupKey?: string;
  parentKey?: string;
  description?: string;
  icon?: string;
  isExternal?: boolean;
  openInNewTab?: boolean;
  dynamicChildren?: boolean;
  sortOrder?: number;
};

export const cmsContentSeeds: CmsContentSeed[] = [
  {
    key: "layout.header-banner", page: "layout", section: "header banner",
    body: "Sunday services: 7:00 AM, 10:00 AM & 5:00 PM · All are welcome",
    primaryLabel: "View schedule", primaryHref: "/services",
  },
  {
    key: "layout.header-actions", page: "layout", section: "header actions",
    primaryLabel: "Watch live", primaryHref: "/worship#watch-live",
    secondaryLabel: "Give", secondaryHref: "/give",
    body: `${siteConfig.location.city} · ${siteConfig.timezoneLabel}`,
  },
  {
    key: "layout.footer-intro", page: "layout", section: "footer introduction",
    title: "Annointed Divine Word", summary: "Ministries International", body: siteConfig.vision,
  },
  {
    key: "layout.footer-updates", page: "layout", section: "footer updates",
    title: "Ministry updates",
    body: "Receive service reminders and approved ministry news by email.",
  },

  {
    key: "home.hero", page: "home", section: "hero",
    eyebrow: "Kampala, Uganda",
    title: siteConfig.name,
    body: "A welcoming place for worship, healing, deliverance and purpose — restoring lives, equipping leaders and transforming generations.",
    primaryLabel: "Plan a visit", primaryHref: "/contact",
    secondaryLabel: "Watch live", secondaryHref: "/worship#watch-live",
    summary: "Sundays from 7:00 AM",
  },
  {
    key: "home.hero-gathering", page: "home", section: "next gathering",
    eyebrow: "Your next gathering", title: "Sunday worship",
    primaryLabel: "View the full schedule", primaryHref: "/services",
  },
  {
    key: "home.hero-carousel", page: "home", section: "hero carousel",
    eyebrow: "Homepage hero carousel",
    title: "Home hero carousel settings",
    summary: "fade",
    body: "7",
    primaryLabel: "Transition: use fade or slide in Summary. Auto-scroll seconds in Body.",
  },
  {
    key: "home.services", page: "home", section: "service times",
    eyebrow: "Gather with us", title: "Service times & location",
    body: "Come and worship with us. Our schedule is shown in East Africa Time for clarity.",
    primaryLabel: "Full schedule", primaryHref: "/services",
  },
  {
    key: "home.vision-mission", page: "home", section: "vision and mission",
    eyebrow: "Our purpose", title: "A ministry for this whole person and this whole generation",
    body: "Our shared purpose gives every gathering, programme and act of care a clear direction.",
    primaryLabel: "About the ministry", primaryHref: "/about",
  },
  {
    key: "home.worship", page: "home", section: "worship",
    eyebrow: "Watch & listen", title: "Worship wherever you are",
    body: "Join a broadcast when one is active, and return for approved sermons and study resources.",
    primaryLabel: "Visit worship centre", primaryHref: "/worship",
    secondaryLabel: "Watch live", secondaryHref: "/worship#watch-live",
  },
  {
    key: "home.ministries", page: "home", section: "ministries",
    eyebrow: "Grow with us", title: "A place for every generation",
    body: "Take part in the activities shown below. Contact our team for current programme details.",
    primaryLabel: "Explore ministries", primaryHref: "/ministries",
  },
  {
    key: "home.events", page: "home", section: "events",
    eyebrow: "Gather together", title: "Upcoming events",
    body: "Approved ministry events, including dates, venues and registration details, will be listed here.",
    primaryLabel: "View events", primaryHref: "/events",
  },
  {
    key: "home.study", page: "home", section: "study",
    eyebrow: "Study & devotionals", title: "Grow deeper in Scripture throughout the week",
    body: "Our weekly study space will hold approved devotionals, reflection guides and resources for personal and group study.",
    primaryLabel: "Explore devotionals", primaryHref: "/devotionals",
    secondaryLabel: "Bible study information", secondaryHref: "/worship#bible-study",
    summary: "Wednesdays · 6:00 PM – 9:00 PM · EAT",
  },
  {
    key: "home.give", page: "home", section: "giving",
    eyebrow: "Stewardship & generosity",
    title: "Partner with us in restoring lives and transforming generations",
    body: "Giving supports worship, discipleship, children and youth activities, outreach and pastoral care. Ministry-approved offline instructions will be published after verification.",
    primaryLabel: "View giving information", primaryHref: "/give",
  },
  {
    key: "home.prayer", page: "home", section: "prayer",
    eyebrow: "Prayer & care", title: "How can we pray for you?",
    body: "Share a prayer request or ask for pastoral follow-up. You do not have to give your name, and your request is never displayed publicly.",
    summary: "This form is not monitored continuously and is not an emergency service. Please contact local emergency services when immediate help is required.",
  },
  {
    key: "home.location", page: "home", section: "location",
    eyebrow: "Visit or reach out", title: "Find us in Kawempe",
    body: "We welcome visitors. Contact the ministry office before a special visit so we can assist you well.",
    primaryLabel: "Contact the ministry", primaryHref: "/contact",
    summary: "Map link pending location verification",
  },
  {
    key: "home.vision-note", page: "home", section: "vision note",
    body: "We envision lives renewed, leaders prepared and generations shaped for a meaningful destiny.",
  },
  {
    key: "home.worship-empty", page: "home", section: "worship empty state",
    title: "No broadcast is live right now",
    body: "When an approved livestream begins, it will appear here with a direct viewing option. Our sermon archive will grow as approved teaching is published.",
    primaryLabel: "Watch live", primaryHref: "/worship#watch-live",
  },
  {
    key: "home.events-empty", page: "home", section: "events empty state",
    title: "No upcoming events are published yet",
    body: "Please check back soon. For time-sensitive information, contact the ministry office directly.",
    primaryLabel: "Contact the ministry", primaryHref: "/contact",
  },
  {
    key: "home.study-details", page: "home", section: "study details",
    title: "Wednesdays",
    summary: "6:00 PM – 9:00 PM · EAT",
  },
  {
    key: "home.prayer-note", page: "home", section: "prayer note",
    title: "A note on urgent needs",
    body: "This form is not monitored continuously and is not an emergency service. Please contact local emergency services when immediate help is required.",
  },
  {
    key: "home.location-note", page: "home", section: "location note",
    title: "Kawempe – Nakamilo, Kampala",
    body: "Behind Europet petrol station, opposite NIRA. Please contact the office for specific visit or access instructions.",
  },

  {
    key: "about.hero", page: "about", section: "hero",
    eyebrow: "About the ministry",
    title: "Restoring lives. Equipping leaders. Transforming generations.",
    body: "We gather in Kampala for worship and prayer, to demonstrate God’s divine power, and to disciple and support people of all ages toward their God-given destiny.",
  },
  {
    key: "about.who", page: "about", section: "who we are",
    eyebrow: "Who we are", title: "A ministry of worship, healing and purpose",
    body: "Annointed Divine Word Ministries International is a Christian ministry community based in Kawempe, Kampala, Uganda. Our published purpose is to make space for God’s power to be demonstrated while caring for and growing people of every age.",
  },
  {
    key: "about.governance", page: "about", section: "content governance",
    eyebrow: "Content governance", title: "Our story and beliefs will be shared with care",
    body: "To avoid publishing unverified history or doctrine, the ministry’s approved story, statement of faith and leadership profiles will be added only after review and approval by ministry leadership.",
    summary: "This page deliberately does not invent founding dates, leader biographies, credentials, beliefs or branch locations. Those items remain pending approval.",
  },
  {
    key: "about.languages", page: "about", section: "languages",
    title: "Languages of welcome",
    body: "The languages shown on the ministry’s supplied material are:",
  },
  {
    key: "about.cta", page: "about", section: "call to action",
    eyebrow: "Join the gathering", title: "Come and worship with us",
    body: "Find our Sunday and midweek programmes, or contact the ministry office for help.",
    primaryLabel: "Service times", primaryHref: "/services",
    secondaryLabel: "Contact us", secondaryHref: "/contact",
  },

  {
    key: "services.hero", page: "services", section: "hero",
    eyebrow: "Gather with us", title: "Service times & weekly programmes",
    body: `All times are shown in ${siteConfig.timezoneLabel}. Everyone is welcome to join us in person at our Kawempe ministry location.`,
  },
  {
    key: "services.sunday", page: "services", section: "sunday worship",
    eyebrow: "Sunday worship", title: "Come and worship",
    body: "Our Sunday services include times for worship, biblical teaching, prayer and ministry activities.",
  },
  {
    key: "services.overlap", page: "services", section: "schedule review",
    body: "The supplied second Sunday service begins at 10:00 AM, exactly when the morning service ends. This handover time is marked for ministry confirmation before the final schedule is published.",
  },
  {
    key: "services.midweek", page: "services", section: "midweek programmes",
    eyebrow: "Midweek programmes", title: "Grow throughout the week",
    body: "Join our scheduled programmes for fellowship, prayer and biblical learning.",
    summary: "Programme names and times are reproduced from the ministry’s supplied information and remain subject to final confirmation.",
  },
  {
    key: "services.directory", page: "services", section: "service pages",
    eyebrow: "Service pages", title: "Explore each service",
    body: "Open a service page for the next program, previous stream, highlights, and member testimonies.",
  },
  {
    key: "services.visit", page: "services", section: "visit",
    eyebrow: "Visit us", title: "Kawempe – Nakamilo, Kampala",
    body: "Behind Europet petrol station, opposite NIRA, Kampala, Uganda.",
    primaryLabel: "Contact the office", primaryHref: "/contact",
  },

  {
    key: "ministries.hero", page: "ministries", section: "hero",
    eyebrow: "Grow with us", title: "Ministries for people of all ages",
    body: "Take part in the activities shown below, connect with others in the ministry community, and discover where you can grow and serve.",
  },
  {
    key: "ministries.directory", page: "ministries", section: "directory",
    eyebrow: "Ministry directory", title: "Find your place of connection",
    body: "These ministries are maintained by the ministry team. Open a ministry for its calendar, highlights, leadership, vision and mission.",
    summary: "Details will be published by the ministry office.",
  },
  {
    key: "ministries.get-involved", page: "ministries", section: "get involved",
    eyebrow: "Get involved", title: "Ask us how you can join",
    body: "Contact the ministry office with the programme you are interested in. Our team can share current meeting details and help you find the right next step.",
    primaryLabel: "Send an enquiry", primaryHref: "/contact",
  },

  {
    key: "worship.hero", page: "worship", section: "hero",
    eyebrow: "Watch & listen", title: "Worship with us",
    body: "Join a broadcast when one is active, follow our approved teaching archive, and grow through the midweek Bible study.",
  },
  {
    key: "worship.live", page: "worship", section: "live broadcast",
    eyebrow: "Live broadcast", title: "Watch live",
    body: "Approved broadcasts will appear here. If a video cannot be embedded, a direct link to the hosting platform is always provided.",
    summary: "The broadcast is currently offline. Please check back before a service, or contact the ministry office if you need assistance.",
    primaryLabel: "Contact the ministry", primaryHref: "/contact",
  },
  {
    key: "worship.live-empty", page: "worship", section: "live empty state",
    title: "No broadcast is live right now",
    body: "The broadcast is currently offline. Please check back before a service, or contact the ministry office if you need assistance.",
    primaryLabel: "Contact the ministry", primaryHref: "/contact",
  },
  {
    key: "worship.study-card", page: "worship", section: "bible study card",
    title: "Wednesday evenings",
    summary: "6:00 PM – 9:00 PM · EAT",
  },
  {
    key: "worship.sermons", page: "worship", section: "sermon archive",
    eyebrow: "Sermon archive", title: "Teaching for every season",
    body: "Published messages include the title, preacher, date, scripture reference and available media.",
    summary: "No sermons have been published yet. Approved messages and notes will be added here by the ministry content team.",
  },
  {
    key: "worship.study", page: "worship", section: "bible study",
    eyebrow: "Study together", title: "Open your Bible with us",
    body: "Our Wednesday Bible study is a midweek gathering for biblical learning, reflection and prayer. Contact the office for current venue details.",
    summary: "Wednesday evenings · 6:00 PM – 9:00 PM · EAT",
    primaryLabel: "Explore devotionals", primaryHref: "/devotionals",
    secondaryLabel: "Ask about the study", secondaryHref: "/contact",
  },
  {
    key: "worship.visit", page: "worship", section: "plan a visit",
    title: "Plan a visit",
    body: "Sunday services begin at 7:00 AM. Contact us for helpful arrival information.",
    primaryLabel: "View schedule", primaryHref: "/services",
  },

  {
    key: "events.hero", page: "events", section: "hero",
    eyebrow: "Gather together", title: "Upcoming events",
    body: "See approved ministry gatherings, special services and activities — with date, venue and sharing details.",
  },
  {
    key: "events.calendar", page: "events", section: "calendar",
    eyebrow: "Ministry calendar", title: "What’s coming up",
    body: "Event details are published only after approval by the relevant ministry owner.",
    summary: "There are currently no approved public events to display. Please check back soon or contact the ministry office for information about a particular gathering.",
    primaryLabel: "Contact the ministry", primaryHref: "/contact",
  },
  {
    key: "events.empty", page: "events", section: "empty state",
    title: "No events are published yet",
    body: "There are currently no approved public events to display. Please check back soon or contact the ministry office for information about a particular gathering.",
    primaryLabel: "Contact the ministry", primaryHref: "/contact",
  },

  {
    key: "devotionals.hero", page: "devotionals", section: "hero",
    eyebrow: "Study & devotionals", title: "Grow deeper in Scripture",
    body: "Approved devotionals, reflection guides and Bible study resources to support personal devotion and midweek fellowship.",
  },
  {
    key: "devotionals.resources", page: "devotionals", section: "reading resources",
    eyebrow: "Reading resources", title: "Take time with the Word",
    body: "Each published devotional includes its title, date, scripture reference, author and a reading guide suitable for personal or group reflection.",
    summary: "The ministry content team is preparing the first approved resources. Join our Wednesday Bible study while this space is being developed.",
    primaryLabel: "View Bible study time", primaryHref: "/services",
  },
  {
    key: "devotionals.study", page: "devotionals", section: "bible study",
    eyebrow: "Study together", title: "Wednesday Bible study",
    body: "Join us from 6:00 PM to 9:00 PM EAT for biblical learning, reflection and prayer. Contact the ministry office for current venue information.",
    primaryLabel: "Ask about the study", primaryHref: "/contact",
  },
  {
    key: "devotionals.empty", page: "devotionals", section: "empty state",
    title: "No devotionals are published yet",
    body: "The ministry content team is preparing the first approved resources. Join our Wednesday Bible study while this space is being developed.",
    primaryLabel: "View Bible study time", primaryHref: "/services",
  },

  {
    key: "give.hero", page: "give", section: "hero",
    eyebrow: "Stewardship & generosity", title: "Give with purpose",
    body: "Your giving can support worship, discipleship, children and youth activities, outreach, pastoral care and practical help within the ministry community.",
  },
  {
    key: "give.categories", page: "give", section: "giving categories",
    eyebrow: "Giving categories", title: "Choose a clear designation",
    body: "These are the ministry’s proposed giving categories. Each gift will be attributed to the purpose you select so stewardship reporting remains transparent.",
  },
  {
    key: "give.channels", page: "give", section: "giving channels",
    eyebrow: "Giving channels", title: "Verified instructions will be published here",
    body: "For safety and accuracy, the website does not yet publish mobile-money numbers, bank details or other payment instructions. The ministry office will share verified channels directly.",
    summary: "Secure online payments will only be enabled after a provider is approved, callbacks are verified and the finance team completes its sign-off.",
    primaryLabel: "Request giving instructions", primaryHref: "/contact",
  },
  {
    key: "give.online", page: "give", section: "online giving notice",
    title: "Online giving is not yet active",
    body: "Secure online payments will only be enabled after a provider is approved, callbacks are verified and the finance team completes its sign-off.",
    primaryLabel: "Request giving instructions", primaryHref: "/contact",
  },
  {
    key: "give.thanks", page: "give", section: "gratitude",
    eyebrow: "Give with gratitude",
    title: "Your generosity helps carry the ministry’s mission into the community.",
    primaryLabel: "Speak with the office", primaryHref: "/contact",
  },

  {
    key: "prayer.hero", page: "prayer", section: "hero",
    eyebrow: "Prayer & pastoral care", title: "You are not alone",
    body: "Share what is on your heart with our authorised pastoral care team. You may remain anonymous, and your request will never be displayed publicly.",
  },
  {
    key: "prayer.privacy", page: "prayer", section: "privacy guidance",
    eyebrow: "Before you submit", title: "A private path to prayer and care",
    summary: "Ministry office",
  },

  {
    key: "contact.hero", page: "contact", section: "hero",
    eyebrow: "Visit or reach out", title: "We would be glad to hear from you",
    body: "Ask about a service, a ministry activity, giving, prayer support or a planned visit. We will respond when possible.",
  },
  {
    key: "contact.details", page: "contact", section: "contact details",
    title: "Reach the ministry office",
    body: "Exact map pin pending verification",
    summary: "Use our dedicated confidential prayer form instead of the general enquiry form.",
    primaryLabel: "Request prayer", primaryHref: "/prayer",
  },

  {
    key: "privacy.hero", page: "privacy", section: "hero",
    eyebrow: "Legal information", title: "Privacy notice",
    body: "This notice explains the personal information this website is designed to collect, why it is collected and who is authorised to access it.",
  },
  {
    key: "privacy.notice", page: "privacy", section: "draft notice",
    body: "This draft notice must be reviewed by the ministry and qualified local privacy counsel before the public launch. The technical controls on this website do not by themselves establish legal compliance.",
  },

  {
    key: "terms.hero", page: "terms", section: "hero",
    eyebrow: "Legal information", title: "Terms of use",
    body: "These draft terms outline the responsible use of this website and the information published through it.",
  },
  {
    key: "terms.notice", page: "terms", section: "draft notice",
    body: "These terms are a draft foundation and must be approved by the ministry before launch.",
  },

  {
    key: "auth.login", page: "login", section: "login",
    eyebrow: "Secure access", title: "Member & ministry portal",
    body: "Sign in with an authorised account to manage ministry content, care records and operations.",
    summary: "Access is limited to accounts approved by the ministry administration.",
    primaryLabel: "Sign in", primaryHref: "",
  },
  {
    key: "auth.reset-request", page: "reset-password", section: "request reset",
    eyebrow: "Account recovery", title: "Reset your password",
    body: "Request a secure reset link for an authorised ministry account.",
    summary: "If the account exists, a reset link will be sent to the registered email address.",
    primaryLabel: "Request a reset link", primaryHref: "",
  },
  {
    key: "auth.reset-confirm", page: "reset-password", section: "confirm reset",
    eyebrow: "Account recovery", title: "Choose a new password",
    body: "Enter a strong new password for your authorised ministry account.",
    summary: "Use at least twelve characters and do not share your password.",
    primaryLabel: "New password", primaryHref: "",
  },

  {
    key: "service.next", page: "service-detail", section: "next program",
    eyebrow: "Next service", title: "Next service program",
    body: "Plan to join us. Program details are updated by the ministry team and may be confirmed closer to service time.",
  },
  {
    key: "service.previous", page: "service-detail", section: "previous service",
    eyebrow: "Previous service", title: "Watch the previous service",
    body: "Catch up on the latest service stream.",
  },
  {
    key: "service.voices", page: "service-detail", section: "community voices",
    eyebrow: "Community voices", title: "Comments, testimonies & chats",
    body: "Approved member comments and testimonies will appear here.",
  },
  {
    key: "service.gallery", page: "service-detail", section: "highlights",
    eyebrow: "Highlights", title: "Previous service highlights",
    body: "Moments from recent services. Photos are updated by the ministry media team.",
  },
  {
    key: "service.other", page: "service-detail", section: "other services",
    eyebrow: "Other services", title: "Explore other services",
  },
  {
    key: "ministry.vision-mission", page: "ministry-detail", section: "vision and mission",
    body: "Vision statement to be published by the ministry office.",
    summary: "Mission statement to be published by the ministry office.",
  },
  {
    key: "ministry.values", page: "ministry-detail", section: "core values",
    title: "Ministry core values",
    body: "Placeholder values to be confirmed and published by the ministry office.",
    summary: "To be confirmed by the ministry office.",
  },
  {
    key: "ministry.stream", page: "ministry-detail", section: "latest stream",
    eyebrow: "Latest stream", title: "Watch the last ministry event",
    body: "The most recent streamed ministry activity is shown here when published.",
  },
  {
    key: "ministry.gallery", page: "ministry-detail", section: "highlights",
    eyebrow: "Photo gallery", title: "Ministry highlights",
    body: "Moments from recent ministry activities. Photos are updated by the ministry media team.",
  },
  {
    key: "ministry.calendar", page: "ministry-detail", section: "calendar",
    eyebrow: "Ministry calendar", title: "Upcoming ministry events",
    body: "Approved dates, venues and details are published here by the ministry office.",
    primaryLabel: "Contact the ministry", primaryHref: "/contact",
  },
  {
    key: "ministry.other", page: "ministry-detail", section: "other ministries",
    eyebrow: "Explore other ministries", title: "Other ministries",
  },
];

export const cmsItemSeeds: CmsItemSeed[] = [
  { contentKey: "home.hero-services", title: "7:00 AM", label: "Morning", sortOrder: 1 },
  { contentKey: "home.hero-services", title: "10:00 AM", label: "Second", sortOrder: 2 },
  { contentKey: "home.hero-services", title: "5:00 PM", label: "Evening", sortOrder: 3 },

  {
    contentKey: "home.hero-slides",
    icon: "hero",
    label: "Kampala, Uganda",
    title: siteConfig.name,
    body: "A welcoming place for worship, healing, deliverance and purpose - restoring lives, equipping leaders and transforming generations.",
    value: "Pastor's photo",
    href: "/services",
    imageUrl: "",
    sortOrder: 1,
  },
  {
    contentKey: "home.hero-slides",
    icon: "highlights",
    label: "Recent service highlights",
    title: "Moments from recent worship",
    body: "Powerful worship and praise\nPractical biblical teaching\nPrayer, testimonies and fellowship",
    value: "See what God is doing in our services.",
    href: "/worship",
    imageUrl: "",
    sortOrder: 2,
  },
  {
    contentKey: "home.hero-slides",
    icon: "events",
    label: "Upcoming events",
    title: "Gather with us",
    body: "You are warmly invited to our upcoming ministry gatherings, services and special events.",
    value: "Come expecting fellowship, worship and the Word.",
    href: "/events",
    imageUrl: "",
    sortOrder: 3,
  },
  {
    contentKey: "home.hero-slides",
    icon: "worship",
    label: "Worship experience",
    title: "Worship in Spirit and Truth",
    body: "Lift your heart in praise and encounter God's presence.",
    value: "Join us every Sunday in Kawempe, Kampala.",
    href: "/worship",
    imageUrl: "",
    sortOrder: 4,
  },

  { contentKey: "home.give-categories", title: "Tithe & offering", sortOrder: 1 },
  { contentKey: "home.give-categories", title: "Missions & outreach", sortOrder: 2 },
  { contentKey: "home.give-categories", title: "Building project", sortOrder: 3 },
  { contentKey: "home.give-categories", title: "Benevolence", sortOrder: 4 },

  { contentKey: "about.pillars", icon: "sparkles", title: "Healing", body: "We welcome opportunities for God’s healing power to be demonstrated.", sortOrder: 1 },
  { contentKey: "about.pillars", icon: "heart-handshake", title: "Deliverance", body: "Our ministry includes deliverance as part of our published mission.", sortOrder: 2 },
  { contentKey: "about.pillars", icon: "users", title: "Discipleship", body: "We seek to disciple and support people of all ages in everyday and spiritual life.", sortOrder: 3 },
  { contentKey: "about.pillars", icon: "globe", title: "Generations", body: "Our vision includes a focus on people of all ages and the generations ahead.", sortOrder: 4 },
  ...siteConfig.languages.map((language, index) => ({
    contentKey: "about.languages", title: language, sortOrder: index + 1,
  })),

  { contentKey: "give.funds", icon: "hand-heart", title: "Tithe", body: "Supports the ongoing work of the ministry.", sortOrder: 1 },
  { contentKey: "give.funds", icon: "wallet", title: "Offering", body: "Supports worship, programmes and ministry operations.", sortOrder: 2 },
  { contentKey: "give.funds", icon: "megaphone", title: "Missions", body: "Supports approved outreach and missions work.", sortOrder: 3 },
  { contentKey: "give.funds", icon: "building", title: "Building", body: "Supports approved property and building needs.", sortOrder: 4 },
  { contentKey: "give.funds", icon: "heart-handshake", title: "Benevolence", body: "Supports practical care for people and families.", sortOrder: 5 },
  { contentKey: "give.funds", icon: "landmark", title: "Other", body: "Supports another ministry-designated purpose approved by leadership.", sortOrder: 6 },

  { contentKey: "prayer.guidance", title: "Only authorised pastoral care personnel may view a submitted request. Request details are never printed on the public website or included in ordinary analytics.", sortOrder: 1 },
  { contentKey: "prayer.guidance", title: "Contact details are optional. Choose whether you would like a phone call, an email reply or no follow-up.", sortOrder: 2 },
  { contentKey: "prayer.guidance", title: "This service is not monitored continuously and is not an emergency channel. Please use local emergency services for urgent or life-threatening situations.", sortOrder: 3 },

  { contentKey: "contact.details-list", icon: "map-pin", title: "Visit the ministry", body: `${siteConfig.location.address}, ${siteConfig.location.city}`, sortOrder: 1 },
  { contentKey: "contact.details-list", icon: "phone", title: "Call", body: siteConfig.contact.phones.map((phone) => phone.label).join("\n"), sortOrder: 2 },
  { contentKey: "contact.details-list", icon: "mail", title: "Email", body: siteConfig.contact.email, href: `mailto:${siteConfig.contact.email}`, sortOrder: 3 },
  { contentKey: "contact.details-list", icon: "clock", title: "Service time zone", body: `All programme times use ${siteConfig.timezoneLabel}.`, sortOrder: 4 },

  { contentKey: "privacy.sections", title: "Information you choose to share", body: "When you use the contact, prayer or newsletter forms, the website may receive your name, email address, phone number, subject, message and consent record. Please do not submit sensitive personal information that is not needed for your request.", sortOrder: 1 },
  { contentKey: "privacy.sections", title: "Why information is collected", body: "Contact details are used to respond to enquiries. Prayer details are used only by authorised pastoral care personnel to respond to confidential requests. Newsletter details are used to send updates that you have requested and to maintain an unsubscribe record.", sortOrder: 2 },
  { contentKey: "privacy.sections", title: "Sensitive prayer requests", body: "Prayer request text is not published, included in ordinary analytics or recorded in routine application logs. Access is limited to personnel authorised for pastoral care and should be audited when the administration platform is activated.", sortOrder: 3 },
  { contentKey: "privacy.sections", title: "Sharing and processors", body: "Information may be processed by contracted service providers, such as an email or hosting provider, only as needed to operate the website. The ministry’s approved list of processors, hosting locations and international transfers must be published before launch.", sortOrder: 4 },
  { contentKey: "privacy.sections", title: "Retention and your choices", body: "Retention periods will be set by the ministry with appropriate legal and privacy advice. You may request access, correction or deletion where the law permits it, and you may unsubscribe from newsletter messages at any time.", sortOrder: 5 },
  { contentKey: "privacy.sections", title: "Privacy contact", body: "For a privacy question or request, contact the ministry or use the contact form. A named privacy contact and response process will be added before launch.", sortOrder: 6 },

  { contentKey: "terms.sections", title: "Using this website", body: "You may use this website for lawful personal or ministry purposes. Do not attempt to disrupt the service, access restricted areas, submit unlawful material or misuse the forms.", sortOrder: 1 },
  { contentKey: "terms.sections", title: "Information and advice", body: "Website content is provided for general ministry information. It is not medical, legal, financial or emergency advice, and it does not create a pastoral, pastoral-care or professional relationship. Seek appropriate independent support for urgent or specialist needs.", sortOrder: 2 },
  { contentKey: "terms.sections", title: "Giving and payments", body: "Online giving is not active on this foundation website. Verified offline giving instructions will be supplied by the ministry. A browser confirmation is never proof that an online payment has settled.", sortOrder: 3 },
  { contentKey: "terms.sections", title: "Content and availability", body: "Ministry content may change and may be withdrawn. Service and event information is subject to confirmation. We aim to keep the website accurate and available but do not guarantee uninterrupted access.", sortOrder: 4 },
  { contentKey: "terms.sections", title: "Questions", body: "Contact the ministry with questions about these terms.", sortOrder: 5 },

  { contentKey: "service.gallery-placeholder", title: "Worship highlight", sortOrder: 1 },
  { contentKey: "service.gallery-placeholder", title: "Word ministration", sortOrder: 2 },
  { contentKey: "service.gallery-placeholder", title: "Fellowship moment", sortOrder: 3 },
  { contentKey: "ministry.gallery-placeholder", title: "Ministry fellowship", sortOrder: 1 },
  { contentKey: "ministry.gallery-placeholder", title: "Worship and prayer", sortOrder: 2 },
  { contentKey: "ministry.gallery-placeholder", title: "Service moment", sortOrder: 3 },
  { contentKey: "ministry.core-values", title: "Core value 1", body: "To be confirmed by the ministry office.", sortOrder: 1 },
  { contentKey: "ministry.core-values", title: "Core value 2", body: "To be confirmed by the ministry office.", sortOrder: 2 },
  { contentKey: "ministry.core-values", title: "Core value 3", body: "To be confirmed by the ministry office.", sortOrder: 3 },

  { contentKey: "layout.labels", label: "ourVision", body: "Our vision", sortOrder: 1 },
  { contentKey: "layout.labels", label: "ourMission", body: "Our mission", sortOrder: 2 },
  { contentKey: "layout.labels", label: "allAreWelcome", body: "All are welcome", sortOrder: 3 },
  { contentKey: "layout.labels", label: "sundayGathering", body: "Sunday gathering", sortOrder: 4 },
  { contentKey: "layout.labels", label: "threeTimesToWorship", body: "Three times to worship", sortOrder: 5 },
  { contentKey: "layout.labels", label: "midweekProgrammes", body: "Midweek programmes", sortOrder: 6 },
  { contentKey: "layout.labels", label: "growThroughWeek", body: "Grow through the week", sortOrder: 7 },
  { contentKey: "layout.labels", label: "programmeNote", body: "Programme names and times are shown as supplied and remain subject to ministry confirmation.", sortOrder: 8 },
  { contentKey: "layout.labels", label: "viewMinistry", body: "View ministry", sortOrder: 9 },
  { contentKey: "layout.labels", label: "ministryLabel", body: "Ministry", sortOrder: 10 },
  { contentKey: "layout.labels", label: "visitMinistry", body: "Visit the ministry", sortOrder: 11 },
  { contentKey: "layout.labels", label: "call", body: "Call", sortOrder: 12 },
  { contentKey: "layout.labels", label: "email", body: "Email", sortOrder: 13 },
  { contentKey: "layout.labels", label: "serviceTimezone", body: "Service time zone", sortOrder: 14 },
  { contentKey: "layout.labels", label: "prayerCareRequest", body: "Prayer or care request?", sortOrder: 15 },
  { contentKey: "layout.labels", label: "requestPrayer", body: "Request prayer", sortOrder: 16 },
  { contentKey: "layout.labels", label: "contactDetails", body: "Contact details", sortOrder: 17 },
  { contentKey: "layout.labels", label: "readMore", body: "Read more", sortOrder: 18 },
  { contentKey: "layout.labels", label: "watch", body: "Watch", sortOrder: 19 },
  { contentKey: "layout.labels", label: "listen", body: "Listen", sortOrder: 20 },
  { contentKey: "layout.labels", label: "register", body: "Register", sortOrder: 21 },
  { contentKey: "layout.labels", label: "viewDetails", body: "View details", sortOrder: 22 },
  { contentKey: "layout.labels", label: "ourLocation", body: "Our location", sortOrder: 23 },
  { contentKey: "layout.labels", label: "callMinistry", body: "Call the ministry", sortOrder: 24 },
  { contentKey: "layout.labels", label: "ministryAddress", body: "Ministry address", sortOrder: 25 },
  { contentKey: "layout.labels", label: "midweekBibleStudy", body: "Midweek Bible study", sortOrder: 26 },
  { contentKey: "layout.labels", label: "serviceTime", body: "Service time", sortOrder: 27 },
  { contentKey: "layout.labels", label: "everySunday", body: "Every Sunday", sortOrder: 28 },
  { contentKey: "layout.labels", label: "viewPage", body: "View page", sortOrder: 29 },
  { contentKey: "layout.labels", label: "viewServicePage", body: "View service page", sortOrder: 30 },
  { contentKey: "layout.labels", label: "open", body: "Open", sortOrder: 31 },
  { contentKey: "layout.labels", label: "contactOffice", body: "Contact the office", sortOrder: 32 },
  { contentKey: "layout.labels", label: "visitUs", body: "Visit us", sortOrder: 33 },
  { contentKey: "layout.labels", label: "programmeConfirmation", body: "Programme confirmation", sortOrder: 34 },
  { contentKey: "layout.labels", label: "bibleStudy", body: "Bible study", sortOrder: 35 },
  { contentKey: "layout.labels", label: "contactMinistry", body: "Contact the ministry", sortOrder: 36 },

  { contentKey: "service.details", label: "nextCta", body: "Next service program", sortOrder: 1 },
  { contentKey: "service.details", label: "previousCta", body: "Previous service", sortOrder: 2 },
  { contentKey: "service.details", label: "worship", body: "Worship", sortOrder: 3 },
  { contentKey: "service.details", label: "message", body: "Message / Theme", sortOrder: 4 },
  { contentKey: "service.details", label: "preacher", body: "Preacher", sortOrder: 5 },
  { contentKey: "service.details", label: "scriptures", body: "Scriptures", sortOrder: 6 },
  { contentKey: "service.details", label: "toBeAnnounced", body: "To be announced", sortOrder: 7 },
  { contentKey: "service.details", label: "serviceTime", body: "Service time:", sortOrder: 8 },
  { contentKey: "service.details", label: "nextScheduled", body: "Next scheduled:", sortOrder: 9 },
  { contentKey: "service.details", label: "openYoutube", body: "Open on YouTube", sortOrder: 10 },
  { contentKey: "service.details", label: "streamFallback", body: "The previous stream link will be added by the ministry team.", sortOrder: 11 },
  { contentKey: "service.details", label: "otherServices", body: "Other services", sortOrder: 12 },
  { contentKey: "service.details", label: "galleryFallbackOne", body: "Worship highlight", sortOrder: 13 },
  { contentKey: "service.details", label: "galleryFallbackTwo", body: "Word ministration", sortOrder: 14 },
  { contentKey: "service.details", label: "galleryFallbackThree", body: "Fellowship moment", sortOrder: 15 },
  { contentKey: "service.details", label: "residenceNotPublished", body: "Residence not published", sortOrder: 16 },
  { contentKey: "service.details", label: "testimonyEmptyName", body: "No member testimony is published yet", sortOrder: 17 },
  { contentKey: "service.details", label: "testimonyEmptyDetail", body: "Residence to be confirmed", sortOrder: 18 },
  { contentKey: "service.details", label: "testimonyEmptyBody", body: "Approved member comments and testimonies will appear here.", sortOrder: 19 },

  { contentKey: "ministry.details", label: "watchCta", body: "Watch latest stream", sortOrder: 1 },
  { contentKey: "ministry.details", label: "calendarCta", body: "Ministry calendar", sortOrder: 2 },
  { contentKey: "ministry.details", label: "allMinistries", body: "All ministries", sortOrder: 3 },
  { contentKey: "ministry.details", label: "vision", body: "Our vision", sortOrder: 4 },
  { contentKey: "ministry.details", label: "mission", body: "Our mission", sortOrder: 5 },
  { contentKey: "ministry.details", label: "coreValues", body: "Ministry core values", sortOrder: 6 },
  { contentKey: "ministry.details", label: "coreValue", body: "Core value", sortOrder: 7 },
  { contentKey: "ministry.details", label: "team", body: "Team", sortOrder: 8 },
  { contentKey: "ministry.details", label: "leadership", body: "Ministry leadership", sortOrder: 9 },
  { contentKey: "ministry.details", label: "leadershipEmptyName", body: "Leadership details to be confirmed", sortOrder: 10 },
  { contentKey: "ministry.details", label: "leadershipEmptyDetail", body: "Role to be confirmed", sortOrder: 11 },
  { contentKey: "ministry.details", label: "leadershipEmptyBody", body: "Names and photos will appear here once approved by the ministry office.", sortOrder: 12 },
  { contentKey: "ministry.details", label: "streamChannel", body: "Open the ministry channel", sortOrder: 13 },
  { contentKey: "ministry.details", label: "streamFallback", body: "The last streamed ministry event link will be added by the ministry team.", sortOrder: 14 },
  { contentKey: "ministry.details", label: "otherMinistries", body: "Explore other ministries", sortOrder: 15 },
  { contentKey: "ministry.details", label: "contactMinistry", body: "Contact the ministry", sortOrder: 16 },
  { contentKey: "ministry.details", label: "eventEmptyTitle", body: "No events are published yet", sortOrder: 17 },
  { contentKey: "ministry.details", label: "eventEmptyDescription", body: "Approved ministry dates will appear here. Contact the ministry office for information about upcoming gatherings.", sortOrder: 18 },
  { contentKey: "ministry.details", label: "galleryFallbackOne", body: "Ministry fellowship", sortOrder: 19 },
  { contentKey: "ministry.details", label: "galleryFallbackTwo", body: "Worship and prayer", sortOrder: 20 },
  { contentKey: "ministry.details", label: "galleryFallbackThree", body: "Service moment", sortOrder: 21 },
  { contentKey: "ministry.details", label: "leaderBadge", body: "Ministry leader", sortOrder: 22 },

  { contentKey: "contact.form", label: "name", body: "Full name", sortOrder: 1 },
  { contentKey: "contact.form", label: "email", body: "Email address", sortOrder: 2 },
  { contentKey: "contact.form", label: "phone", body: "Phone number", sortOrder: 3 },
  { contentKey: "contact.form", label: "optional", body: "(optional)", sortOrder: 4 },
  { contentKey: "contact.form", label: "subject", body: "Subject", sortOrder: 5 },
  { contentKey: "contact.form", label: "subjectPlaceholder", body: "How can we help?", sortOrder: 6 },
  { contentKey: "contact.form", label: "message", body: "Message", sortOrder: 7 },
  { contentKey: "contact.form", label: "messagePlaceholder", body: "Write your message...", sortOrder: 8 },
  { contentKey: "contact.form", label: "consent", body: "I consent to the ministry using these details to respond to my enquiry.", sortOrder: 9 },
  { contentKey: "contact.form", label: "submit", body: "Send message", sortOrder: 10 },
  { contentKey: "contact.form", label: "submitting", body: "Sending message", sortOrder: 11 },
  { contentKey: "contact.form", label: "success", body: "Message sent", sortOrder: 12 },

  { contentKey: "prayer.form", label: "privacyTitle", body: "Private & confidential", sortOrder: 1 },
  { contentKey: "prayer.form", label: "privacyBody", body: "Your request is routed only to authorised pastoral care personnel. It is not displayed publicly.", sortOrder: 2 },
  { contentKey: "prayer.form", label: "name", body: "Your name", sortOrder: 3 },
  { contentKey: "prayer.form", label: "optional", body: "(optional)", sortOrder: 4 },
  { contentKey: "prayer.form", label: "namePlaceholder", body: "Leave blank to remain anonymous", sortOrder: 5 },
  { contentKey: "prayer.form", label: "followUp", body: "Preferred follow-up", sortOrder: 6 },
  { contentKey: "prayer.form", label: "none", body: "No follow-up", sortOrder: 7 },
  { contentKey: "prayer.form", label: "phone", body: "Phone call", sortOrder: 8 },
  { contentKey: "prayer.form", label: "email", body: "Email reply", sortOrder: 9 },
  { contentKey: "prayer.form", label: "contactDetails", body: "Contact details", sortOrder: 10 },
  { contentKey: "prayer.form", label: "emailAddress", body: "Email address", sortOrder: 11 },
  { contentKey: "prayer.form", label: "phoneNumber", body: "Phone number", sortOrder: 12 },
  { contentKey: "prayer.form", label: "emailPlaceholder", body: "you@example.com", sortOrder: 13 },
  { contentKey: "prayer.form", label: "phonePlaceholder", body: "+256 700 000 000", sortOrder: 14 },
  { contentKey: "prayer.form", label: "request", body: "Prayer request", sortOrder: 15 },
  { contentKey: "prayer.form", label: "requestPlaceholder", body: "Share what is on your heart...", sortOrder: 16 },
  { contentKey: "prayer.form", label: "requestHelp", body: "Please do not include details that require immediate emergency support.", sortOrder: 17 },
  { contentKey: "prayer.form", label: "consent", body: "I consent to authorised pastoral care personnel reading this request confidentially and contacting me if I requested follow-up.", sortOrder: 18 },
  { contentKey: "prayer.form", label: "submit", body: "Send prayer request", sortOrder: 19 },
  { contentKey: "prayer.form", label: "submitting", body: "Sending request", sortOrder: 20 },
  { contentKey: "prayer.form", label: "success", body: "Request received", sortOrder: 21 },

  { contentKey: "newsletter.form", label: "emailLabel", body: "Email address", sortOrder: 1 },
  { contentKey: "newsletter.form", label: "emailPlaceholder", body: "Your email address", sortOrder: 2 },
  { contentKey: "newsletter.form", label: "submit", body: "Subscribe", sortOrder: 3 },
  { contentKey: "newsletter.form", label: "submitting", body: "Subscribing", sortOrder: 4 },
  { contentKey: "newsletter.form", label: "success", body: "Subscribed", sortOrder: 5 },

  { contentKey: "login.form", label: "email", body: "Email address", sortOrder: 1 },
  { contentKey: "login.form", label: "password", body: "Password", sortOrder: 2 },
  { contentKey: "login.form", label: "forgot", body: "Forgot password?", sortOrder: 3 },
  { contentKey: "login.form", label: "submit", body: "Sign in", sortOrder: 4 },
  { contentKey: "login.form", label: "submitting", body: "Signing in…", sortOrder: 5 },

  { contentKey: "reset.form", label: "email", body: "Email address", sortOrder: 1 },
  { contentKey: "reset.form", label: "newPassword", body: "New password", sortOrder: 2 },
  { contentKey: "reset.form", label: "hint", body: "Use at least 12 characters.", sortOrder: 3 },
  { contentKey: "reset.form", label: "submitRequest", body: "Send reset link", sortOrder: 4 },
  { contentKey: "reset.form", label: "submitConfirm", body: "Update password", sortOrder: 5 },
  { contentKey: "reset.form", label: "submitting", body: "Please wait…", sortOrder: 6 },
  { contentKey: "reset.form", label: "incomplete", body: "This reset link is incomplete. Please request a new password reset link.", sortOrder: 7 },
  { contentKey: "reset.form", label: "return", body: "Return to sign in", sortOrder: 8 },
];

export const cmsLabelFallbacks: Record<string, Record<string, string>> = Object.fromEntries(
  cmsItemSeeds.reduce((groups, item) => {
    if (!item.label) return groups;
    const current = groups.get(item.contentKey) ?? {};
    current[item.label] = item.body ?? item.title ?? "";
    groups.set(item.contentKey, current);
    return groups;
  }, new Map<string, Record<string, string>>()),
);

export const cmsMediaLinkSeeds: CmsMediaLinkSeed[] = [
  { key: "brand.logo", kind: "image", title: "ADWMI logo", url: "/favicon-96x96.png", alt: "", sortOrder: 1 },
  { key: "og.logo", kind: "image", title: "Open Graph logo", url: "/favicon-96x96.png", alt: "", sortOrder: 2 },
  { key: "youtube.channel", kind: "youtube", title: "Annointed Divine Word Ministries International", url: "https://www.youtube.com/@AnnointedDivineWordMinistries", sortOrder: 3 },
  { key: "worship.live-video", kind: "youtube", title: "Live broadcast", url: "", sortOrder: 4 },
  { key: "service.morning-video", kind: "youtube", title: "Previous Morning Service", url: "https://youtube.com/live/FephsJw7QK0", sortOrder: 5 },
  { key: "service.second-video", kind: "youtube", title: "Previous Second Service", url: "https://youtube.com/live/8c3i131tpgY", sortOrder: 6 },
  { key: "service.deliverance-video", kind: "youtube", title: "Previous Deliverance Service", url: "https://youtube.com/live/gWumfOAuj7M", sortOrder: 7 },
];

export const cmsNavGroupSeeds: CmsNavGroupSeed[] = [
  { key: "discover", label: "Discover", scope: "footer", sortOrder: 1 },
  { key: "connect", label: "Connect", scope: "footer", sortOrder: 2 },
  { key: "legal", label: "Legal", scope: "footer", sortOrder: 3 },
];

export const cmsNavItemSeeds: CmsNavItemSeed[] = [
  { key: "primary-home", scope: "primary", label: "Home", href: "/", sortOrder: 1 },
  { key: "primary-about", scope: "primary", label: "About", href: "/about", sortOrder: 2 },
  { key: "primary-services", scope: "primary", label: "Services", href: "/services", sortOrder: 3 },
  { key: "primary-services-all", scope: "primary", parentKey: "primary-services", label: "All services", href: "/services", sortOrder: 1 },
  { key: "primary-services-morning", scope: "primary", parentKey: "primary-services", label: "Morning Service", href: "/services/morning-service", sortOrder: 2 },
  { key: "primary-services-second", scope: "primary", parentKey: "primary-services", label: "Second Service", href: "/services/second-service", sortOrder: 3 },
  { key: "primary-services-deliverance", scope: "primary", parentKey: "primary-services", label: "Deliverance Service", href: "/services/deliverance-service", sortOrder: 4 },
  { key: "primary-services-tuesday", scope: "primary", parentKey: "primary-services", label: "Tuesday Divine Connection Service", href: "/services/tuesday-divine-connection-service", sortOrder: 5 },
  { key: "primary-services-friday", scope: "primary", parentKey: "primary-services", label: "Friday International Altar Service", href: "/services/friday-international-altar-service", sortOrder: 6 },
  { key: "primary-ministries", scope: "primary", label: "Ministries", href: "/ministries", dynamicChildren: true, sortOrder: 4 },
  { key: "primary-ministries-all", scope: "primary", parentKey: "primary-ministries", label: "All ministries", href: "/ministries", sortOrder: 1 },
  { key: "primary-worship", scope: "primary", label: "Worship", href: "/worship", sortOrder: 5 },
  { key: "primary-events", scope: "primary", label: "Events", href: "/events", sortOrder: 6 },
  { key: "primary-contact", scope: "primary", label: "Contact", href: "/contact", sortOrder: 7 },

  { key: "footer-discover-about", scope: "footer", groupKey: "discover", label: "About the ministry", href: "/about", sortOrder: 1 },
  { key: "footer-discover-services", scope: "footer", groupKey: "discover", label: "Service schedule", href: "/services", sortOrder: 2 },
  { key: "footer-discover-ministries", scope: "footer", groupKey: "discover", label: "Our ministries", href: "/ministries", sortOrder: 3 },
  { key: "footer-discover-worship", scope: "footer", groupKey: "discover", label: "Sermons & worship", href: "/worship", sortOrder: 4 },
  { key: "footer-discover-events", scope: "footer", groupKey: "discover", label: "Events", href: "/events", sortOrder: 5 },
  { key: "footer-connect-give", scope: "footer", groupKey: "connect", label: "Give", href: "/give", sortOrder: 1 },
  { key: "footer-connect-prayer", scope: "footer", groupKey: "connect", label: "Prayer & care", href: "/prayer", sortOrder: 2 },
  { key: "footer-connect-contact", scope: "footer", groupKey: "connect", label: "Contact us", href: "/contact", sortOrder: 3 },
  { key: "footer-connect-login", scope: "footer", groupKey: "connect", label: "Member login", href: "/login", sortOrder: 4 },
  { key: "footer-legal-privacy", scope: "footer", groupKey: "legal", label: "Privacy notice", href: "/privacy", sortOrder: 1 },
  { key: "footer-legal-terms", scope: "footer", groupKey: "legal", label: "Terms of use", href: "/terms", sortOrder: 2 },
  { key: "footer-legal-contact", scope: "footer", groupKey: "legal", label: "Contact", href: "/contact", sortOrder: 3 },
];

/** Set to `false` on launch day to reveal the full HeroSection & LandingSections. */
export const COMING_SOON_ONLY = true;

export const EVENT_CONFIG = {
  name: "Hackotsava 2027",
  inviteLine: "You are Cordially Invited to",
  kicker: "A National Level Hackathon",
  tagline: "Build • Solve • Innovate for Real Impact",
  dateLabel: "Jan 22 – 24, 2027",
  venue: "SMVITM, Udupi",
  venueFull: "Shri Madhwa Vadiraja Institute of Technology & Management, Bantakal, Udupi",
  targetIso: "2027-03-12T00:00:00+05:30",
  countdownStartIso: "2027-01-01T00:00:00+05:30",
  registrationOpenLabel: "Registrations open Jan 1, 2027",
  notifyFormUrl: "https://forms.gle/replace-with-hackotsava-notify-form",
  contactEmail: "hackotsava@sode-edu.in",
  contactPhone: "+91 820 258 9182",
  siteUrl: "https://hackotsava-2027.vercel.app",
  storageKeyVisited: "hackotsava2027_visited_v1",
  storageKeySound: "hackotsava2027_sound_v1",
} as const;

export const NAV_LINKS = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "challenges", label: "Challenges" },
  { id: "timeline", label: "Timeline" },
  { id: "sponsors", label: "Sponsors" },
  { id: "faq", label: "FAQ" },
] as const;

export const CHALLENGES = [
  {
    id: "weather-gpt",
    title: "WeatherGPT",
    shortDesc: "Conversational AI for Weather Forecasting, Alerts, and Climate Information.",
    fullDesc:
      "Design a multilingual conversational assistant tailored to Coastal Karnataka farmers, fishermen, and civic responders—translating hyper-local rainfall, tide, cyclone, and heatwave alerts into plain actionable advice.",
    accent: "#286578",
    borderColor: "rgba(85, 123, 132, 0.55)",
    bgImage: "/assets/card-weather.jpg",
    tag: "AI & Climate Tech",
    iconType: "weather" as const,
  },
  {
    id: "rural-market",
    title: "Rural Market Intelligence",
    shortDesc: "Build a platform for rural market insights, price trends and demand prediction.",
    fullDesc:
      "Empower FPOs, SHGs, and coastal spice & paddy growers with real-time mandi price forecasts, harvest demand matching, logistics routing, and transparent buyer discovery across Kannada, Tulu, and English.",
    accent: "#497324",
    borderColor: "rgba(107, 139, 61, 0.58)",
    bgImage: "/assets/card-rural.jpg",
    tag: "AgriTech & Data",
    iconType: "rural" as const,
  },
  {
    id: "opportunity-aggregator",
    title: "Internship & Opportunity Aggregator",
    shortDesc: "A unified platform to discover internships, research and career opportunities.",
    fullDesc:
      "Bridge tier-2 and coastal engineering students to verified internships, hackathons, fellowships, and faculty research grants—with smart skill matching, deadline nudges, and zero spam clutter.",
    accent: "#5D4279",
    borderColor: "rgba(122, 91, 145, 0.5)",
    bgImage: "/assets/card-career.jpg",
    tag: "EdTech & Careers",
    iconType: "career" as const,
  },
] as const;

export const TIMELINE_STEPS = [
  {
    date: "Jan 1, 2027",
    title: "Scroll Opens — Registrations Live",
    description: "Team registrations, abstract submissions, and problem statement dossiers unlock nationwide.",
  },
  {
    date: "Jan 12, 2027",
    title: "Shortlist Announcement",
    description: "Top national student teams shortlisted by industry mentors and faculty review panels.",
  },
  {
    date: "Jan 22, 2027 · 09:00 AM",
    title: "Utsava Inauguration & Kickoff",
    description: "Check-in at SMVITM Bantakal, keynote welcome, and the 36-hour national build begins.",
  },
  {
    date: "Jan 23, 2027",
    title: "Mentor Checkpoints & Mid-Eval",
    description: "Live architecture reviews, coastal evening cultural break, and overnight sprint support.",
  },
  {
    date: "Jan 24, 2027",
    title: "Grand Jury Pitch & Valedictory",
    description: "Working demos on stage, prize distribution, and partner incubation fast-tracks.",
  },
] as const;

export const SPONSORS = [
  { tier: "Title Host", name: "SMVITM, Udupi", role: "Shri Madhwa Vadiraja Institute of Technology & Management" },
  { tier: "Community Partner", name: "Sode Vadiraja Mutt Trust", role: "Academic & Campus Infrastructure Patron" },
  { tier: "Ecosystem Partner", name: "Partner Slots Open", role: "Sponsor prospectus available for 2027 cohort" },
  { tier: "Cloud & Tooling", name: "Coming Soon", role: "API credits, developer sandboxes, and mentorship" },
] as const;

export const FAQS = [
  {
    q: "Who can participate in Hackotsava 2027?",
    a: "Undergraduate and postgraduate students from any recognized college or university across India may form teams of 2 to 4 builders.",
  },
  {
    q: "When do official registrations open?",
    a: "Full portal registration opens on January 1, 2027. Use the Notify Me button on the invitation scroll or homepage to receive the early link first.",
  },
  {
    q: "Where is the venue located?",
    a: "In-person at SMVITM Campus, Bantakal, Udupi, Karnataka — well connected via Udupi Railway Station and Mangaluru International Airport.",
  },
  {
    q: "Is there any registration fee or hardware track?",
    a: "Final fee waiver details, travel assistance notes, and optional IoT/edge kits for WeatherGPT will be published alongside the January 1 launch.",
  },
  {
    q: "Can we bring a pre-built project?",
    a: "All core code, UI, and models must be built fresh during the hackathon sprint window. Open-source libraries, public APIs, and design systems are welcome.",
  },
] as const;

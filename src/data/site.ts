import type { ImageMetadata } from "astro";

export const SITE = {
  url: "https://oemurlu.dev",
  name: "Osman Emre Ömürlü",
  handle: "oemurlu",
  role: "iOS Developer, Computer Engineer",
  title: "Osman Emre Ömürlü · iOS Developer",
  /* browser tab and search result title: the domain first, then the name for name searches */
  docTitle: "oemurlu.dev · Osman Emre Ömürlü, iOS Developer",
  description:
    "Osman Emre Ömürlü, iOS developer and computer engineer. iOS apps in Swift, UIKit and SwiftUI, from the first idea to the App Store release.",
  bio: "Computer engineer building products for real problems. Mostly on iOS, from the first idea and architecture to the release and every update after.",
  email: "oe.omurlu@gmail.com",
  year: 2026,
};

/* ---------- links ---------- */

export type IconName = "github" | "linkedin" | "apple" | "x" | "mail";
export type Link = { label: string; href: string; icon: IconName };

export const LINKS: Link[] = [
  { label: "GitHub", href: "https://github.com/oemurlu", icon: "github" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/oemurlu/", icon: "linkedin" },
  { label: "App Store", href: "https://apps.apple.com/tr/developer/osman-emre-omurlu/id1723812554", icon: "apple" },
  { label: "X", href: "https://twitter.com/oemurlu", icon: "x" },
  { label: "Email", href: `mailto:${SITE.email}`, icon: "mail" },
];

/** Hero links: "both" = icon + name, "icons" = icon only, "hidden" = no links in the hero. */
export const HERO_LINKS: "both" | "icons" | "hidden" = "both";

/* ---------- projects ---------- */

const shots = import.meta.glob<{ default: ImageMetadata }>("../assets/projects/*/*.{png,jpg}", { eager: true });
const img = (id: string, file: string) => {
  const hit = Object.entries(shots).find(([p]) => p.endsWith(`/projects/${id}/${file}`));
  if (!hit) throw new Error(`Missing image ${id}/${file}`);
  return hit[1].default;
};
const screenshots = (id: string) =>
  Object.entries(shots)
    .filter(([p]) => p.includes(`/projects/${id}/`) && !p.includes("/logo."))
    .sort(([a], [b]) => a.localeCompare(b, "en", { numeric: true }))
    .map(([, m]) => m.default);

export type Project = {
  id: string;
  name: string;
  /** shown on cards and in the sheet, e.g. "2025" or "2024 — now" */
  year: string;
  store: boolean;
  /** "macOS" for Mac apps; everything else is iOS */
  platform?: "macOS";
  link: string;
  tag?: string;
  /** one sentence, ~65–85 characters, so cards read as two lines */
  sub: string;
  /** dominant colour of the logo, used for card and banner glows */
  color: string;
  did: [string, string][];
  stack: string[];
  logo: ImageMetadata;
  shots: ImageMetadata[];
};

type ProjectInput = Omit<Project, "logo" | "shots"> & { logoFile: string };

const RAW: ProjectInput[] = [
  {
    id: "pautopia",
    name: "Pautopia",
    year: "2024 — now",
    store: true,
    link: "https://apps.apple.com/app/pautopia/id6744872621",
    tag: "TÜBİTAK 2209-A",
    sub: "Every campus community and event in one app. My TÜBİTAK-funded thesis.",
    color: "rgb(72, 52, 78)",
    did: [
      ["Architecture", "Hybrid UIKit + SwiftUI app with MVVM-C and async/await; 16 scene modules."],
      ["AI", "Pautopia AI chat for event and community recommendations."],
      ["Notifications", "Push notifications with deep links; Remote Config feature flags; Crashlytics."],
      ["Quality & CI/CD", "583 unit tests, ~75% business logic coverage; Fastlane and GitHub Actions."],
    ],
    stack: ["MVVM-C", "POP", "async/await", "UIKit + SwiftUI hybrid", "Lottie", "Firebase", "Remote Config", "Crashlytics", "FCM push", "Fastlane"],
    logoFile: "logo.jpg",
  },
  {
    id: "dergice",
    name: "dergiCE",
    year: "2024",
    store: true,
    link: "https://apps.apple.com/tr/app/dergice/id6475283036",
    tag: "Freelance",
    sub: "Freelance magazine and news app, with push notifications for every new article.",
    color: "rgb(254, 62, 85)",
    did: [
      ["Architecture", "Lightweight MVC container app."],
      ["Platform", "WebView-based content, OneSignal push notifications, StoreKit."],
    ],
    stack: ["MVC", "WebView", "OneSignal", "StoreKit"],
    logoFile: "logo.png",
  },
  {
    id: "zirve20",
    name: "Zirve20",
    year: "2025",
    store: true,
    link: "https://apps.apple.com/tr/app/zirve20-%C3%B6zel-g%C3%BCvenlik/id6741827835",
    tag: "Freelance",
    sub: "Freelance app for a security company: shift schedules and QR code check-in.",
    color: "rgb(9, 97, 47)",
    did: [
      ["Team", "A team of 3. I built the iOS app, with one backend and one Android developer."],
      ["UI", "SwiftUI with MVVM, 21 views."],
      ["Features", "Shift schedules for security staff and QR code check-in (CodeScanner)."],
      ["Networking", "Alamofire-based API client."],
    ],
    stack: ["MVVM", "SwiftUI", "QR Code Scanner"],
    logoFile: "logo.png",
  },
  {
    id: "pausiberim",
    name: "PauSiberim",
    year: "2024",
    store: true,
    link: "https://apps.apple.com/tr/app/pausiberim/id6686407514",
    sub: "Community app for PauSiber: events, push announcements and quizzes.",
    color: "rgb(245, 248, 56)",
    did: [
      ["Team", "A team of 3: a UI/UX designer, a Go backend developer, and me on iOS."],
      ["Architecture", "MVVM-C with coordinators and Protocol Oriented Programming (38 protocols)."],
      ["UI", "Fully programmatic UI across 17 screens, no Storyboards."],
      ["Features", "Event listing, push announcements with OneSignal, quizzes for members."],
    ],
    stack: ["MVVM-C", "POP", "Programmatic UI", "OneSignal", "REST API"],
    logoFile: "logo.png",
  },
  {
    id: "keybrush",
    name: "KeyBrush",
    year: "2026",
    store: false,
    platform: "macOS",
    link: "https://oemurlu.dev/keybrush/",
    tag: "Open source",
    sub: "Mac app that locks the keyboard, mouse and trackpad while you clean your Mac.",
    color: "rgb(52, 108, 235)",
    did: [
      ["Lock engine", "Active HID event tap on its own thread, global hotkeys off and kiosk mode, so no key or click gets through."],
      ["Safety", "Always unlocks on a timer; hold-to-unlock gesture; Touch ID; the Touch Bar is blanked during a lock."],
      ["Distribution", "Developer ID signing, notarization, DMG and Sparkle auto-updates with EdDSA-signed releases."],
      ["Quality", "Swift 6 strict concurrency, MVVM + coordinator, system APIs behind protocols, 137 Swift Testing unit tests."],
    ],
    stack: ["Swift 6", "SwiftUI + AppKit", "MVVM + Coordinator", "CGEventTap", "Swift Testing", "Sparkle", "Notarization", "6 languages"],
    logoFile: "logo.png",
  },
  {
    id: "rickandmorty",
    name: "Rick and Morty",
    year: "2026",
    store: false,
    link: "https://github.com/oemurlu/RickAndMorty-CleanModular-iOS-Architecture",
    sub: "Modular iOS app, split into 8 Swift packages, with MVVM-C and Swift 6 concurrency.",
    color: "rgb(52, 143, 236)",
    did: [
      ["Architecture", "Modular architecture: 8 Swift packages, with MVVM-C, Repository and dependency injection."],
      ["Concurrency", "async/await and Swift 6 concurrency."],
      ["Quality & CI/CD", "XCTest; CI/CD to TestFlight with GitHub Actions and Fastlane."],
    ],
    stack: ["Modular (SPM)", "MVVM-C", "Repository", "DI", "async/await", "Swift 6", "XCTest", "Fastlane", "GitHub Actions"],
    logoFile: "logo.png",
  },
  {
    id: "videogames",
    name: "Video Games",
    year: "2024",
    store: false,
    link: "https://github.com/oemurlu/Video-Games-App-MVVM-ProgrammaticUI",
    sub: "Game discovery app with paginated lists, built in code with MVVM and Core Data.",
    color: "rgb(50, 170, 218)",
    did: [
      ["Architecture", "MVVM with a general network layer (11 protocols)."],
      ["UI", "Programmatic UI with pagination."],
      ["Data", "CoreData favorites, REST API, DispatchGroup for parallel requests."],
    ],
    stack: ["MVVM", "Generic Network Layer", "Programmatic UI", "Pagination", "CoreData", "REST API", "DispatchGroup"],
    logoFile: "logo.png",
  },
  {
    id: "foodorder",
    name: "Food Order",
    year: "2023",
    store: false,
    link: "https://github.com/oemurlu/Food-Order-App-MVVM-Repository-Firebase",
    sub: "Food ordering app, built with MVVM, the Repository pattern and Firebase.",
    color: "rgb(211, 32, 119)",
    did: [],
    stack: ["MVVM", "Repository", "UIKit", "Firebase", "Alamofire"],
    logoFile: "logo.png",
  },
  {
    id: "movieworld",
    name: "Movie World",
    year: "2023",
    store: false,
    link: "https://github.com/oemurlu/Movie-World-MVVM-MovieAPP",
    sub: "Movie discovery app, built with MVVM, Firebase and a generic network layer.",
    color: "rgb(38, 66, 109)",
    did: [],
    stack: ["MVVM", "Generic Network Layer", "UIKit", "Firebase", "Alamofire"],
    logoFile: "logo.png",
  },
  {
    id: "bazaarbundle",
    name: "BazaarBundle",
    year: "2023",
    store: false,
    link: "https://github.com/oemurlu/BazaarBundle_E-Commerce-Shopping-App",
    sub: "E-commerce shopping app for iOS, built with MVC, Firebase and Alamofire.",
    color: "rgb(254, 104, 28)",
    did: [],
    stack: ["MVC", "UIKit", "Firebase", "Alamofire"],
    logoFile: "logo.png",
  },
];

/** where a project lives, shown next to its year */
export const where = (p: Pick<Project, "store" | "platform">) => (p.store ? "App Store" : p.platform === "macOS" ? "macOS" : "GitHub");

/** carousel order: the four featured apps first, then the rest */
export const PROJECTS: Project[] = RAW.map(({ logoFile, ...p }) => ({
  ...p,
  logo: img(p.id, logoFile),
  shots: screenshots(p.id),
}));

/** banner order: the order icons are scattered in (matches the prototype) */
export const BANNER_ORDER = ["pautopia", "pausiberim", "zirve20", "dergice", "rickandmorty", "videogames", "foodorder", "movieworld", "bazaarbundle", "keybrush"];

/** scattered banner icons: [left %, top %, size px, rotation deg, float delay s] */
export const SPOTS: [number, number, number, number, number][] = [
  [6, 8, 64, -8, 0], [40, 0, 58, 6, 0.6], [74, 10, 70, -4, 1.2],
  [22, 52, 56, 7, 0.9], [56, 46, 58, -6, 1.5], [92, 72, 54, 8, 0.3],
  [4, 100, 60, 6, 0.4], [38, 100, 62, -5, 1.1], [72, 100, 58, 9, 0.7],
  [94, 0, 66, 5, 1.8],
];

/** banner icons on small screens: two staggered rows (5 + 5), [left %, top %] */
export const MOBILE_SPOTS: [number, number][] = [
  [0, 4], [25, 0], [50, 6], [75, 0], [100, 4],
  [0, 94], [25, 100], [50, 94], [75, 100], [100, 94],
];

/* ---------- background ---------- */

export type Entry = {
  role: string;
  org: string;
  date: string;
  note: string;
  logo: "astopia" | "pau" | "pausiber";
  href?: string;
};

export const WORK: Entry[] = [
  {
    role: "iOS Developer",
    org: "Astopia · Remote",
    date: "Apr 2024 — Now",
    logo: "astopia",
    note: "Developing a 1M+ user astrology app on iOS, from new features to every release. The app runs at a 99.9% crash-free rate.",
  },
];

export const EDUCATION: Entry[] = [
  {
    role: "B.Sc. Computer Engineering",
    org: "Pamukkale University · Denizli",
    date: "2020 — 2025",
    logo: "pau",
    note: "GPA 3.34 / 4.00. My thesis project Pautopia was funded by TÜBİTAK 2209-A. Completed an optional English preparatory year.",
  },
];

export const VOLUNTEERING = {
  name: "PauSiber",
  href: "https://pausiber.xyz",
  role: "Core Team Member",
  org: "Pamukkale University's software community",
  date: "2022 — now",
  note: "With the team, I organized hackathons, coding workshops and community events like DevFest. I also taught the iOS Development and Git & GitHub workshops myself.",
};

/* ---------- tech stack ---------- */

export const STACK: [string, string[]][] = [
  ["language & ui", ["Swift", "UIKit", "SwiftUI", "Auto Layout", "Storyboards"]],
  ["platform", ["WidgetKit", "ActivityKit", "Push Notifications", "Deep Links", "Localization"]],
  ["architecture", ["MVVM", "MVVM-C", "Modular (SPM)", "POP"]],
  ["concurrency & network", ["async/await", "GCD", "URLSession", "REST", "Alamofire", "RxSwift"]],
  ["persistence", ["Realm", "Core Data", "UserDefaults", "Keychain"]],
  ["testing", ["XCTest", "Unit Testing", "Instruments"]],
  ["tooling & ci/cd", ["Git", "Fastlane", "GitHub Actions", "TestFlight", "SPM", "SwiftLint", "AI coding agents"]],
  ["firebase", ["Analytics", "Crashlytics", "Remote Config", "Cloud Messaging"]],
  ["services", ["StoreKit 2", "RevenueCat", "Adapty", "Adjust", "Braze", "OneSignal"]],
  ["languages", ["Turkish · native", "English · upper-intermediate"]],
];

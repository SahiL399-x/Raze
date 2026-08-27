import type {
  User,
  Resource,
  Exchange,
  CommunityRequest,
  PlatformConfig,
} from "@/lib/types";

// Fixed demo anchor so the whole simulation is deterministic for a rehearsed run.
// The simulated clock starts here; "fast-forward" advances an offset from it.
export const BASE_TIME = Date.parse("2026-08-27T09:00:00Z");
export const HOUR = 3_600_000;
export const DAY = 24 * HOUR;
const t = (hours: number) => BASE_TIME + hours * HOUR;

// ---- category tints (used as fallback styling) ----
export const CATEGORY_SWATCH: Record<string, string> = {
  Photography: "#fff3e0",
  Computing: "#e8eaf6",
  "Audio & Music": "#fce4ec",
  Sports: "#e8f5e9",
  Academics: "#fff8e1",
  Tools: "#efebe9",
  Events: "#f3e5f5",
};

// ============================================================
// USERS
// ============================================================
export const USERS: User[] = [
  {
    id: "u1",
    name: "Aarav Menon",
    email: "aarav.menon@tsec.edu.in",
    avatar: "AM",
    department: "Computer Engineering",
    year: "TE",
    verified: true,
    trustScore: 88,
    rating: 4.7,
    ratingCount: 23,
    successfulExchanges: 21,
    lateReturns: 1,
    disputes: 0,
    location: { block: "Hostel B", distanceMeters: 180 },
    balance: 10000,
  },
  {
    id: "u2",
    name: "Diya Kapoor",
    email: "diya.kapoor@tsec.edu.in",
    avatar: "DK",
    department: "Electronics & Telecom",
    year: "BE",
    verified: true,
    trustScore: 95,
    rating: 4.9,
    ratingCount: 41,
    successfulExchanges: 38,
    lateReturns: 0,
    disputes: 0,
    location: { block: "Block A", distanceMeters: 220 },
    balance: 3200,
  },
  {
    id: "u3",
    name: "Rohan Shetty",
    email: "rohan.shetty@tsec.edu.in",
    avatar: "RS",
    department: "Mechanical Engineering",
    year: "BE",
    verified: true,
    trustScore: 72,
    rating: 4.2,
    ratingCount: 15,
    successfulExchanges: 12,
    lateReturns: 3,
    disputes: 1,
    location: { block: "Block C", distanceMeters: 540 },
    balance: 950,
  },
  {
    id: "u4",
    name: "Sara Nair",
    email: "sara.nair@tsec.edu.in",
    avatar: "SN",
    department: "Information Technology",
    year: "SE",
    verified: true,
    trustScore: 91,
    rating: 4.8,
    ratingCount: 29,
    successfulExchanges: 27,
    lateReturns: 1,
    disputes: 0,
    location: { block: "Hostel A", distanceMeters: 95 },
    balance: 2600,
  },
  {
    id: "u5",
    name: "Kabir Joshi",
    email: "kabir.joshi@tsec.edu.in",
    avatar: "KJ",
    department: "Computer Engineering",
    year: "BE",
    verified: false,
    trustScore: 58,
    rating: 3.8,
    ratingCount: 8,
    successfulExchanges: 6,
    lateReturns: 2,
    disputes: 1,
    location: { block: "Block B", distanceMeters: 410 },
    balance: 1200,
  },
  {
    id: "u6",
    name: "Ananya Rao",
    email: "ananya.rao@tsec.edu.in",
    avatar: "AR",
    department: "Electronics Engineering",
    year: "TE",
    verified: true,
    trustScore: 84,
    rating: 4.6,
    ratingCount: 19,
    successfulExchanges: 18,
    lateReturns: 0,
    disputes: 0,
    location: { block: "Block A", distanceMeters: 260 },
    balance: 3800,
  },
  {
    id: "u7",
    name: "Vivaan Patel",
    email: "vivaan.patel@tsec.edu.in",
    avatar: "VP",
    department: "Mechanical Engineering",
    year: "SE",
    verified: true,
    trustScore: 79,
    rating: 4.4,
    ratingCount: 12,
    successfulExchanges: 11,
    lateReturns: 1,
    disputes: 0,
    location: { block: "Hostel B", distanceMeters: 150 },
    balance: 1750,
  },
  {
    id: "u8",
    name: "Meera Iyer",
    email: "meera.iyer@tsec.edu.in",
    avatar: "MI",
    department: "Information Technology",
    year: "BE",
    verified: true,
    trustScore: 93,
    rating: 4.9,
    ratingCount: 34,
    successfulExchanges: 31,
    lateReturns: 0,
    disputes: 0,
    location: { block: "Block C", distanceMeters: 480 },
    balance: 4000,
  },
  {
    id: "u9",
    name: "Arjun Desai",
    email: "arjun.desai@tsec.edu.in",
    avatar: "AD",
    department: "Civil Engineering",
    year: "TE",
    verified: false,
    trustScore: 49,
    rating: 3.4,
    ratingCount: 5,
    successfulExchanges: 3,
    lateReturns: 2,
    disputes: 2,
    location: { block: "Block D", distanceMeters: 720 },
    suspended: true,
    balance: 850,
  },
  {
    id: "u10",
    name: "Ishita Ghosh",
    email: "ishita.ghosh@tsec.edu.in",
    avatar: "IG",
    department: "Computer Engineering",
    year: "SE",
    verified: true,
    trustScore: 86,
    rating: 4.7,
    ratingCount: 22,
    successfulExchanges: 20,
    lateReturns: 1,
    disputes: 0,
    location: { block: "Hostel A", distanceMeters: 110 },
    balance: 2100,
  },
];

// admin is a special account, kept out of the community stats
export const ADMIN_USER: User = {
  id: "admin",
  name: "Circulation Desk",
  email: "admin@campuscircular.edu.in",
  avatar: "CD",
  department: "Campus Circular — Administration",
  year: "—",
  verified: true,
  trustScore: 100,
  rating: 5,
  ratingCount: 0,
  successfulExchanges: 0,
  lateReturns: 0,
  disputes: 0,
  location: { block: "Library", distanceMeters: 0 },
  balance: 0,
};

// ============================================================
// RESOURCES — Clean Watermark-Removed Catalogue
// ============================================================
const R = (r: Resource): Resource => r;

export const RESOURCES: Resource[] = [
  // 1. Canon EOS 90D DSLR
  R({
    id: "r1",
    ownerId: "u2",
    title: "Canon EOS 90D DSLR Camera",
    category: "Photography",
    image: "/assets/clean/dslr.jpg",
    description:
      "32.5MP APS-C DSLR with an 18–135mm IS USM zoom lens. Shoots uncropped 4K video at 30fps and Full HD at 120fps with Dual Pixel autofocus. Ideal for campus events, club coverage, and creative reel shoots.",
    condition: "Excellent",
    accessories: ["18–135mm IS USM Lens", "LP-E6N Battery + Rapid Charger", "64GB SanDisk Extreme SD Card", "Padded Shoulder Bag", "Lens Hood & Cap"],
    availability: { status: "Available", unavailableDates: [] },
    location: { block: "Block A", distanceMeters: 220 },
    pricing: {
      model: "daily",
      rate: 240,
      minimumCharge: 240,
      deposit: 2000,
      lateFeePerHour: 40,
      replacementValue: 68000,
    },
    borrowingConditions: ["Indoor & outdoor use allowed", "Return fully charged", "No third-party lending", "Keep in padded bag during transit"],
    rating: 4.9,
    usageHistory: [
      { by: "Meera Iyer", when: "Jul 2026", note: "TEDx club aftermovie — returned early, spotless." },
      { by: "Sara Nair", when: "Jun 2026", note: "Fashion society lookbook shoot — flawless results." },
    ],
    status: "approved",
    tags: ["camera", "dslr", "video", "reel", "shoot", "vlog", "photography", "photo"],
  }),

  // 2. Fluid-Head Tripod (Manfrotto)
  R({
    id: "r2",
    ownerId: "u4",
    title: "Manfrotto Fluid-Head Video Tripod",
    category: "Photography",
    image: "/assets/clean/tripod.png",
    description:
      "Heavy-duty aluminum video tripod with professional fluid drag head for smooth pan and tilt movements. Extends up to 1.7m, folds down to 60cm, and supports up to 5kg payloads.",
    condition: "Good",
    accessories: ["Quick-Release Plate", "Padded Carrying Bag", "Integrated Bubble Level"],
    availability: { status: "Available", unavailableDates: [] },
    location: { block: "Hostel A", distanceMeters: 95 },
    pricing: {
      model: "daily",
      rate: 90,
      minimumCharge: 90,
      deposit: 500,
      lateFeePerHour: 15,
      replacementValue: 6500,
    },
    borrowingConditions: ["Return quick-release plate securely attached", "Keep joints free of sand and water"],
    rating: 4.6,
    usageHistory: [{ by: "Kabir Joshi", when: "Jul 2026", note: "Short film production — smooth pans, no issues." }],
    status: "approved",
    tags: ["tripod", "stand", "video", "reel", "shoot", "photography", "mount"],
  }),

  // 3. Rode VideoMic Pro+
  R({
    id: "r3",
    ownerId: "u6",
    title: "Rode VideoMic Pro+ Shotgun Mic",
    category: "Photography",
    image: "/assets/clean/microphone.png",
    description:
      "Directional on-camera shotgun microphone with integrated Rycote Lyre shock mounting, automatic power switching, and high-frequency boost. Cuts ambient campus noise for clean interview audio.",
    condition: "Excellent",
    accessories: ["DeadCat Windshield", "Rycote Lyre Shockmount", "3.5mm TRS Coiled Cable", "Rechargeable LB-1 Battery"],
    availability: { status: "Available", unavailableDates: [] },
    location: { block: "Block A", distanceMeters: 260 },
    pricing: {
      model: "daily",
      rate: 70,
      minimumCharge: 70,
      deposit: 400,
      lateFeePerHour: 12,
      replacementValue: 15000,
    },
    borrowingConditions: ["Store windshield in dry pouch", "Power off microphone before unplugging"],
    rating: 4.8,
    usageHistory: [{ by: "Aarav Menon", when: "May 2026", note: "Podcast pilot recording — super clean voice pickup." }],
    status: "approved",
    tags: ["microphone", "mic", "audio", "video", "reel", "shoot", "sound", "photography"],
  }),

  // 4. Nikon Z50 Mirrorless Camera
  R({
    id: "r4",
    ownerId: "u7",
    title: "Nikon Z50 Mirrorless Camera Kit",
    category: "Photography",
    image: "/assets/clean/nikon.webp",
    description:
      "Compact DX mirrorless camera with 20.9MP sensor, 4K UHD video, flip-down selfie touchscreen, and Nikkor Z DX 16–50mm f/3.5-6.3 VR lens. Exceptional low-light handling and ultra-portable form factor.",
    condition: "Excellent",
    accessories: ["Nikkor Z 16–50mm VR Lens", "EN-EL25 Battery + USB Charger", "64GB SD Card", "Neck Strap", "Lens Cap"],
    availability: { status: "Available", unavailableDates: [] },
    location: { block: "Hostel B", distanceMeters: 150 },
    pricing: {
      model: "daily",
      rate: 220,
      minimumCharge: 220,
      deposit: 1800,
      lateFeePerHour: 35,
      replacementValue: 62000,
    },
    borrowingConditions: ["Handle lens carefully", "Return battery fully charged", "Always use neck strap when shooting"],
    rating: 4.7,
    usageHistory: [{ by: "Diya Kapoor", when: "Jul 2026", note: "Fest photography — sharp images and quick autofocus." }],
    status: "approved",
    tags: ["camera", "nikon", "mirrorless", "video", "reel", "shoot", "photography", "photo", "lighting"],
  }),

  // 5. Apple MacBook Air M2
  R({
    id: "r5",
    ownerId: "u8",
    title: 'Apple MacBook Air M2 13"',
    category: "Computing",
    image: "/assets/clean/macbook.jpg",
    description:
      "Apple Silicon M2 laptop with 8-core CPU / 8-core GPU, 8GB unified memory, and 256GB SSD. Features a 13.6-inch Liquid Retina display, MagSafe 3 charging, and 18-hour battery life for video editing, coding, and presentations.",
    condition: "Excellent",
    accessories: ["30W USB-C Power Adapter", "USB-C MagSafe 3 Cable", "Padded Laptop Sleeve"],
    availability: { status: "Available", unavailableDates: [] },
    location: { block: "Block C", distanceMeters: 480 },
    pricing: {
      model: "daily",
      rate: 300,
      minimumCharge: 300,
      deposit: 5000,
      lateFeePerHour: 50,
      replacementValue: 92000,
    },
    borrowingConditions: ["No unauthorized software installs", "Return fully charged", "Sign out of personal Apple/Google accounts"],
    rating: 4.9,
    usageHistory: [{ by: "Rohan Shetty", when: "Jun 2026", note: "Final year project demo and compiling." }],
    status: "approved",
    tags: ["laptop", "macbook", "computing", "edit", "presentation", "code", "project"],
  }),

  // 6. Epson EcoTank L3250 Printer
  R({
    id: "r6",
    ownerId: "u10",
    title: "Epson EcoTank L3250 All-in-One Printer",
    category: "Computing",
    image: "/assets/clean/printer.jpg",
    description:
      "Multifunction color ink-tank printer with Print, Scan, Copy capabilities and Wi-Fi Direct wireless printing. Ultra-low cost per page, ideal for printing engineering project reports, assignments, and drafters.",
    condition: "Good",
    accessories: ["Power Cable", "USB-B Cable", "Full Ink Reservoirs", "50 Sheets A4 75GSM Paper"],
    availability: { status: "Available", unavailableDates: [] },
    location: { block: "Hostel A", distanceMeters: 110 },
    pricing: {
      model: "daily",
      rate: 75,
      minimumCharge: 75,
      deposit: 600,
      lateFeePerHour: 15,
      replacementValue: 14500,
    },
    borrowingConditions: ["Use supplied A4 paper only", "Do not open ink valves", "Transport strictly in an upright position"],
    rating: 4.6,
    usageHistory: [{ by: "Meera Iyer", when: "May 2026", note: "Printed 120-page thesis draft." }],
    status: "approved",
    tags: ["printer", "print", "scanner", "document", "exam", "project", "computing", "academics", "projector"],
  }),

  // 7. Sony PlayStation 5 Console
  R({
    id: "r7",
    ownerId: "u3",
    title: "Sony PlayStation 5 Disc Console",
    category: "Events",
    image: "/assets/clean/ps5.webp",
    description:
      "PlayStation 5 disc edition console with ultra-fast custom SSD, ray tracing, 4K 120Hz HDR video output, and DualSense wireless controller with haptic feedback. Ready for club gaming nights and dorm tournaments.",
    condition: "Excellent",
    accessories: ["DualSense Wireless Controller", "High-Speed HDMI 2.1 Cable", "AC Power Cord", "USB-C Charge Cable", "FIFA 24 & Spider-Man 2"],
    availability: { status: "Available", unavailableDates: [] },
    location: { block: "Block C", distanceMeters: 540 },
    pricing: {
      model: "daily",
      rate: 220,
      minimumCharge: 220,
      deposit: 2500,
      lateFeePerHour: 40,
      replacementValue: 48000,
    },
    borrowingConditions: ["Keep in well-ventilated space", "No liquids near console", "Handle disc drive gently"],
    rating: 4.8,
    usageHistory: [{ by: "Arjun Desai", when: "Apr 2026", note: "Hostel gaming tournament — worked great." }],
    status: "approved",
    tags: ["ps5", "playstation", "console", "gaming", "game", "speakers", "fest", "event", "party"],
  }),

  // 8. Casio FX-991EX Scientific Calculator
  R({
    id: "r8",
    ownerId: "u1",
    title: "Casio FX-991EX ClassWiz Calculator",
    category: "Academics",
    image: "/assets/clean/calculator.jpg",
    description:
      "Non-programmable scientific calculator with 552 functions and high-resolution Natural Textbook Display. Approved for university semester exams, matrix operations, integrals, and statistical analysis.",
    condition: "Excellent",
    accessories: ["Hard Slide-on Protective Case"],
    availability: { status: "Available", unavailableDates: [] },
    location: { block: "Hostel B", distanceMeters: 180 },
    pricing: {
      model: "daily",
      rate: 15,
      minimumCharge: 15,
      deposit: 100,
      lateFeePerHour: 3,
      replacementValue: 1350,
    },
    borrowingConditions: ["Return promptly after exam window", "Do not mark or write on the case"],
    rating: 4.9,
    usageHistory: [{ by: "Sara Nair", when: "May 2026", note: "Math & mechanics semester exams." }],
    status: "approved",
    tags: ["calculator", "scientific calculator", "exam", "test", "viva", "academics"],
  }),

  // 9. Engineering Textbooks Bundle
  R({
    id: "r9",
    ownerId: "u10",
    title: "Engineering Reference Textbooks Set",
    category: "Academics",
    image: "/assets/clean/books.jpg",
    description:
      "Hardcover reference study set comprising Signals & Systems (Oppenheim), Advanced Engineering Mathematics (Kreyszig), and Microelectronics. Clean pages, no ink markings, includes formula bookmarks.",
    condition: "Good",
    accessories: ["Set of 3 Formula Sheet Bookmarks", "Protective Clear Plastic Covers"],
    availability: { status: "Available", unavailableDates: [] },
    location: { block: "Hostel A", distanceMeters: 110 },
    pricing: {
      model: "daily",
      rate: 12,
      minimumCharge: 12,
      deposit: 100,
      lateFeePerHour: 3,
      replacementValue: 2400,
    },
    borrowingConditions: ["No pen highlighting or dog-earing", "Keep dry and sheltered"],
    rating: 4.5,
    usageHistory: [{ by: "Aarav Menon", when: "Jun 2026", note: "Helped immensely for midterms." }],
    status: "approved",
    tags: ["textbook", "book", "books", "exam", "test", "viva", "math", "academics", "drafter"],
  }),

  // 10. Raspberry Pi 4 Model B
  R({
    id: "r10",
    ownerId: "u7",
    title: "Raspberry Pi 4 Model B (4GB) Kit",
    category: "Tools",
    image: "/assets/clean/raspberry-pi.jpg",
    description:
      "Quad-core 64-bit Broadcom ARM Cortex-A72 @ 1.5GHz single-board computer with 4GB LPDDR4 SDRAM, dual micro-HDMI 4K displays, gigabit ethernet, USB 3.0, and 40-pin GPIO. Ideal for robotics, smart IoT, and embedded Linux projects.",
    condition: "Excellent",
    accessories: ["32GB SanDisk MicroSD (Pi OS pre-loaded)", "5V 3A USB-C Power Adapter", "Micro-HDMI to HDMI Cable", "Acrylic Protective Case with Cooling Fan"],
    availability: { status: "Available", unavailableDates: [] },
    location: { block: "Hostel B", distanceMeters: 150 },
    pricing: {
      model: "daily",
      rate: 55,
      minimumCharge: 55,
      deposit: 500,
      lateFeePerHour: 10,
      replacementValue: 7200,
    },
    borrowingConditions: ["Handle GPIO pins with anti-static care", "Use supplied official power adapter"],
    rating: 4.7,
    usageHistory: [{ by: "Vivaan Patel", when: "Jun 2026", note: "Robotics lab rover telemetry test." }],
    status: "approved",
    tags: ["raspberry pi", "iot", "hardware", "embedded", "project", "python", "linux", "tools", "soldering"],
  }),

  // 11. ESP32 + BME280 Sensor Module Kit
  R({
    id: "r11",
    ownerId: "u3",
    title: "ESP32 NodeMCU + BME280 Sensor Kit",
    category: "Tools",
    image: "/assets/clean/esp32.jpg",
    description:
      "ESP32-WROOM-32 Wi-Fi + Bluetooth dual-core development board coupled with a high-precision Bosch BME280 sensor module (temperature, humidity, barometric pressure). Solderless breadboard kit for rapid IoT prototyping.",
    condition: "Excellent",
    accessories: ["ESP32 NodeMCU Board", "BME280 Sensor (I2C pre-soldered)", "Mini Solderless Breadboard", "Set of 20 M-to-M Jumper Wires", "Micro-USB Data Cable"],
    availability: { status: "Available", unavailableDates: [] },
    location: { block: "Block C", distanceMeters: 540 },
    pricing: {
      model: "daily",
      rate: 30,
      minimumCharge: 30,
      deposit: 250,
      lateFeePerHour: 6,
      replacementValue: 2100,
    },
    borrowingConditions: ["Do not exceed 3.3V GPIO input rating", "Return all jumper wires in plastic pouch"],
    rating: 4.6,
    usageHistory: [{ by: "Rohan Shetty", when: "May 2026", note: "Weather station prototype for IoT seminar." }],
    status: "approved",
    tags: ["esp32", "sensor", "iot", "arduino", "electronics", "project", "tools", "build", "drill"],
  }),

  // 12. Bluetooth Party Speaker — pending admin approval
  R({
    id: "r12",
    ownerId: "u5",
    title: "JBL PartyBox 110 Bluetooth Speaker",
    category: "Audio & Music",
    image: "/assets/clean/microphone.png",
    description:
      "High-power portable party speaker with dynamic LED light show, USB playback, and up to 12 hours of battery life. Newly listed — awaiting circulation desk review before it appears in Browse.",
    condition: "Excellent",
    accessories: ["AC Power Cable", "Remote Control"],
    availability: { status: "Available", unavailableDates: [] },
    location: { block: "Block B", distanceMeters: 410 },
    pricing: {
      model: "daily",
      rate: 180,
      minimumCharge: 180,
      deposit: 1200,
      lateFeePerHour: 25,
      replacementValue: 21000,
    },
    borrowingConditions: ["Indoor use preferred", "No liquids near speaker grille", "Return with cable coiled"],
    rating: 0,
    usageHistory: [],
    status: "pending_approval",
    tags: ["speaker", "bluetooth", "audio", "party", "fest", "event", "music"],
  }),

  // 13. Badminton Racket + Kit — pending admin approval
  R({
    id: "r13",
    ownerId: "u4",
    title: "Yonex Arcsaber Badminton Kit (2 rackets)",
    category: "Sports",
    image: "/assets/clean/tripod.png",
    description:
      "Pair of Yonex Arcsaber rackets with a tube of 3 feather shuttles and a padded carry case. Freshly listed by a new lender — awaiting circulation desk review before it appears in Browse.",
    condition: "Good",
    accessories: ["Padded Racket Case", "Tube of 3 Feather Shuttles"],
    availability: { status: "Available", unavailableDates: [] },
    location: { block: "Hostel A", distanceMeters: 95 },
    pricing: {
      model: "daily",
      rate: 40,
      minimumCharge: 40,
      deposit: 300,
      lateFeePerHour: 8,
      replacementValue: 4200,
    },
    borrowingConditions: ["Return both rackets in the case", "No outdoor play on wet courts"],
    rating: 0,
    usageHistory: [],
    status: "pending_approval",
    tags: ["badminton", "racket", "sports", "court", "game"],
  }),

  // 14. Handheld Steadicam Gimbal — flagged for review (reported miscategorized / condition dispute)
  R({
    id: "r14",
    ownerId: "u9",
    title: "DJI RS 3 Mini Gimbal Stabilizer",
    category: "Photography",
    image: "/assets/clean/nikon.webp",
    description:
      "3-axis handheld gimbal stabilizer for mirrorless and compact cameras, up to 2kg payload. Flagged by the community for a listing photo that did not match the item on handover — under circulation desk review.",
    condition: "Fair",
    accessories: ["Tripod Base", "USB-C Charging Cable"],
    availability: { status: "Available", unavailableDates: [] },
    location: { block: "Block D", distanceMeters: 720 },
    pricing: {
      model: "daily",
      rate: 130,
      minimumCharge: 130,
      deposit: 900,
      lateFeePerHour: 20,
      replacementValue: 19500,
    },
    borrowingConditions: ["Balance camera before powering on", "Do not exceed 2kg payload"],
    rating: 3.1,
    usageHistory: [{ by: "Arjun Desai", when: "Jul 2026", note: "Listing photo mismatch reported by a borrower." }],
    status: "flagged",
    tags: ["gimbal", "stabilizer", "video", "photography", "dji"],
  }),
];

// ============================================================
// EXCHANGES — pre-seeded across the lifecycle
// ============================================================
export const EXCHANGES: Exchange[] = [
  // e1 — fresh REQUESTED (borrower waiting on owner)
  {
    id: "e1",
    resourceId: "r7", // PS5
    ownerId: "u3",
    borrowerId: "u7",
    state: "Requested",
    timeline: [{ state: "Requested", at: t(-2), note: "Requested for club gaming weekend." }],
    duration: { from: t(6), to: t(30) },
    charges: { borrowingCharge: 220, platformFee: 15, deposit: 2500, total: 2735 },
    conditionBefore: null,
    conditionAfter: null,
    settlement: null,
    dispute: null,
    ratings: { ownerToBorrower: null, borrowerToOwner: null },
  },

  // e2 — BORROWED / in custody, on time
  {
    id: "e2",
    resourceId: "r5", // MacBook Air
    ownerId: "u8",
    borrowerId: "u1",
    state: "Borrowed",
    timeline: [
      { state: "Requested", at: t(-30), note: "Requested for FYP demo edits." },
      { state: "Accepted", at: t(-28), note: "Owner accepted." },
      { state: "Handover", at: t(-26), note: "Handed over at Block C gate. Condition logged." },
      { state: "Borrowed", at: t(-26), note: "In borrower's custody." },
    ],
    duration: { from: t(-26), to: t(22) },
    charges: { borrowingCharge: 600, platformFee: 30, deposit: 5000, total: 5630 },
    conditionBefore: {
      checklist: { "Screen unscratched": true, "All keys work": true, "Charger included": true, "No dents": true },
      rating: 5,
      notes: "Pristine. Charger and sleeve included.",
      photoSwatch: "#6d120b",
    },
    conditionAfter: null,
    settlement: null,
    dispute: null,
    ratings: { ownerToBorrower: null, borrowerToOwner: null },
  },

  // e3 — OVERDUE (ReturnDue, past deadline)
  {
    id: "e3",
    resourceId: "r10", // Raspberry Pi
    ownerId: "u7",
    borrowerId: "u3",
    state: "ReturnDue",
    timeline: [
      { state: "Requested", at: t(-60), note: "Requested for robotics telemetry test." },
      { state: "Accepted", at: t(-58), note: "Owner accepted." },
      { state: "Handover", at: t(-56), note: "Handed over. Condition logged." },
      { state: "Borrowed", at: t(-56), note: "In borrower's custody." },
      { state: "ReturnDue", at: t(-6), note: "Return window closed — not yet returned." },
    ],
    duration: { from: t(-56), to: t(-6) }, // due 6h before base → overdue at start
    charges: { borrowingCharge: 110, platformFee: 10, deposit: 500, total: 620 },
    conditionBefore: {
      checklist: { "Board powers on": true, "Pins straight": true, "MicroSD inserted": true, "Case intact": true },
      rating: 5,
      notes: "Clean board with official power supply.",
      photoSwatch: "#113047",
    },
    conditionAfter: null,
    settlement: null,
    dispute: null,
    ratings: { ownerToBorrower: null, borrowerToOwner: null },
  },

  // e4 — IN DISPUTE (Inspection, damage reported, dispute open)
  {
    id: "e4",
    resourceId: "r6", // Epson printer
    ownerId: "u10",
    borrowerId: "u9",
    state: "Inspection",
    timeline: [
      { state: "Requested", at: t(-120), note: "Requested for printing club brochures." },
      { state: "Accepted", at: t(-118), note: "Owner accepted." },
      { state: "Handover", at: t(-116), note: "Handed over. Condition logged." },
      { state: "Borrowed", at: t(-116), note: "In borrower's custody." },
      { state: "ReturnDue", at: t(-70), note: "Return window closed." },
      { state: "Returned", at: t(-68), note: "Returned 2h late." },
      { state: "Inspection", at: t(-67), note: "Owner reports a cracked paper feeder tray — dispute raised." },
    ],
    duration: { from: t(-116), to: t(-70) },
    charges: { borrowingCharge: 150, platformFee: 10, deposit: 600, total: 760 },
    conditionBefore: {
      checklist: { "Feeder tray intact": true, "Scanner glass clean": true, "Power cable included": true, "Prints cleanly": true },
      rating: 5,
      notes: "Flawless condition before handover.",
      photoSwatch: "#b02a29",
    },
    conditionAfter: {
      checklist: { "Feeder tray intact": false, "Scanner glass clean": true, "Power cable included": true, "Prints cleanly": true },
      rating: 3,
      notes: "Rear paper feed tray hinge cracked on one side. Print heads still work.",
      photoSwatch: "#6d120b",
    },
    settlement: null,
    dispute: {
      raisedBy: "u10",
      reason: "Rear paper feeder tray hinge returned cracked — not the condition it left in.",
      evidence: ["before-photo", "after-photo", "close-up of hinge crack"],
      status: "Under Review",
      resolution: undefined,
    },
    ratings: { ownerToBorrower: null, borrowerToOwner: null },
  },

  // e5 — SETTLED & RATED (complete, clean)
  {
    id: "e5",
    resourceId: "r1", // Canon DSLR
    ownerId: "u2",
    borrowerId: "u8",
    state: "Rated",
    timeline: [
      { state: "Requested", at: t(-200), note: "Requested for TEDx aftermovie." },
      { state: "Accepted", at: t(-198), note: "Owner accepted." },
      { state: "Handover", at: t(-196), note: "Handed over. Condition logged." },
      { state: "Borrowed", at: t(-196), note: "In borrower's custody." },
      { state: "ReturnDue", at: t(-150), note: "Return window closed." },
      { state: "Returned", at: t(-151), note: "Returned an hour early." },
      { state: "Inspection", at: t(-150), note: "Inspected — no issues." },
      { state: "Settlement", at: t(-149), note: "Deposit refunded in full." },
      { state: "Rated", at: t(-148), note: "Both parties rated 5★." },
    ],
    duration: { from: t(-196), to: t(-150) },
    charges: { borrowingCharge: 240, platformFee: 12, deposit: 2000, total: 2252 },
    conditionBefore: {
      checklist: { "Lens clean": true, "Battery full": true, "SD card included": true, "No body scratches": true },
      rating: 5,
      notes: "Immaculate.",
      photoSwatch: "#113047",
    },
    conditionAfter: {
      checklist: { "Lens clean": true, "Battery full": true, "SD card included": true, "No body scratches": true },
      rating: 5,
      notes: "Returned spotless, battery recharged.",
      photoSwatch: "#113047",
    },
    settlement: { lateHours: 0, lateFee: 0, damageDeduction: 0, depositRefunded: 2000, netToOwner: 240 },
    dispute: null,
    ratings: { ownerToBorrower: 5, borrowerToOwner: 5 },
  },

  // e6 — ACCEPTED (awaiting handover)
  {
    id: "e6",
    resourceId: "r4", // Nikon Z50
    ownerId: "u7",
    borrowerId: "u6",
    state: "Accepted",
    timeline: [
      { state: "Requested", at: t(-5), note: "Requested for fest shoot." },
      { state: "Accepted", at: t(-3), note: "Owner accepted — arrange handover." },
    ],
    duration: { from: t(4), to: t(28) },
    charges: { borrowingCharge: 220, platformFee: 12, deposit: 1800, total: 2032 },
    conditionBefore: null,
    conditionAfter: null,
    settlement: null,
    dispute: null,
    ratings: { ownerToBorrower: null, borrowerToOwner: null },
  },

  // e7 — SETTLED with a resolved dispute (damage claim, already adjudicated)
  {
    id: "e7",
    resourceId: "r3", // Rode VideoMic Pro+
    ownerId: "u6",
    borrowerId: "u5",
    state: "Settlement",
    timeline: [
      { state: "Requested", at: t(-180), note: "Requested for a hostel podcast recording." },
      { state: "Accepted", at: t(-178), note: "Owner accepted." },
      { state: "Handover", at: t(-176), note: "Handed over. Condition logged." },
      { state: "Borrowed", at: t(-176), note: "In borrower's custody." },
      { state: "ReturnDue", at: t(-130), note: "Return window closed." },
      { state: "Returned", at: t(-128), note: "Returned — windshield missing." },
      { state: "Inspection", at: t(-127), note: "Owner reports the deadcat windshield was not returned — dispute raised." },
      { state: "Settlement", at: t(-100), note: "Dispute reviewed; deposit partially deducted." },
    ],
    duration: { from: t(-176), to: t(-130) },
    charges: { borrowingCharge: 70, platformFee: 8, deposit: 400, total: 478 },
    conditionBefore: {
      checklist: { "Windshield attached": true, "Shockmount intact": true, "Cable included": true, "Battery charged": true },
      rating: 5,
      notes: "Complete kit, windshield included.",
      photoSwatch: "#113047",
    },
    conditionAfter: {
      checklist: { "Windshield attached": false, "Shockmount intact": true, "Cable included": true, "Battery charged": true },
      rating: 3,
      notes: "DeadCat windshield missing from the returned kit.",
      photoSwatch: "#6d120b",
    },
    settlement: { lateHours: 0, lateFee: 0, damageDeduction: 150, depositRefunded: 250, netToOwner: 70 },
    dispute: {
      raisedBy: "u6",
      reason: "DeadCat windshield was not returned with the microphone kit.",
      evidence: ["before-photo", "after-photo"],
      status: "Resolved",
      resolution: "Deposit partially deducted (₹150) to cover windshield replacement; both parties notified.",
    },
    ratings: { ownerToBorrower: null, borrowerToOwner: null },
  },
];

// ============================================================
// COMMUNITY REQUESTS
// ============================================================
export const COMMUNITY_REQUESTS: CommunityRequest[] = [
  {
    id: "cr1",
    userId: "u5",
    needText: "Need a high-yield color printer or scanner for 2-day conference report submissions.",
    category: "Computing",
    neededBy: "30 Aug 2026",
    responses: [{ userId: "u10", resourceId: "r6", note: "Mine is free after Thursday." }],
  },
  {
    id: "cr2",
    userId: "u9",
    needText: "Looking for an extra PS5 controller or gaming console for the annual fest tournament.",
    category: "Events",
    neededBy: "02 Sep 2026",
    responses: [{ userId: "u3", resourceId: "r7", note: "You can book my PS5 kit on Friday." }],
  },
  {
    id: "cr3",
    userId: "u1",
    needText: "Anyone have an extra mirrorless or DSLR camera for aerial and sports coverage?",
    category: "Photography",
    neededBy: "05 Sep 2026",
    responses: [{ userId: "u7", resourceId: "r4", note: "Nikon Z50 is available this weekend." }],
  },
];

// ============================================================
// PLATFORM CONFIG
// ============================================================
export const PLATFORM_CONFIG: PlatformConfig = {
  platformFeePercent: 5,
  minPlatformFee: 8,
  lateFeeGraceHours: 2,
};

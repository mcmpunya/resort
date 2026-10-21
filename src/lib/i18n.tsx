/**
 * Lightweight dual-language system: English (en) + Bahasa Melayu (ms).
 * Full type safety: ms must contain every key in en.
 */
"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type Lang = "en" | "ms";

export const en = {
  // ---------- Brand ----------
  brand: "Rimba Serene",
  brandSuffix: "Resort & Chalet",
  tagline: "Rainforest Retreat in the Heart of Malaysia",

  // ---------- Nav ----------
  nav: {
    home: "Home",
    rooms: "Rooms & Chalets",
    reviews: "Guest Reviews",
    book: "Book Now",
    account: "My Account",
    admin: "Admin",
    api: "API",
    signIn: "Sign In",
    signOut: "Sign Out",
    language: "Language",
    theme: "Theme",
    layout: "Layout",
  },

  // ---------- Hero ----------
  hero: {
    eyebrow: "Kuala Lumpur · 90 minutes away",
    titleA: "Where the",
    titleEm: "rainforest",
    titleB: "breathes",
    subtitle:
      "Five handcrafted chalets and villas hidden in a misty valley of the Malaysian rainforest. River songs, canopy views and candle-lit nights await.",
    ctaExplore: "Explore the Chalets",
    ctaBook: "Check Availability",
    scroll: "Scroll to discover",
    statYears: "Years of hospitality",
    statRooms: "Distinct stays",
    statRating: "Guest rating",
    statGuests: "Guests welcomed",
    viewTour: "Take the 360° tour",
  },

  // ---------- Home sections ----------
  home: {
    featuredEyebrow: "Signature stays",
    featuredTitle: "Our Most Loved Chalets",
    featuredSub: "Handcrafted timber, canopy views and private pools — every stay is one of a kind.",
    viewAll: "View all rooms & chalets",
    amenitiesEyebrow: "The experience",
    amenitiesTitle: "Everything You Need to Do Absolutely Nothing",
    amenitiesSub: "From dawn river rituals to star-lit dinners, the resort slows time to jungle pace.",
    amenityPoolT: "Canopy Infinity Pool",
    amenityPoolD: "Swim above the valley as hornbills cross the treetops at eye level.",
    amenitySpaT: "Rainforest Spa",
    amenitySpaD: "Signature couples rituals with river-stone massage and virgin coconut oil.",
    amenityDiningT: "Verandah Dining",
    amenityDiningD: "Farm-to-table Malay cuisine served on open decks above the river.",
    storyEyebrow: "Our story",
    storyTitle: "Built by Hand, Kept by Heart",
    storyP1:
      "Rimba Serene began in 2016 when the Yusof family decided their ancestral durian orchard was worth more standing than felled. Working with carpenters from three generations, they raised five chalets on reclaimed timber without cutting a single mature tree.",
    storyP2:
      "Today the resort runs on solar power and rainwater, employs villagers from the valley, and plants ten hardwood saplings for every booking. Guests don't just visit the rainforest — they help keep it standing.",
    storyStat1: "Trees planted since 2016",
    storyStat2: "Solar-powered operations",
    storyStat3: "Local villagers employed",
    toursEyebrow: "Look around",
    toursTitle: "Step Inside — 360° Virtual Tours",
    toursSub: "Drag, spin and explore every corner of our chalets before you book.",
    toursCta: "Open 360° view",
    reviewsEyebrow: "Guest voices",
    reviewsTitle: "Loved by Guests from Everywhere",
    ctaBandTitle: "The valley is calling.",
    ctaBandSub: "Best rate guaranteed when you book direct — plus a complimentary river breakfast.",
    ctaBandBtn: "Reserve Your Stay",
  },

  // ---------- Rooms ----------
  rooms: {
    title: "Rooms & Chalets",
    subtitle: "Five ways to disappear into the rainforest",
    from: "From",
    perNight: "per night",
    night: "night",
    nights: "nights",
    guests: "guests",
    guestsLabel: "Guests",
    guest: "guest",
    bedrooms: "bedrooms",
    beds: "beds",
    baths: "baths",
    size: "sqm",
    maxGuests: "Max guests",
    viewDetails: "View details",
    view360: "360° view",
    bookNow: "Book now",
    rating: "rating",
    noReviews: "New — no reviews yet",
    filterAll: "All stays",
    filterFeatured: "Featured",
    sortPrice: "Price (low → high)",
    sortPriceDesc: "Price (high → low)",
    sortRating: "Top rated",
    about: "About this stay",
    amenities: "What's included",
    panoramaTitle: "360° Virtual Tour",
    panoramaHint: "Drag to look around · scroll to zoom",
    panoramaAuto: "Auto-rotate",
    panoramaFullscreen: "Fullscreen",
    reviewsSection: "Guest Reviews",
    writeReview: "Write a review",
    loginToReview: "Sign in to write a review",
    yourRating: "Your rating",
    reviewTitle: "Title",
    reviewComment: "Tell us about your stay…",
    submitReview: "Publish review",
    reviewThanks: "Terima kasih! Your review is published.",
    backToRooms: "Back to all stays",
    bookThisRoom: "Reserve this stay",
    selectDates: "Select dates to see live pricing",
    quoteTitle: "Price breakdown",
    quoteBase: "Base nightly rate",
    quoteNights: "Nightly rates",
    quoteAdjustments: "Applied adjustments",
    quoteTotal: "Total",
    quoteAvg: "Average per night",
    noQuote: "Choose your dates above",
    unavailable: "These dates are no longer available",
    checkAvailability: "Check availability",
  },

  // ---------- Booking ----------
  booking: {
    title: "Reserve your stay",
    steps: { dates: "Dates", details: "Details", done: "Done" },
    checkIn: "Check-in",
    checkOut: "Check-out",
    chooseDates: "Choose your dates",
    guestsTotal: "Total guests",
    fullName: "Full name",
    email: "Email address",
    phone: "Phone (optional)",
    notes: "Special requests (optional)",
    notesPlaceholder: "Anniversaries, dietary needs, early check-in…",
    continue: "Continue",
    back: "Back",
    confirm: "Confirm booking",
    summary: "Booking summary",
    stay: "Stay",
    successTitle: "Terima kasih! Booking confirmed",
    successRef: "Booking reference",
    successEmail: "A confirmation email has been sent to",
    successNote: "Our concierge will reach out 48 hours before arrival with river-transfer details.",
    bookAnother: "Book another stay",
    errDates: "Please select valid dates (check-out must be after check-in).",
    errOverlap: "Sorry, those dates were just booked. Please try different dates.",
    errGuests: "This stay hosts a maximum of",
    errRequired: "Please fill in your name and email.",
    emailFailed: "Booking saved, but the confirmation email could not be sent.",
  },

  // ---------- Auth ----------
  auth: {
    welcome: "Welcome back",
    welcomeSub: "Sign in to manage bookings and reviews",
    createAccount: "Create your account",
    createSub: "Join Rimba Serene in one step",
    name: "Your name",
    password: "Password",
    passwordHint: "Minimum 6 characters",
    signIn: "Sign In",
    signUp: "Create Account",
    or: "or continue with",
    github: "GitHub",
    google: "Google",
    oauthUnavailable: "OAuth needs RESEND-style env keys — set GITHUB_ID / GOOGLE_CLIENT_ID to enable.",
    demoTitle: "Demo accounts",
    demoGuest: "Guest",
    demoAdmin: "Admin",
    account: "My Account",
    myBookings: "My bookings",
    myReviews: "My reviews",
    noBookings: "No bookings yet — the rainforest awaits.",
    noReviews: "No reviews yet.",
    memberSince: "Member since",
    bookingRef: "Ref",
    status: "Status",
    roleAdmin: "Administrator",
    roleGuest: "Guest",
    adminPanel: "Open Admin Panel",
    signedInAs: "Signed in as",
  },

  // ---------- Admin ----------
  admin: {
    title: "Admin Console",
    subtitle: "Pricing engine, API keys, bookings and email log",
    tabPricing: "Pricing Rules",
    tabKeys: "API Keys",
    tabBookings: "Bookings",
    tabEmails: "Email Log",
    rulesSub: "Discounts & surcharges apply per night, stacked by priority (lower first).",
    addRule: "New Rule",
    ruleName: "Rule name",
    ruleDesc: "Description",
    kind: "Type",
    discount: "Discount",
    surcharge: "Surcharge",
    mode: "Mode",
    percent: "Percent",
    fixed: "Fixed (RM)",
    value: "Value",
    priority: "Priority",
    dateRange: "Date range (optional)",
    daysOfWeek: "Days of week",
    minNights: "Min nights",
    maxNights: "Max nights",
    minDaysAhead: "Book ≥ (days ahead)",
    applyOnHoliday: "Apply on public holidays",
    active: "Active",
    inactive: "Inactive",
    save: "Save",
    cancel: "Cancel",
    delete: "Delete",
    edit: "Edit",
    confirmDelete: "Delete this item?",
    emptyRules: "No rules yet — create your first pricing rule.",
    keysSub: "External systems use these keys against /api/v1 endpoints. Keys are hashed — copy them now.",
    createKey: "Generate Key",
    keyName: "Key name",
    rateLimitPerMin: "Rate limit (req/min)",
    keyCreated: "Key created — copy it now, it will not be shown again",
    noKeys: "No API keys yet.",
    lastUsed: "Last used",
    never: "Never",
    bookingsSub: "All reservations across the resort.",
    emailsSub: "Every transactional email, sent via Resend or simulated when no API key is set.",
    emailSimulated: "Simulated",
    emailSent: "Sent",
    emailFailed: "Failed",
    revenue: "Revenue (30d)",
    bookings30: "Bookings (30d)",
    avgRate: "Avg nightly rate",
    occupancy: "Occupancy (30d)",
  },

  // ---------- API docs ----------
  api: {
    title: "Public API v1",
    subtitle: "Programmatic access for OTAs, agents and integrations",
    intro: "Every endpoint requires an API key created in the Admin Console. Rate limits are per key, sliding-window per minute. Responses are JSON.",
    baseUrl: "Base URL",
    authHeader: "Authentication",
    endpoints: "Endpoints",
    tryIt: "Try it",
    response: "Response",
    rateNote: "Exceeded limits return HTTP 429 with a Retry-After header.",
    demoKeyNote: "A demo key is preloaded for this sandbox:",
    endpoint: {
      rooms: "List all rooms with live ratings.",
      roomDetail: "Fetch one room by slug, including amenities and 360° panorama path.",
      availability: "Check date availability for a room.",
      quote: "Compute a full nightly price quote with applied pricing rules.",
      reviews: "List reviews, newest first.",
      me: "Inspect your key: name, rate limit and usage.",
    },
  },

  // ---------- Footer ----------
  footer: {
    aboutTitle: "Rimba Serene",
    aboutText: "A family-run rainforest retreat in the hills of Hulu Langat, ninety minutes from Kuala Lumpur.",
    explore: "Explore",
    legal: "Legal",
    privacy: "Privacy Policy",
    terms: "Terms of Stay",
    contact: "Find Us",
    address: "Lot 88, Jalan Sungai Perahu, Hulu Langat, Selangor 43100",
    phone: "+60 3-9021 4455",
    emailUs: "hello@rimbaserene.my",
    rights: "© 2026 Rimba Serene Resort & Chalet. All rights reserved.",
    builtNote: "Crafted with care for the rainforest.",
  },

  // ---------- Common ----------
  common: {
    loading: "Loading…",
    error: "Something went wrong",
    retry: "Retry",
    close: "Close",
    viewAll: "View all",
    perNight: "/ night",
    rooms: "rooms",
    new: "New",
    copy: "Copy",
    copied: "Copied!",
    today: "Today",
    optional: "optional",
  },
} as const;

export type Dict = typeof en;

export const ms: Dict = {
  brand: "Rimba Serene",
  brandSuffix: "Resor & Chalet",
  tagline: "Percutian Rimba di Jantung Malaysia",

  nav: {
    home: "Utama",
    rooms: "Bilik & Chalet",
    reviews: "Ulasan Tetamu",
    book: "Tempah Sekarang",
    account: "Akaun Saya",
    admin: "Admin",
    api: "API",
    signIn: "Log Masuk",
    signOut: "Log Keluar",
    language: "Bahasa",
    theme: "Tema",
    layout: "Susun Atur",
  },

  hero: {
    eyebrow: "Kuala Lumpur · 90 minit",
    titleA: "Di mana",
    titleEm: "rimba",
    titleB: "menarik nafas",
    subtitle:
      "Lima chalet dan vila binaan tangan yang tersembunyi di lembah berkabus rimba Malaysia. Lagu sungai, pemandangan kanopi dan malam bercahaya lilin menanti anda.",
    ctaExplore: "Terokai Chalet",
    ctaBook: "Semak Ketersediaan",
    scroll: "Tatal untuk meneroka",
    statYears: "Tahun menghospitalkan",
    statRooms: "Penginapan unik",
    statRating: "Penilaian tetamu",
    statGuests: "Tetamu disambut",
    viewTour: "Lawatan 360°",
  },

  home: {
    featuredEyebrow: "Penginapan utama",
    featuredTitle: "Chalet Paling Digemari",
    featuredSub: "Kayu binaan tangan, pemandangan kanopi dan kolam peribadi — setiap penginapan unik.",
    viewAll: "Lihat semua bilik & chalet",
    amenitiesEyebrow: "Pengalaman",
    amenitiesTitle: "Semua Yang Anda Perlukan Untuk Tidak Berbuat Apa-Apa",
    amenitiesSub: "Dari ritual sungai waktu fajar hingga makan malam berbintang, resor ini memperlahankan masa mengikut rentak rimba.",
    amenityPoolT: "Kolam Tak Terhingga Kanopi",
    amenityPoolD: "Berenang di atas lembah sementara burung enggang melintas sebaris mata anda.",
    amenitySpaT: "Spa Rimba",
    amenitySpaD: "Ritual pasangan tersendiri dengan urut batu sungai dan minyak kelapa murni.",
    amenityDiningT: "Makan di Berandah",
    amenityDiningD: "Masakan Melayu ladang-ke-meja dihidang di dek terbuka menghadap sungai.",
    storyEyebrow: "Kisah kami",
    storyTitle: "Dibina dengan Tangan, Dijaga dengan Hati",
    storyP1:
      "Rimba Serene bermula pada 2016 apabila keluarga Yusof memutuskan kebun durian warisan mereka lebih berdiri daripada ditebang. Bersama tukang kayu dari tiga generasi, mereka membina lima chalet dengan kayu guna semula tanpa menebang sebatang pokok matang.",
    storyP2:
      "Kini resor ini beroperasi dengan tenaga solar dan air hujan, menjalani penduduk kampung di lembah, dan menanam sepuluh anak benar kayu keras untuk setiap tempahan. Tetamu bukan sahaja melawat rimba — mereka mengekalkannya.",
    storyStat1: "Pokok ditanam sejak 2016",
    storyStat2: "Operasi tenaga solar",
    storyStat3: "Penduduk tempatan bekerja",
    toursEyebrow: "Lihat sekeliling",
    toursTitle: "Masuk — Lawatan Maya 360°",
    toursSub: "Seret, putar dan terokai setiap sudut chalet kami sebelum menempah.",
    toursCta: "Buka pandangan 360°",
    reviewsEyebrow: "Suara tetamu",
    reviewsTitle: "Digemari Tetamu Dari Mana-mana",
    ctaBandTitle: "Lembah ini memanggil.",
    ctaBandSub: "Kadar terbaik apabila tempah terus — plus sarapan sungai percuma.",
    ctaBandBtn: "Tempah Penginapan Anda",
  },

  rooms: {
    title: "Bilik & Chalet",
    subtitle: "Lima cara untuk menghilang ke dalam rimba",
    from: "Bermula",
    perNight: "semalam",
    night: "malam",
    nights: "malam",
    guests: "tetamu",
    guestsLabel: "Tetamu",
    guest: "tetamu",
    bedrooms: "bilik tidur",
    beds: "katil",
    baths: "bilik air",
    size: "meter persegi",
    maxGuests: "Tetamu maksimum",
    viewDetails: "Lihat butiran",
    view360: "Pandangan 360°",
    bookNow: "Tempah sekarang",
    rating: "penilaian",
    noReviews: "Baru — belum ada ulasan",
    filterAll: "Semua",
    filterFeatured: "Utama",
    sortPrice: "Harga (rendah → tinggi)",
    sortPriceDesc: "Harga (tinggi → rendah)",
    sortRating: "Penilaian tertinggi",
    about: "Tentang penginapan ini",
    amenities: "Apa yang disertakan",
    panoramaTitle: "Lawatan Maya 360°",
    panoramaHint: "Seret untuk melihat sekeliling · skrol untuk zum",
    panoramaAuto: "Putaran automatik",
    panoramaFullscreen: "Skrin penuh",
    reviewsSection: "Ulasan Tetamu",
    writeReview: "Tulis ulasan",
    loginToReview: "Log masuk untuk menulis ulasan",
    yourRating: "Penilaian anda",
    reviewTitle: "Tajuk",
    reviewComment: "Ceritakan penginapan anda…",
    submitReview: "Terbitkan ulasan",
    reviewThanks: "Terima kasih! Ulasan anda diterbitkan.",
    backToRooms: "Kembali ke semua penginapan",
    bookThisRoom: "Tempah penginapan ini",
    selectDates: "Pilih tarikh untuk lihat harga sebenar",
    quoteTitle: "Pecahan harga",
    quoteBase: "Kadar asas semalam",
    quoteNights: "Kadar setiap malam",
    quoteAdjustments: "Pelarasan digunakan",
    quoteTotal: "Jumlah",
    quoteAvg: "Purata semalam",
    noQuote: "Pilih tarikh anda di atas",
    unavailable: "Tarikh ini tidak lagi tersedia",
    checkAvailability: "Semak ketersediaan",
  },

  booking: {
    title: "Tempah penginapan anda",
    steps: { dates: "Tarikh", details: "Butiran", done: "Selesai" },
    checkIn: "Daftar masuk",
    checkOut: "Daftar keluar",
    chooseDates: "Pilih tarikh anda",
    guestsTotal: "Jumlah tetamu",
    fullName: "Nama penuh",
    email: "Alamat emel",
    phone: "Telefon (pilihan)",
    notes: "Permintaan khas (pilihan)",
    notesPlaceholder: "Hari jadi, keperluan makanan, daftar masuk awal…",
    continue: "Seterusnya",
    back: "Kembali",
    confirm: "Sahkan tempahan",
    summary: "Ringkasan tempahan",
    stay: "Penginapan",
    successTitle: "Terima kasih! Tempahan disahkan",
    successRef: "Nombor rujukan",
    successEmail: "Emel pengesahan telah dihantar ke",
    successNote: "Konsierge kami akan menghubungi anda 48 jam sebelum ketibaan dengan butiran pengangkutan sungai.",
    bookAnother: "Tempah penginapan lain",
    errDates: "Sila pilih tarikh yang sah (daftar keluar mesti selepas daftar masuk).",
    errOverlap: "Maaf, tarikh tersebut baru ditempah. Sila cuba tarikh lain.",
    errGuests: "Penginapan ini menempatkan maksimum",
    errRequired: "Sila isi nama dan emel anda.",
    emailFailed: "Tempahan disimpan, tetapi emel pengesahan tidak dapat dihantar.",
  },

  auth: {
    welcome: "Selamat kembali",
    welcomeSub: "Log masuk untuk mengurus tempahan dan ulasan",
    createAccount: "Buka akaun anda",
    createSub: "Sertai Rimba Serene dalam satu langkah",
    name: "Nama anda",
    password: "Kata laluan",
    passwordHint: "Sekurang-kurangnya 6 aksara",
    signIn: "Log Masuk",
    signUp: "Buka Akaun",
    or: "atau teruskan dengan",
    github: "GitHub",
    google: "Google",
    oauthUnavailable: "OAuth memerlukan kunci env — tetapkan GITHUB_ID / GOOGLE_CLIENT_ID untuk aktifkan.",
    demoTitle: "Akaun demo",
    demoGuest: "Tetamu",
    demoAdmin: "Admin",
    account: "Akaun Saya",
    myBookings: "Tempahan saya",
    myReviews: "Ulasan saya",
    noBookings: "Belum ada tempahan — rimba menanti.",
    noReviews: "Belum ada ulasan.",
    memberSince: "Ahli sejak",
    bookingRef: "Rujukan",
    status: "Status",
    roleAdmin: " Pentadbir",
    roleGuest: "Tetamu",
    adminPanel: "Buka Panel Admin",
    signedInAs: "Log masuk sebagai",
  },

  admin: {
    title: "Konsol Admin",
    subtitle: "Enjin harga, kunci API, tempahan dan log emel",
    tabPricing: "Peraturan Harga",
    tabKeys: "Kunci API",
    tabBookings: "Tempahan",
    tabEmails: "Log Emel",
    rulesSub: "Diskaun & caj tambahan digunakan setiap malam, disusun mengikut keutamaan (rendah dahulu).",
    addRule: "Peraturan Baru",
    ruleName: "Nama peraturan",
    ruleDesc: "Penerangan",
    kind: "Jenis",
    discount: "Diskaun",
    surcharge: "Caj tambahan",
    mode: "Mod",
    percent: "Peratus",
    fixed: "Tetap (RM)",
    value: "Nilai",
    priority: "Keutamaan",
    dateRange: "Julat tarikh (pilihan)",
    daysOfWeek: "Hari dalam minggu",
    minNights: "Malam minimum",
    maxNights: "Malam maksimum",
    minDaysAhead: "Tempah ≥ (hari lebih awal)",
    applyOnHoliday: "Guna pada cuti umum",
    active: "Aktif",
    inactive: "Tidak aktif",
    save: "Simpan",
    cancel: "Batal",
    delete: "Padam",
    edit: "Sunting",
    confirmDelete: "Padam item ini?",
    emptyRules: "Belum ada peraturan — cipta peraturan harga pertama anda.",
    keysSub: "Sistem luaran gunakan kunci ini pada endpoint /api/v1. Kunci dihash — salin sekarang.",
    createKey: "Jana Kunci",
    keyName: "Nama kunci",
    rateLimitPerMin: "Had kadar (permintaan/min)",
    keyCreated: "Kunci dicipta — salin sekarang, ia tidak akan dipaparkan lagi",
    noKeys: "Belum ada kunci API.",
    lastUsed: "Kali terakhir diguna",
    never: "Belum pernah",
    bookingsSub: "Semua tempahan di seluruh resor.",
    emailsSub: "Setiap emel transaksi, dihantar melalui Resend atau disimulasikan tanpa kunci API.",
    emailSimulated: "Simulasi",
    emailSent: "Dihantar",
    emailFailed: "Gagal",
    revenue: "Hasil (30h)",
    bookings30: "Tempahan (30h)",
    avgRate: "Purata kadar semalam",
    occupancy: "Okupansi (30h)",
  },

  api: {
    title: "API Awam v1",
    subtitle: "Akses programatik untuk OTA, ejen dan integrasi",
    intro: "Setiap endpoint memerlukan kunci API yang dicipta dalam Konsol Admin. Had kadar dikira setiap kunci, tetingkap gelongsor seminit. Respons dalam JSON.",
    baseUrl: "URL asas",
    authHeader: "Pengesahan",
    endpoints: "Endpoint",
    tryIt: "Cuba",
    response: "Respons",
    rateNote: "Had melebihi pulangkan HTTP 429 dengan pengepala Retry-After.",
    demoKeyNote: "Kunci demo telah sedia untuk sandbox ini:",
    endpoint: {
      rooms: "Senaraikan semua bilik dengan penilaian langsung.",
      roomDetail: "Dapatkan satu bilik mengikut slug, termasuk kemudahan dan laluan panorama 360°.",
      availability: "Semak ketersediaan tarikh untuk sesuatu bilik.",
      quote: "Kira sebut harga penuh setiap malam dengan peraturan harga digunakan.",
      reviews: "Senaraikan ulasan, terbaharu dahulu.",
      me: "Periksa kunci anda: nama, had kadar dan penggunaan.",
    },
  },

  footer: {
    aboutTitle: "Rimba Serene",
    aboutText: "Peranginan rimba dikendalikan keluarga di bukit Hulu Langat, sembilan puluh minit dari Kuala Lumpur.",
    explore: "Terokai",
    legal: "Perundangan",
    privacy: "Dasar Privasi",
    terms: "Terma Penginapan",
    contact: "Cari Kami",
    address: "Lot 88, Jalan Sungai Perahu, Hulu Langat, Selangor 43100",
    phone: "+60 3-9021 4455",
    emailUs: "hello@rimbaserene.my",
    rights: "© 2026 Rimba Serene Resort & Chalet. Hak cipta terpelihara.",
    builtNote: "Dibina dengan kasih sayang untuk rimba.",
  },

  common: {
    loading: "Memuatkan…",
    error: "Sesuatu berlaku",
    retry: "Cuba lagi",
    close: "Tutup",
    viewAll: "Lihat semua",
    perNight: "/ malam",
    rooms: "bilik",
    new: "Baru",
    copy: "Salin",
    copied: "Disalin!",
    today: "Hari ini",
    optional: "pilihan",
  },
};

const dictionaries: Record<Lang, Dict> = { en, ms };

interface I18nContextValue {
  lang: Lang;
  t: Dict;
  setLang: (l: Lang) => void;
  toggleLang: () => void;
  /** pick localized field: loc(room.nameEn, room.nameMs) */
  loc: <T>(enVal: T, msVal: T) => T;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const saved = (typeof window !== "undefined" && localStorage.getItem("rs-lang")) as Lang | null;
      if (saved === "en" || saved === "ms") setLangState(saved);
    });
    return () => cancelAnimationFrame(id);
  }, []);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    localStorage.setItem("rs-lang", l);
    document.documentElement.lang = l;
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => {
      const next: Lang = prev === "en" ? "ms" : "en";
      localStorage.setItem("rs-lang", next);
      document.documentElement.lang = next;
      return next;
    });
  }, []);

  const loc = useCallback(
    <T,>(enVal: T, msVal: T): T => (lang === "ms" ? msVal : enVal),
    [lang]
  );

  const value = useMemo(
    () => ({ lang, t: dictionaries[lang], setLang, toggleLang, loc }),
    [lang, setLang, toggleLang, loc]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside I18nProvider");
  return ctx;
}

export { formatMoney, formatDate } from "@/lib/format";

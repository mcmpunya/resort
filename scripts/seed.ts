/**
 * Seed script for Ombak Serene Resort — Pantai Penarik, Terengganu
 * Run: bun run scripts/seed.ts
 */
import { PrismaClient } from "@prisma/client";
import * as crypto from "crypto";

const db = new PrismaClient();

// ---------- password helpers (scrypt, same as auth lib) ----------
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${hash}`;
}

function sha256(value: string) {
  return crypto.createHash("sha256").update(value).digest("hex");
}

function d(dateStr: string) {
  // Use midday UTC to avoid TZ edge cases
  return new Date(`${dateStr}T00:00:00.000Z`);
}

async function main() {
  console.log("Seeding database...");

  // ---------- Rooms ----------
  const rooms = [
    {
      slug: "beach-chalet",
      nameEn: "Beach Chalet",
      nameMs: "Chalet Pantai",
      taglineEn: "Steps from the sand, shaded by casuarina trees",
      taglineMs: "Beberapa langkah dari pasir, berteduh kayu casuarina",
      descEn:
        "Our Beach Chalets sit just behind the dune line among swaying casuarinas, close enough that the waves lull you to sleep. Hand-finished teak interiors, a king bed dressed in Egyptian cotton and a private veranda facing the coconut grove make this the perfect first taste of island living. Morning light filters through the branches while ceiling fans keep the sea breeze gentle all day long.",
      descMs:
        "Chalet Pantai kami terletak di belakang garisan gumuk pasir di antara kayu casuarina, cukup dekat sehingga dentuman ombak membuai tidur anda. Dalaman kayu jati kemasan tangan, katil king dengan linen kapas Mesir dan beranda peribadi menghadap lalok kelapa menjadikannya pengalaman pertama hidup pulau yang sempurna. Cahaya pagi menembusi dahan sementara kipas siling mengekalkan kelembutan bayu sepanjang hari.",
      basePrice: 320,
      maxGuests: 2,
      bedrooms: 1,
      beds: 1,
      baths: 1,
      sizeSqm: 42,
      images: JSON.stringify([
        "/images/room-garden-pano.png",
        "/images/story-exterior.png",
        "/images/amenity-pool.png",
      ]),
      panoramaImage: "/images/room-garden-pano.png",
      amenitiesEn: JSON.stringify([
        "King bed",
        "Rain shower",
        "Private veranda",
        "Free Wi-Fi",
        "Coffee & tea set",
        "Ceiling fan + AC",
        "Breakfast included",
      ]),
      amenitiesMs: JSON.stringify([
        "Katil king",
        "Pancuran hujan",
        "Beranda peribadi",
        "Wi-Fi percuma",
        "Set kopi & teh",
        "Kipas siling + AC",
        "Sarapan disertakan",
      ]),
      featured: false,
      sortOrder: 1,
    },
    {
      slug: "ocean-villa",
      nameEn: "Ocean Villa",
      nameMs: "Vila Ombak",
      taglineEn: "Overwater living with the horizon at your pillow",
      taglineMs: "Hidup di atas air dengan cakrawala di hujung bantal",
      descEn:
        "Standing on stilts above the shallows, the Ocean Villa wraps you in blue on three sides. Floor-to-ceiling glass opens the living room to the horizon, a freestanding stone bathtub sits beneath a skylight, and the canopy bed drifts under billowing sheer silk. Sea eagles circle at dawn; bioluminescent plankton glow beneath the deck at dusk.",
      descMs:
        "Terbina di atas tiang di celah air cetek, Vila Ombak melingkupi anda dengan kebiruan di tiga sisi. Kaca dari lantai ke siling membuka ruang tamu ke garis ufuk, tab mandi batu berdiri bebas di bawah skylight, dan katil kanopi terapung di bawah sutera lut sinar. Helang laut berlegar saat fajar; plankton bercahaya berkilau di bawah dek saat senja.",
      basePrice: 580,
      maxGuests: 4,
      bedrooms: 1,
      beds: 2,
      baths: 1.5,
      sizeSqm: 68,
      images: JSON.stringify([
        "/images/room-villa-pano.png",
        "/images/story-river.png",
        "/images/amenity-spa.png",
      ]),
      panoramaImage: "/images/room-villa-pano.png",
      amenitiesEn: JSON.stringify([
        "Canopy king bed",
        "Stone bathtub",
        "Panoramic glass walls",
        "Nespresso machine",
        "Minibar",
        "Daily turndown",
        "Breakfast included",
      ]),
      amenitiesMs: JSON.stringify([
        "Katil king kanopi",
        "Tab mandi batu",
        "Dinding kaca panorama",
        "Mesin Nespresso",
        "Minibar",
        "Turndown harian",
        "Sarapan disertakan",
      ]),
      featured: true,
      sortOrder: 2,
    },
    {
      slug: "beachfront-suite",
      nameEn: "Beachfront Suite",
      nameMs: "Suite Tepi Pantai",
      taglineEn: "Fall asleep to the hush of the tide",
      taglineMs: "Tidur dibuai bisikan ombak",
      descEn:
        "Perched at the water's edge, the Beachfront Suite opens onto a private balcony that floats above the sand of Pantai Penarik. A four-poster bed, deep rattan armchairs and a writing desk dressed in woven textiles create an atmosphere of slow coastal elegance, while the outdoor rain shower under the stars has become a guest favourite.",
      descMs:
        "Berteduh di tepian air, Suite Tepi Pantai terbuka ke beranda peribadi yang terapung di atas pasir Pantai Penarik. Katil empat tiang, kerusi rotan yang selesa dan meja tulis berhias tekstil tenunan mencipta suasana elegan pesisir yang tenang, sementara pancuran hujan luaran di bawah bintang menjadi kegemaran tetamu.",
      basePrice: 750,
      maxGuests: 4,
      bedrooms: 2,
      beds: 2,
      baths: 2,
      sizeSqm: 84,
      images: JSON.stringify([
        "/images/room-riverside-pano.png",
        "/images/story-river.png",
        "/images/amenity-dining.png",
      ]),
      panoramaImage: "/images/room-riverside-pano.png",
      amenitiesEn: JSON.stringify([
        "Four-poster bed",
        "Sea-view balcony",
        "Outdoor rain shower",
        "Espresso machine",
        "Free laundry",
        "Breakfast included",
        "Sunset turndown tea",
      ]),
      amenitiesMs: JSON.stringify([
        "Katil empat tiang",
        "Beranda menghadap laut",
        "Pancuran hujan luaran",
        "Mesin espresso",
        "Cucian percuma",
        "Sarapan disertakan",
        "Teh petang",
      ]),
      featured: true,
      sortOrder: 3,
    },
    {
      slug: "family-beach-lodge",
      nameEn: "Family Beach Lodge",
      nameMs: "Rumah Keluarga Pantai",
      taglineEn: "Room to roam for the whole troop",
      taglineMs: "Ruang luas untuk seluruh keluarga",
      descEn:
        "Two queen bedrooms, a children's bunk nook with fairy lights, and a games veranda facing the coconut grove — the Family Beach Lodge was designed by parents, for parents. Kids receive a Junior Ranger turtle kit on arrival, and the open-plan lounge converts to an extra sleeping area for up to six guests in total.",
      descMs:
        "Dua bilik queen, sudut katil bertingkat untuk kanak-kanak dengan lampu fairy, dan beranda permainan menghadap lalok kelapa — Rumah Keluarga Pantai direka oleh ibu bapa, untuk ibu bapa. Kanak-kanak menerima kit Junior Ranger penyu semasa ketibaan, dan ruang tamu terbuka boleh dijadikan kawasan tidur tambahan untuk enam tetamu.",
      basePrice: 980,
      maxGuests: 6,
      bedrooms: 2,
      beds: 3,
      baths: 2,
      sizeSqm: 105,
      images: JSON.stringify([
        "/images/room-family-pano.png",
        "/images/amenity-pool.png",
        "/images/story-exterior.png",
      ]),
      panoramaImage: "/images/room-family-pano.png",
      amenitiesEn: JSON.stringify([
        "2 queen bedrooms",
        "Kids bunk nook",
        "Games veranda",
        "Board games & books",
        "Kitchenette",
        "Junior Ranger turtle kit",
        "Breakfast included",
      ]),
      amenitiesMs: JSON.stringify([
        "2 bilik queen",
        "Sudut katil kanak-kanak",
        "Beranda permainan",
        "Permainan papan & buku",
        "Dapur kecil",
        "Kit Junior Ranger penyu",
        "Sarapan disertakan",
      ]),
      featured: false,
      sortOrder: 4,
    },
    {
      slug: "honeymoon-pavilion",
      nameEn: "Honeymoon Pavilion",
      nameMs: "Pavilion Bulan Madu",
      taglineEn: "A candle-lit retreat with your own plunge pool by the sea",
      taglineMs: "Tempat perlindungan bercahaya lilin dengan kolam peribadi tepi laut",
      descEn:
        "Our most romantic address. The Honeymoon Pavilion hides at the end of a lantern-lit path, where a round canopy bed faces glass doors that slide fully open to your private plunge pool and the sea beyond. Rose petals on arrival, a couples spa ritual and a private dawn breakfast on the pool deck are all part of the story.",
      descMs:
        "Alamat paling romantis kami. Pavilion Bulan Madu tersembunyi di hujung laluan berlampu, di mana katil kanopi bulat menghadap pintu kaca yang terbuka sepenuhnya ke kolam renang peribadi anda dengan laut di kejauhan. Kelopak rose semasa ketibaan, ritual spa pasangan dan sarapan fajar peribadi di dek kolam semuanya sebahagian daripada pengalaman.",
      basePrice: 1250,
      maxGuests: 2,
      bedrooms: 1,
      beds: 1,
      baths: 1.5,
      sizeSqm: 92,
      images: JSON.stringify([
        "/images/room-honeymoon-pano.png",
        "/images/amenity-spa.png",
        "/images/story-river.png",
      ]),
      panoramaImage: "/images/room-honeymoon-pano.png",
      amenitiesEn: JSON.stringify([
        "Private plunge pool",
        "Round canopy bed",
        "Couples spa ritual",
        "Champagne on arrival",
        "Private dawn breakfast",
        "Breakfast included",
        "Late checkout 2pm",
      ]),
      amenitiesMs: JSON.stringify([
        "Kolam peribadi",
        "Katil kanopi bulat",
        "Ritual spa pasangan",
        "Champagne ketibaan",
        "Sarapan fajar peribadi",
        "Sarapan disertakan",
        "Percuma lewat 2 petang",
      ]),
      featured: true,
      sortOrder: 5,
    },
  ];

  for (const r of rooms) {
    await db.room.upsert({
      where: { slug: r.slug },
      create: r,
      update: r,
    });
  }
  console.log(`  rooms: ${rooms.length}`);

  // Remove legacy forest-themed rooms from previous seeds
  const legacySlugs = ["garden-chalet", "rainforest-villa", "riverside-suite", "family-lodge"];
  for (const slug of legacySlugs) {
    const legacy = await db.room.findUnique({ where: { slug } });
    if (legacy) {
      await db.booking.deleteMany({ where: { roomId: legacy.id } });
      await db.room.delete({ where: { id: legacy.id } });
      console.log(`  removed legacy room: ${slug}`);
    }
  }

  // ---------- Holidays (Malaysia 2026-2027) ----------
  const holidays = [
    { date: "2026-11-08", nameEn: "Deepavali", nameMs: "Deepavali" },
    { date: "2026-12-25", nameEn: "Christmas Day", nameMs: "Hari Krismas" },
    { date: "2027-01-01", nameEn: "New Year's Day", nameMs: "Hari Tahun Baru" },
    { date: "2027-02-06", nameEn: "Chinese New Year", nameMs: "Tahun Baru Cina" },
    { date: "2027-02-07", nameEn: "CNY (2nd Day)", nameMs: "TBC (Hari ke-2)" },
    { date: "2027-03-10", nameEn: "Hari Raya Aidilfitri", nameMs: "Hari Raya Aidilfitri" },
    { date: "2027-03-11", nameEn: "Hari Raya (2nd Day)", nameMs: "Hari Raya (Hari ke-2)" },
    { date: "2027-05-01", nameEn: "Labour Day", nameMs: "Hari Pekerja" },
    { date: "2026-08-31", nameEn: "Merdeka Day", nameMs: "Hari Merdeka" },
    { date: "2026-09-16", nameEn: "Malaysia Day", nameMs: "Hari Malaysia" },
  ];
  for (const h of holidays) {
    await db.holiday.upsert({
      where: { date: d(h.date) },
      create: { date: d(h.date), nameEn: h.nameEn, nameMs: h.nameMs },
      update: { nameEn: h.nameEn, nameMs: h.nameMs },
    });
  }
  console.log(`  holidays: ${holidays.length}`);

  // ---------- Pricing rules ----------
  const rules = [
    {
      name: "Weekend Surcharge",
      description: "Fridays & Saturdays carry a premium across all room types.",
      kind: "SURCHARGE",
      mode: "PERCENT",
      value: 15,
      priority: 10,
      daysOfWeek: JSON.stringify([5, 6]),
      active: true,
    },
    {
      name: "Year-End Peak Season",
      description: "Dec 15 – Jan 5: festive school-holiday demand on the east coast.",
      kind: "SURCHARGE",
      mode: "PERCENT",
      value: 25,
      priority: 20,
      startDate: d("2026-12-15"),
      endDate: d("2027-01-05"),
      active: true,
    },
    {
      name: "Merdeka & Malaysia Day",
      description: "Aug 29 – Sep 16 national celebration weeks.",
      kind: "SURCHARGE",
      mode: "PERCENT",
      value: 20,
      priority: 20,
      startDate: d("2027-08-29"),
      endDate: d("2027-09-16"),
      active: true,
    },
    {
      name: "Monsoon Season Discount",
      description: "Nov 1 – Feb 28 northeast monsoon: quiet beaches, dramatic seas.",
      kind: "DISCOUNT",
      mode: "PERCENT",
      value: 12,
      priority: 30,
      startDate: d("2026-11-01"),
      endDate: d("2027-02-28"),
      active: true,
    },
    {
      name: "Public Holiday Surcharge",
      description: "Applies to nights falling on gazetted Malaysian public holidays.",
      kind: "SURCHARGE",
      mode: "PERCENT",
      value: 18,
      priority: 40,
      applyOnHoliday: true,
      active: true,
    },
    {
      name: "Long Stay Discount",
      description: "Stay 3 nights or more and save on every night.",
      kind: "DISCOUNT",
      mode: "PERCENT",
      value: 8,
      priority: 50,
      minNights: 3,
      active: true,
    },
    {
      name: "Flat RM50 Weekend Promo",
      description: "Demo of a fixed-amount rule: RM 50 off per night on weekends.",
      kind: "DISCOUNT",
      mode: "FIXED",
      value: 50,
      priority: 60,
      daysOfWeek: JSON.stringify([6]),
      active: false,
    },
  ];
  for (const r of rules) {
    const existing = await db.pricingRule.findFirst({ where: { name: r.name } });
    if (existing) {
      await db.pricingRule.update({ where: { id: existing.id }, data: r });
    } else {
      await db.pricingRule.create({ data: r });
    }
  }
  console.log(`  pricing rules: ${rules.length}`);

  // ---------- Users ----------
  const admin = await db.user.upsert({
    where: { email: "admin@ombakserene.my" },
    create: {
      email: "admin@ombakserene.my",
      name: "Resort Admin",
      role: "ADMIN",
      passwordHash: hashPassword("admin1234"),
      emailVerified: new Date(),
    },
    update: { role: "ADMIN", passwordHash: hashPassword("admin1234") },
  });
  const demo = await db.user.upsert({
    where: { email: "demo@ombakserene.my" },
    create: {
      email: "demo@ombakserene.my",
      name: "Demo Guest",
      role: "USER",
      passwordHash: hashPassword("demo1234"),
      emailVerified: new Date(),
    },
    update: { passwordHash: hashPassword("demo1234") },
  });
  console.log(`  users: admin@ombakserene.my / admin1234, demo@ombakserene.my / demo1234`);

  // ---------- Demo API key (known value for docs page) ----------
  const demoKey = "osk_demo_0123456789abcdef0123456789abcdef";
  await db.apiKey.upsert({
    where: { keyHash: sha256(demoKey) },
    create: {
      name: "Demo Integration Key",
      keyHash: sha256(demoKey),
      prefix: "osk_demo_0123",
      rateLimit: 60,
      active: true,
    },
    update: { rateLimit: 60, active: true },
  });
  console.log(`  api key: ${demoKey}`);

  // ---------- Reviews ----------
  const roomRecords = await db.room.findMany();
  const bySlug = Object.fromEntries(roomRecords.map((r) => [r.slug, r.id]));

  const reviews = [
    ["ocean-villa", "Amelia & Josh", 5, "Breakfast with the horizon", "Waking up to the sea stretching to the horizon through those glass walls is something we will never forget. The stone bathtub under the skylight is pure theatre."],
    ["ocean-villa", "Nurul Hidayah", 5, "Vila Ombak terbaik!", "Pemandangan dari bilik luar biasa. Kakitangan sangat mesra dan sarapan di dek menghadap laut adalah kemuncak kami. Pasti akan kembali!"],
    ["ocean-villa", "Tan Wei Ming", 4, "Amazing, wind in the evening", "The villa is stunning and the bed is heaven. Evening sea breeze gets lively — close the louvres and you are golden. Worth every ringgit."],
    ["beachfront-suite", "Sarah Linton", 5, "The outdoor shower!", "Falling asleep to the waves and showering under the stars — this suite is magical. Staff remembered our coffee order by day two."],
    ["beachfront-suite", "Hafiz Rahman", 5, "Ombak yang menenangkan", "Suite yang sangat selesa. Duduk di beranda pada waktu petang dengan teh itu... momen paling damai percutian kami."],
    ["beach-chalet", "Priya Nair", 4, "Great value hideaway", "Cozy, spotless and quiet. The veranda breakfast with the coconut grove all around was delightful. AC + fan combo keeps it perfectly cool."],
    ["beach-chalet", "James O'Connor", 4, "Lovely first taste", "We stayed here before upgrading to the villa. Charming little chalet with everything you need — the beach is literally a minute away."],
    ["family-beach-lodge", "The Kumars", 5, "Kids still talking about it", "The bunk nook and the Junior Ranger turtle kit made our 6-year-old feel like a real marine biologist. Parents escaped to the spa. Perfect balance."],
    ["family-beach-lodge", "Lim Chee Keong", 4, "Ruangs luas & mesra kanak", "Bilik yang besar, kanak-kanak gembira, kolam renang hampir kosong setiap pagi. Will come back with grandparents next time."],
    ["honeymoon-pavilion", "Daniel & Mei", 5, "Honeymoon perfection", "Champagne, petals, our own pool under the stars with the sound of the sea. We booked three more nights before we even checked out."],
    ["honeymoon-pavilion", "Sofia Abdullah", 5, "Romantis yang sempurna", "Pavilion ini indah. Spa pasangan adalah kemuncak. Terima kasih untuk kejutan hari jadi kami!"],
  ] as const;

  for (const [slug, author, rating, title, comment] of reviews) {
    if (!bySlug[slug]) continue;
    const exists = await db.review.findFirst({
      where: { roomId: bySlug[slug], authorName: author },
    });
    if (!exists) {
      await db.review.create({
        data: {
          roomId: bySlug[slug],
          authorName: author,
          rating,
          title,
          comment,
          approved: true,
        },
      });
    }
  }
  console.log(`  reviews: ${reviews.length}`);

  // ---------- Sample bookings (so availability shows real data) ----------
  const sampleBookings = [
    {
      room: "ocean-villa",
      userId: demo.id,
      checkIn: "2026-11-10",
      checkOut: "2026-11-13",
      guests: 2,
      nights: 3,
      subtotal: 1740,
      total: 1740,
      guestName: "Demo Guest",
      guestEmail: "demo@ombakserene.my",
      reference: "OSR-DEMO-1001",
    },
    {
      room: "honeymoon-pavilion",
      userId: null,
      checkIn: "2026-12-20",
      checkOut: "2026-12-24",
      guests: 2,
      nights: 4,
      subtotal: 6250,
      total: 6250,
      guestName: "Daniel Lim",
      guestEmail: "daniel@example.com",
      reference: "OSR-DEMO-1002",
    },
  ];
  for (const b of sampleBookings) {
    await db.booking.upsert({
      where: { reference: b.reference },
      create: {
        reference: b.reference,
        roomId: bySlug[b.room],
        userId: b.userId,
        checkIn: d(b.checkIn),
        checkOut: d(b.checkOut),
        nights: b.nights,
        guests: b.guests,
        subtotal: b.subtotal,
        total: b.total,
        guestName: b.guestName,
        guestEmail: b.guestEmail,
        status: "CONFIRMED",
      },
      update: {},
    });
  }
  console.log(`  sample bookings: ${sampleBookings.length}`);

  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());

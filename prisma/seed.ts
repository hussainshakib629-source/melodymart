import { PrismaClient, Role, DiscountType, OrderStatus, PaymentMethod, PaymentStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding MelodyMart Bangladesh demo catalog and store data...");

  // 1. Brands (12 requested musical instrument brands)
  const brandInputs = [
    { name: "Yamaha", slug: "yamaha", logoText: "YAMAHA", description: "Acoustic & digital instruments, pianos, guitars, and pro audio.", isFeatured: true },
    { name: "Fender", slug: "fender", logoText: "Fender", description: "Iconic electric guitars, basses, and amplifiers.", isFeatured: true },
    { name: "Gibson", slug: "gibson", logoText: "Gibson", description: "Classic solid-body and acoustic guitars.", isFeatured: true },
    { name: "Ibanez", slug: "ibanez", logoText: "Ibanez", description: "Performance electric guitars, basses, and acoustics.", isFeatured: true },
    { name: "Roland", slug: "roland", logoText: "Roland", description: "Synthesizers, digital pianos, electronic drums, and audio gear.", isFeatured: true },
    { name: "Casio", slug: "casio", logoText: "CASIO", description: "Portable keyboards and compact digital pianos.", isFeatured: true },
    { name: "Boss", slug: "boss", logoText: "BOSS", description: "Guitar effects pedals, processors, and compact amps.", isFeatured: true },
    { name: "Shure", slug: "shure", logoText: "SHURE", description: "Stage & studio microphones and monitoring earphones.", isFeatured: true },
    { name: "JBL", slug: "jbl", logoText: "JBL", description: "Studio monitors, PA loudspeakers, and live sound.", isFeatured: true },
    { name: "Audio-Technica", slug: "audio-technica", logoText: "audio-technica", description: "Studio headphones, condenser microphones, and turntables.", isFeatured: true },
    { name: "Pearl", slug: "pearl", logoText: "Pearl", description: "Acoustic drum kits, snares, and percussion hardware.", isFeatured: true },
    { name: "Epiphone", slug: "epiphone", logoText: "Epiphone", description: "Accessible electric, hollowbody, and acoustic guitars.", isFeatured: true },
  ];

  const brandMap: Record<string, string> = {};
  for (const b of brandInputs) {
    const record = await prisma.brand.upsert({
      where: { slug: b.slug },
      update: b,
      create: b,
    });
    brandMap[b.slug] = record.id;
  }

  // 2. Parent Categories + Subcategories (Expandable Hierarchy)
  const parentCategories = [
    { name: "Guitars", nameBn: "গিটার", slug: "guitars", description: "Acoustic, electric, classical, bass guitars and ukuleles.", image: "/images/products/acoustic-guitar.jpg", sortOrder: 1, isFeatured: false },
    { name: "Keyboards", nameBn: "কিবোর্ড ও পিয়ানো", slug: "keyboards", description: "Digital pianos, arranger keyboards, synthesizers and MIDI.", image: "/images/products/digital-keyboard.svg", sortOrder: 2, isFeatured: false },
    { name: "Drums & Percussion", nameBn: "ড্রামস ও পারকাশন", slug: "drums-percussion-group", description: "Acoustic & electronic drum kits, snares, cymbals and cajons.", image: "/images/products/drum-kit.svg", sortOrder: 3, isFeatured: false },
    { name: "String Instruments", nameBn: "তারের বাদ্যযন্ত্র", slug: "string-instruments", description: "Violins, violas, cellos and mandolins.", image: "/images/products/violin.jpg", sortOrder: 4, isFeatured: false },
    { name: "Audio Equipment", nameBn: "অডিও ও স্টুডিও", slug: "audio-equipment", description: "Microphones, monitors, audio interfaces, headphones and mixers.", image: "/images/products/studio-monitor.jpg", sortOrder: 5, isFeatured: false },
    { name: "Accessories Group", nameBn: "যন্ত্রাংশ ও অ্যাক্সেসরিজ", slug: "accessories-group", description: "Strings, picks, straps, tuners, pedals, cables, stands and bags.", image: "/images/products/accessories.jpg", sortOrder: 6, isFeatured: false },
  ];

  const catMap: Record<string, string> = {};
  for (const c of parentCategories) {
    const rec = await prisma.category.upsert({
      where: { slug: c.slug },
      update: c,
      create: c,
    });
    catMap[c.slug] = rec.id;
  }

  // Subcategories & the 10 Homepage Featured Categories
  const subCategories = [
    // Guitars
    { name: "Acoustic Guitars", nameBn: "অ্যাকোস্টিক গিটার", slug: "acoustic-guitars", parentSlug: "guitars", description: "Dreadnought, concert & cutaway steel-string guitars", image: "/images/products/acoustic-guitar.jpg", sortOrder: 1, isFeatured: true },
    { name: "Electric Guitars", nameBn: "ইলেকট্রিক গিটার", slug: "electric-guitars", parentSlug: "guitars", description: "Strat, LP, and modern rock solid-body guitars", image: "/images/products/electric-guitar.jpg", sortOrder: 2, isFeatured: true },
    { name: "Classical Guitars", nameBn: "ক্লাসিক্যাল গিটার", slug: "classical-guitars", parentSlug: "guitars", description: "Warm nylon-string classical guitars", image: "/images/products/acoustic-guitar.jpg", sortOrder: 3, isFeatured: false },
    { name: "Bass Guitars", nameBn: "বেজ গিটার", slug: "bass-guitars", parentSlug: "guitars", description: "4-string and 5-string electric basses", image: "/images/products/bass-guitar.jpg", sortOrder: 4, isFeatured: true },
    { name: "Ukuleles", nameBn: "ইউকুলেলে", slug: "ukuleles", parentSlug: "guitars", description: "Soprano, concert & tenor ukuleles", image: "/images/products/acoustic-guitar.jpg", sortOrder: 5, isFeatured: false },

    // Keyboards
    { name: "Keyboards & Digital Pianos", nameBn: "কিবোর্ড ও ডিজিটাল পিয়ানো", slug: "keyboards-digital-pianos", parentSlug: "keyboards", description: "Weighted 88-key digital pianos & portable arrangers", image: "/images/products/digital-keyboard.svg", sortOrder: 6, isFeatured: true },
    { name: "Electronic Keyboards", nameBn: "ইলেকট্রনিক কিবোর্ড", slug: "electronic-keyboards", parentSlug: "keyboards", description: "61-key practice and performance keyboards", image: "/images/products/digital-keyboard.svg", sortOrder: 7, isFeatured: false },
    { name: "Synthesizers", nameBn: "সিন্থেসাইজার", slug: "synthesizers", parentSlug: "keyboards", description: "Stage & studio hardware synthesizers", image: "/images/products/digital-keyboard.svg", sortOrder: 8, isFeatured: false },
    { name: "MIDI Keyboards", nameBn: "মিডি কিবোর্ড", slug: "midi-keyboards", parentSlug: "keyboards", description: "USB MIDI controller keyboards for DAWs", image: "/images/products/digital-keyboard.svg", sortOrder: 9, isFeatured: false },

    // Drums & Percussion
    { name: "Drums & Percussion", nameBn: "ড্রামস ও পারকাশন", slug: "drums-percussion", parentSlug: "drums-percussion-group", description: "Full 5-piece kits, electronic drums & percussion", image: "/images/products/drum-kit.svg", sortOrder: 10, isFeatured: true },
    { name: "Electronic Drum Kits", nameBn: "ইলেকট্রনিক ড্রাম", slug: "electronic-drum-kits", parentSlug: "drums-percussion-group", description: "Quiet mesh-head electronic drum kits", image: "/images/products/drum-kit.svg", sortOrder: 11, isFeatured: false },
    { name: "Snare Drums & Cymbals", nameBn: "স্নেয়ার ও সিম্বাল", slug: "snare-drums-cymbals", parentSlug: "drums-percussion-group", description: "Snare drums, crash, ride & hi-hat sets", image: "/images/products/drum-kit.svg", sortOrder: 12, isFeatured: false },
    { name: "Cajon & Hand Percussion", nameBn: "কাহন ও হ্যান্ড পারকাশন", slug: "cajon-hand-percussion", parentSlug: "drums-percussion-group", description: "Acoustic box cajons, bongos and shakers", image: "/images/products/drum-kit.svg", sortOrder: 13, isFeatured: false },

    // String Instruments
    { name: "Violins & Strings", nameBn: "ভায়োলিন ও স্ট্রিংস", slug: "violins-strings", parentSlug: "string-instruments", description: "Hand-finished violins, violas, cellos & mandolins", image: "/images/products/violin.jpg", sortOrder: 14, isFeatured: true },
    { name: "Violas & Cellos", nameBn: "ভায়োলা ও চেলো", slug: "violas-cellos", parentSlug: "string-instruments", description: "Orchestral violas and full-size cellos", image: "/images/products/violin.jpg", sortOrder: 15, isFeatured: false },

    // Audio Equipment
    { name: "Microphones", nameBn: "মাইক্রোফোন", slug: "microphones", parentSlug: "audio-equipment", description: "Dynamic stage mics & studio condenser mics", image: "/images/products/microphone.jpg", sortOrder: 16, isFeatured: true },
    { name: "Studio & Recording", nameBn: "স্টুডিও ও রেকর্ডিং", slug: "studio-recording", parentSlug: "audio-equipment", description: "Audio interfaces, studio monitors & headphones", image: "/images/products/audio-interface.jpg", sortOrder: 17, isFeatured: true },
    { name: "DJ & Audio Equipment", nameBn: "ডিজে ও অডিও সরঞ্জাম", slug: "dj-audio-equipment", parentSlug: "audio-equipment", description: "DJ controllers, mixers & live PA speakers", image: "/images/products/dj-controller.jpg", sortOrder: 18, isFeatured: true },
    { name: "Studio Headphones", nameBn: "স্টুডিও হেডফোন", slug: "studio-headphones", parentSlug: "audio-equipment", description: "Closed-back & open-back reference headphones", image: "/images/products/headphones.jpg", sortOrder: 19, isFeatured: false },

    // Accessories
    { name: "Musical Accessories", nameBn: "মিউজিক্যাল অ্যাক্সেসরিজ", slug: "accessories", parentSlug: "accessories-group", description: "Strings, picks, straps, tuners, pedals, cables & bags", image: "/images/products/accessories.jpg", sortOrder: 20, isFeatured: true },
    { name: "Effects Pedals", nameBn: "ইফেক্টস পেডাল", slug: "pedals", parentSlug: "accessories-group", description: "Overdrive, delay, reverb & multi-FX pedals", image: "/images/products/accessories.jpg", sortOrder: 21, isFeatured: false },
  ];

  for (const s of subCategories) {
    const rec = await prisma.category.upsert({
      where: { slug: s.slug },
      update: {
        name: s.name,
        nameBn: s.nameBn,
        description: s.description,
        image: s.image,
        parentId: catMap[s.parentSlug],
        sortOrder: s.sortOrder,
        isFeatured: s.isFeatured,
      },
      create: {
        name: s.name,
        nameBn: s.nameBn,
        slug: s.slug,
        description: s.description,
        image: s.image,
        parentId: catMap[s.parentSlug],
        sortOrder: s.sortOrder,
        isFeatured: s.isFeatured,
      },
    });
    catMap[s.slug] = rec.id;
  }

  // 3. Demo Products (20 rich catalog items across all categories & brands)
  const productsInput = [
    {
      name: "Yamaha F310 Acoustic Guitar (Demo)",
      nameBn: "ইয়ামাহা F310 অ্যাকোস্টিক গিটার",
      slug: "yamaha-f310-acoustic-guitar",
      sku: "MM-YAM-F310",
      modelNumber: "F310-NAT",
      instrumentType: "Acoustic Guitar",
      brandSlug: "yamaha",
      categorySlug: "acoustic-guitars",
      priceBdt: 16900,
      originalPriceBdt: 19900,
      stock: 18,
      ratingAvg: 4.8,
      ratingCount: 120,
      description:
        "A classic dreadnought acoustic guitar featuring a spruce top and meranti back & sides. Balanced warmth and comfortable scale length ideal for learners and performing songwriters in Bangladesh. (Sample demo listing)",
      specs: [
        { label: "Body Shape", value: "Traditional Dreadnought" },
        { label: "Top Wood", value: "Spruce" },
        { label: "Back & Sides", value: "Meranti" },
        { label: "Fingerboard", value: "Rosewood" },
        { label: "Scale Length", value: "634 mm (25 in)" },
        { label: "Finish", value: "Natural Gloss" },
      ],
      searchKeywordsBn: "গিটার অ্যাকোস্টিক ইয়ামাহা guitar acoustic",
      isFeatured: true,
      isBestSeller: true,
      isNewArrival: false,
      isOffer: true,
      images: ["/images/products/acoustic-guitar.jpg", "/images/products/accessories.jpg"],
    },
    {
      name: "Fender Squier Sonic Stratocaster Electric Guitar (Demo)",
      nameBn: "ফেন্ডার স্কয়ার স্ট্র্যাটোকাস্টার ইলেকট্রিক গিটার",
      slug: "fender-squier-sonic-stratocaster",
      sku: "MM-FEN-SQST",
      modelNumber: "0373152502",
      instrumentType: "Electric Guitar",
      brandSlug: "fender",
      categorySlug: "electric-guitars",
      priceBdt: 26500,
      originalPriceBdt: 29900,
      stock: 12,
      ratingAvg: 4.7,
      ratingCount: 98,
      description:
        "Slim C-shaped maple neck, lightweight poplar body, and trio of crisp single-coil pickups with 5-way switching. Built for rock, blues, and pop stage tones. (Sample demo listing)",
      specs: [
        { label: "Body", value: "Poplar (Gloss Polyurethane)" },
        { label: "Neck", value: "Maple, C-Shape" },
        { label: "Pickups", value: "3x Ceramic Single-Coil" },
        { label: "Bridge", value: "6-Saddle Vintage Tremolo" },
        { label: "Frets", value: "21 Narrow Tall" },
      ],
      searchKeywordsBn: "ইলেকট্রিক গিটার ফেন্ডার electric guitar",
      isFeatured: true,
      isBestSeller: true,
      isNewArrival: false,
      isOffer: true,
      images: ["/images/products/electric-guitar.jpg", "/images/products/accessories.jpg"],
    },
    {
      name: "Casio CT-S300 Portable 61-Key Keyboard (Demo)",
      nameBn: "ক্যাসিও CT-S300 ৬১-কি পোর্টেবল কিবোর্ড",
      slug: "casio-ct-s300-keyboard",
      sku: "MM-CAS-CTS300",
      modelNumber: "CT-S300",
      instrumentType: "Electronic Keyboard",
      brandSlug: "casio",
      categorySlug: "keyboards-digital-pianos",
      priceBdt: 18500,
      originalPriceBdt: null,
      stock: 24,
      ratingAvg: 4.6,
      ratingCount: 78,
      description:
        "Ultra-portable 61 touch-responsive keys with pitch-bend wheel, 400 tones, 77 rhythms, and USB-MIDI connectivity. Includes built-in carry handle and battery support. (Sample demo listing)",
      specs: [
        { label: "Keys", value: "61 Touch-Sensitive Full-Size" },
        { label: "Polyphony", value: "48 Notes" },
        { label: "Tones / Rhythms", value: "400 Tones / 77 Rhythms" },
        { label: "Connectivity", value: "USB-MIDI, Aux In, Sustain" },
        { label: "Weight", value: "3.3 kg" },
      ],
      searchKeywordsBn: "কিবোর্ড পিয়ানো ক্যাসিও keyboard piano",
      isFeatured: true,
      isBestSeller: true,
      isNewArrival: true,
      isOffer: false,
      images: ["/images/products/digital-keyboard.svg"],
    },
    {
      name: "Pearl Export EXX 5-Piece Acoustic Drum Set (Demo)",
      nameBn: "পার্ল এক্সপোর্ট ৫-পিস অ্যাকোস্টিক ড্রাম সেট",
      slug: "pearl-export-5pc-drum-set",
      sku: "MM-PRL-EXX725",
      modelNumber: "EXX725S/C",
      instrumentType: "Acoustic Drum Kit",
      brandSlug: "pearl",
      categorySlug: "drums-percussion",
      priceBdt: 48500,
      originalPriceBdt: 53900,
      stock: 5,
      ratingAvg: 4.7,
      ratingCount: 60,
      description:
        "5-piece poplar and Asian mahogany blended shells with Opti-Loc suspension mounts, 830-series chrome hardware, and P-930 Demonator pedal. (Sample demo listing)",
      specs: [
        { label: "Configuration", value: "22x18 BD, 10x7 & 12x8 Toms, 16x16 FT, 14x5.5 Snare" },
        { label: "Shell Material", value: "6-Ply Poplar / Asian Mahogany" },
        { label: "Hardware", value: "Pearl 830 Series + P-930 Pedal" },
        { label: "Cymbals Included", value: "14\" Hi-Hat, 16\" Crash, 20\" Ride (Demo Pack)" },
      ],
      searchKeywordsBn: "ড্রাম ড্রামস পার্ল drum kit percussion",
      isFeatured: true,
      isBestSeller: true,
      isNewArrival: false,
      isOffer: true,
      images: ["/images/products/drum-kit.svg"],
    },
    {
      name: "Yamaha V5SA 4/4 Student Violin Outfit (Demo)",
      nameBn: "ইয়ামাহা V5SA ৪/৪ ভায়োলিন সেট",
      slug: "yamaha-v5sa-violin",
      sku: "MM-YAM-V5SA",
      modelNumber: "V5SA-44",
      instrumentType: "Violin",
      brandSlug: "yamaha",
      categorySlug: "violins-strings",
      priceBdt: 22000,
      originalPriceBdt: 27500,
      stock: 9,
      ratingAvg: 4.8,
      ratingCount: 45,
      description:
        "Hand-carved solid spruce top and maple back violin finished in warm oil varnish, paired with Brazilwood bow, rosin, and shaped hard case. (Sample demo listing)",
      specs: [
        { label: "Size", value: "4/4 Full Size" },
        { label: "Top", value: "Hand-Carved Spruce" },
        { label: "Back & Neck", value: "Solid Maple" },
        { label: "Fingerboard & Pegs", value: "Ebony" },
        { label: "Included", value: "Hard Case, Bow, Rosin" },
      ],
      searchKeywordsBn: "ভায়োলিন বেহালা ইয়ামাহা violin strings",
      isFeatured: true,
      isBestSeller: false,
      isNewArrival: true,
      isOffer: true,
      images: ["/images/products/violin.jpg"],
    },
    {
      name: "Ibanez SR300E 4-String Electric Bass Guitar (Demo)",
      nameBn: "ইবানেজ SR300E ৪-স্ট্রিং বেজ গিটার",
      slug: "ibanez-sr300e-bass-guitar",
      sku: "MM-IBZ-SR300E",
      modelNumber: "SR300E-SVM",
      instrumentType: "Bass Guitar",
      brandSlug: "ibanez",
      categorySlug: "bass-guitars",
      priceBdt: 38900,
      originalPriceBdt: 42500,
      stock: 7,
      ratingAvg: 4.9,
      ratingCount: 54,
      description:
        "Fast 5-piece maple/walnut neck with PowerSpan Dual Coil pickups and 3-band active EQ plus 3-way Power Tap switch. (Sample demo listing)",
      specs: [
        { label: "Body", value: "Nyatoh" },
        { label: "Neck", value: "5-pc Maple/Walnut SR4" },
        { label: "Pickups", value: "PowerSpan Dual Coil" },
        { label: "Preamp", value: "Ibanez Custom Electronics 3-Band EQ" },
        { label: "Scale", value: "34 inches" },
      ],
      searchKeywordsBn: "বেজ গিটার ইবানেজ bass guitar",
      isFeatured: true,
      isBestSeller: true,
      isNewArrival: false,
      isOffer: true,
      images: ["/images/products/bass-guitar.jpg"],
    },
    {
      name: "Audio-Technica AT2020 Studio Condenser Microphone (Demo)",
      nameBn: "অডিও-টেকনিকা AT2020 কনডেনসার মাইক্রোফোন",
      slug: "audio-technica-at2020-mic",
      sku: "MM-AT-AT2020",
      modelNumber: "AT2020",
      instrumentType: "Condenser Microphone",
      brandSlug: "audio-technica",
      categorySlug: "microphones",
      priceBdt: 14500,
      originalPriceBdt: 16200,
      stock: 19,
      ratingAvg: 4.9,
      ratingCount: 132,
      description:
        "Side-address cardioid studio condenser microphone engineered for crisp vocal, acoustic guitar, and podcast capture with wide dynamic range. (Sample demo listing)",
      specs: [
        { label: "Element", value: "Fixed-charge back plate condenser" },
        { label: "Polar Pattern", value: "Cardioid" },
        { label: "Frequency Response", value: "20–20,000 Hz" },
        { label: "Connector", value: "3-Pin XLRM (Requires 48V Phantom Power)" },
      ],
      searchKeywordsBn: "মাইক্রোফোন মাইক স্টুডিও microphone condenser",
      isFeatured: true,
      isBestSeller: true,
      isNewArrival: false,
      isOffer: true,
      images: ["/images/products/microphone.jpg"],
    },
    {
      name: "Audio-Technica ATH-M50x Studio Monitor Headphones (Demo)",
      nameBn: "অডিও-টেকনিকা ATH-M50x স্টুডিও হেডফোন",
      slug: "audio-technica-ath-m50x",
      sku: "MM-AT-M50X",
      modelNumber: "ATH-M50x",
      instrumentType: "Studio Headphones",
      brandSlug: "audio-technica",
      categorySlug: "studio-headphones",
      priceBdt: 19800,
      originalPriceBdt: 22500,
      stock: 15,
      ratingAvg: 4.9,
      ratingCount: 164,
      description:
        "Critically acclaimed closed-back monitoring headphones with 45mm rare-earth magnet drivers, 90-degree swiveling earcups, and detachable cables. (Sample demo listing)",
      specs: [
        { label: "Driver", value: "45 mm Neodymium" },
        { label: "Frequency Response", value: "15–28,000 Hz" },
        { label: "Impedance", value: "38 Ohms" },
        { label: "Cables", value: "3 Detachable Cables + 6.3mm Adapter" },
      ],
      searchKeywordsBn: "হেডফোন স্টুডিও headphones monitor",
      isFeatured: true,
      isBestSeller: true,
      isNewArrival: false,
      isOffer: true,
      images: ["/images/products/headphones.jpg"],
    },
    {
      name: "Roland Rubix22 2-In/2-Out USB Audio Interface (Demo)",
      nameBn: "রোল্যান্ড Rubix22 ইউএসবি অডিও ইন্টারফেস",
      slug: "roland-rubix22-audio-interface",
      sku: "MM-ROL-RUBIX22",
      modelNumber: "RUBIX22",
      instrumentType: "Audio Interface",
      brandSlug: "roland",
      categorySlug: "studio-recording",
      priceBdt: 21500,
      originalPriceBdt: 23900,
      stock: 11,
      ratingAvg: 4.8,
      ratingCount: 41,
      description:
        "24-bit/192kHz high-resolution USB audio interface with dual low-noise mic preamps, Hi-Z guitar input, MIDI I/O, and shielded metal chassis. (Sample demo listing)",
      specs: [
        { label: "Resolution", value: "24-bit / 192 kHz" },
        { label: "Inputs", value: "2x XLR/TRS Combo (48V Phantom + Hi-Z)" },
        { label: "Outputs", value: "2x Balanced TRS + Headphone Out" },
        { label: "Compatibility", value: "Windows, macOS, iOS" },
      ],
      searchKeywordsBn: "অডিও ইন্টারফেস রেকর্ডিং স্টুডিও audio interface",
      isFeatured: true,
      isBestSeller: false,
      isNewArrival: true,
      isOffer: true,
      images: ["/images/products/audio-interface.jpg"],
    },
    {
      name: "JBL 305P MkII Powered 5-Inch Studio Monitor (Single, Demo)",
      nameBn: "জেবিএল 305P MkII স্টুডিও মনিটর স্পিকার",
      slug: "jbl-305p-mkii-studio-monitor",
      sku: "MM-JBL-305P",
      modelNumber: "305PMKII",
      instrumentType: "Studio Monitor",
      brandSlug: "jbl",
      categorySlug: "studio-recording",
      priceBdt: 22900,
      originalPriceBdt: null,
      stock: 14,
      ratingAvg: 4.8,
      ratingCount: 63,
      description:
        "Bi-amplified 82W studio reference monitor featuring JBL Image Control Waveguide and Slip Stream bass port for accurate mixing. (Sample demo listing)",
      specs: [
        { label: "LF / HF Drivers", value: "5\" Woofer / 1\" Soft Dome Tweeter" },
        { label: "Power", value: "82W Class-D (41W + 41W)" },
        { label: "Inputs", value: "Balanced XLR & 1/4\" TRS" },
        { label: "Max Peak SPL", value: "108 dB" },
      ],
      searchKeywordsBn: "স্পিকার স্টুডিও মনিটর জেবিএল speaker monitor",
      isFeatured: false,
      isBestSeller: true,
      isNewArrival: true,
      isOffer: false,
      images: ["/images/products/studio-monitor.jpg"],
    },
    {
      name: "Roland DJ-202 2-Channel Serato DJ Controller (Demo)",
      nameBn: "রোল্যান্ড DJ-202 ডিজে কন্ট্রোলার",
      slug: "roland-dj-202-controller",
      sku: "MM-ROL-DJ202",
      modelNumber: "DJ-202",
      instrumentType: "DJ Controller",
      brandSlug: "roland",
      categorySlug: "dj-audio-equipment",
      priceBdt: 44500,
      originalPriceBdt: 48900,
      stock: 6,
      ratingAvg: 4.7,
      ratingCount: 29,
      description:
        "2-channel, 4-deck DJ controller with large low-latency platters, built-in TR drum sequencer, mic input with FX, and Serato DJ integration. (Sample demo listing)",
      specs: [
        { label: "Channels / Decks", value: "2 Channels / 4 Decks" },
        { label: "Audio Resolution", value: "24-bit / 48 kHz" },
        { label: "Performance Pads", value: "8 Backlit Pads per Deck" },
        { label: "Outputs", value: "RCA Master + MIDI Out + Mic In" },
      ],
      searchKeywordsBn: "ডিজে কন্ট্রোলার মিক্সার অডিও dj controller",
      isFeatured: false,
      isBestSeller: false,
      isNewArrival: true,
      isOffer: true,
      images: ["/images/products/dj-controller.jpg"],
    },
    {
      name: "MelodyMart Complete Guitarist Accessory Pack (Demo)",
      nameBn: "গিটার অ্যাক্সেসরিজ কমপ্লিট কিট",
      slug: "melodymart-guitar-accessory-pack",
      sku: "MM-ACC-GTRKIT",
      modelNumber: "GTR-KIT-01",
      instrumentType: "Accessories Bundle",
      brandSlug: "boss",
      categorySlug: "accessories",
      priceBdt: 2450,
      originalPriceBdt: 2950,
      stock: 48,
      ratingAvg: 4.7,
      ratingCount: 112,
      description:
        "All-in-one bundle containing a 3m braided instrument cable, chromatic clip-on digital tuner, woven strap, and assorted celluloid picks. (Sample demo listing)",
      specs: [
        { label: "Cable Length", value: "3m Braided 6.35mm Jack" },
        { label: "Tuner", value: "Chromatic Clip-On LED" },
        { label: "Strap", value: "Adjustable Woven Cotton + Leather Ends" },
        { label: "Picks", value: "6x Assorted Gauge Picks" },
      ],
      searchKeywordsBn: "অ্যাক্সেসরিজ কেবল টিউনার পিক স্ট্র্যাপ accessories tuner cable",
      isFeatured: true,
      isBestSeller: true,
      isNewArrival: false,
      isOffer: true,
      images: ["/images/products/accessories.jpg"],
    },
    {
      name: "Epiphone Les Paul Studio Electric Guitar (Demo)",
      nameBn: "এপিফোন লেস পল স্টুডিও ইলেকট্রিক গিটার",
      slug: "epiphone-les-paul-studio",
      sku: "MM-EPI-LPS",
      modelNumber: "ENL1EBCH1",
      instrumentType: "Electric Guitar",
      brandSlug: "epiphone",
      categorySlug: "electric-guitars",
      priceBdt: 54000,
      originalPriceBdt: 61000,
      stock: 4,
      ratingAvg: 4.8,
      ratingCount: 38,
      description:
        "Mahogany body with plain maple cap and dual Alnico Classic humbuckers delivering rich sustain and classic crunch. (Sample demo listing)",
      specs: [
        { label: "Body", value: "Mahogany / Plain Maple Veneer" },
        { label: "Pickups", value: "Alnico Classic Humbuckers" },
        { label: "Controls", value: "2 Volume, 2 Tone, 3-Way Toggle" },
        { label: "Scale", value: "24.75 inches" },
      ],
      searchKeywordsBn: "গিটার ইলেকট্রিক এপিফোন electric guitar",
      isFeatured: false,
      isBestSeller: false,
      isNewArrival: true,
      isOffer: true,
      images: ["/images/products/electric-guitar.jpg"],
    },
    {
      name: "Gibson J-45 Standard Acoustic-Electric Guitar (Demo)",
      nameBn: "গিবসন J-45 স্ট্যান্ডার্ড অ্যাকোস্টিক গিটার",
      slug: "gibson-j45-standard-acoustic",
      sku: "MM-GIB-J45",
      modelNumber: "MCJ45SVSN",
      instrumentType: "Acoustic Guitar",
      brandSlug: "gibson",
      categorySlug: "acoustic-guitars",
      priceBdt: 285000,
      originalPriceBdt: null,
      stock: 2,
      ratingAvg: 5.0,
      ratingCount: 14,
      description:
        "Flagship round-shoulder dreadnought crafted with Sitka spruce top and mahogany body with built-in LR Baggs VTC pickup. (Sample demo listing)",
      specs: [
        { label: "Top", value: "Solid Sitka Spruce" },
        { label: "Back & Sides", value: "Solid Mahogany" },
        { label: "Electronics", value: "LR Baggs VTC" },
        { label: "Case", value: "Hardshell Case Included" },
      ],
      searchKeywordsBn: "গিবসন গিটার অ্যাকোস্টিক guitar",
      isFeatured: false,
      isBestSeller: false,
      isNewArrival: true,
      isOffer: false,
      images: ["/images/products/acoustic-guitar.jpg"],
    },
    {
      name: "Yamaha P-145 88-Key Weighted Digital Piano (Demo)",
      nameBn: "ইয়ামাহা P-145 ৮৮-কি ডিজিটাল পিয়ানো",
      slug: "yamaha-p145-digital-piano",
      sku: "MM-YAM-P145",
      modelNumber: "P-145B",
      instrumentType: "Digital Piano",
      brandSlug: "yamaha",
      categorySlug: "keyboards-digital-pianos",
      priceBdt: 68500,
      originalPriceBdt: 74000,
      stock: 6,
      ratingAvg: 4.9,
      ratingCount: 47,
      description:
        "Compact 88-key Graded Hammer Compact (GHC) weighted keyboard with CFIIIS concert grand piano sampling and USB audio/MIDI. (Sample demo listing)",
      specs: [
        { label: "Action", value: "88-Key GHC Weighted Hammer" },
        { label: "Sound Engine", value: "Yamaha CFIIIS Grand Piano" },
        { label: "Polyphony", value: "64 Notes" },
        { label: "Speakers", value: "7W x 2 Built-in" },
      ],
      searchKeywordsBn: "পিয়ানো ডিজিটাল পিয়ানো কিবোর্ড piano keyboard",
      isFeatured: false,
      isBestSeller: true,
      isNewArrival: true,
      isOffer: true,
      images: ["/images/products/digital-keyboard.svg"],
    },
    {
      name: "Roland TD-07DMK Electronic Drum Kit (Demo)",
      nameBn: "রোল্যান্ড TD-07DMK ইলেকট্রনিক ড্রাম কিট",
      slug: "roland-td-07dmk-electronic-drums",
      sku: "MM-ROL-TD07",
      modelNumber: "TD-07DMK",
      instrumentType: "Electronic Drum Kit",
      brandSlug: "roland",
      categorySlug: "electronic-drum-kits",
      priceBdt: 92000,
      originalPriceBdt: 99000,
      stock: 3,
      ratingAvg: 4.9,
      ratingCount: 22,
      description:
        "Compact mesh-head electronic drum kit built for apartment practice and studio recording via USB audio/MIDI and Bluetooth. (Sample demo listing)",
      specs: [
        { label: "Pads", value: "Dual-Ply Mesh Snare & Toms" },
        { label: "Module", value: "TD-07 with 25 Preset Kits" },
        { label: "Connectivity", value: "Bluetooth Audio, USB Audio/MIDI" },
      ],
      searchKeywordsBn: "ইলেকট্রনিক ড্রাম রোল্যান্ড drum electronic",
      isFeatured: false,
      isBestSeller: false,
      isNewArrival: true,
      isOffer: true,
      images: ["/images/products/drum-kit.svg"],
    },
    {
      name: "Shure SM58 Cardioid Dynamic Vocal Microphone (Demo)",
      nameBn: "শিউর SM58 ডাইনামিক ভোকাল মাইক্রোফোন",
      slug: "shure-sm58-vocal-mic",
      sku: "MM-SHU-SM58",
      modelNumber: "SM58-LC",
      instrumentType: "Dynamic Microphone",
      brandSlug: "shure",
      categorySlug: "microphones",
      priceBdt: 13800,
      originalPriceBdt: 15000,
      stock: 26,
      ratingAvg: 4.9,
      ratingCount: 210,
      description:
        "Industry-standard cardioid dynamic vocal microphone with tailored midrange and internal pneumatic shock mount for live gigs across Bangladesh. (Sample demo listing)",
      specs: [
        { label: "Type", value: "Dynamic (Moving Coil)" },
        { label: "Polar Pattern", value: "Cardioid" },
        { label: "Frequency Response", value: "50–15,000 Hz" },
        { label: "Connector", value: "3-Pin XLR" },
      ],
      searchKeywordsBn: "মাইক্রোফোন ভোকাল শিউর microphone vocal",
      isFeatured: false,
      isBestSeller: true,
      isNewArrival: false,
      isOffer: true,
      images: ["/images/products/microphone.jpg"],
    },
    {
      name: "Boss DS-1 Distortion Guitar Effects Pedal (Demo)",
      nameBn: "বস DS-1 ডিস্টরশন গিটার পেডাল",
      slug: "boss-ds1-distortion-pedal",
      sku: "MM-BOS-DS1",
      modelNumber: "DS-1",
      instrumentType: "Effects Pedal",
      brandSlug: "boss",
      categorySlug: "pedals",
      priceBdt: 7800,
      originalPriceBdt: 8800,
      stock: 22,
      ratingAvg: 4.8,
      ratingCount: 89,
      description:
        "Classic orange distortion pedal delivering tight attack and smooth sustain for rock, punk, and metal riffs. (Sample demo listing)",
      specs: [
        { label: "Controls", value: "Tone, Level, Distortion" },
        { label: "Bypass", value: "Buffered Bypass" },
        { label: "Power", value: "9V Battery or PSA Adapter" },
      ],
      searchKeywordsBn: "পেডাল ইফেক্ট গিটার বস pedal boss",
      isFeatured: false,
      isBestSeller: true,
      isNewArrival: false,
      isOffer: true,
      images: ["/images/products/accessories.jpg"],
    },
  ];

  const productMap: Record<string, { id: string; priceBdt: number; name: string; sku: string; imageUrl: string }> = {};

  for (const p of productsInput) {
    const existing = await prisma.product.findUnique({ where: { slug: p.slug } });
    const data = {
      name: p.name,
      nameBn: p.nameBn,
      slug: p.slug,
      sku: p.sku,
      modelNumber: p.modelNumber,
      instrumentType: p.instrumentType,
      brandId: brandMap[p.brandSlug],
      categoryId: catMap[p.categorySlug],
      priceBdt: p.priceBdt,
      originalPriceBdt: p.originalPriceBdt,
      stock: p.stock,
      ratingAvg: p.ratingAvg,
      ratingCount: p.ratingCount,
      description: p.description,
      specsJson: JSON.stringify(p.specs),
      searchKeywordsBn: p.searchKeywordsBn,
      isFeatured: p.isFeatured,
      isBestSeller: p.isBestSeller,
      isNewArrival: p.isNewArrival,
      isOffer: p.isOffer,
      isDemo: true,
    };

    const prod = existing
      ? await prisma.product.update({ where: { id: existing.id }, data })
      : await prisma.product.create({ data });

    await prisma.productImage.deleteMany({ where: { productId: prod.id } });
    await prisma.productImage.createMany({
      data: p.images.map((url, idx) => ({
        productId: prod.id,
        url,
        alt: p.name,
        sortOrder: idx,
      })),
    });

    productMap[p.slug] = {
      id: prod.id,
      priceBdt: prod.priceBdt,
      name: prod.name,
      sku: prod.sku,
      imageUrl: p.images[0],
    };
  }

  // 4. Demo Coupons
  const coupons = [
    { code: "MELODY10", description: "10% off on orders above ৳5,000 (up to ৳3,000)", discountType: DiscountType.PERCENT, discountValue: 10, minOrderBdt: 5000, maxDiscountBdt: 3000, isActive: true },
    { code: "DHAKA500", description: "Flat ৳500 off on orders above ৳8,000", discountType: DiscountType.FIXED, discountValue: 500, minOrderBdt: 8000, maxDiscountBdt: 500, isActive: true },
    { code: "WELCOME250", description: "Flat ৳250 off for new musicians (min ৳2,000)", discountType: DiscountType.FIXED, discountValue: 250, minOrderBdt: 2000, maxDiscountBdt: 250, isActive: true },
  ];
  for (const cp of coupons) {
    await prisma.coupon.upsert({
      where: { code: cp.code },
      update: cp,
      create: cp,
    });
  }

  // 5. Promo Banners
  await prisma.banner.deleteMany();
  await prisma.banner.createMany({
    data: [
      {
        title: "Up to 30% OFF on Selected Guitars",
        subtitle: "Acoustic, electric, and bass deals for Bangladesh musicians.",
        ctaText: "Shop Now",
        ctaLink: "/shop?category=guitars&offer=true",
        imageUrl: "/images/products/electric-guitar.jpg",
        theme: "navy",
        placement: "promo_grid",
        sortOrder: 1,
        isActive: true,
      },
      {
        title: "Premium Audio — Better Sound, Better You",
        subtitle: "Studio headphones, condenser microphones, and monitors.",
        ctaText: "Shop Now",
        ctaLink: "/shop?category=audio-equipment",
        imageUrl: "/images/products/headphones.jpg",
        theme: "blue",
        placement: "promo_grid",
        sortOrder: 2,
        isActive: true,
      },
      {
        title: "Special Offer on Keyboards",
        subtitle: "Weighted digital pianos & portable 61-key workstations.",
        ctaText: "Shop Now",
        ctaLink: "/shop?category=keyboards",
        imageUrl: "/images/products/digital-keyboard.svg",
        theme: "gold",
        placement: "promo_grid",
        sortOrder: 3,
        isActive: true,
      },
    ],
  });

  // 6. Demo Testimonials (explicitly flagged isDemo = true)
  const existingDemoReviews = await prisma.review.count({ where: { isDemo: true } });
  if (existingDemoReviews === 0) {
    await prisma.review.createMany({
      data: [
        {
          productId: productMap["yamaha-f310-acoustic-guitar"].id,
          authorName: "Rahat Hasan",
          authorCity: "Dhaka",
          rating: 5,
          comment: "MelodyMart sample testimonial: Got my acoustic guitar safely packed with fast courier delivery. Great tone right out of the box!",
          isDemo: true,
        },
        {
          productId: productMap["audio-technica-ath-m50x"].id,
          authorName: "Nusrat Jahan",
          authorCity: "Chattogram",
          rating: 5,
          comment: "MelodyMart sample testimonial: Great studio collection and responsive support team. Will shop again for recording gear!",
          isDemo: true,
        },
        {
          productId: productMap["casio-ct-s300-keyboard"].id,
          authorName: "Imran Hossain",
          authorCity: "Sylhet",
          rating: 5,
          comment: "MelodyMart sample testimonial: Clean BDT pricing, authentic specs, and smooth nationwide ordering experience.",
          isDemo: true,
        },
      ],
    });
  }

  // 7. Users (Admin from env if provided + Demo Customer for testing)
  const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@melodymart.example";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "MelodyAdmin#2026";
  const adminHash = await bcrypt.hash(adminPassword, 10);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: { name: "MelodyMart Admin", role: Role.ADMIN },
    create: {
      name: "MelodyMart Admin",
      email: adminEmail,
      phone: "+8801700000001",
      passwordHash: adminHash,
      role: Role.ADMIN,
    },
  });

  const demoUserEmail = "musician@melodymart.example";
  const demoUserHash = await bcrypt.hash("MelodyUser#2026", 10);
  const demoUser = await prisma.user.upsert({
    where: { email: demoUserEmail },
    update: {},
    create: {
      name: "Arif Rahman (Demo Customer)",
      email: demoUserEmail,
      phone: "+8801711223344",
      passwordHash: demoUserHash,
      role: Role.CUSTOMER,
    },
  });

  // 8. Sample Trackable Demo Order
  const existingOrder = await prisma.order.findUnique({ where: { orderNumber: "MM-2026-1001" } });
  if (!existingOrder) {
    const item = productMap["yamaha-f310-acoustic-guitar"];
    await prisma.order.create({
      data: {
        orderNumber: "MM-2026-1001",
        userId: demoUser.id,
        customerName: "Arif Rahman (Demo)",
        customerPhone: "+8801711223344",
        customerEmail: demoUserEmail,
        deliveryAddress: "House 14, Road 7, Dhanmondi",
        district: "Dhaka",
        cityArea: "Dhanmondi",
        postalCode: "1209",
        status: OrderStatus.PROCESSING,
        subtotalBdt: item.priceBdt,
        discountBdt: 0,
        deliveryFeeBdt: 80,
        totalBdt: item.priceBdt + 80,
        items: {
          create: [
            {
              productId: item.id,
              productName: item.name,
              sku: item.sku,
              imageUrl: item.imageUrl,
              quantity: 1,
              unitPriceBdt: item.priceBdt,
              totalPriceBdt: item.priceBdt,
            },
          ],
        },
        payments: {
          create: {
            method: PaymentMethod.COD,
            status: PaymentStatus.PENDING,
            amountBdt: item.priceBdt + 80,
          },
        },
      },
    });
  }

  console.log("Seed completed successfully!");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

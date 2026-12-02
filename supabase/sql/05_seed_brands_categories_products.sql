-- ============================================================
-- MelodyMart Supabase SQL File 5 of 6: Seed Brands, Categories & Products (Demo)
-- Paste into Supabase SQL Editor and click RUN
-- ============================================================

INSERT INTO "Brand" ("id", "name", "slug", "logoText", "description", "isFeatured") VALUES
  ('brd_yamaha', 'Yamaha', 'yamaha', 'YAMAHA', 'Acoustic & digital instruments, pianos, guitars, and pro audio.', true),
  ('brd_fender', 'Fender', 'fender', 'Fender', 'Iconic electric guitars, basses, and amplifiers.', true),
  ('brd_gibson', 'Gibson', 'gibson', 'Gibson', 'Classic solid-body and acoustic guitars.', true),
  ('brd_ibanez', 'Ibanez', 'ibanez', 'Ibanez', 'Performance electric guitars, basses, and acoustics.', true),
  ('brd_roland', 'Roland', 'roland', 'Roland', 'Synthesizers, digital pianos, electronic drums, and audio gear.', true),
  ('brd_casio', 'Casio', 'casio', 'CASIO', 'Portable keyboards and compact digital pianos.', true),
  ('brd_boss', 'Boss', 'boss', 'BOSS', 'Guitar effects pedals, processors, and compact amps.', true),
  ('brd_shure', 'Shure', 'shure', 'SHURE', 'Stage & studio microphones and monitoring earphones.', true),
  ('brd_jbl', 'JBL', 'jbl', 'JBL', 'Studio monitors, PA loudspeakers, and live sound.', true),
  ('brd_at', 'Audio-Technica', 'audio-technica', 'audio-technica', 'Studio headphones, condenser microphones, and turntables.', true),
  ('brd_pearl', 'Pearl', 'pearl', 'Pearl', 'Acoustic drum kits, snares, and percussion hardware.', true),
  ('brd_epiphone', 'Epiphone', 'epiphone', 'Epiphone', 'Accessible electric, hollowbody, and acoustic guitars.', true)
ON CONFLICT ("slug") DO NOTHING;

-- Parent Categories
INSERT INTO "Category" ("id", "name", "nameBn", "slug", "description", "image", "parentId", "sortOrder", "isFeatured") VALUES
  ('cat_guitars', 'Guitars', 'গিটার', 'guitars', 'Acoustic, electric, classical, bass guitars and ukuleles.', '/images/products/acoustic-guitar.jpg', NULL, 1, false),
  ('cat_keyboards', 'Keyboards', 'কিবোর্ড ও পিয়ানো', 'keyboards', 'Digital pianos, arranger keyboards, synthesizers and MIDI.', '/images/products/digital-keyboard.svg', NULL, 2, false),
  ('cat_drums_grp', 'Drums & Percussion', 'ড্রামস ও পারকাশন', 'drums-percussion-group', 'Acoustic & electronic drum kits, snares, cymbals and cajons.', '/images/products/drum-kit.svg', NULL, 3, false),
  ('cat_strings_grp', 'String Instruments', 'তারের বাদ্যযন্ত্র', 'string-instruments', 'Violins, violas, cellos and mandolins.', '/images/products/violin.jpg', NULL, 4, false),
  ('cat_audio_grp', 'Audio Equipment', 'অডিও ও স্টুডিও', 'audio-equipment', 'Microphones, monitors, audio interfaces, headphones and mixers.', '/images/products/studio-monitor.jpg', NULL, 5, false),
  ('cat_acc_grp', 'Accessories Group', 'যন্ত্রাংশ ও অ্যাক্সেসরিজ', 'accessories-group', 'Strings, picks, straps, tuners, pedals, cables, stands and bags.', '/images/products/accessories.jpg', NULL, 6, false)
ON CONFLICT ("slug") DO NOTHING;

-- Subcategories & 10 Homepage Featured Categories
INSERT INTO "Category" ("id", "name", "nameBn", "slug", "description", "image", "parentId", "sortOrder", "isFeatured") VALUES
  ('cat_ac_gtr', 'Acoustic Guitars', 'অ্যাকোস্টিক গিটার', 'acoustic-guitars', 'Dreadnought, concert & cutaway steel-string guitars', '/images/products/acoustic-guitar.jpg', 'cat_guitars', 1, true),
  ('cat_el_gtr', 'Electric Guitars', 'ইলেকট্রিক গিটার', 'electric-guitars', 'Strat, LP, and modern rock solid-body guitars', '/images/products/electric-guitar.jpg', 'cat_guitars', 2, true),
  ('cat_cl_gtr', 'Classical Guitars', 'ক্লাসিক্যাল গিটার', 'classical-guitars', 'Warm nylon-string classical guitars', '/images/products/acoustic-guitar.jpg', 'cat_guitars', 3, false),
  ('cat_bass', 'Bass Guitars', 'বেজ গিটার', 'bass-guitars', '4-string and 5-string electric basses', '/images/products/bass-guitar.jpg', 'cat_guitars', 4, true),
  ('cat_uke', 'Ukuleles', 'ইউকুলেলে', 'ukuleles', 'Soprano, concert & tenor ukuleles', '/images/products/acoustic-guitar.jpg', 'cat_guitars', 5, false),
  ('cat_dpiano', 'Keyboards & Digital Pianos', 'কিবোর্ড ও ডিজিটাল পিয়ানো', 'keyboards-digital-pianos', 'Weighted 88-key digital pianos & portable arrangers', '/images/products/digital-keyboard.svg', 'cat_keyboards', 6, true),
  ('cat_ekey', 'Electronic Keyboards', 'ইলেকট্রনিক কিবোর্ড', 'electronic-keyboards', '61-key practice and performance keyboards', '/images/products/digital-keyboard.svg', 'cat_keyboards', 7, false),
  ('cat_synth', 'Synthesizers', 'সিন্থেসাইজার', 'synthesizers', 'Stage & studio hardware synthesizers', '/images/products/digital-keyboard.svg', 'cat_keyboards', 8, false),
  ('cat_midi', 'MIDI Keyboards', 'মিডি কিবোর্ড', 'midi-keyboards', 'USB MIDI controller keyboards for DAWs', '/images/products/digital-keyboard.svg', 'cat_keyboards', 9, false),
  ('cat_drums', 'Drums & Percussion', 'ড্রামস ও পারকাশন', 'drums-percussion', 'Full 5-piece kits, electronic drums & percussion', '/images/products/drum-kit.svg', 'cat_drums_grp', 10, true),
  ('cat_edrums', 'Electronic Drum Kits', 'ইলেকট্রনিক ড্রাম', 'electronic-drum-kits', 'Quiet mesh-head electronic drum kits', '/images/products/drum-kit.svg', 'cat_drums_grp', 11, false),
  ('cat_snare', 'Snare Drums & Cymbals', 'স্নেয়ার ও সিম্বাল', 'snare-drums-cymbals', 'Snare drums, crash, ride & hi-hat sets', '/images/products/drum-kit.svg', 'cat_drums_grp', 12, false),
  ('cat_cajon', 'Cajon & Hand Percussion', 'কাহন ও হ্যান্ড পারকাশন', 'cajon-hand-percussion', 'Acoustic box cajons, bongos and shakers', '/images/products/drum-kit.svg', 'cat_drums_grp', 13, false),
  ('cat_violin', 'Violins & Strings', 'ভায়োলিন ও স্ট্রিংস', 'violins-strings', 'Hand-finished violins, violas, cellos & mandolins', '/images/products/violin.jpg', 'cat_strings_grp', 14, true),
  ('cat_viola', 'Violas & Cellos', 'ভায়োলা ও চেলো', 'violas-cellos', 'Orchestral violas and full-size cellos', '/images/products/violin.jpg', 'cat_strings_grp', 15, false),
  ('cat_mics', 'Microphones', 'মাইক্রোফোন', 'microphones', 'Dynamic stage mics & studio condenser mics', '/images/products/microphone.jpg', 'cat_audio_grp', 16, true),
  ('cat_studio', 'Studio & Recording', 'স্টুডিও ও রেকর্ডিং', 'studio-recording', 'Audio interfaces, studio monitors & headphones', '/images/products/audio-interface.jpg', 'cat_audio_grp', 17, true),
  ('cat_dj', 'DJ & Audio Equipment', 'ডিজে ও অডিও সরঞ্জাম', 'dj-audio-equipment', 'DJ controllers, mixers & live PA speakers', '/images/products/dj-controller.jpg', 'cat_audio_grp', 18, true),
  ('cat_hp', 'Studio Headphones', 'স্টুডিও হেডফোন', 'studio-headphones', 'Closed-back & open-back reference headphones', '/images/products/headphones.jpg', 'cat_audio_grp', 19, false),
  ('cat_acc', 'Musical Accessories', 'মিউজিক্যাল অ্যাক্সেসরিজ', 'accessories', 'Strings, picks, straps, tuners, pedals, cables & bags', '/images/products/accessories.jpg', 'cat_acc_grp', 20, true),
  ('cat_pedals', 'Effects Pedals', 'ইফেক্টস পেডাল', 'pedals', 'Overdrive, delay, reverb & multi-FX pedals', '/images/products/accessories.jpg', 'cat_acc_grp', 21, false)
ON CONFLICT ("slug") DO NOTHING;

-- Demo Products
INSERT INTO "Product" ("id", "name", "nameBn", "slug", "sku", "modelNumber", "instrumentType", "brandId", "categoryId", "priceBdt", "originalPriceBdt", "stock", "ratingAvg", "ratingCount", "description", "specsJson", "searchKeywordsBn", "isFeatured", "isBestSeller", "isNewArrival", "isOffer", "isDemo") VALUES
  ('prd_f310', 'Yamaha F310 Acoustic Guitar (Demo)', 'ইয়ামাহা F310 অ্যাকোস্টিক গিটার', 'yamaha-f310-acoustic-guitar', 'MM-YAM-F310', 'F310-NAT', 'Acoustic Guitar', 'brd_yamaha', 'cat_ac_gtr', 16900, 19900, 18, 4.8, 120, 'A classic dreadnought acoustic guitar featuring a spruce top and meranti back & sides. (Sample demo listing)', '[{"label":"Body Shape","value":"Traditional Dreadnought"},{"label":"Top Wood","value":"Spruce"},{"label":"Finish","value":"Natural Gloss"}]', 'গিটার অ্যাকোস্টিক ইয়ামাহা guitar acoustic', true, true, false, true, true),
  ('prd_sqst', 'Fender Squier Sonic Stratocaster Electric Guitar (Demo)', 'ফেন্ডার স্কয়ার স্ট্র্যাটোকাস্টার ইলেকট্রিক গিটার', 'fender-squier-sonic-stratocaster', 'MM-FEN-SQST', '0373152502', 'Electric Guitar', 'brd_fender', 'cat_el_gtr', 26500, 29900, 12, 4.7, 98, 'Slim C-shaped maple neck, lightweight poplar body, and trio of crisp single-coil pickups. (Sample demo listing)', '[{"label":"Body","value":"Poplar"},{"label":"Pickups","value":"3x Ceramic Single-Coil"},{"label":"Frets","value":"21 Narrow Tall"}]', 'ইলেকট্রিক গিটার ফেন্ডার electric guitar', true, true, false, true, true),
  ('prd_cts300', 'Casio CT-S300 Portable 61-Key Keyboard (Demo)', 'ক্যাসিও CT-S300 ৬১-কি পোর্টেবল কিবোর্ড', 'casio-ct-s300-keyboard', 'MM-CAS-CTS300', 'CT-S300', 'Electronic Keyboard', 'brd_casio', 'cat_dpiano', 18500, NULL, 24, 4.6, 78, 'Ultra-portable 61 touch-responsive keys with pitch-bend wheel and USB-MIDI connectivity. (Sample demo listing)', '[{"label":"Keys","value":"61 Touch-Sensitive"},{"label":"Tones","value":"400 Tones / 77 Rhythms"}]', 'কিবোর্ড পিয়ানো ক্যাসিও keyboard piano', true, true, true, false, true),
  ('prd_pearl', 'Pearl Export EXX 5-Piece Acoustic Drum Set (Demo)', 'পার্ল এক্সপোর্ট ৫-পিস অ্যাকোস্টিক ড্রাম সেট', 'pearl-export-5pc-drum-set', 'MM-PRL-EXX725', 'EXX725S/C', 'Acoustic Drum Kit', 'brd_pearl', 'cat_drums', 48500, 53900, 5, 4.7, 60, '5-piece poplar and Asian mahogany blended shells with 830-series chrome hardware. (Sample demo listing)', '[{"label":"Shell Material","value":"6-Ply Poplar / Mahogany"},{"label":"Hardware","value":"Pearl 830 Series"}]', 'ড্রাম ড্রামস পার্ল drum kit percussion', true, true, false, true, true),
  ('prd_v5sa', 'Yamaha V5SA 4/4 Student Violin Outfit (Demo)', 'ইয়ামাহা V5SA ৪/৪ ভায়োলিন সেট', 'yamaha-v5sa-violin', 'MM-YAM-V5SA', 'V5SA-44', 'Violin', 'brd_yamaha', 'cat_violin', 22000, 27500, 9, 4.8, 45, 'Hand-carved solid spruce top and maple back violin with hard case, bow, and rosin. (Sample demo listing)', '[{"label":"Size","value":"4/4 Full Size"},{"label":"Fingerboard","value":"Ebony"}]', 'ভায়োলিন বেহালা ইয়ামাহা violin strings', true, false, true, true, true),
  ('prd_sr300', 'Ibanez SR300E 4-String Electric Bass Guitar (Demo)', 'ইবানেজ SR300E ৪-স্ট্রিং বেজ গিটার', 'ibanez-sr300e-bass-guitar', 'MM-IBZ-SR300E', 'SR300E-SVM', 'Bass Guitar', 'brd_ibanez', 'cat_bass', 38900, 42500, 7, 4.9, 54, 'Fast 5-piece maple/walnut neck with PowerSpan Dual Coil pickups and 3-band active EQ. (Sample demo listing)', '[{"label":"Body","value":"Nyatoh"},{"label":"Scale","value":"34 inches"}]', 'বেজ গিটার ইবানেজ bass guitar', true, true, false, true, true),
  ('prd_at2020', 'Audio-Technica AT2020 Studio Condenser Microphone (Demo)', 'অডিও-টেকনিকা AT2020 কনডেনসার মাইক্রোফোন', 'audio-technica-at2020-mic', 'MM-AT-AT2020', 'AT2020', 'Condenser Microphone', 'brd_at', 'cat_mics', 14500, 16200, 19, 4.9, 132, 'Side-address cardioid studio condenser microphone for crisp vocal and acoustic capture. (Sample demo listing)', '[{"label":"Polar Pattern","value":"Cardioid"},{"label":"Frequency","value":"20–20,000 Hz"}]', 'মাইক্রোফোন মাইক স্টুডিও microphone condenser', true, true, false, true, true),
  ('prd_m50x', 'Audio-Technica ATH-M50x Studio Monitor Headphones (Demo)', 'অডিও-টেকনিকা ATH-M50x স্টুডিও হেডফোন', 'audio-technica-ath-m50x', 'MM-AT-M50X', 'ATH-M50x', 'Studio Headphones', 'brd_at', 'cat_hp', 19800, 22500, 15, 4.9, 164, 'Closed-back monitoring headphones with 45mm neodymium drivers and detachable cables. (Sample demo listing)', '[{"label":"Driver","value":"45 mm Neodymium"},{"label":"Impedance","value":"38 Ohms"}]', 'হেডফোন স্টুডিও headphones monitor', true, true, false, true, true),
  ('prd_rubix', 'Roland Rubix22 2-In/2-Out USB Audio Interface (Demo)', 'রোল্যান্ড Rubix22 ইউএসবি অডিও ইন্টারফেস', 'roland-rubix22-audio-interface', 'MM-ROL-RUBIX22', 'RUBIX22', 'Audio Interface', 'brd_roland', 'cat_studio', 21500, 23900, 11, 4.8, 41, '24-bit/192kHz high-resolution USB audio interface with dual mic preamps and Hi-Z input. (Sample demo listing)', '[{"label":"Resolution","value":"24-bit / 192 kHz"},{"label":"Inputs","value":"2x XLR/TRS Combo"}]', 'অডিও ইন্টারফেস রেকর্ডিং স্টুডিও audio interface', true, false, true, true, true),
  ('prd_jbl305', 'JBL 305P MkII Powered 5-Inch Studio Monitor (Single, Demo)', 'জেবিএল 305P MkII স্টুডিও মনিটর স্পিকার', 'jbl-305p-mkii-studio-monitor', 'MM-JBL-305P', '305PMKII', 'Studio Monitor', 'brd_jbl', 'cat_studio', 22900, NULL, 14, 4.8, 63, 'Bi-amplified 82W studio reference monitor with Image Control Waveguide. (Sample demo listing)', '[{"label":"Power","value":"82W Class-D"},{"label":"Max SPL","value":"108 dB"}]', 'স্পিকার স্টুডিও মনিটর জেবিএল speaker monitor', false, true, true, false, true),
  ('prd_dj202', 'Roland DJ-202 2-Channel Serato DJ Controller (Demo)', 'রোল্যান্ড DJ-202 ডিজে কন্ট্রোলার', 'roland-dj-202-controller', 'MM-ROL-DJ202', 'DJ-202', 'DJ Controller', 'brd_roland', 'cat_dj', 44500, 48900, 6, 4.7, 29, '2-channel, 4-deck DJ controller with built-in TR drum sequencer and backlit pads. (Sample demo listing)', '[{"label":"Decks","value":"4 Decks / 2 Channels"},{"label":"Audio","value":"24-bit / 48 kHz"}]', 'ডিজে কন্ট্রোলার মিক্সার অডিও dj controller', false, false, true, true, true),
  ('prd_kit', 'MelodyMart Complete Guitarist Accessory Pack (Demo)', 'গিটার অ্যাক্সেসরিজ কমপ্লিট কিট', 'melodymart-guitar-accessory-pack', 'MM-ACC-GTRKIT', 'GTR-KIT-01', 'Accessories Bundle', 'brd_boss', 'cat_acc', 2450, 2950, 48, 4.7, 112, 'Bundle with 3m braided instrument cable, clip-on digital tuner, strap, and picks. (Sample demo listing)', '[{"label":"Cable","value":"3m Braided 6.35mm"},{"label":"Tuner","value":"Chromatic Clip-On LED"}]', 'অ্যাক্সেসরিজ কেবল টিউনার পিক স্ট্র্যাপ accessories tuner cable', true, true, false, true, true),
  ('prd_epilp', 'Epiphone Les Paul Studio Electric Guitar (Demo)', 'এপিফোন লেস পল স্টুডিও ইলেকট্রিক গিটার', 'epiphone-les-paul-studio', 'MM-EPI-LPS', 'ENL1EBCH1', 'Electric Guitar', 'brd_epiphone', 'cat_el_gtr', 54000, 61000, 4, 4.8, 38, 'Mahogany body with plain maple cap and dual Alnico Classic humbuckers. (Sample demo listing)', '[{"label":"Body","value":"Mahogany"},{"label":"Pickups","value":"Alnico Classic Humbuckers"}]', 'গিটার ইলেকট্রিক এপিফোন electric guitar', false, false, true, true, true),
  ('prd_gibj45', 'Gibson J-45 Standard Acoustic-Electric Guitar (Demo)', 'গিবসন J-45 স্ট্যান্ডার্ড অ্যাকোস্টিক গিটার', 'gibson-j45-standard-acoustic', 'MM-GIB-J45', 'MCJ45SVSN', 'Acoustic Guitar', 'brd_gibson', 'cat_ac_gtr', 285000, NULL, 2, 5.0, 14, 'Round-shoulder dreadnought crafted with Sitka spruce top and mahogany body. (Sample demo listing)', '[{"label":"Top","value":"Solid Sitka Spruce"},{"label":"Electronics","value":"LR Baggs VTC"}]', 'গিবসন গিটার অ্যাকোস্টিক guitar', false, false, true, false, true),
  ('prd_p145', 'Yamaha P-145 88-Key Weighted Digital Piano (Demo)', 'ইয়ামাহা P-145 ৮৮-কি ডিজিটাল পিয়ানো', 'yamaha-p145-digital-piano', 'MM-YAM-P145', 'P-145B', 'Digital Piano', 'brd_yamaha', 'cat_dpiano', 68500, 74000, 6, 4.9, 47, 'Compact 88-key GHC weighted digital piano with CFIIIS grand piano sound. (Sample demo listing)', '[{"label":"Action","value":"88-Key GHC Weighted"},{"label":"Polyphony","value":"64 Notes"}]', 'পিয়ানো ডিজিটাল পিয়ানো কিবোর্ড piano keyboard', false, true, true, true, true),
  ('prd_td07', 'Roland TD-07DMK Electronic Drum Kit (Demo)', 'রোল্যান্ড TD-07DMK ইলেকট্রনিক ড্রাম কিট', 'roland-td-07dmk-electronic-drums', 'MM-ROL-TD07', 'TD-07DMK', 'Electronic Drum Kit', 'brd_roland', 'cat_edrums', 92000, 99000, 3, 4.9, 22, 'Compact mesh-head electronic drum kit with Bluetooth and USB audio/MIDI. (Sample demo listing)', '[{"label":"Pads","value":"Dual-Ply Mesh"},{"label":"Module","value":"TD-07"}]', 'ইলেকট্রনিক ড্রাম রোল্যান্ড drum electronic', false, false, true, true, true),
  ('prd_sm58', 'Shure SM58 Cardioid Dynamic Vocal Microphone (Demo)', 'শিউর SM58 ডাইনামিক ভোকাল মাইক্রোফোন', 'shure-sm58-vocal-mic', 'MM-SHU-SM58', 'SM58-LC', 'Dynamic Microphone', 'brd_shure', 'cat_mics', 13800, 15000, 26, 4.9, 210, 'Industry-standard cardioid dynamic vocal microphone for live gigs. (Sample demo listing)', '[{"label":"Type","value":"Dynamic"},{"label":"Polar Pattern","value":"Cardioid"}]', 'মাইক্রোফোন ভোকাল শিউর microphone vocal', false, true, false, true, true),
  ('prd_ds1', 'Boss DS-1 Distortion Guitar Effects Pedal (Demo)', 'বস DS-1 ডিস্টরশন গিটার পেডাল', 'boss-ds1-distortion-pedal', 'MM-BOS-DS1', 'DS-1', 'Effects Pedal', 'brd_boss', 'cat_pedals', 7800, 8800, 22, 4.8, 89, 'Classic orange distortion pedal delivering tight attack and smooth sustain. (Sample demo listing)', '[{"label":"Controls","value":"Tone, Level, Distortion"},{"label":"Power","value":"9V Battery / PSA"}]', 'পেডাল ইফেক্ট গিটার বস pedal boss', false, true, false, true, true)
ON CONFLICT ("slug") DO NOTHING;

INSERT INTO "ProductImage" ("id", "productId", "url", "alt", "sortOrder") VALUES
  ('img_f310_1', 'prd_f310', '/images/products/acoustic-guitar.jpg', 'Yamaha F310 Acoustic Guitar', 0),
  ('img_f310_2', 'prd_f310', '/images/products/accessories.jpg', 'Yamaha F310 Accessories', 1),
  ('img_sqst_1', 'prd_sqst', '/images/products/electric-guitar.jpg', 'Fender Squier Sonic Stratocaster', 0),
  ('img_sqst_2', 'prd_sqst', '/images/products/accessories.jpg', 'Electric Guitar Kit', 1),
  ('img_cts300_1', 'prd_cts300', '/images/products/digital-keyboard.svg', 'Casio CT-S300 Keyboard', 0),
  ('img_pearl_1', 'prd_pearl', '/images/products/drum-kit.svg', 'Pearl Export Drum Set', 0),
  ('img_v5sa_1', 'prd_v5sa', '/images/products/violin.jpg', 'Yamaha V5SA Violin', 0),
  ('img_sr300_1', 'prd_sr300', '/images/products/bass-guitar.jpg', 'Ibanez SR300E Bass Guitar', 0),
  ('img_at2020_1', 'prd_at2020', '/images/products/microphone.jpg', 'Audio-Technica AT2020', 0),
  ('img_m50x_1', 'prd_m50x', '/images/products/headphones.jpg', 'Audio-Technica ATH-M50x', 0),
  ('img_rubix_1', 'prd_rubix', '/images/products/audio-interface.jpg', 'Roland Rubix22', 0),
  ('img_jbl305_1', 'prd_jbl305', '/images/products/studio-monitor.jpg', 'JBL 305P MkII', 0),
  ('img_dj202_1', 'prd_dj202', '/images/products/dj-controller.jpg', 'Roland DJ-202', 0),
  ('img_kit_1', 'prd_kit', '/images/products/accessories.jpg', 'MelodyMart Accessory Pack', 0),
  ('img_epilp_1', 'prd_epilp', '/images/products/electric-guitar.jpg', 'Epiphone Les Paul Studio', 0),
  ('img_gibj45_1', 'prd_gibj45', '/images/products/acoustic-guitar.jpg', 'Gibson J-45 Standard', 0),
  ('img_p145_1', 'prd_p145', '/images/products/digital-keyboard.svg', 'Yamaha P-145 Digital Piano', 0),
  ('img_td07_1', 'prd_td07', '/images/products/drum-kit.svg', 'Roland TD-07DMK Electronic Drums', 0),
  ('img_sm58_1', 'prd_sm58', '/images/products/microphone.jpg', 'Shure SM58 Microphone', 0),
  ('img_ds1_1', 'prd_ds1', '/images/products/accessories.jpg', 'Boss DS-1 Distortion Pedal', 0)
ON CONFLICT ("id") DO NOTHING;

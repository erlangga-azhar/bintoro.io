export type AppScreenState =
  | "loading"
  | "intro"
  | "setup"
  | "game"
  | "open_world"
  | "jepara"
  | "tuban"
  | "victory";

export type HarborDestination = "jepara" | "tuban";
export type RegionId = "open_world" | HarborDestination;

export type QuizQuestion = {
  q: string;
  choices: string[];
  correctIdx: number;
  wrongReply: string;
};

export type MultiQuestionDialog = {
  name: string;
  itemReward: string;
  completedText: string;
  questions: QuizQuestion[];
  extraDialogue?: { label: string; text: string };
};

export type LoreEntry = {
  title: string;
  unlockContent: string;
  lockedContent: string;
  unlockNpcId: string;
  source: string;
};

export type EmoteDef = {
  id: string;
  emoji: string;
  label: string;
  key: string;
};

export type MapNpcPin = {
  id: string;
  label: string;
  x: number;
  y: number;
  colorClass: string;
  icon: string;
  isMainQuest?: boolean;
};

export type EnemySpawn = {
  id: string;
  name: string;
  x: number;
  y: number;
  hp: number;
  speed: number;
  damage: number;
  isBoss?: boolean;
  tint: string;
};

export type RegionMapConfig = {
  id: RegionId;
  label: string;
  subtitle: string;
  grid: string[];
  width: number;
  height: number;
  npcs: MapNpcPin[];
  dockPos: { x: number; y: number };
};

export const TILE_SIZE = 64;

export const REQUIRED_MOSQUE_MATERIALS = [
  "Batu Karang",
  "Kayu Jati",
  "Saka Tatal",
  "Dana Emas",
] as const;

export const EMOTES: EmoteDef[] = [
  { id: "wave", emoji: "👋", label: "Sapa", key: "1" },
  { id: "salam", emoji: "🙏", label: "Salam", key: "2" },
  { id: "smile", emoji: "😊", label: "Senyum", key: "3" },
  { id: "fish", emoji: "🎣", label: "Mancing", key: "4" },
  { id: "mosque", emoji: "🕌", label: "Masjid", key: "5" },
];

export const EMOTE_BY_ID: Record<string, EmoteDef> = Object.fromEntries(
  EMOTES.map((e) => [e.id, e])
);

export const ALLOWED_EMOTE_IDS = EMOTES.map((e) => e.id);

export const PETA_DEMAK: string[] = [
  "##################################################",
  "##################################################",
  "###         ooooo         =                  #####",
  "###        ooooooo        =                  #####",
  "###         ooooo         =         JJJJJ    #####",
  "###                       =         JJJJJ    #####",
  "###                       =         JJJJJ    #####",
  "###                       =                  #####",
  "###                       =                  #####",
  "###    ====================                  #####",
  "###    =                                     #####",
  "###    =                                     #####",
  "###    =                        =============#####",
  "###    =                        =            #####",
  "###    ==========================     JJJJJ  #####",
  "###                             =     JJJJJ  #####",
  "###                             =     JJJJJ  #####",
  "###                             =            #####",
  "###                             =            #####",
  "###             =================            #####",
  "###                     =                    #####",
  "###                     =                    #####",
  "###....                 =                    #####",
  "###....                 =                    #####",
  "###....                 =                    #####",
  "~~~~~~~~~~~~~~~~~~~~~~~+++~~~~~~~~~~~~~~~~~~~~~~~~",
  "~~~~~~~~~~~~~~~~~~~~~~~+++~~~~~~~~~~~~~~~~~~~~~~~~",
  "~~~~~~~~~~~~~~~~~~~~~~~+++~~~~~~~~~~~~~~~~~~~~~~~~",
  "~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~##",
  "##################################################",
];

export const PETA_GATE: string[] = [
  "#############",
  "#         ###",
  "# ###===### #",
  "# ###===### #",
  "# ###===### #",
  "# ###===### #",
  "# ###===### #",
  "#############",
];

export const KAKEK_RAWA_POS = { x: 42, y: 24 };
export const DERMAGA_BINTORO_POS = { x: 28, y: 24 };

export const MANGROVE_INITIAL_SPOTS = [
  { x: 41, y: 25 },
  { x: 42, y: 25 },
  { x: 43, y: 25 },
  { x: 41, y: 26 },
  { x: 43, y: 26 },
];

export const MANGROVE_BONUS_SPOTS = [
  { x: 40, y: 26 },
  { x: 44, y: 25 },
  { x: 42, y: 27 },
];

// 36x24 Coastal Carved-Wood Harbor: Pelabuhan Jepara
export const PETA_JEPARA: string[] = [
  "####################################",
  "##ooo            =             ooo##",
  "##oo   JJJJJ     =              oo##",
  "##     JJJJJ     =    ooooo       ##",
  "##     JJJJJ     =    ooooo       ##",
  "##               =                ##",
  "##       =========                ##",
  "##       =       =                ##",
  "##       =       ===========      ##",
  "##       =                 =      ##",
  "##       =                 =      ##",
  "##       =                 =      ##",
  "##   oo  =     ======      =  oo  ##",
  "##   oo  =     =    =      =  oo  ##",
  "##       =======    ========      ##",
  "##                =               ##",
  "##                =               ##",
  "##                =               ##",
  "##.......         =        .......##",
  "##.......         =        .......##",
  "##...............===..............##",
  "~~~~~~~~~~~~~~~~~+++~~~~~~~~~~~~~~~~",
  "~~~~~~~~~~~~~~~~~+++~~~~~~~~~~~~~~~~",
  "~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~",
];

// 36x24 Maritime Spice Port: Pelabuhan Tuban
export const PETA_TUBAN: string[] = [
  "####################################",
  "##              =              ooo##",
  "##   ooooo      =     JJJJJ     oo##",
  "##   ooooo      =     JJJJJ       ##",
  "##              =     JJJJJ       ##",
  "##              =                 ##",
  "##              ===========       ##",
  "##              =         =       ##",
  "##     ==========         =       ##",
  "##     =                  =       ##",
  "##     =   JJJJ           =       ##",
  "##     =   JJJJ           =       ##",
  "##     =                  =  oo   ##",
  "##     =====         ======  oo   ##",
  "##         =         =            ##",
  "##         ===========            ##",
  "##                =               ##",
  "##                =               ##",
  "##.....           =          .....##",
  "##.....           =          .....##",
  "##...............===..............##",
  "~~~~~~~~~~~~~~~~~+++~~~~~~~~~~~~~~~~",
  "~~~~~~~~~~~~~~~~~+++~~~~~~~~~~~~~~~~",
  "~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~",
];

export const MAP_NPCS: MapNpcPin[] = [
  { id: "kijaga", label: "Ki Jaga", x: 24, y: 26, colorClass: "bg-[#8c5a32]", icon: "account_balance", isMainQuest: true },
  { id: "prajurit", label: "Veteran", x: 22, y: 24, colorClass: "bg-red-600", icon: "shield", isMainQuest: true },
  { id: "arsitek", label: "Arsitek", x: 35, y: 15, colorClass: "bg-amber-600", icon: "architecture", isMainQuest: true },
  { id: "dalang", label: "Dalang", x: 12, y: 6, colorClass: "bg-purple-600", icon: "theater_comedy", isMainQuest: true },
  { id: "syahbandar", label: "Syahbandar", x: 15, y: 6, colorClass: "bg-blue-600", icon: "sailing", isMainQuest: true },
  { id: "juru_mudi", label: "Dermaga", x: DERMAGA_BINTORO_POS.x, y: DERMAGA_BINTORO_POS.y, colorClass: "bg-sky-600", icon: "directions_boat" },
  { id: "kangchill", label: "Kang Chill", x: 6, y: 24, colorClass: "bg-emerald-600", icon: "self_improvement" },
  { id: "tikar", label: "Tikar Santai", x: 5, y: 24, colorClass: "bg-teal-600", icon: "weekend" },
  { id: "mancing", label: "Area Memancing", x: 14, y: 24, colorClass: "bg-cyan-600", icon: "phishing" },
  { id: "kakek_rawa", label: "Kakek Rawa", x: KAKEK_RAWA_POS.x, y: KAKEK_RAWA_POS.y, colorClass: "bg-[#556B2F]", icon: "nature_people" },
];

export const JEPARA_NPCS: MapNpcPin[] = [
  { id: "kembali_dermaga", label: "Dermaga", x: 18, y: 20, colorClass: "bg-sky-600", icon: "directions_boat" },
  { id: "pengukir_jepara", label: "Pengukir", x: 9, y: 6, colorClass: "bg-amber-700", icon: "handyman", isMainQuest: true },
];

export const TUBAN_NPCS: MapNpcPin[] = [
  { id: "kembali_dermaga", label: "Dermaga", x: 18, y: 20, colorClass: "bg-sky-600", icon: "directions_boat" },
  { id: "syahbandar_tuban", label: "Laksamana", x: 24, y: 6, colorClass: "bg-teal-700", icon: "explore", isMainQuest: true },
];

export const REGION_MAPS: Record<RegionId, RegionMapConfig> = {
  open_world: {
    id: "open_world",
    label: "Demak",
    subtitle: "Kadipaten Bintoro (Zona Aman)",
    grid: PETA_DEMAK,
    width: 50,
    height: 30,
    npcs: MAP_NPCS,
    dockPos: DERMAGA_BINTORO_POS,
  },
  jepara: {
    id: "jepara",
    label: "Jepara",
    subtitle: "Pelabuhan Ukir Kalinyamat",
    grid: PETA_JEPARA,
    width: 36,
    height: 24,
    npcs: JEPARA_NPCS,
    dockPos: { x: 18, y: 20 },
  },
  tuban: {
    id: "tuban",
    label: "Tuban",
    subtitle: "Bandar Rempah Pesisir Utara",
    grid: PETA_TUBAN,
    width: 36,
    height: 24,
    npcs: TUBAN_NPCS,
    dockPos: { x: 18, y: 20 },
  },
};

export const REGION_ENEMIES: Record<HarborDestination, EnemySpawn[]> = {
  jepara: [
    { id: "jp_raider_1", name: "Penyamun Pesisir", x: 13, y: 14, hp: 3, speed: 95, damage: 1, tint: "#b91c1c" },
    { id: "jp_raider_2", name: "Penyamun Pesisir", x: 23, y: 14, hp: 3, speed: 100, damage: 1, tint: "#b91c1c" },
    { id: "jp_raider_3", name: "Penjaga Selat", x: 24, y: 8, hp: 4, speed: 105, damage: 1, tint: "#9a3412" },
    { id: "jp_boss", name: "Kapten Bajak Jepara", x: 18, y: 9, hp: 8, speed: 112, damage: 1, isBoss: true, tint: "#7f1d1d" },
  ],
  tuban: [
    { id: "tb_raider_1", name: "Perompak Utara", x: 11, y: 14, hp: 3, speed: 102, damage: 1, tint: "#0f766e" },
    { id: "tb_raider_2", name: "Perompak Utara", x: 24, y: 13, hp: 4, speed: 105, damage: 1, tint: "#115e59" },
    { id: "tb_raider_3", name: "Begal Bandar", x: 14, y: 7, hp: 4, speed: 108, damage: 1, tint: "#991b1b" },
    { id: "tb_boss", name: "Kapten Perompak Tuban", x: 18, y: 8, hp: 9, speed: 118, damage: 1, isBoss: true, tint: "#581c87" },
  ],
};

export const NPC_QUIZ: Record<string, MultiQuestionDialog> = {
  mancing: {
    name: "Area Memancing",
    itemReward: "Ikan Bintoro",
    completedText: "Area memancing yang tenang di tepi aliran Sungai Bintoro.",
    questions: [],
  },
  kijaga: {
    name: "Ki Jaga",
    itemReward: "Izin Masuk",
    completedText:
      "Terima kasih telah membuktikan wawasanmu. Gerbang keraton terbuka untukmu, silahkan masuk ke Kadipaten Bintoro.",
    questions: [
      { q: "Berhenti! Sebutkan maksud kedatanganmu!", choices: ["Ingin Menjelajah", "Buat Rusuh"], correctIdx: 0, wrongReply: "Pergi kau pengacau!" },
      { q: "Buktikan wawasanmu. Siapakah pendiri Kesultanan Demak?", choices: ["Hayam Wuruk", "Raden Patah", "Gajah Mada"], correctIdx: 1, wrongReply: "Salah!" },
      { q: "Demak sebelumnya adalah bawahan dari kerajaan apa?", choices: ["Sunda", "Sriwijaya", "Majapahit"], correctIdx: 2, wrongReply: "Kurang membaca sejarah kau!" },
      { q: "Siapakah Walisongo yang merancang Masjid Agung Demak?", choices: ["Sunan Kalijaga", "Sunan Amangkurat", "P. Diponegoro"], correctIdx: 0, wrongReply: "Ngawur!" },
      { q: "Gelar Raden Patah adalah...", choices: ["Senapati Jimbun", "Raja Mataram", "Sultan Agung"], correctIdx: 0, wrongReply: "Salah nama gelar!" },
    ],
  },
  dalang: {
    name: "Sang Dalang",
    itemReward: "Kayu Jati",
    completedText: "Terima kasih telah menjawab kuisku. Aku sudah menyerahkan Kayu Jati padamu.",
    questions: [
      { q: "Kesenian apa yang diciptakan Sunan Kalijaga menggunakan kulit kerbau?", choices: ["Wayang Golek", "Wayang Kulit", "Ketoprak"], correctIdx: 1, wrongReply: "Kurang tepat, anak muda." },
      { q: "Tembang macapat dakwah Sunan Kalijaga adalah...", choices: ["Lir-ilir", "Gundul Pacul", "Pangkur"], correctIdx: 0, wrongReply: "Bukan itu." },
      { q: "Lakon wayang yang bernuansa Islam tentang syahadat disebut?", choices: ["Mahabharata", "Jamus Kalimasada", "Ramayana"], correctIdx: 1, wrongReply: "Salah." },
      { q: "Alat musik pukul yang digunakan sebagai media dakwah?", choices: ["Gamelan", "Angklung", "Sasando"], correctIdx: 0, wrongReply: "Belum benar." },
      { q: "Tujuan penciptaan wayang kulit adalah...", choices: ["Hiburan semata", "Media dakwah damai", "Alat pertempuran"], correctIdx: 1, wrongReply: "Tentu bukan!" },
    ],
  },
  prajurit: {
    name: "Veteran Malaka",
    itemReward: "Batu Karang",
    completedText: "Terima kasih! Kau pahlawan berwawasan luas! Batu Karang Fondasi sudah diserahkan.",
    extraDialogue: {
      label: "Bagaimana situasi pelabuhan?",
      text: "Kami terus bersiaga menjaga jalur perdagangan laut Nusantara. Walau Pangeran Sabrang Lor telah tiada, semangat persaudaraan bahari Kesultanan Demak tak akan surut dari sanubari kami!",
    },
    questions: [
      { q: "Siapakah julukan panglima kami yang gagah?", choices: ["Pangeran Sabrang Lor", "Ayam Jantan Timur", "Raja Mataram"], correctIdx: 0, wrongReply: "Lupa kau?" },
      { q: "Markas Portugis manakah yang pernah dihadapi armada Demak?", choices: ["Batavia", "Malaka", "Makassar"], correctIdx: 1, wrongReply: "Bukan di situ!" },
      { q: "Siapa nama asli Pangeran Sabrang Lor?", choices: ["Pati Unus", "Trenggana", "Raden Patah"], correctIdx: 0, wrongReply: "Salah nama!" },
      { q: "Pusaka tradisional khas Jawa?", choices: ["Tombak", "Keris", "Panah"], correctIdx: 1, wrongReply: "Kurang tepat." },
      { q: "Armada laut Demak dikenal kuat. Jenis kapal besar kita adalah?", choices: ["Pinisi", "Jung Jawa", "Galleon"], correctIdx: 1, wrongReply: "Bukan kapal itu!" },
    ],
  },
  syahbandar: {
    name: "Syahbandar",
    itemReward: "Dana Emas",
    completedText: "Terima kasih banyak. Perdagangan lancar! Dana Emas sudah kuberikan untuk modal.",
    questions: [
      { q: "Komoditas utama apa yang diperdagangkan pelabuhan kita?", choices: ["Gading", "Beras & Rempah", "Emas Hitam"], correctIdx: 1, wrongReply: "Bukan itu!" },
      { q: "Pejabat pengatur lalu lintas pelabuhan disebut?", choices: ["Patih", "Adipati", "Syahbandar"], correctIdx: 2, wrongReply: "Salah pangkat!" },
      { q: "Dari mana asal pala dan cengkeh yang sangat mahal?", choices: ["Maluku", "Sumatera", "Sunda"], correctIdx: 0, wrongReply: "Salah pulau!" },
      { q: "Mata uang logam Tiongkok yang dipakai transaksi?", choices: ["Dirham", "Kepeng/Bodon", "Real"], correctIdx: 1, wrongReply: "Itu mata uang asing lain." },
      { q: "Pelabuhan terpenting milik Demak saat itu?", choices: ["Jepara", "Batavia", "Banten"], correctIdx: 0, wrongReply: "Salah letak!" },
    ],
  },
  arsitek: {
    name: "Arsitek Masjid",
    itemReward: "Saka Tatal",
    completedText: "Terima kasih. Luar biasa! Saka Tatal terakhir kini berdiri kokoh.",
    questions: [
      { q: "Dikenal sebagai apakah tiang dari dahan sisa/kepingan kayu?", choices: ["Saka Guru", "Saka Tatal", "Mustaka"], correctIdx: 1, wrongReply: "Masa tidak tahu?" },
      { q: "Berapa jumlah Saka Guru di Masjid Agung Demak?", choices: ["2", "4", "8"], correctIdx: 1, wrongReply: "Salah hitung!" },
      { q: "Atap Masjid Demak melambangkan?", choices: ["Iman, Islam, Ihsan", "Langit, Bumi, Neraka", "Tiga Dewa"], correctIdx: 0, wrongReply: "Filosofimu salah!" },
      { q: "Siapa wali yang menyusun kepingan kayu menjadi Saka Tatal?", choices: ["Sunan Kudus", "Sunan Kalijaga", "Sunan Muria"], correctIdx: 1, wrongReply: "Bukan dia arsiteknya!" },
      { q: "Pintu utama masjid berukir disebut apa?", choices: ["Lawang Sewu", "Lawang Bledeg", "Gapura"], correctIdx: 1, wrongReply: "Salah nama pintu!" },
    ],
  },
  kangchill: {
    name: "Kang Chill",
    itemReward: "Es Teh Manis",
    completedText: "Pinggir sungai emang paling bener buat nurunin cortisol bang. Udah, tenang aja.",
    extraDialogue: {
      label: "Mode Low Cortisol",
      text: "TOGGLE_CORTISOL",
    },
    questions: [],
  },
  kakek_rawa: {
    name: "Kakek Rawa",
    itemReward: "Gelang Akar",
    completedText:
      "Terima kasih anak muda. Lahan basah ini dan gelang akar di tanganmu menjadi saksi bahwa kita tidak hanya membangun mahakarya dari kayu dan batu, tapi juga merawat alam yang menopangnya.",
    questions: [],
  },
  juru_mudi: {
    name: "Juru Mudi Bintoro",
    itemReward: "",
    completedText:
      "Perahu siap berlayar menuju Jepara dan Tuban. Pilih tujuanmu dari peta dermaga!",
    questions: [],
  },
  pengukir_jepara: {
    name: "Empu Ukir Jepara",
    itemReward: "Ukir Kalinyamat",
    completedText:
      "Syukurlah dermaga kembali tenang! Ukir Kalinyamat ini adalah tanda persaudaraan Jepara dan Demak.",
    questions: [
      {
        q: "Siapakah pemimpin perempuan tangguh Jepara yang melegenda di pesisir utara?",
        choices: ["Ratu Kalinyamat", "Tribhuwana", "Cut Nyak Dien"],
        correctIdx: 0,
        wrongReply: "Petunjuk: Namanya melekat pada kawasan Kalinyamat di Jepara.",
      },
      {
        q: "Pelabuhan Jepara dahulu tersohor sebagai pusat kerajinan apa?",
        choices: ["Tenun Ikat", "Ukiran Kayu Jati", "Keramik Porselen"],
        correctIdx: 1,
        wrongReply: "Petunjuk: Bahannya berasal dari hutan jati yang kokoh.",
      },
      {
        q: "Armada laut Jepara kerap membantu Demak mengamankan jalur mana?",
        choices: ["Selat Malaka", "Samudra Hindia", "Laut Banda"],
        correctIdx: 0,
        wrongReply: "Petunjuk: Jalur dagang barat yang dikuasai Portugis kala itu.",
      },
    ],
  },
  syahbandar_tuban: {
    name: "Syahbandar Tuban",
    itemReward: "Kompas Tuban",
    completedText:
      "Bandar Tuban kini kembali aman bagi kapal rempah! Bawalah Kompas Tuban sebagai pusaka bahari.",
    questions: [
      {
        q: "Tokoh Walisongo yang sangat erat dengan syiar Islam dan seni bonang di Tuban adalah...",
        choices: ["Sunan Muria", "Sunan Bonang", "Sunan Gunung Jati"],
        correctIdx: 1,
        wrongReply: "Petunjuk: Namanya sama dengan instrumen gamelan perunggu.",
      },
      {
        q: "Tuban pada masa Majapahit hingga Demak dikenal sebagai pelabuhan...",
        choices: ["Bandar Rempah & Niaga", "Pelabuhan Tambang Emas", "Pelabuhan Salju"],
        correctIdx: 0,
        wrongReply: "Petunjuk: Kapal asing datang mencari beras, lada, dan pala.",
      },
      {
        q: "Siapakah adipati legendaris Tuban yang dikenal berani membela rakyat?",
        choices: ["Ronggolawe", "Pangeran Diponegoro", "Sultan Agung"],
        correctIdx: 0,
        wrongReply: "Petunjuk: Namanya diabadikan sebagai simbol keberanian Tuban.",
      },
    ],
  },
};

export const INVENTORY_DETAILS: Record<string, { icon: string; name: string; desc: string }> = {
  "Kayu Jati": {
    icon: "🪵",
    name: "Jati",
    desc: "Kayu jati pilihan dari hutan Donoloyo. Seratnya padat dan kuat, digunakan sebagai soko guru (tiang penyangga utama) yang melambangkan kekokohan prinsip umat.",
  },
  "Batu Karang": {
    icon: "🪨",
    name: "Batu",
    desc: "Batu karang keras dari pesisir utara, disumbangkan oleh Veteran Malaka. Menjadi lambang keteguhan bahari Kesultanan Demak.",
  },
  "Dana Emas": {
    icon: "🪙",
    name: "Emas",
    desc: "Sumbangan pembangunan berupa koin emas dari para saudagar pelabuhan Demak. Melambangkan kemakmuran ekonomi pesisir Bintoro.",
  },
  "Saka Tatal": {
    icon: "🏛️",
    name: "Saka",
    desc: "Tiang masjid legendaris yang disusun dari serpihan tatal oleh Sunan Kalijaga. Melambangkan persatuan masyarakat Nusantara dalam ikatan harmoni.",
  },
  "Izin Masuk": {
    icon: "📜",
    name: "Izin",
    desc: "Surat jalan berstempel Kesultanan yang memberimu akses untuk menjelajahi dan berkontribusi di lingkungan Kadipaten Bintoro.",
  },
  "Surya Majapahit": {
    icon: "🌟",
    name: "Surya",
    desc: "Lambang kehormatan keraton bercorak matahari kembar. Simbol transisi historis bagaimana Kesultanan Demak mewarisi kebesaran Nusantara.",
  },
  "Es Teh Manis": {
    icon: "🍹",
    name: "Es Teh",
    desc: "Minuman penyegar jiwa dari teh pilihan dan gula pelabuhan. Ampuh meredakan dahaga serta menjaga suasana hati tetap tenang.",
  },
  "Ikan Bintoro": {
    icon: "🐟",
    name: "Ikan",
    desc: "Tangkapan segar dari aliran sungai Bintoro yang membelah kota. Simbol harmoni alam warga pesisir Demak.",
  },
  "Gelang Akar": {
    icon: "🎋",
    name: "Gelang",
    desc: "Anyaman sederhana dari akar mangrove pesisir Morodamak. Tanda kepedulianmu menjaga sabuk hijau hutan bakau dari abrasi laut.",
  },
  "Ukir Kalinyamat": {
    icon: "🪚",
    name: "Ukir",
    desc: "Panel ukiran kayu jati khas Jepara bertatah motif gelombang pesisir. Lambang ketekunan pengrajin dan semangat juang Ratu Kalinyamat.",
  },
  "Kompas Tuban": {
    icon: "🧭",
    name: "Kompas",
    desc: "Pedoman arah pelayaran kuningan dari bandar tua Tuban. Dipakai para nakhoda Nusantara menavigasi jalur rempah Laut Jawa.",
  },
};

export const LORE_ENTRIES: Record<string, LoreEntry> = {
  kijaga: {
    title: "Wali Songo & Sunan Kalijaga",
    unlockContent:
      "Sunan Kalijaga adalah salah satu Wali Songo yang berdakwah dengan memadukan ajaran Islam dan budaya lokal Jawa. Beliau dikenal menggunakan pendekatan kesenian, menciptakan karya luar biasa seperti Saka Tatal di Masjid Agung Demak, dan pertunjukan Wayang Kulit berlatar kisah Islami.",
    lockedContent:
      "Informasi mengenai tokoh ulama besar yang menyebarkan pengaruh Islam di Demak masih misterius. Bicaralah dengan Ki Jaga untuk memahaminya.",
    unlockNpcId: "kijaga",
    source: "Babad Tanah Jawi; 'Wali Songo: Rekonstruksi Sejarah yang Disingkirkan' oleh Agus Sunyoto.",
  },
  prajurit: {
    title: "Perjuangan Bintoro di Malaka",
    unlockContent:
      "Kesultanan Demak bukan sekadar pusat agama, tapi juga kerajaan maritim yang tangguh. Pati Unus (Pangeran Sabrang Lor) memimpin armada besar Demak untuk melindungi jalur perdagangan rempah-rempah Nusantara.",
    lockedContent:
      "Masa lalu maritim pesisir Demak belum terungkap. Temui Veteran Malaka di dekat jembatan untuk mengetahuinya.",
    unlockNpcId: "prajurit",
    source: "Suma Oriental karya Tomé Pires; Catatan Sejarah Kerajaan Islam di Jawa.",
  },
  arsitek: {
    title: "Masjid Agung Demak & Saka Tatal",
    unlockContent:
      "Masjid Agung Demak merupakan salah satu masjid tertua di Indonesia, dibangun oleh Raden Patah bersama Wali Songo. Empat tiang utama (Saka Guru) mencakup satu tiang unik bernama Saka Tatal yang disusun dari serpihan kayu jati.",
    lockedContent:
      "Catatan arsitektur bangunan suci di pusat Kadipaten Bintoro belum terbuka. Bantu Arsitek Masjid merakit Saka Tatal untuk memahaminya.",
    unlockNpcId: "arsitek",
    source: "'Sejarah Kebudayaan Islam Nusantara' - Kemenag RI; Babad Demak.",
  },
  dalang: {
    title: "Wayang Sebagai Media Dakwah",
    unlockContent:
      "Wali Songo tidak menghapuskan tradisi, melainkan menyempurnakannya. Wayang Kulit dimodifikasi dengan pesan-pesan moral dan tasawuf Islami, seperti kisah Jamus Kalimasada yang melambangkan Kalimat Syahadat.",
    lockedContent:
      "Kesenian lokal menyimpan rahasia dakwah yang damai. Carilah Sang Dalang di utara untuk membuka arsip sejarah ini.",
    unlockNpcId: "dalang",
    source: "'Wayang dan Dakwah Islam' dalam Jurnal Sejarah Nusantara.",
  },
  syahbandar: {
    title: "Jalur Sutra & Maritim Demak",
    unlockContent:
      "Pelabuhan Demak adalah titik strategis di Jalur Rempah Nusantara. Berbagai saudagar dari Arab, Gujarat, dan Tiongkok berlabuh di sini. Syahbandar mengatur perdagangan, bea cukai, dan keamanan pesisir.",
    lockedContent:
      "Perdagangan internasional di pesisir utara Jawa masih tertutup kabut. Temui Syahbandar untuk membuka wawasan ini.",
    unlockNpcId: "syahbandar",
    source: "'Jaringan Perdagangan dan Pelayaran Nusantara' oleh A.B. Lapian.",
  },
  mancing: {
    title: "Sungai Bintoro & Harmoni Pesisir",
    unlockContent:
      "Aliran sungai yang membelah Bintoro menjadi urat nadi kehidupan masyarakat Demak abad ke-15. Selain jalur transportasi perahu kecil dari pedalaman menuju pelabuhan, sungai ini menopang pangan harian masyarakat melalui tradisi memancing bersama.",
    lockedContent:
      "Kisah keseharian warga di tepian sungai belum terbuka. Cobalah memancing dengan tenang di Area Memancing.",
    unlockNpcId: "mancing",
    source: "Kajian Geografi Historis Pesisir Utara Jawa Tengah.",
  },
  kakek_rawa: {
    title: "Sabuk Hijau Bakau Morodamak",
    unlockContent:
      "Pesisir Demak sejak dahulu berupa tanah aluvial dan rawa-rawa payau. Hutan bakau (mangrove) berfungsi sebagai penahan ombak alami yang mencegah abrasi dan menjaga kelestarian permukiman pesisir dari pasang laut.",
    lockedContent:
      "Rahasia menjaga pesisir Bintoro dari terjangan ombak masih tersembunyi. Temui Kakek Rawa di tepi pantai tenggara untuk menanam bibit bakau.",
    unlockNpcId: "kakek_rawa",
    source: "Arsip Ekologi Pesisir Demak & Morodamak.",
  },
  jepara_quiz: {
    title: "Pelabuhan Jepara & Ratu Kalinyamat",
    unlockContent:
      "Jepara merupakan bandar penting sekaligus pusat galangan kapal dan seni ukir jati terbaik di Jawa. Di bawah kepemimpinan Ratu Kalinyamat, Jepara menjadi kekuatan maritim yang disegani di seluruh Selat Malaka.",
    lockedContent:
      "Kisah kejayaan bahari dan seni ukir Jepara masih terkunci. Berlayarlah dari Dermaga Bintoro dan temui Empu Ukir Jepara.",
    unlockNpcId: "jepara_quiz",
    source: "Suma Oriental & Catatan Sejarah Pesisir Utara Jawa Tengah.",
  },
  tuban_quiz: {
    title: "Bandar Tuban & Jalur Rempah",
    unlockContent:
      "Tuban adalah pelabuhan internasional tertua di pantai utara Jawa Timur, tempat bertemunya saudagar dari Gujarat, Arab, Tiongkok, dan Maluku. Di sini pula Sunan Bonang menyebarkan Islam secara damai lewat tembang dan gamelan.",
    lockedContent:
      "Catatan pelayaran rempah dari bandar tua Tuban belum terbuka. Berlayarlah menuju Tuban dan temui Syahbandar Tuban.",
    unlockNpcId: "tuban_quiz",
    source: "Sejarah Maritim Jawa Timur & Riwayat Walisongo.",
  },
};

export const TUTORIAL_STEPS = [
  {
    title: "Pergerakan",
    desc: "Gunakan tombol virtual di layar (D-PAD) atau tombol W, A, S, D pada keyboard untuk menggerakkan karaktermu di dunia Bintoro.",
    icon: "directions_run",
  },
  {
    title: "Interaksi & Mini-Game",
    desc: "Hampiri NPC, lalu tekan tombol Aksi (atau Spacebar) untuk berdialog, menjawab kuis, memancing, menanam bakau, atau merakit Saka Tatal.",
    icon: "touch_app",
  },
  {
    title: "Sapaan Cepat (Emote)",
    desc: "Tekan angka 1–5 atau klik bar emote di layar untuk mengirim salam melayang kepada pengembara lain secara real-time.",
    icon: "mood",
  },
  {
    title: "Misi & Peta",
    desc: "Ikuti penunjuk arah tujuan di sudut layar atau buka Peta Bintoro untuk menemukan lokasi tokoh sejarah dan area santai.",
    icon: "explore",
  },
  {
    title: "Inventori & Pustaka",
    desc: "Setiap pusaka tersimpan di Inventori dan membuka catatan sejarah asli di menu Sejarah. Selamat bertualang dengan tenang!",
    icon: "celebration",
  },
];

export const getPlayerLevelText = (inv: string[], comp: string[]) => {
  if (
    comp.includes("laksamana_pesisir") ||
    (inv.includes("Ukir Kalinyamat") && inv.includes("Kompas Tuban"))
  ) {
    return "Level 6: Laksamana Pesisir";
  }
  if (inv.includes("Surya Majapahit")) return "Level 5: Penjaga Peradaban";
  if (comp.includes("syahbandar")) return "Level 4: Saudagar Bijak";
  if (comp.includes("dalang")) return "Level 3: Pecinta Budaya";
  if (comp.includes("prajurit")) return "Level 2: Pembela Rakyat";
  if (comp.includes("kijaga") || inv.includes("Izin Masuk")) return "Level 1: Pengembara Muda";
  return "Level 0: Pendatang Baru";
};

export const getPlayerLevelColor = (inv: string[], comp: string[]) => {
  if (
    comp.includes("laksamana_pesisir") ||
    (inv.includes("Ukir Kalinyamat") && inv.includes("Kompas Tuban"))
  ) {
    return "text-sky-300 drop-shadow-[0_0_6px_rgba(56,189,248,0.75)]";
  }
  if (inv.includes("Surya Majapahit")) return "text-yellow-400 drop-shadow-[0_0_5px_rgba(250,204,21,0.8)]";
  if (comp.includes("syahbandar")) return "text-amber-300";
  if (comp.includes("dalang")) return "text-purple-400";
  if (comp.includes("prajurit")) return "text-red-400";
  if (comp.includes("kijaga") || inv.includes("Izin Masuk")) return "text-emerald-400";
  return "text-slate-400";
};

export interface QuestItem {
  id: string;
  title: string;
  desc: string;
  npc: string;
  completed: boolean;
}

export const buildQuests = (
  completedNpcs: string[],
  appState: AppScreenState,
  inventory: string[] = []
): QuestItem[] => {
  const isDemakCleared =
    inventory.includes("Surya Majapahit") || appState === "victory" || appState === "jepara" || appState === "tuban";
  return [
    {
      id: "kijaga",
      title: "Minta Izin Masuk",
      desc: "Temui Ki Jaga di gerbang untuk mendapatkan Izin Masuk.",
      npc: "Ki Jaga",
      completed:
        completedNpcs.includes("kijaga") ||
        appState === "open_world" ||
        appState === "jepara" ||
        appState === "tuban" ||
        appState === "victory",
    },
    {
      id: "prajurit",
      title: "Material: Batu Karang",
      desc: "Temui Veteran Malaka di dekat jembatan untuk mendapatkan Batu Karang.",
      npc: "Veteran Malaka",
      completed: completedNpcs.includes("prajurit"),
    },
    {
      id: "dalang",
      title: "Material: Kayu Jati",
      desc: "Jawab kuis Sang Dalang di utara untuk mendapatkan Kayu Jati pilihan.",
      npc: "Sang Dalang",
      completed: completedNpcs.includes("dalang"),
    },
    {
      id: "syahbandar",
      title: "Material: Dana Emas",
      desc: "Temui Syahbandar di dekat Dalang untuk mendapatkan Dana Emas.",
      npc: "Syahbandar",
      completed: completedNpcs.includes("syahbandar"),
    },
    {
      id: "arsitek",
      title: "Rakit Saka Tatal",
      desc: "Temui Arsitek Masjid di timur untuk menjawab kuis & merakit Saka Tatal.",
      npc: "Arsitek Masjid",
      completed: completedNpcs.includes("arsitek") || isDemakCleared,
    },
    {
      id: "juru_mudi",
      title: "Fase 2: Ekspedisi Jepara",
      desc: isDemakCleared
        ? "Berlayar dari Dermaga Bintoro ke Jepara & raih Ukir Kalinyamat."
        : "Terkunci: Selesaikan Masjid Agung Demak untuk membuka pelayaran.",
      npc: "Juru Mudi Bintoro",
      completed: completedNpcs.includes("jepara_quiz") || inventory.includes("Ukir Kalinyamat"),
    },
    {
      id: "tuban_exp",
      title: "Fase 2: Ekspedisi Tuban",
      desc: isDemakCleared
        ? "Berlayar menuju Tuban, hadapi Perompak & raih Kompas Tuban."
        : "Terkunci: Selesaikan Masjid Agung Demak untuk membuka pelayaran.",
      npc: "Syahbandar Tuban",
      completed: completedNpcs.includes("tuban_quiz") || inventory.includes("Kompas Tuban"),
    },
    {
      id: "kakek_rawa",
      title: "Sampingan: Tanam Bakau",
      desc: "Bantu Kakek Rawa di pesisir tenggara menanam 5 bibit bakau.",
      npc: "Kakek Rawa",
      completed: completedNpcs.includes("kakek_rawa"),
    },
    {
      id: "mancing",
      title: "Sampingan: Memancing",
      desc: "Bersantai di Area Memancing tepi sungai untuk menangkap Ikan Bintoro.",
      npc: "Area Memancing",
      completed: completedNpcs.includes("mancing"),
    },
  ];
};

export const formatPlayTime = (seconds?: number) => {
  if (!seconds || seconds <= 0) return "--:--:--";
  const clamped = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(clamped / 3600);
  const mins = Math.floor((clamped % 3600) / 60);
  const secs = clamped % 60;
  return [hrs, mins, secs].map((v) => String(v).padStart(2, "0")).join(":");
};

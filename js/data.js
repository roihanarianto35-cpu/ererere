/**
 * Data awal portofolio, proyek, dan artikel blog Roihan Jaya Arianto.
 * Seluruh data tersinkronisasi dengan penyimpanan permanen (localStorage, IndexedDB, & server).
 */

export const INITIAL_CV_DATA = {
  fullName: 'Roihan Jaya Arianto',
  headline: 'Full-Stack Software Developer · Mobile (Flutter) & UI/UX Designer',
  subHeadline:
    'Lulusan Manajemen Informatika Politeknik Negeri Jember (A.Md.Kom.) yang berfokus membangun aplikasi web dan mobile siap produksi dengan kode bersih, pengujian menyeluruh, dan desain antarmuka presisi.',
  location: 'Jember, Jawa Timur, Indonesia',
  email: 'roihanarianto35@gmail.com',
  phone: '+62 81259556172',
  website: 'github.com/rhanarnt',
  photoUrl: '/assets/aistudio/foto_bewarna_page-0001_4207ab35.jpg',
  availabilityText:
    'Tersedia untuk Full-Stack / Mobile Developer & UI/UX Engineer (On-site / Remote)',
  aboutBio:
    'Lulusan D3 Manajemen Informatika, Jurusan Teknologi Informasi, Politeknik Negeri Jember (IPK 3.45/4.00) dengan fokus keahlian pada Pengembangan Web (Web Development), Layanan Backend, integrasi API, dan manajemen basis data (MySQL dan SQLite). Berpengalaman dalam pengembangan, pemeliharaan (maintenance), dan pembaruan aplikasi web (seperti JTIMerch), serta penyusunan buku panduan (manual book) dan dokumentasi teknis aplikasi selama masa magang di PT Pasopati Putra Nusantara. Terbiasa merancang sistem secara menyeluruh mulai dari penyusunan PRD, pengembangan Backend/Frontend, hingga integrasi Machine Learning dan pemanfaatan perangkat AI untuk mempercepat pengembangan perangkat lunak. Teliti, analitis, kolaboratif dalam tim, dan memiliki kemampuan pemecahan masalah (problem-solving) yang kuat untuk menghadirkan solusi sistem yang andal sesuai kebutuhan bisnis perusahaan.',
  philosophyQuote:
    'Perangkat lunak yang baik lahir dari perpaduan kode yang bersih, pengujian akar masalah yang teliti, serta komunikasi tim yang jernih.',
  keyMetrics: [
    {
      value: '3.45/4.00',
      label: 'IPK Manajemen Informatika',
      context: 'Politeknik Negeri Jember (Diploma III / A.Md.Kom. · 2023–2026)',
    },
    {
      value: '3.5/4.0',
      label: 'Nilai Tugas Akhir (Thesis)',
      context: 'Prediksi stok bahan kue berbasis Flutter, Flask & Random Forest',
    },
    {
      value: '5–10 Bug',
      label: 'Resolusi Defek & Functional Testing',
      context:
        'Pengujian fungsional, API & pengembangan Web JTIMerch, Web CDC & NCHmerdeka',
    },
    {
      value: '280+ Aset',
      label: 'Dokumentasi & Instruktur Pelatihan',
      context:
        'Instruktur & dokumentasi pelatihan guru SD Dukuhmencek 03 serta 280+ aset HUT Babinkum TNI',
    },
  ],
  experiences: [
    {
      id: 'exp-pasopati',
      period: 'Agu 2025 — Des 2025',
      role: 'Software Engineer Intern',
      organization:
        'PT Pasopati Putra Nusantara (via TEFA JTI Innovation, Politeknik Negeri Jember)',
      location: 'Jakarta / Jember, Indonesia',
      type: 'Internship (PKL)',
      highlights: [
        'Pengembangan & Pengujian Web JTIMerch: Terlibat langsung dalam perancangan basis data, pengembangan antarmuka UI/UX, serta berkolaborasi langsung dalam rapat koordinasi bersama klien untuk merumuskan kebutuhan sistem selama 2 minggu. Bertanggung jawab dalam pengujian fungsionalitas (functional testing) dan identifikasi/pelaporan bug.',
        'Pengembangan Web CDC: Berpartisipasi dalam fase pengembangan platform web Career Development Center (CDC) sesuai dengan spesifikasi dan kebutuhan klien JTI Innovation.',
        'Instruktur & Dokumentasi Pelatihan: Bertindak sebagai panitia pelaksana, instruktur teknis, dan tim dokumentasi dalam program pelatihan guru SD Dukuhmencek 03 di Sukorambi, Jember, untuk mendukung peningkatan kompetensi digital tenaga pendidik.',
        'Pengembangan & QA NCHmerdeka: Mengembangkan fitur aplikasi web berbasis mobile untuk proyek Pemerintah Kabupaten Jember (SMP Islam), merancang UI/UX Figma (1440 x 900 px & 360 x 800 px), mengelola DBMS (MySQL, PostgreSQL, SQLite), serta memperbaiki 5–10 bug per anggota melalui pengujian manual, fungsional, API, dan root cause analysis.',
      ],
    },
    {
      id: 'exp-babinkum',
      period: 'Okt 2024 — Nov 2024',
      role: 'Volunteer, Divisi Videografi & Fotografi',
      organization: 'Panitia Acara HUT Babinkum TNI',
      location: 'Surabaya – Sidoarjo, Indonesia',
      type: 'Kepanitiaan & Media Kreatif',
      highlights: [
        'Mendokumentasikan jalannya acara melalui fotografi dan videografi sebagai anggota divisi media, menghasilkan 250 aset foto dan 30 aset video berkualitas tinggi.',
        'Menyunting video rekapitulasi acara berdurasi 15 menit yang ditayangkan di hadapan 100+ penonton melalui koordinasi erat bersama tim acara.',
      ],
    },
  ],
  education: [
    {
      id: 'edu-polije',
      period: 'Agu 2023 — 2026',
      degree:
        'Ahli Madya Komputer (Diploma III / A.Md.Kom.) — Manajemen Informatika',
      institution: 'Politeknik Negeri Jember (Jurusan Teknologi Informasi)',
      location: 'Jember, Jawa Timur, Indonesia',
      gpaOrHonor: 'IPK: 3.45 / 4.00',
      focus:
        'Mata Kuliah Relevan: Pemrograman Web dan Mobile, Basis Data, Algoritma Pemrograman, Sistem Informasi, Data Mining.',
    },
  ],
  skills: [
    {
      group: 'Pemrograman & Pengembangan',
      items: [
        'JavaScript / TypeScript',
        'Laravel (PHP)',
        'Node.js',
        'Flutter (Dart)',
        'Python (Flask)',
        'Web & Mobile Development',
        'Debugging & Software Testing',
      ],
    },
    {
      group: 'API & Basis Data (DBMS)',
      items: [
        'MySQL',
        'PostgreSQL',
        'SQLite',
        'RESTful API Integration',
        'Database Management',
        'Data Mining (Random Forest & Regresi Linier)',
      ],
    },
    {
      group: 'UI/UX, Desain & Perkakas',
      items: [
        'Figma (Wireframe & Prototipe 1440x900 & 360x800)',
        'Canva',
        'Visual Studio Code',
        'Git & GitHub',
        'AI Coding Tools',
        'Microsoft Word & PowerPoint',
      ],
    },
    {
      group: 'Keahlian Pendukung & Bahasa',
      items: [
        'Instruktur Teknis & Dokumentasi Pelatihan',
        'Fotografi & Videografi',
        'Public Speaking',
        'Problem Solving & Critical Thinking',
        'Kolaborasi Klien & Tim',
        'Bahasa Indonesia (Native)',
        'Bahasa Inggris (Beginner)',
      ],
    },
  ],
  certifications: [
    {
      id: 'cert-lsp-polije',
      year: '2026',
      category: 'Sertifikasi Profesi',
      title: 'Junior Mobile Programmer (Pemrogram Mobil Pratama)',
      issuer: 'BNSP · LSP Politeknik Negeri Jember (LSP POLIJE)',
      credentialCode:
        'No. Reg TIK 496 00321 2026 · No. 62012 2512 5 14890 2026',
      imageUrl: '/assets/aistudio/sertifikasi_LPK_8a576937.jpeg',
    },
    {
      id: 'cert-luarsekolah',
      year: '2024',
      category: 'Pelatihan & Kursus',
      title: 'Secure Programming untuk Full-Stack Engineer',
      issuer: 'luarsekolah',
      credentialCode:
        'No. 113/sert-of-ls02/Juli-2024 · Pelatihan 9 Jam 5 Menit',
      imageUrl: '/assets/aistudio/SRTF_CYBERSCRTY_page-0001_b99010a1.jpg',
    },
    {
      id: 'cert-geti',
      year: '2024',
      category: 'Pelatihan & Kursus',
      title:
        'Merancang Desain UI/UX Aplikasi Mobile (Designing Mobile Application UI/UX)',
      issuer: 'LPK GeTI Incubator',
      credentialCode:
        'No. A.518954/PKPK/GETI/VI/2024 · Lulus Predikat "SANGAT BAIK"',
      imageUrl:
        '/assets/aistudio/Sertifikat-Roihan_jaya_arianto__1__page-0001_562518ec.jpg',
    },
  ],
  socials: [
    {
      id: 'soc-github',
      platform: 'GitHub',
      handle: 'github.com/rhanarnt',
      url: 'https://github.com/rhanarnt',
      description:
        'Repositori kode sumber proyek Tugas Akhir (BKprojectTA), eksperimen full-stack, dan mobile Flutter.',
    },
    {
      id: 'soc-linkedin',
      platform: 'LinkedIn',
      handle: 'in/roihan-jaya-arianto-2453b0357',
      url: 'https://www.linkedin.com/in/roihan-jaya-arianto-2453b0357/',
      description:
        'Profil profesional resmi, rekam jejak magang TEFA JTI Innovation, dan jejaring karier.',
    },
    {
      id: 'soc-whatsapp',
      platform: 'WhatsApp / Telepon',
      handle: '+62 81259556172',
      url: 'https://wa.me/6281259556172',
      description:
        'Saluran komunikasi cepat untuk undangan wawancara kerja dan diskusi proyek pengembangan.',
    },
    {
      id: 'soc-instagram',
      platform: 'Instagram & Media',
      handle: '@rhnarnt',
      url: 'https://www.instagram.com/rhnarnt?vrfl=MXZtemd2MnFxZ2txeg%3D%3D&utm_source=qr',
      description:
        'Karya fotografi, videografi dokumentasi, dan keseharian teknologi di Jember.',
    },
  ],
};

export const INITIAL_PROJECTS = [
  {
    id: 'proj-bkproject-ta',
    indexNumber: '01',
    title:
      'Aplikasi Mobile Prediksi Permintaan Stok Bahan Kue (Toko Bahan Kue Sulastri)',
    subtitle:
      'Sistem manajemen inventaris otomatis dengan peramalan stok berbasis Random Forest & Linear Regression.',
    category: 'Mobile & AI Forecasting',
    year: '2026',
    role: 'Full-Stack Mobile & ML Developer (Tugas Akhir)',
    clientOrContext:
      'Toko Bahan Kue Sulastri · Tugas Akhir Politeknik Negeri Jember',
    featured: true,
    summary:
      'Aplikasi mobile manajemen inventaris otomatis yang mengintegrasikan Flutter, backend API Flask (Python), dan basis data MySQL untuk memprediksi kebutuhan pengadaan stok bahan kue serta mencegah risiko overstock maupun understock.',
    challenge:
      'Toko Bahan Kue Sulastri sering mengalami kelebihan stok bahan yang mudah kedaluwarsa (overstock) maupun kekurangan bahan baku utama saat permintaan memuncak (understock) akibat pencatatan dan estimasi pengadaan yang masih manual.',
    solution:
      'Membangun aplikasi mobile Flutter terintegrasi backend Flask dan MySQL dengan fitur pengurangan stok otomatis, analitik stok kritis, serta evaluasi komparatif model Machine Learning Random Forest terhadap Linear Regression menggunakan metrik R², MAE, dan RMSE.',
    impactMetrics: [
      'Meraih nilai Tugas Akhir (Final Thesis Grade) 3.5 / 4.0 di Politeknik Negeri Jember',
      'Evaluasi terukur akurasi model menggunakan metrik R², MAE, dan RMSE pada data transaksi riil',
      'Otomasi pengurangan stok dan peringatan dini stok kritis untuk optimasi keputusan belanja',
    ],
    techStack: [
      'Flutter',
      'Flask (Python)',
      'MySQL',
      'Random Forest',
      'Linear Regression',
      'REST API',
    ],
    liveUrl: 'https://github.com/rhanarnt/BKprojectTA',
    repoUrl: 'https://github.com/rhanarnt/BKprojectTA',
    visualTheme: 'forecasting',
  },
  {
    id: 'proj-jtimerch-cdc',
    indexNumber: '02',
    title:
      'Pengembangan & Pengujian Web JTIMerch & Platform Web CDC (JTI Innovation)',
    subtitle:
      'Perancangan basis data, UI/UX, kolaborasi klien, functional testing Web JTIMerch, serta pengembangan Career Development Center (CDC).',
    category: 'Full-Stack Web',
    year: '2025',
    role: 'Software Engineer Intern',
    clientOrContext: 'TEFA JTI Innovation & PT Pasopati Putra Nusantara',
    featured: true,
    summary:
      'Terlibat langsung dalam perancangan basis data, pengembangan antarmuka UI/UX, dan rapat koordinasi klien selama 2 minggu untuk merumuskan kebutuhan sistem Web JTIMerch beserta functional testing & pelaporan bug, serta berpartisipasi dalam pengembangan platform web Career Development Center (CDC) sesuai spesifikasi klien JTI Innovation.',
    challenge:
      'Menyelaraskan kebutuhan sistem secara langsung bersama klien dalam waktu 2 minggu untuk Web JTIMerch dan platform Career Development Center (CDC), sekaligus memastikan seluruh fungsionalitas berjalan bebas bug sebelum rilis.',
    solution:
      'Merancang struktur basis data relasional dan antarmuka UI/UX yang responsif, mengimplementasikan fitur platform Web CDC sesuai spesifikasi klien JTI Innovation, serta menjalankan pengujian fungsionalitas (functional testing) dan identifikasi/pelaporan bug secara sistematis.',
    impactMetrics: [
      'Merumuskan kebutuhan sistem bersama klien melalui rapat koordinasi intensif selama 2 minggu',
      'Menjalankan functional testing menyeluruh serta identifikasi dan pelaporan bug pada Web JTIMerch',
      'Mengembangkan modul platform web Career Development Center (CDC) sesuai spesifikasi klien JTI Innovation',
    ],
    techStack: [
      'Laravel',
      'JavaScript',
      'MySQL',
      'PostgreSQL',
      'Figma UI/UX',
      'Functional Testing',
    ],
    liveUrl: 'https://github.com/rhanarnt',
    repoUrl: 'https://github.com/rhanarnt',
    visualTheme: 'gov-webapp',
  },
  {
    id: 'proj-nchmerdeka',
    indexNumber: '03',
    title: 'NCHmerdeka — Aplikasi Web Mobile Layanan Pendidikan SMP Islam',
    subtitle:
      'Pengembangan modul front-end & back-end serta pengujian kualitas (QA) untuk proyek Pemerintah Kabupaten Jember.',
    category: 'Full-Stack Web',
    year: '2025',
    role: 'Software Engineer Intern',
    clientOrContext:
      'PT Pasopati Putra Nusantara · Pemkab Jember (TEFA JTI Innovation)',
    featured: false,
    summary:
      'Pengembangan fitur aplikasi web berbasis mobile NCHmerdeka yang melayani operasional akademik SMP Islam di Kabupaten Jember, mencakup implementasi modul antarmuka, backend, manajemen database, hingga validasi bug.',
    challenge:
      'Kebutuhan akan sistem informasi sekolah yang dapat diakses dengan lancar melalui perangkat seluler maupun desktop oleh pengguna sekolah dengan tingkat literasi digital yang beragam serta bebas dari bug berulang.',
    solution:
      'Mengimplementasikan modul front-end dan back-end, merancang prototipe Figma pada resolusi 1440x900 px dan 360x800 px, mengelola DBMS (MySQL/PostgreSQL/SQLite), serta menjalankan pengujian fungsional & API untuk menyelesaikan 5–10 bug per siklus fitur.',
    impactMetrics: [
      'Menyelesaikan rata-rata 5–10 bug per anggota melalui root cause analysis yang sistematis',
      'Desain responsif tervalidasi pada layar desktop (1440x900) dan mobile (360x800)',
      'Penyampaian milestone tepat jadwal melalui kolaborasi mingguan bersama 5 anggota tim',
    ],
    techStack: [
      'Laravel',
      'JavaScript',
      'MySQL',
      'PostgreSQL',
      'SQLite',
      'Figma',
    ],
    liveUrl: 'https://github.com/rhanarnt',
    repoUrl: 'https://github.com/rhanarnt',
    visualTheme: 'gov-webapp',
  },
  {
    id: 'proj-pelatihan-sukorambi',
    indexNumber: '04',
    title:
      'Instruktur Teknis & Dokumentasi Pelatihan Kompetensi Digital Guru SD Dukuhmencek 03',
    subtitle:
      'Panitia pelaksana, instruktur teknis, dan tim dokumentasi peningkatan kompetensi digital tenaga pendidik di SD Dukuhmencek 03, Sukorambi, Jember.',
    category: 'Media & Videografi',
    year: '2025',
    role: 'Panitia Pelaksana, Instruktur Teknis & Tim Dokumentasi',
    clientOrContext:
      'Program Pengabdian & Pelatihan Guru SD Dukuhmencek 03 · Sukorambi, Jember (PKM TEFA JTI Innovation 2025)',
    featured: false,
    summary:
      'Bertindak sebagai panitia pelaksana, instruktur teknis, dan tim dokumentasi dalam program pelatihan guru SD Dukuhmencek 03 di Sukorambi, Jember (Pengembangan Media Pembelajaran Scratch & IoT for Edutrainers), untuk mendukung peningkatan kompetensi digital tenaga pendidik.',
    challenge:
      'Mendampingi para guru SD Dukuhmencek 03 dengan latar belakang penguasaan perangkat digital yang beragam agar dapat mempraktikkan materi media pembelajaran Scratch dan Internet of Things (IoT) secara langsung sekaligus mendokumentasikan seluruh rangkaian kegiatan.',
    solution:
      'Menyusun alur pelaksanaan pelatihan yang interaktif pada 8–9 Agustus 2025, memberikan pendampingan instruksional teknis langkah demi langkah kepada peserta guru SD Dukuhmencek 03, serta mengelola dokumentasi visual Live Report PKM TEFA 2025 secara lengkap.',
    impactMetrics: [
      'Berperan aktif dalam 3 fungsi utama: panitia pelaksana, instruktur teknis, dan tim dokumentasi pada 8–9 Agustus 2025',
      'Mendukung peningkatan literasi dan kompetensi digital guru SD Dukuhmencek 03 (Media Pembelajaran Scratch & IoT for Edutrainers)',
      'Dokumentasi kegiatan Live Report PKM TEFA 2025 terarsip rapi untuk laporan penyelenggaraan dan publikasi',
    ],
    techStack: [
      'Technical Instruction',
      'Event Management',
      'Photography & Videography',
      'Digital Literacy',
    ],
    liveUrl: 'https://www.linkedin.com/in/roihan-jaya-arianto-2453b0357/',
    repoUrl: 'https://www.linkedin.com/in/roihan-jaya-arianto-2453b0357/',
    visualTheme: 'media-production',
    images: [
      {
        url: '/assets/aistudio/image_220f4d4b.png',
        caption:
          'Pengembangan Perangkat Media Pembelajaran Scratch Untuk Meningkatkan Efisiensi Proses Pembelajaran — SD Dukuhmencek 03',
        date: '8 Agustus 2025',
      },
      {
        url: '/assets/aistudio/image_f299a736.png',
        caption:
          'Internet of Things for Edutrainers: Mendorong Inovasi Pendidikan di Era Society 5.0 — SD Dukuhmencek 03',
        date: '9 Agustus 2025',
      },
    ],
  },
  {
    id: 'proj-uiux-design-suite',
    indexNumber: '05',
    title:
      'Sistem Desain UI/UX & Prototipe Multi-Layar (Web 1440×900 & Mobile 360×800)',
    subtitle:
      'Perancangan alur pengguna (user flows), wireframe, dan komponen interaktif Figma untuk aplikasi publik & niaga.',
    category: 'UI/UX & Prototyping',
    year: '2025',
    role: 'UI/UX Designer',
    clientOrContext: 'TEFA JTI Innovation & LPK GeTI Incubator Portfolio',
    featured: false,
    summary:
      'Kumpulan studi kasus perancangan antarmuka aplikasi web dan mobile di Figma yang menerjemahkan kebutuhan fungsional bisnis menjadi wireframe terstruktur dan prototipe interaktif siap uji.',
    challenge:
      'Menjembatani kesenjangan antara dokumen kebutuhan fitur teknis dengan pengalaman pengguna yang intuitif di layar ponsel berukuran ringkas (360x800 px) maupun monitor meja (1440x900 px).',
    solution:
      'Menyusun pemetaan user flow yang jelas, sistem grid responsif, dan prototipe interaktif di Figma sehingga tim developer dapat mengimplementasikan antarmuka tanpa ambiguitas desain.',
    impactMetrics: [
      'Standarisasi komponen layar 1440×900 px (Desktop) dan 360×800 px (Mobile)',
      'Mempercepat proses handoff desain ke implementasi front-end selama masa PKL',
      'Berlandaskan sertifikasi Designing Mobile Application UI/UX (LPK GeTI Incubator)',
    ],
    techStack: [
      'Figma',
      'UI/UX Design',
      'Wireframing',
      'Interactive Prototyping',
      'Design Tokens',
    ],
    liveUrl: 'https://www.linkedin.com/in/roihan-jaya-arianto-2453b0357/',
    repoUrl: 'https://github.com/rhanarnt',
    visualTheme: 'uiux-figma',
  },
  {
    id: 'proj-secure-fullstack-kit',
    indexNumber: '06',
    title: 'Secure Full-Stack API & QA Testing Workbench',
    subtitle:
      'Implementasi standar keamanan aplikasi web, validasi input berlapis, dan skenario pengujian REST API.',
    category: 'Full-Stack Web',
    year: '2025',
    role: 'Full-Stack Developer',
    clientOrContext:
      'Proyek Mandiri · Sertifikasi Secure Programming (luarsekolah)',
    featured: false,
    summary:
      'Proyek rujukan arsitektur web full-stack menggunakan Node.js/TypeScript dan Laravel yang menerapkan perlindungan terhadap kerentanan umum serta daftar periksa pengujian fungsional API.',
    challenge:
      'Banyak aplikasi skala menengah rentan terhadap input tidak tervalidasi dan regresi bug ketika fitur baru ditambahkan tanpa pengujian API yang terstruktur.',
    solution:
      'Menerapkan sanitasi kueri database parameterisasi, autentikasi sesi yang aman, serta dokumentasi skenario pengujian manual, fungsional, dan endpoint REST API.',
    impactMetrics: [
      'Menerapkan prinsip Secure Programming for Full-Stack Engineers',
      'Integrasi pengujian skema database relasional (MySQL & PostgreSQL)',
      'Dokumentasi alur debugging dan pelacakan akar masalah (Root Cause Analysis)',
    ],
    techStack: [
      'TypeScript',
      'Node.js',
      'Laravel',
      'REST API',
      'PostgreSQL',
      'Software Testing',
    ],
    liveUrl: 'https://github.com/rhanarnt',
    repoUrl: 'https://github.com/rhanarnt',
    visualTheme: 'security-api',
  },
  {
    id: 'proj-media-babinkum',
    indexNumber: '07',
    title:
      'Produksi Dokumentasi Visual & Film Rekapitulasi HUT Babinkum TNI',
    subtitle:
      'Manajemen produksi 250 aset fotografi, 30 aset video, dan penyuntingan dokumenter acara berdurasi 15 menit.',
    category: 'Media & Videografi',
    year: '2024',
    role: 'Videographer, Photographer & Video Editor',
    clientOrContext: 'Panitia HUT Babinkum TNI · Surabaya – Sidoarjo',
    featured: false,
    summary:
      'Proyek dokumentasi visual skala kepanitiaan resmi di Surabaya–Sidoarjo yang mencakup pengambilan gambar lapangan, kurasi aset media, hingga pascaproduksi video rekapitulasi utama.',
    challenge:
      'Mengabadikan seluruh momen kunci rangkaian acara secara lengkap dan menyunting ratusan rekaman mentah menjadi satu video rekapitulasi berdurasi 15 menit dengan tenggat waktu ketat.',
    solution:
      'Mengatur alur kerja pengarsipan media di lapangan bersama tim divisi dokumentasi serta melakukan penyuntingan naratif, penyesuaian warna, dan tata suara.',
    impactMetrics: [
      'Menghasilkan 250 foto dokumentasi terkurasi dan 30 klip video produksi',
      'Video rekapitulasi berdurasi 15 menit ditayangkan di hadapan 100+ penonton',
      'Koordinasi lintas divisi yang solid sepanjang Oktober – November 2024',
    ],
    techStack: [
      'Videography',
      'Photography',
      'Video Editing',
      'Visual Storytelling',
      'Media Management',
    ],
    liveUrl: 'https://www.linkedin.com/in/roihan-jaya-arianto-2453b0357/',
    repoUrl: 'https://www.linkedin.com/in/roihan-jaya-arianto-2453b0357/',
    visualTheme: 'media-production',
  },
];

export const INITIAL_BLOG_POSTS = [
  {
    id: 'blog-1',
    title:
      'Membandingkan Random Forest dan Regresi Linier untuk Prediksi Stok Bahan Kue dengan Flutter & Flask',
    slug: 'random-forest-vs-regresi-linier-prediksi-stok-flutter-flask',
    category: 'Data Mining & AI',
    publishedAt: '24 Oktober 2026',
    readTimeMinutes: 5,
    featured: true,
    excerpt:
      'Catatan dari pengerjaan Tugas Akhir di Toko Bahan Kue Sulastri: bagaimana menggabungkan aplikasi mobile Flutter dengan mesin prediksi Python Flask untuk mencegah overstock dan understock.',
    content: [
      'Dalam pengelolaan toko bahan kue seperti Toko Bahan Kue Sulastri, tantangan terbesar pemilik usaha adalah menentukan jumlah pembelian barang untuk periode berikutnya. Bahan kue memiliki masa simpan terbatas, sementara permintaan pelanggan sering melonjak tajam menjelang musim hari raya atau akhir pekan.',
      'Pada penelitian Tugas Akhir saya di Politeknik Negeri Jember (BKprojectTA), saya merancang sistem inventaris mobile berbasis Flutter yang terhubung ke server Flask dan database MySQL. Selain mencatat pengurangan stok otomatis, sistem ini menjalankan modul peramalan permintaan (demand forecasting).',
      'Kami membandingkan dua algoritma utama: Linear Regression yang unggul dalam menangkap tren linier sederhana, serta Random Forest yang mampu menangani pola fluktuasi non-linier dari banyak variabel historis. Evaluasi dilakukan secara objektif menggunakan metrik R² (koefisien determinasi), MAE (Mean Absolute Error), dan RMSE (Root Mean Square Error).',
      'Pelajaran paling berharga dari proyek ini adalah bahwa model statistik terbaik sekalipun baru memberikan manfaat nyata apabila disajikan dalam antarmuka mobile yang mudah dipahami oleh pemilik toko sehari-hari—seperti indikator stok kritis yang jelas dan rekomendasi jumlah belanja yang langsung dapat dieksekusi.',
    ],
  },
  {
    id: 'blog-2',
    title:
      'Kolaborasi Klien, Functional Testing & Pengembangan Web: Catatan Magang di JTI Innovation & Pasopati',
    slug: 'seni-debugging-root-cause-analysis-magang-tefa-jti',
    category: 'Rekayasa Perangkat Lunak',
    publishedAt: '10 Oktober 2026',
    readTimeMinutes: 4,
    featured: false,
    excerpt:
      'Pengalaman merancang basis data dan menguji Web JTIMerch, mengembangkan platform Web CDC, membangun NCHmerdeka, hingga menjadi instruktur pelatihan guru SD Dukuhmencek 03 di Sukorambi, Jember.',
    content: [
      'Selama menjalani program magang (PKL) melalui TEFA JTI Innovation Politeknik Negeri Jember bersama PT Pasopati Putra Nusantara, saya berkesempatan menangani berbagai proyek nyata mulai dari pengembangan sistem informasi hingga pemberdayaan masyarakat.',
      'Pada proyek Web JTIMerch, saya terlibat langsung dalam perancangan basis data, pengembangan antarmuka UI/UX, serta berkolaborasi dalam rapat koordinasi bersama klien selama 2 minggu untuk merumuskan kebutuhan sistem. Saya juga bertanggung jawab dalam pengujian fungsionalitas (functional testing) dan identifikasi/pelaporan bug.',
      'Selain itu, saya berpartisipasi dalam fase pengembangan platform web Career Development Center (CDC) sesuai spesifikasi klien JTI Innovation, serta mengembangkan dan menguji fitur NCHmerdeka untuk layanan SMP Islam di Kabupaten Jember.',
      'Di luar pengembangan perangkat lunak di balik layar, saya juga bertindak sebagai panitia pelaksana, instruktur teknis, dan tim dokumentasi dalam program pelatihan guru SD Dukuhmencek 03 di Sukorambi, Jember, guna mendukung peningkatan kompetensi digital tenaga pendidik.',
    ],
  },
  {
    id: 'blog-3',
    title:
      'Merancang UI/UX untuk Dua Dunia: Dari Kanvas Desktop 1440×900 ke Layar Mobile 360×800 di Figma',
    slug: 'merancang-ui-ux-desktop-1440x900-mobile-360x800-figma',
    category: 'UI/UX & Desain',
    publishedAt: '22 September 2026',
    readTimeMinutes: 4,
    featured: false,
    excerpt:
      'Bagaimana menerjemahkan kebutuhan fitur aplikasi yang kompleks menjadi alur pengguna (user flow) dan wireframe yang tetap lega baik di monitor kerja maupun di genggaman ponsel.',
    content: [
      'Salah satu tantangan menarik saat merancang antarmuka untuk aplikasi web berbasis mobile adalah menjaga konsistensi fungsi di antara dua ukuran layar yang sangat berbeda: layar desktop standar (1440 × 900 piksel) dan layar ponsel kompak (360 × 800 piksel).',
      'Saat mengerjakan wireframe dan prototipe interaktif di Figma, saya selalu memulai dari penyusunan alur pengguna (user flow) terlebih dahulu. Sebelum memikirkan warna, kita harus memastikan berapa langkah ketukan yang dibutuhkan pengguna untuk menyelesaikan satu tugas utama.',
      'Pada layar 360 × 800 piksel, ruang vertikal dan keterjangkauan ibu jari menjadi prioritas utama. Sebaliknya, pada layar 1440 × 900 piksel, kita dapat memanfaatkan tata letak multi-kolom agar pengguna dapat membandingkan daftar data dan detail informasi secara berdampingan tanpa berpindah halaman.',
      'Dengan mendokumentasikan kedua ukuran layar ini sejak tahap prototipe di Figma, proses implementasi kode front-end menjadi jauh lebih cepat dan minim revisi tata letak.',
    ],
  },
  {
    id: 'blog-4',
    title:
      'Pentingnya Secure Programming Sejak Hari Pertama Membangun Aplikasi Full-Stack',
    slug: 'pentingnya-secure-programming-aplikasi-full-stack',
    category: 'Catatan Karier',
    publishedAt: '05 September 2026',
    readTimeMinutes: 3,
    featured: false,
    excerpt:
      'Refleksi dari pelatihan Secure Programming for Full-Stack Engineers tentang cara menjaga integritas basis data dan melindungi pengguna melalui kebiasaan penulisan kode yang aman.',
    content: [
      'Keamanan aplikasi sering kali dianggap sebagai tahap akhir yang baru dipikirkan menjelang aplikasi diluncurkan. Padahal, sebagian besar celah keamanan justru berawal dari keputusan-keputusan kecil saat kita menulis baris kode pertama.',
      'Melalui pelatihan Secure Programming for Full-Stack Engineers, saya semakin memahami pentingnya memvalidasi seluruh input di sisi klien maupun server, menggunakan prepared statements pada kueri MySQL/PostgreSQL, serta memastikan pesan galat (error message) tidak membocorkan struktur internal basis data.',
      'Bagi seorang fresh graduate yang ingin berkontribusi di lingkungan industri nyata, memadukan kemampuan membangun fitur (full-stack development), ketelitian pengujian (software testing), dan kesadaran keamanan (secure coding) adalah fondasi yang tidak tergantikan.',
    ],
  },
];

export const PROJECT_CATEGORIES = [
  'Semua',
  'Mobile & AI Forecasting',
  'Full-Stack Web',
  'UI/UX & Prototyping',
  'Media & Videografi',
];

export const BLOG_CATEGORIES = [
  'Semua',
  'Rekayasa Perangkat Lunak',
  'Data Mining & AI',
  'UI/UX & Desain',
  'Catatan Karier',
];

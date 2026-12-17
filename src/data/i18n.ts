/**
 * i18n.ts — Bilingual (ID/EN) Dictionary & Helpers
 */
import type { Lang, LocalizedText } from "@/types/portfolio";

export const I18N_DICT: Record<string, { id: string; en: string }> = {
  "lbl_in_progress": {
    "id": "Sedang Ditempuh",
    "en": "In Progress"
  },
  "lbl_graduated": {
    "id": "Lulus / Selesai",
    "en": "Graduated / Finished"
  },
  "lbl_view_location": {
    "id": "Lihat Lokasi",
    "en": "View Location"
  },
  "idx_hero_li1": {
    "id": "Solusi Berbasis Logika & Kode",
    "en": "Logic & Code Driven Solutions"
  },
  "idx_hero_li2": {
    "id": "Fokus pada Pengembangan Web, API, & Docker",
    "en": "Focus on Web Development, API, & Docker"
  },
  "idx_hero_li3": {
    "id": "kemampuan administratif menggunakan Microsoft Office (Word, Excel) & Google Workspace",
    "en": "Administrative skills using Microsoft Office (Word, Excel) & Google Workspace"
  },
  "idx_hero_li4": {
    "id": "Open to Work & Kolaborasi",
    "en": "Open to Work & Collaboration"
  },
  "idx_hero_btn": {
    "id": "Baca Selengkapnya",
    "en": "Read More"
  },
  "idx_stat_detail": {
    "id": "Lihat Detail",
    "en": "View Details"
  },
  "nav_home": {
    "id": "Beranda",
    "en": "Home"
  },
  "nav_about": {
    "id": "Tentang",
    "en": "About"
  },
  "nav_projects": {
    "id": "Proyek",
    "en": "Projects"
  },
  "nav_resume": {
    "id": "Resume",
    "en": "Resume"
  },
  "nav_contact": {
    "id": "Kontak",
    "en": "Contact"
  },
  "nav_open_to_work": {
    "id": "OPEN TO WORK",
    "en": "OPEN TO WORK"
  },
  "footer_bio": {
    "id": "Mahasiswa Informatika Semester 5 dengan fokus pada Web Development dan UI/UX. Aktif membangun keahlian melalui proyek nyata dan memanfaatkan AI (ChatGPT, Claude, Copilot) untuk mengakselerasi produktivitas, riset, serta problem-solving.",
    "en": "5th-semester Informatics student focusing on Web Development and UI/UX. Actively building skills through real projects and leveraging AI (ChatGPT, Claude, Copilot) to accelerate productivity, research, and problem-solving."
  },
  "footer_nav_title": {
    "id": "Navigasi Sistem",
    "en": "System Navigation"
  },
  "footer_collab_title": {
    "id": "Mulai Eksekusi Proyek",
    "en": "Let's Start a Project"
  },
  "footer_collab_desc": {
    "id": "Memiliki ide visi tingkat tinggi atau sekadar mencari talenta rekayasa lunak elit? Mari rakit mahakarya bersama.",
    "en": "Have a high-level vision or just looking for elite software engineering talent? Let's build a masterpiece together."
  },
  "footer_collab_btn": {
    "id": "Mulai Diskusi",
    "en": "Start a Discussion"
  },
  "footer_status": {
    "id": "TERSEDIA UNTUK KERJA SAMA",
    "en": "AVAILABLE FOR WORK"
  },
  "footer_copyright": {
    "id": "Hak Cipta & Kekayaan Intelektual Dilindungi.",
    "en": "All Rights Reserved."
  },
  "hero_status_pill": {
    "id": "Tersedia untuk Kolaborasi &amp; Belajar",
    "en": "Available for Collaboration &amp; Learning"
  },
  "hero_tagline": {
    "id": "Mahasiswa Informatika <strong style=\"color:#fff;font-weight:700;\">Semester 5</strong> di <strong style=\"color:var(--accent);font-weight:600;\">UNU Yogyakarta</strong> yang sedang fokus mendalami dunia <em>Software Engineering</em>. Sejauh ini, saya banyak mengulik seputar pengembangan <em>Web</em>, merancang <span style=\"color:var(--accent);font-weight:700;\">API & Database</span>, eksplorasi <span style=\"color:var(--accent);font-weight:700;\">UI/UX</span>, sampai mencoba kontainerisasi dengan <em>Docker</em>. Walaupun masih berproses, saya terbiasa belajar mandiri maupun kolaborasi tim. Selain menulis kode, saya juga cukup luwes mengoperasikan tools <span style=\"color:var(--accent);font-weight:700;\">Office & Manajemen Data</span>. Untuk mengakselerasi proses belajar dan pengerjaan tugas, saya rutin tandem dengan <strong style=\"color:var(--accent);font-weight:600;\">AI Assistants</strong>—baik itu untuk riset ide, membaca dokumentasi, atau sekadar <em>debugging</em> error.",
    "en": "A <strong style=\"color:#fff;font-weight:700;\">5th Semester</strong> Informatics Student at <strong style=\"color:var(--accent);font-weight:600;\">UNU Yogyakarta</strong> focusing deeply on the world of <em>Software Engineering</em>. So far, I have extensively explored <em>Web</em> development, designing <span style=\"color:var(--accent);font-weight:700;\">APIs & Databases</span>, exploring <span style=\"color:var(--accent);font-weight:700;\">UI/UX</span>, and trying containerization with <em>Docker</em>. Although still a work in progress, I am used to independent learning as well as team collaboration. Beyond writing code, I am also quite fluent in operating <span style=\"color:var(--accent);font-weight:700;\">Office & Data Management</span> tools. To accelerate learning and task completion, I routinely pair with <strong style=\"color:var(--accent);font-weight:600;\">AI Assistants</strong>—whether for idea research, reading documentation, or simply <em>debugging</em> errors."
  },
  "idx_focus_desc": {
    "id": "Masih dalam proses belajar secara intensif — inilah area yang saya tekuni sungguh-sungguh untuk memecahkan masalah lewat barisan kode.",
    "en": "Still in an intensive learning process — this is the area I seriously pursue to solve problems through lines of code."
  },
  "idx_proj_title1": {
    "id": "Proyek ",
    "en": "Featured "
  },
  "idx_proj_title2": {
    "id": "Pilihan",
    "en": "Projects"
  },
  "idx_proj_desc": {
    "id": "// karya nyata dari proses belajar mandiri",
    "en": "// real work from self-taught learning process"
  },
  "idx_proj_btn": {
    "id": "Lihat Semua",
    "en": "View All"
  },
  "idx_skills_label": {
    "id": "SKILLS",
    "en": "SKILLS"
  },
  "idx_skills_title": {
    "id": "Teknologi & Tools",
    "en": "Technologies & Tools"
  },
  "idx_skills_stack": {
    "id": "— Tech Stack —",
    "en": "— Tech Stack —"
  },
  "idx_skills_soft": {
    "id": "— Perangkat Lunak & Tools —",
    "en": "— Software & Tools —"
  },
  "idx_about_label": {
    "id": "Tentang Saya",
    "en": "About Me"
  },
  "idx_about_title": {
    "id": "Satu Perjalanan,<br><span style=\"background:linear-gradient(135deg,var(--accent),rgba(var(--accent-rgb),0.5));-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;\">Banyak Pelajaran</span>",
    "en": "One Journey,<br><span style=\"background:linear-gradient(135deg,var(--accent),rgba(var(--accent-rgb),0.5));-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;\">Many Lessons</span>"
  },
  "idx_about_desc": {
    "id": "Sebagai mahasiswa Informatika yang berdedikasi pada rekayasa perangkat lunak, saya fokus membangun solusi digital yang tangguh, efisien, dan berpusat pada pengguna. Spesialisasi saya berakar pada ekosistem <strong style=\"color:#fff;\">Web Development</strong>, arsitektur <strong style=\"color:#fff;\">API & Database</strong>, hingga eksplorasi <strong style=\"color:#fff;\">UI/UX Design</strong>. Saya mengombinasikan keahlian teknis ini dengan manajemen data yang rapi, kontrol versi via <strong style=\"color:#fff;\">Git</strong>, dan dasar <em>deployment</em> (<strong style=\"color:#fff;\">Docker</strong>). Di keseharian, saya memanfaatkan <strong>Kecerdasan Buatan (AI)</strong> untuk melipatgandakan produktivitas, riset mendalam, serta pemecahan masalah teknis.",
    "en": "As an Informatics student dedicated to software engineering, I focus on building resilient, efficient, and user-centric digital solutions. My specialization is rooted in the <strong style=\"color:#fff;\">Web Development</strong> ecosystem, <strong style=\"color:#fff;\">API & Database</strong> architecture, and <strong style=\"color:#fff;\">UI/UX Design</strong> exploration. I combine these technical skills with organized data management, version control via <strong style=\"color:#fff;\">Git</strong>, and deployment fundamentals (<strong style=\"color:#fff;\">Docker</strong>). In my daily routine, I leverage <strong>Artificial Intelligence (AI)</strong> to multiply productivity, conduct deep research, and solve complex technical challenges."
  },
  "idx_stat_sem": {
    "id": "Semester Aktif",
    "en": "Active Semester"
  },
  "idx_stat_sem_sub": {
    "id": "Mahasiswa Aktif",
    "en": "Active Student"
  },
  "idx_stat_proj": {
    "id": "Proyek Latihan",
    "en": "Practice Projects"
  },
  "idx_stat_proj_sub": {
    "id": "Terus Bertambah",
    "en": "Keep Growing"
  },
  "idx_stat_cert": {
    "id": "Sertifikat",
    "en": "Certificates"
  },
  "idx_stat_cert_sub": {
    "id": "Tervalidasi Resmi",
    "en": "Officially Validated"
  },
  "idx_stat_org": {
    "id": "Organisasi",
    "en": "Organization"
  },
  "idx_stat_org_sub": {
    "id": "Aktif Berpartisipasi",
    "en": "Active Participation"
  },
  "idx_stat_train": {
    "id": "Pelatihan yang Diikuti",
    "en": "Attended Training"
  },
  "abt_badge": {
    "id": "mengenal saya",
    "en": "get to know me"
  },
  "abt_h1": {
    "id": "Tentang",
    "en": "About"
  },
  "abt_hello_yazid": {
    "id": "Halo, saya Yazid ",
    "en": "Hello, I am Yazid "
  },
  "abt_hero_p": {
    "id": "Mahasiswa Informatika yang tengah membangun spesialisasi di ranah <strong style=\"color:#fff;font-weight:600;\">Web Development</strong> dan <strong style=\"color:var(--accent);font-weight:600;\">Software Engineering</strong>. Memadukan daya analisis sistematis dengan kebiasaan eksekusi yang terstruktur, saya berkembang menjadi <strong style=\"color:var(--accent);font-weight:600;\">problem solver</strong> adaptif yang berorientasi pada hasil nyata.",
    "en": "Informatics student currently building a specialization in <strong style=\"color:#fff;font-weight:600;\">Web Development</strong> and <strong style=\"color:var(--accent);font-weight:600;\">Software Engineering</strong>. Combining systematic analytical strength with structured execution, I am evolving into an adaptive <strong style=\"color:var(--accent);font-weight:600;\">problem solver</strong> focused on tangible results."
  },
  "abt_stat1_lbl": {
    "id": "Informatika",
    "en": "Informatics"
  },
  "abt_stat2_lbl": {
    "id": "Bidang Keahlian",
    "en": "Areas of Expertise"
  },
  "abt_stat3_lbl": {
    "id": "Tahun Belajar",
    "en": "Years of Study"
  },
  "abt_new_p1": {
    "id": "Halo! Saya Muchamad Yazid Ardani, biasa dipanggil Yazid. Saat ini saya adalah mahasiswa <strong style=\"color:#fff;font-weight:700;\">Semester 5 Teknik Informatika</strong> di <strong style=\"color:var(--accent);font-weight:600;\">Universitas Nahdlatul Ulama Yogyakarta</strong>. Sejak awal mendalami dunia informatika, saya tertarik pada bagaimana barisan kode dan logika algoritma dapat saling terhubung untuk memecahkan kendala nyata dalam kehidupan sehari-hari.",
    "en": "Hello! I am Muchamad Yazid Ardani, usually called Yazid. Currently, I am a <strong style=\"color:#fff;font-weight:700;\">5th Semester Informatics Engineering</strong> student at <strong style=\"color:var(--accent);font-weight:600;\">Universitas Nahdlatul Ulama Yogyakarta</strong>. Since immersing myself in informatics, I have been captivated by how lines of code and algorithmic logic connect to solve real-world problems."
  },
  "abt_new_p2": {
    "id": "Berbagai pengalaman eksplorasi teknis dan keterlibatan di bidang <strong style=\"color:#fff;font-weight:600;\">digital marketing</strong> serta organisasi telah mengajari saya satu hal penting: <strong style=\"color:#a78bfa;font-weight:700;\">kemampuan adaptasi dan konsistensi adalah kunci utama</strong>. Mentalitas pemecah masalah yang pantang menyerah ini saya terapkan secara konsisten saat merancang arsitektur sistem, membedah <em>bug</em> kode, dan menavigasi perkembangan ekosistem teknologi yang dinamis.",
    "en": "Various experiences in technical exploration, <strong style=\"color:#fff;font-weight:600;\">digital marketing</strong>, and organizational leadership have taught me one crucial lesson: <strong style=\"color:#a78bfa;font-weight:700;\">adaptability and consistency are key</strong>. I apply this unyielding problem-solving mentality consistently when architecting systems, debugging code, and navigating the dynamic tech ecosystem."
  },
  "abt_new_p3": {
    "id": "Sekarang, fokus saya adalah memperkuat dasar-dasar <em>Software Engineering</em>. Saya sedang asyik mendalami <strong style=\"color:#10b981;font-weight:700;\">Web Development</strong>, menghubungkan <strong style=\"color:#fff;font-weight:600;\">API ke Database</strong>, dan bereksperimen merancang antarmuka lewat <strong style=\"color:#fff;font-weight:600;\">UI/UX Design</strong>. Saya sadar kalau kerja di industri pasti butuh kolaborasi, makanya saya biasakan pakai <em>version control</em> (<strong style=\"color:#fff;font-weight:600;\">Git/GitHub</strong>) dari sekarang, plus pelan-pelan berkenalan dengan <strong style=\"color:#10b981;font-weight:700;\">Docker</strong> untuk paham konsep <em>deployment</em>.",
    "en": "Now, my focus is on strengthening the fundamentals of <em>Software Engineering</em>. I am immersed in <strong style=\"color:#10b981;font-weight:700;\">Web Development</strong>, connecting <strong style=\"color:#fff;font-weight:600;\">APIs to Databases</strong>, and experimenting with interface design through <strong style=\"color:#fff;font-weight:600;\">UI/UX Design</strong>. I realize that working in the industry requires collaboration, which is why I am accustomed to using <em>version control</em> (<strong style=\"color:#fff;font-weight:600;\">Git/GitHub</strong>) from now on, plus slowly getting familiar with <strong style=\"color:#10b981;font-weight:700;\">Docker</strong> to understand <em>deployment</em> concepts."
  },
  "abt_new_p4": {
    "id": "Selain ngoding, saya juga terbiasa dengan urusan administrasi dan data pakai <strong style=\"color:#fb923c;font-weight:700;\">Microsoft Office</strong>. Buat saya, efisiensi kerja itu nomor satu. Oleh karena itu, saya sering tandem bareng <strong style=\"color:#fb923c;font-weight:700;\">AI Assistants</strong>. Teknologi ini sangat membantu untuk menaikkan produktivitas harian—mulai dari mencari ide, membaca referensi kode, sampai beresin tugas-tugas repetitif agar saya bisa fokus ke logika utamanya.",
    "en": "Besides coding, I am also accustomed to administrative and data tasks using <strong style=\"color:#fb923c;font-weight:700;\">Microsoft Office</strong>. For me, work efficiency is number one. Therefore, I often pair up with <strong style=\"color:#fb923c;font-weight:700;\">AI Assistants</strong>. This technology is incredibly helpful for boosting daily productivity—from brainstorming ideas and reading code references to completing repetitive tasks so I can focus on the core logic."
  },
  "abt_lang_h3": {
    "id": "Bahasa",
    "en": "Language"
  },
  "abt_val1_title": {
    "id": "Terus Belajar",
    "en": "Continuous Learning"
  },
  "abt_val1_desc": {
    "id": "Dunia teknologi berkembang cepat — saya berkomitmen untuk selalu update skill dan pengetahuan tanpa henti.",
    "en": "The tech world evolves rapidly — I am committed to continuously updating my skills and knowledge."
  },
  "abt_val2_title": {
    "id": "Kerja Tim",
    "en": "Teamwork"
  },
  "abt_val2_desc": {
    "id": "Pernah memimpin organisasi, saya memahami pentingnya kolaborasi, empati, dan komunikasi efektif.",
    "en": "Having led organizations, I understand the importance of collaboration, empathy, and effective communication."
  },
  "abt_val3_title": {
    "id": "Adaptif",
    "en": "Adaptive"
  },
  "abt_val3_desc": {
    "id": "Terbiasa menghadapi tantangan baru dan cepat menguasai ekosistem teknologi yang dinamis melalui ketekunan dan kemauan belajar tinggi.",
    "en": "Accustomed to facing new challenges and rapidly adapting to dynamic technology ecosystems through diligence and continuous learning."
  },
  "abt_val4_title": {
    "id": "Sistematis & Terstruktur",
    "en": "Systematic & Structured"
  },
  "abt_val4_desc": {
    "id": "Berbekal kecakapan administratif dan manajerial, saya memastikan setiap kode, dokumentasi, dan pelaporan data terkelola secara rapi dan profesional.",
    "en": "Equipped with administrative and managerial skills, I ensure every code, documentation, and data reporting is managed neatly and professionally."
  },
  "abt_val5_title": {
    "id": "Problem Solver",
    "en": "Problem Solver"
  },
  "abt_val5_desc": {
    "id": "Berorientasi pada solusi. Saya melihat error sebagai tantangan menarik, bukan hambatan yang menghentikan.",
    "en": "Solution-oriented. I view errors as interesting challenges, not stopping hurdles."
  },
  "abt_val6_title": {
    "id": "Pemikiran Analitis",
    "en": "Analytical Thinking"
  },
  "abt_val6_desc": {
    "id": "Membongkar masalah sistem kompleks menjadi bagian kecil yang dapat dikelola, dan dieksekusi secara terstruktur.",
    "en": "Breaking down complex system problems into manageable small parts, and executing them in a structured manner."
  },
  "abt_val7_title": {
    "id": "Integrasi Efisien (AI)",
    "en": "Efficient Integration (AI)"
  },
  "abt_val7_desc": {
    "id": "Memanfaatkan kapabilitas AI (Kecerdasan Buatan) secara komprehensif ke dalam alur kerja untuk memangkas waktu riset dan mengoptimalkan penulisan kode.",
    "en": "Utilizing AI (Artificial Intelligence) capabilities comprehensively in the workflow to cut research time and optimize code writing."
  },
  "abt_val8_title": {
    "id": "Fokus Pengguna (UI/UX)",
    "en": "User Focus (UI/UX)"
  },
  "abt_val8_desc": {
    "id": "Tidak sekadar berfungsi. Saya memastikan setiap antarmuka yang dibangun intuitif, responsif, dan memberikan pengalaman visual yang memanjakan mata.",
    "en": "Not just functional. I ensure every interface built is intuitive, responsive, and provides a visually pleasing experience."
  },
  "abt_val9_title": {
    "id": "Administrasi Office",
    "en": "Office Administration"
  },
  "abt_val9_desc": {
    "id": "Terampil mengoperasikan Microsoft Office (Word, Excel, PowerPoint) untuk menyusun dokumentasi, pelaporan, dan pengelolaan data administratif secara efisien.",
    "en": "Skilled in operating Microsoft Office (Word, Excel, PowerPoint) to prepare documentation, reporting, and efficiently manage administrative data."
  },
  "abt_prin_lbl": {
    "id": "Prinsip Saya",
    "en": "My Principles"
  },
  "abt_prin_h2": {
    "id": "Nilai yang Saya Pegang",
    "en": "Values I Hold"
  },
  "abt_edu_lbl": {
    "id": "Latar Belakang",
    "en": "Background"
  },
  "abt_edu_h2": {
    "id": "Riwayat Pendidikan",
    "en": "Educational History"
  },
  "abt_org_lbl": {
    "id": "Kepemimpinan",
    "en": "Leadership"
  },
  "abt_org_h2": {
    "id": "Pengalaman Organisasi",
    "en": "Organizational Experience"
  },
  "abt_cta_h2": {
    "id": "Tertarik Berkolaborasi?",
    "en": "Interested in Collaborating?"
  },
  "abt_cta_p": {
    "id": "Saya terbuka untuk proyek pengembangan perangkat lunak, eksplorasi teknologi masa depan, diskusi ide inovatif, serta peluang profesional tingkat lanjut.",
    "en": "I am open to software development projects, exploring future technologies, discussing innovative ideas, and advanced professional opportunities."
  },
  "abt_cta_btn2": {
    "id": "Lihat Resume Resmi",
    "en": "View Official Resume"
  },
  "abt_contact": {
    "id": "Hubungi Saya",
    "en": "Contact Me"
  },
  "abt_cta_btn": {
    "id": "Mari Berkolaborasi",
    "en": "Let's Collaborate"
  },
  "prj_karya_label": {
    "id": "Karya Saya",
    "en": "My Work"
  },
  "prj_filter_all": {
    "id": "Semua",
    "en": "All"
  },
  "prj_filter_web": {
    "id": "Web Dev",
    "en": "Web Dev"
  },
  "prj_filter_ui_d": {
    "id": "UI Design",
    "en": "UI Design"
  },
  "prj_filter_mini": {
    "id": "Mini Apps",
    "en": "Mini Apps"
  },
  "prj_coming_soon": {
    "id": "Lebih Banyak Project Coming Soon",
    "en": "More Projects Coming Soon"
  },
  "prj_view_github": {
    "id": "Lihat GitHub Repository",
    "en": "View GitHub Repository"
  },
  "res_prof_label": {
    "id": "Profil Profesional",
    "en": "Professional Profile"
  },
  "res_prof_title": {
    "id": "Ringkasan Profil",
    "en": "Profile Summary"
  },
  "res_prof_p1": {
    "id": "Mahasiswa Informatika Semester 5 di Universitas Nahdlatul Ulama Yogyakarta yang berfokus mendalam pada ekosistem <strong style=\"color:var(--accent);font-weight:600;\">Web Development</strong>, perancangan <strong style=\"color:var(--accent);font-weight:600;\">API & Database</strong>, hingga desain <strong style=\"color:var(--accent);font-weight:600;\">UI/UX</strong>. Terbiasa memperluas wawasan ke ranah <em>DevOps</em> dasar melalui penggunaan <strong>Docker</strong> dan mengelola administrasi data secara rapi dan sistematis. Memiliki daya adaptasi tinggi dan pemikiran <em>problem-solving</em> analitis, serta rutin memanfaatkan asisten <strong style=\"color:var(--accent);font-weight:600;\">Kecerdasan Buatan (AI)</strong> untuk melipatgandakan produktivitas kerja, riset ide, dan <em>debugging</em> sistem secara efisien.",
    "en": "5th-semester Informatics student at Universitas Nahdlatul Ulama Yogyakarta with a deep focus on the <strong style=\"color:var(--accent);font-weight:600;\">Web Development</strong> ecosystem, <strong style=\"color:var(--accent);font-weight:600;\">API & Database</strong> design, and <strong style=\"color:var(--accent);font-weight:600;\">UI/UX</strong> design. Proficient in exploring fundamental <em>DevOps</em> practices using <strong>Docker</strong> and managing data administration with precision. Possesses high adaptability and analytical <em>problem-solving</em> skills, routinely utilizing <strong style=\"color:var(--accent);font-weight:600;\">Artificial Intelligence (AI)</strong> assistants to accelerate daily productivity, research ideas, and perform efficient system <em>debugging</em>."
  },
  "res_prof_p2": {
    "id": "Saya siap menghadapi tantangan teknis, berkolaborasi dalam tim pengembangan yang dinamis (<em>Agile</em>), dan berdedikasi penuh terhadap kualitas sistem. Fokus utama saya adalah <strong style=\"color:var(--text);font-weight:700;\">memberikan solusi digital yang komprehensif</strong> bagi perusahaan, sembari terus bertumbuh menjadi talenta teknologi andal melalui praktik industri nyata.",
    "en": "I am ready to face technical challenges, collaborate in dynamic development teams (<em>Agile</em>), and am fully dedicated to system quality. My main focus is to <strong style=\"color:var(--text);font-weight:700;\">provide comprehensive digital solutions</strong> for companies, while continuing to grow into a reliable tech talent through real industry practices."
  },
  "res_prof_stat1": {
    "id": "Proyek Selesai",
    "en": "Completed Projects"
  },
  "res_prof_stat2": {
    "id": "Sertifikat",
    "en": "Certificates"
  },
  "res_prof_stat3": {
    "id": "Pengalaman Kerja",
    "en": "Work Experience"
  },
  "res_sec_kemampuan": {
    "id": "Kemampuan",
    "en": "Skills"
  },
  "res_sec_belajar": {
    "id": "Pengalaman Belajar",
    "en": "Learning Experience"
  },
  "res_sec_pencapaian": {
    "id": "Pencapaian",
    "en": "Achievements"
  },
  "res_sec_akademik": {
    "id": "Akademik",
    "en": "Academic"
  },
  "res_title_pendidikan": {
    "id": "Pendidikan",
    "en": "Education"
  },
  "res_stat_exp": {
    "id": "Pengalaman",
    "en": "Experience"
  },
  "con_card_loc": {
    "id": "Lokasi",
    "en": "Location"
  },
  "con_form_name": {
    "id": "Nama Lengkap",
    "en": "Full Name"
  },
  "con_form_email": {
    "id": "Alamat Email",
    "en": "Email Address"
  },
  "idx_skill_pre": {
    "id": "Apa yang saya bawa",
    "en": "What I bring"
  },
  "idx_skill_h2_1": {
    "id": "Keahlian &amp;",
    "en": "Skills &amp;"
  },
  "idx_skill_h2_2": {
    "id": "Fokus Saya",
    "en": "My Focus"
  },
  "idx_skill_post": {
    "id": "Portfolio",
    "en": "Portfolio"
  },
  "idx_skill_t2": {
    "id": "Selalu Mengasah Skill",
    "en": "Always Sharpening Skills"
  },
  "prj_hero_desc": {
    "id": "Kumpulan studi kasus, proyek personal, dan eksplorasi teknologi. Dibangun untuk memecahkan masalah nyata melalui desain dan barisan kode.",
    "en": "A collection of case studies, personal projects, and tech explorations. Built to solve real problems through design and code."
  },
  "prj_hero_repo": {
    "id": "Saya terus belajar dan mengeksplorasi tantangan pengembangan perangkat lunak baru. Follow GitHub saya untuk update kode dan teknologi terbaru.",
    "en": "I continuously learn and explore new software development challenges. Follow my GitHub for the latest code and technology updates."
  },
  "prj_search_placeholder": {
    "id": "Cari di sini...",
    "en": "Search here..."
  },
  "con_hero_title": {
    "id": "Hubungi <span style='color:var(--accent);'>Saya</span>",
    "en": "Contact <span style='color:var(--accent);'>Me</span>"
  },
  "con_hero_desc": {
    "id": "Terbuka untuk diskusi pengembangan teknologi, kolaborasi proyek, atau peluang magang yang menantang.",
    "en": "Open to discussing tech development, project collaboration, or challenging internship opportunities."
  },
  "con_status_avail": {
    "id": "Tersedia",
    "en": "Available"
  },
  "con_status_desc": {
    "id": "Terbuka untuk proyek kolaborasi, diskusi teknologi, serta peluang magang atau proyek freelance.",
    "en": "Open for collaborative projects, tech discussions, internships, or freelance projects."
  },
  "con_send_msg": {
    "id": "Kirim Pesan",
    "en": "Send Message"
  },
  "con_form_desc": {
    "id": "Saat ini saya terbuka untuk peluang Magang (Internship), Junior Role, maupun kolaborasi proyek lepas (Freelance). Jika Anda mencari developer yang adaptif, komunikatif, dan terbiasa bekerja dengan target, mari berdiskusi. Silakan isi form di bawah ini.",
    "en": "I am currently open to Internship opportunities, Junior Roles, or Freelance project collaborations. If you are looking for an adaptive, communicative developer who is accustomed to working with targets, let's discuss. Please fill out the form below."
  },
  "con_lbl_sub": {
    "id": "Subjek (Opsional)",
    "en": "Subject (Optional)"
  },
  "con_lbl_msg": {
    "id": "Pesan Anda",
    "en": "Your Message"
  },
  "con_btn_wa": {
    "id": "Kirim via WA",
    "en": "Send via WA"
  },
  "con_btn_email": {
    "id": "Kirim Email",
    "en": "Send Email"
  },
  "footer_btt": {
    "id": "KEMBALI KE ATAS",
    "en": "BACK TO TOP"
  },
  "footer_btt_aria": {
    "id": "Kembali ke atas",
    "en": "Back to top"
  },
  "res_cv_label": {
    "id": "📄 File CV",
    "en": "📄 CV File"
  },
  "res_cv_update": {
    "id": "🗓️ Diperbarui 2026",
    "en": "🗓️ Updated 2026"
  },
  "res_cv_click": {
    "id": "👁️ Klik untuk Lihat",
    "en": "👁️ Click to View"
  },
  "res_cv_download": {
    "id": "Download CV",
    "en": "Download CV"
  },
  "res_chart_t1": {
    "id": "Skill & Tools",
    "en": "Skills & Tools"
  },
  "res_chart_sub": {
    "id": "// Level jujur berdasarkan pemahaman aktual, bukan klaim berlebihan.",
    "en": "// Honest levels based on actual understanding, not exaggerated claims."
  },
  "res_core_competencies": {
    "id": "Kompetensi Inti & Profesionalisme",
    "en": "Core Competencies & Professionalism"
  },
  "res_core_comp_desc": {
    "id": "Implementasi keahlian teknis dan organisasional dari pengalaman nyata di lapangan.",
    "en": "Implementation of technical and organizational skills from real-world field experience."
  },
  "res_hist_work": {
    "id": "Riwayat Kerja & Magang",
    "en": "Work & Internship History"
  },
  "res_hist_train": {
    "id": "Pelatihan & Bootcamp",
    "en": "Training & Bootcamps"
  },
  "res_hist_cert": {
    "id": "Sertifikat & Penghargaan",
    "en": "Certificates & Awards"
  },
  "res_skill_fs": {
    "id": "Web Development",
    "en": "Web Development"
  },
  "res_skill_api": {
    "id": "API & Database",
    "en": "API & Database"
  },
  "res_skill_fast": {
    "id": "Cepat Belajar",
    "en": "Fast Learner"
  },
  "res_skill_team": {
    "id": "Team & Mandiri",
    "en": "Team & Independent"
  },
  "res_skill_prob": {
    "id": "Problem Solver",
    "en": "Problem Solver"
  },
  "res_skill_adapt": {
    "id": "Adaptif & Proaktif",
    "en": "Adaptive & Proactive"
  }
};

export function translateText(content: LocalizedText | undefined | null, lang: Lang): string {
  if (content === undefined || content === null) return "";
  if (typeof content === "object") {
    return content[lang] || content.id || "";
  }
  return String(content);
}

export function dictText(key: string, lang: Lang, fallback = ""): string {
  const entry = I18N_DICT[key];
  if (!entry) return fallback;
  return entry[lang] || entry.id || fallback;
}

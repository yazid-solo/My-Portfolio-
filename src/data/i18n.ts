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
    "id": "Membangun aplikasi web dari kebutuhan nyata & kode terstruktur",
    "en": "Building web applications from real needs & clean code"
  },
  "idx_hero_li2": {
    "id": "Fokus pada Web Development, REST API, Database, & Docker",
    "en": "Focused on Web Development, REST APIs, Databases, & Docker"
  },
  "idx_hero_li3": {
    "id": "Administrasi data & dokumen (Microsoft Office & Google Workspace)",
    "en": "Data & document administration (Microsoft Office & Google Workspace)"
  },
  "idx_hero_li4": {
    "id": "Terbuka untuk Magang (Internship), Posisi Entry-Level, & Kolaborasi Proyek",
    "en": "Open to Internships, Entry-Level Roles, & Project Collaboration"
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
    "id": "Mahasiswa Semester 5 Teknik Informatika UNU Yogyakarta dengan fokus pada Web Development, Backend API & Database, dan UI/UX. Membangun karya nyata bersama tim maupun mandiri dengan kode yang rapi dan teruji.",
    "en": "5th-semester Informatics student at UNU Yogyakarta focused on Web Development, Backend APIs & Databases, and UI/UX. Shipping real solo and team projects with clean, tested code."
  },
  "footer_nav_title": {
    "id": "Navigasi",
    "en": "Navigation"
  },
  "footer_collab_title": {
    "id": "Mari Berdiskusi",
    "en": "Let's Talk"
  },
  "footer_collab_desc": {
    "id": "Terbuka untuk peluang magang (internship), posisi entry-level, maupun kolaborasi proyek web. Silakan hubungi saya untuk berdiskusi lebih lanjut.",
    "en": "Open to internships, entry-level roles, and web project collaborations. Feel free to reach out and discuss further."
  },
  "footer_collab_btn": {
    "id": "Hubungi Saya",
    "en": "Get in Touch"
  },
  "footer_status": {
    "id": "TERBUKA UNTUK MAGANG & KOLABORASI",
    "en": "OPEN TO INTERNSHIPS & COLLABORATION"
  },
  "footer_copyright": {
    "id": "Hak Cipta Dilindungi.",
    "en": "All Rights Reserved."
  },
  "hero_status_pill": {
    "id": "Terbuka untuk Magang &amp; Kolaborasi",
    "en": "Open to Internships &amp; Collaboration"
  },
  "hero_tagline": {
    "id": "Mahasiswa <strong style=\"color:#fff;font-weight:700;\">Semester 5 Teknik Informatika</strong> di <strong style=\"color:var(--accent);font-weight:600;\">UNU Yogyakarta</strong> yang membangun aplikasi <span style=\"color:var(--accent);font-weight:700;\">Web Full-Stack</span>, layanan <span style=\"color:var(--accent);font-weight:700;\">Backend API &amp; Database</span> (FastAPI, Node.js, PostgreSQL, Supabase RLS), serta antarmuka <span style=\"color:var(--accent);font-weight:700;\">UI/UX</span>. Terbiasa bekerja dengan <em>Git/GitLab</em>, <em>unit testing</em>, integrasi AI &amp; Agentic AI pada aplikasi web, serta dasar <em>Docker</em>.",
    "en": "A <strong style=\"color:#fff;font-weight:700;\">5th-Semester Informatics</strong> student at <strong style=\"color:var(--accent);font-weight:600;\">UNU Yogyakarta</strong> building <span style=\"color:var(--accent);font-weight:700;\">Full-Stack Web</span> apps, <span style=\"color:var(--accent);font-weight:700;\">Backend API &amp; Database</span> services (FastAPI, Node.js, PostgreSQL, Supabase RLS), and <span style=\"color:var(--accent);font-weight:700;\">UI/UX</span> interfaces. Experienced with <em>Git/GitLab</em> workflows, <em>unit testing</em>, AI &amp; Agentic AI web integration, and <em>Docker</em> fundamentals."
  },
  "idx_focus_desc": {
    "id": "Bidang utama yang saya tekuni dan terapkan secara konsisten melalui proyek web, desain antarmuka, dan kerja tim.",
    "en": "Core areas I consistently practice and apply across web applications, interface design, and team projects."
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
    "id": "Karya terpilih dari proyek individu, kolaborasi tim, dan kompetisi.",
    "en": "Selected work from solo builds, team collaborations, and competitions."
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
    "id": "Tech Stack",
    "en": "Tech Stack"
  },
  "idx_skills_soft": {
    "id": "Perangkat Lunak & Tools",
    "en": "Software & Tools"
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
    "id": "Berangkat dari latar vokasi teknis dan organisasi hingga kuliah Informatika, saya terbiasa memecah kebutuhan nyata menjadi arsitektur yang jelas. Mulai dari prototipe <strong style=\"color:#fff;\">UI/UX</strong>, kode <strong style=\"color:#fff;\">Web &amp; Backend</strong> yang teruji, hingga kontrol versi <strong style=\"color:#fff;\">Git</strong> dan dokumentasi yang rapi agar proyek mudah dilanjutkan bersama tim.",
    "en": "Moving from vocational technical training and student leadership into Informatics, I turn real requirements into clear engineering systems. From <strong style=\"color:#fff;\">UI/UX</strong> prototypes and tested <strong style=\"color:#fff;\">Web &amp; Backend</strong> services to <strong style=\"color:#fff;\">Git</strong> workflows and tidy documentation, I aim to keep every project maintainable for teams."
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
    "id": "Proyek Portofolio",
    "en": "Portfolio Projects"
  },
  "idx_stat_proj_sub": {
    "id": "Web App & Desain UI/Visual",
    "en": "Web Apps & UI/Visual Design"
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
    "id": "Mahasiswa Teknik Informatika yang menaruh perhatian pada <strong style=\"color:#fff;font-weight:600;\">Web Development</strong> dan <strong style=\"color:var(--accent);font-weight:600;\">Software Engineering</strong>. Saya terbiasa mengurai kebutuhan menjadi langkah kerja yang jelas, menulis kode yang rapi, dan menyelesaikannya secara konsisten baik mandiri maupun bersama tim.",
    "en": "An Informatics student focused on <strong style=\"color:#fff;font-weight:600;\">Web Development</strong> and <strong style=\"color:var(--accent);font-weight:600;\">Software Engineering</strong>. I break requirements into clear steps, write maintainable code, and follow through consistently both solo and in team projects."
  },
  "abt_stat1_lbl": {
    "id": "Informatika",
    "en": "Informatics"
  },
  "abt_stat2_lbl": {
    "id": "Proyek Portofolio",
    "en": "Portfolio Projects"
  },
  "abt_stat3_lbl": {
    "id": "Sertifikat Terverifikasi",
    "en": "Verified Certificates"
  },
  "abt_new_p1": {
    "id": "Halo, saya Muchamad Yazid Ardani, akrab disapa Yazid. Saat ini saya menempuh <strong style=\"color:#fff;font-weight:700;\">Semester 5 Teknik Informatika (IPK 3,84 / 4,00)</strong> di <strong style=\"color:var(--accent);font-weight:600;\">Universitas Nahdlatul Ulama Yogyakarta</strong>. Ketertarikan saya pada dunia informatika berawal dari rasa ingin tahu bagaimana logika program dan struktur data dapat mempermudah pekerjaan nyata sehari-hari.",
    "en": "Hello, I am Muchamad Yazid Ardani, usually called Yazid. I am currently a <strong style=\"color:#fff;font-weight:700;\">5th-Semester Informatics Engineering student (GPA 3.84 / 4.00)</strong> at <strong style=\"color:var(--accent);font-weight:600;\">Universitas Nahdlatul Ulama Yogyakarta</strong>. My interest in informatics grew from seeing how clear program logic and data structures can simplify real everyday workflows."
  },
  "abt_new_p2": {
    "id": "Pengalaman praktik lapangan, pemasaran digital, serta memimpin organisasi kampus dan komunitas membentuk kebiasaan kerja saya: <strong style=\"color:#a78bfa;font-weight:700;\">komunikasi yang jelas, disiplin jadwal, dan mau belajar cepat</strong>. Kebiasaan ini sangat membantu ketika saya merancang alur aplikasi, menelusuri <em>bug</em>, dan berkoordinasi dalam proyek tim.",
    "en": "Hands-on internships, digital marketing work, and leading campus and community organizations shaped my work habits: <strong style=\"color:#a78bfa;font-weight:700;\">clear communication, schedule discipline, and quick adaptation</strong>. These habits directly support how I map application flows, trace <em>bugs</em>, and coordinate across team projects."
  },
  "abt_new_p3": {
    "id": "Di sisi <em>Software Engineering</em>, saya membangun aplikasi <strong style=\"color:#10b981;font-weight:700;\">Web Full-Stack</strong> dengan Next.js, React, dan TypeScript, merancang <strong style=\"color:#fff;font-weight:600;\">REST API &amp; Database</strong> (FastAPI, Pydantic, Node.js, PostgreSQL, Supabase RLS), mengintegrasikan <strong style=\"color:#10b981;font-weight:700;\">AI &amp; Agentic AI</strong> pada aplikasi web, serta menyusun prototipe <strong style=\"color:#fff;font-weight:600;\">UI/UX</strong> di Figma. Untuk menjaga kualitas proyek tim, saya terbiasa dengan pengujian otomatis <em>pytest</em>, alur kerja <strong style=\"color:#fff;font-weight:600;\">Git/GitHub/GitLab</strong>, dan dasar <strong style=\"color:#10b981;font-weight:700;\">Docker</strong>.",
    "en": "On the <em>Software Engineering</em> side, I build <strong style=\"color:#10b981;font-weight:700;\">Full-Stack Web</strong> applications with Next.js, React, and TypeScript, architect <strong style=\"color:#fff;font-weight:600;\">REST APIs &amp; Databases</strong> (FastAPI, Pydantic, Node.js, PostgreSQL, Supabase RLS), integrate <strong style=\"color:#10b981;font-weight:700;\">AI &amp; Agentic AI</strong> into web apps, and prototype <strong style=\"color:#fff;font-weight:600;\">UI/UX</strong> in Figma. To keep team codebases reliable, I practice automated testing with <em>pytest</em>, <strong style=\"color:#fff;font-weight:600;\">Git/GitHub/GitLab</strong> workflows, and <strong style=\"color:#10b981;font-weight:700;\">Docker</strong> fundamentals."
  },
  "abt_new_p4": {
    "id": "Di luar pengembangan web, saya juga terbiasa menangani administrasi dan pengolahan data menggunakan <strong style=\"color:#fb923c;font-weight:700;\">Microsoft Office</strong> (tersertifikasi predikat Expert dari KarirNex). Dalam keseharian teknis, saya memanfaatkan <strong style=\"color:#fb923c;font-weight:700;\">AI Assistants</strong> secara terukur sebagai alat bantu riset dokumentasi, review kode, dan pemecahan error, sambil tetap menjaga pemahaman penuh terhadap logika dan arsitektur kode.",
    "en": "Outside web development, I am also comfortable handling administration and structured reporting with <strong style=\"color:#fb923c;font-weight:700;\">Microsoft Office</strong> (certified Expert predicate via KarirNex). In day-to-day engineering, I use <strong style=\"color:#fb923c;font-weight:700;\">AI Assistants</strong> selectively for documentation research, code review, and troubleshooting while keeping full understanding of the underlying logic."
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
    "id": "Membiasakan diri belajar dari dokumentasi resmi, studi kasus proyek, dan evaluasi kode secara rutin.",
    "en": "Regularly learning from official documentation, project case studies, and iterative code reviews."
  },
  "abt_val2_title": {
    "id": "Kerja Tim",
    "en": "Teamwork"
  },
  "abt_val2_desc": {
    "id": "Pengalaman memimpin organisasi melatih saya menjaga komunikasi yang jelas, saling menghargai, dan berbagi tanggung jawab.",
    "en": "Leading student and community organizations taught me clear communication, empathy, and shared accountability."
  },
  "abt_val3_title": {
    "id": "Adaptif",
    "en": "Adaptive"
  },
  "abt_val3_desc": {
    "id": "Terbiasa menyesuaikan diri dengan kebutuhan proyek dan perangkat baru melalui latihan langsung dan ketekunan.",
    "en": "Comfortable adjusting to new project requirements and tools through hands-on practice and persistence."
  },
  "abt_val4_title": {
    "id": "Sistematis & Terstruktur",
    "en": "Systematic & Structured"
  },
  "abt_val4_desc": {
    "id": "Menjaga kerapian struktur kode, penamaan file, catatan kerja, dan pelaporan data agar mudah ditelusuri kembali.",
    "en": "Keeping code organization, file naming, work logs, and data reporting clean and easy to maintain."
  },
  "abt_val5_title": {
    "id": "Pemecahan Masalah",
    "en": "Problem Solving"
  },
  "abt_val5_desc": {
    "id": "Mencari akar kendala secara tenang saat menghadapi error, menguji hipotesis, lalu mendokumentasikan solusinya.",
    "en": "Tracing root causes calmly when errors occur, testing hypotheses, and documenting verified fixes."
  },
  "abt_val6_title": {
    "id": "Berpikir Analitis",
    "en": "Analytical Thinking"
  },
  "abt_val6_desc": {
    "id": "Memecah kebutuhan fitur yang besar menjadi bagian kecil yang terukur sehingga lebih mudah dikerjakan dan diuji.",
    "en": "Breaking larger feature requirements into small, testable parts that are straightforward to build and verify."
  },
  "abt_val7_title": {
    "id": "Alur Kerja Terukur",
    "en": "Structured Workflow"
  },
  "abt_val7_desc": {
    "id": "Menggunakan alat bantu pengembangan modern, termasuk AI secara selektif, untuk riset dokumentasi dan pengecekan bug tanpa melewatkan pemahaman kode.",
    "en": "Using modern developer tools, including AI selectively, for documentation research and debugging while staying grounded in code fundamentals."
  },
  "abt_val8_title": {
    "id": "Fokus Pengguna (UI/UX)",
    "en": "User Focus (UI/UX)"
  },
  "abt_val8_desc": {
    "id": "Mengutamakan antarmuka yang mudah dipahami, responsif di berbagai ukuran layar, dan nyaman digunakan sehari-hari.",
    "en": "Prioritizing interfaces that are straightforward to navigate, responsive across screen sizes, and comfortable for everyday use."
  },
  "abt_val9_title": {
    "id": "Administrasi Office",
    "en": "Office Administration"
  },
  "abt_val9_desc": {
    "id": "Terbiasa menyusun dokumen kerja, pengolahan data spreadsheet, dan presentasi dengan Microsoft Office (Word, Excel, PowerPoint).",
    "en": "Experienced preparing structured documents, spreadsheet analysis, and presentations using Microsoft Office (Word, Excel, PowerPoint)."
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
    "id": "Saya terbuka untuk peluang magang (internship), posisi entry-level web developer, maupun kolaborasi pengembangan proyek web dan desain antarmuka.",
    "en": "I am open to internship opportunities, entry-level web developer roles, and collaborative web or interface design projects."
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
    "id": "Web App",
    "en": "Web Apps"
  },
  "prj_filter_ui_d": {
    "id": "Desain",
    "en": "Design"
  },
  "prj_coming_soon": {
    "id": "Eksplorasi Kode Lainnya di GitHub",
    "en": "More Code & Experiments on GitHub"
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
    "id": "Mahasiswa Semester 5 S1 Teknik Informatika di Universitas Nahdlatul Ulama Yogyakarta (<strong style=\"color:#fff;font-weight:600;\">IPK 3,84 / 4,00</strong>) dengan fokus pada <strong style=\"color:var(--accent);font-weight:600;\">pengembangan aplikasi web full-stack</strong> (Next.js, React, TypeScript, Tailwind CSS) serta perancangan <strong style=\"color:var(--accent);font-weight:600;\">arsitektur backend RESTful API dan basis data relasional</strong> (FastAPI, Pydantic, Node.js/Express, PostgreSQL, MySQL, Supabase dengan Row-Level Security). Terbiasa mengintegrasikan <strong>AI dan alur kerja Agentic AI</strong> ke dalam aplikasi web nyata secara terukur, dilengkapi validasi skema, logika bisnis deterministik, keamanan anti-SSRF, pengujian otomatis (<strong>pytest &amp; Postman</strong>), dasar kontainerisasi <strong>Docker</strong>, serta perancangan antarmuka <strong style=\"color:var(--accent);font-weight:600;\">UI/UX dan aset visual</strong> di Figma maupun Canva.",
    "en": "Fifth-semester Informatics Engineering undergraduate at Universitas Nahdlatul Ulama Yogyakarta (<strong style=\"color:#fff;font-weight:600;\">GPA 3.84 / 4.00</strong>) focused on <strong style=\"color:var(--accent);font-weight:600;\">full-stack web application development</strong> (Next.js, React, TypeScript, Tailwind CSS) and <strong style=\"color:var(--accent);font-weight:600;\">backend RESTful API plus relational database architecture</strong> (FastAPI, Pydantic, Node.js/Express, PostgreSQL, MySQL, Supabase with Row-Level Security). Experienced in integrating <strong>AI and Agentic AI workflows</strong> into real web applications with strict schema validation, deterministic business logic, anti-SSRF security, automated API testing (<strong>pytest &amp; Postman</strong>), <strong>Docker</strong> containerization basics, and <strong style=\"color:var(--accent);font-weight:600;\">UI/UX plus visual design</strong> in Figma and Canva."
  },
  "res_prof_p2": {
    "id": "Teruji melalui <strong>15 proyek portofolio terverifikasi</strong> (9 aplikasi web produksi/kompetisi dan 6 karya desain UI/UX &amp; visual) lintas perkuliahan, kompetisi perangkat lunak nasional (<em>GitArch</em>, <em>CatatResik</em>), dan <strong>Bootcamp Professional Developer Stechoq Academy x Innovative Academy (Predikat Excellent</strong>, alur kolaborasi Git/GitLab &amp; code review), serta diperkuat <strong>16 pelatihan terstruktur dan 27 sertifikat resmi</strong> termasuk Microsoft Office Specialist (Predikat Expert, 25 JP) dan Learning Track Digital Marketing (Nilai 92,0 / Predikat A). Berbekal kedisiplinan SOP dari 2× Praktik Kerja Lapangan teknisi, pengalaman pemasaran UMKM, dan rekam jejak kepemimpinan aktif di 4 organisasi (Ketua UKM Badminton UNU, PAC IPNU Mantrijeron, Media UKM JQH IAC 2 periode, Ketua Irmas Darussalam), siap berkontribusi cepat pada <strong style=\"color:var(--text);font-weight:700;\">posisi magang (internship), entry-level/junior Web &amp; Backend Developer, maupun kolaborasi proyek teknologi</strong>.",
    "en": "Proven across <strong>15 verified portfolio projects</strong> (9 production/competition web apps and 6 UI/UX &amp; visual design works) spanning coursework, software engineering competitions (<em>GitArch</em>, <em>CatatResik</em>), and the <strong>Stechoq Academy x Innovative Academy Professional Developer Bootcamp (Excellent Predicate</strong>, Git/GitLab collaboration &amp; code review), backed by <strong>16 structured trainings and 27 verified certificates</strong> including Microsoft Office Specialist (Expert Predicate, 25 training hours) and Digital Marketing Future Talent Hub (Score 92.0 / Grade A). Grounded by SOP discipline from two technical field internships (PKL), MSME sales/marketing, and active leadership across 4 organizations (UNU Badminton Club Chair, PAC IPNU Mantrijeron, UKM JQH IAC Media Officer across 2 terms, Irmas Darussalam Chair), ready to contribute effectively in <strong style=\"color:var(--text);font-weight:700;\">internship, entry-level/junior Web &amp; Backend Developer roles, or collaborative software projects</strong>."
  },
  "res_prof_stat1": {
    "id": "Total Proyek",
    "en": "Total Projects"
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
    "id": "Kurasi aplikasi web full-stack, REST API, serta rancangan antarmuka UI/UX dan visual yang saya bangun secara mandiri, kolaborasi tim, maupun dalam kompetisi.",
    "en": "Curated full-stack web applications, REST APIs, and UI/UX & visual designs crafted independently, with teams, and in competitions."
  },
  "prj_hero_repo": {
    "id": "Pantau repositori GitHub saya untuk pembaruan kode, arsitektur backend, dan proyek eksperimen terbaru.",
    "en": "Follow my GitHub repositories for recent code updates, backend architectures, and new experiments."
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
    "id": "Punya kebutuhan magang, posisi entry-level, atau kolaborasi proyek web & backend? Pilih topik cepat atau tuliskan detail singkat Anda di bawah agar saya bisa langsung merespons.",
    "en": "Have an internship opening, entry-level role, or web/backend project in mind? Pick a quick topic or share a brief note below so I can reply directly."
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
    "id": "File CV (PDF)",
    "en": "CV File (PDF)"
  },
  "res_cv_update": {
    "id": "Diperbarui 2027",
    "en": "Updated 2027"
  },
  "res_cv_click": {
    "id": "Klik untuk Pratinjau",
    "en": "Click to Preview"
  },
  "res_cv_download": {
    "id": "Unduh CV (ID)",
    "en": "Download CV (EN)"
  },
  "res_cv_download_id": {
    "id": "Unduh CV (ID)",
    "en": "Indonesian CV (PDF)"
  },
  "res_cv_download_en": {
    "id": "CV Bahasa Inggris",
    "en": "Download CV (EN)"
  },
  "res_cert_filter_all": {
    "id": "Semua",
    "en": "All"
  },
  "res_cert_filter_bootcamp": {
    "id": "Bootcamp & Sertifikasi",
    "en": "Bootcamps & Certifications"
  },
  "res_cert_filter_org": {
    "id": "Organisasi & Pengalaman",
    "en": "Leadership & Experience"
  },
  "res_cert_filter_workshop": {
    "id": "Workshop & Seminar",
    "en": "Workshops & Seminars"
  },
  "err_404_title": {
    "id": "Halaman Tidak Ditemukan",
    "en": "Page Not Found"
  },
  "err_404_desc": {
    "id": "Sepertinya halaman yang Anda cari sudah dipindahkan, dihapus, atau mungkin belum pernah ada.",
    "en": "The page you are looking for may have been moved, removed, or never existed."
  },
  "err_404_home": {
    "id": "Kembali ke Beranda",
    "en": "Back to Home"
  },
  "err_404_projects": {
    "id": "Lihat Proyek",
    "en": "View Projects"
  },
  "res_chart_t1": {
    "id": "Skill & Tools",
    "en": "Skills & Tools"
  },
  "res_chart_sub": {
    "id": "Teknologi dan perangkat yang aktif digunakan dalam pengembangan proyek nyata.",
    "en": "Technologies and tools actively used across real projects."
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
    "id": "Full-Stack Web (Next.js / React)",
    "en": "Full-Stack Web (Next.js / React)"
  },
  "res_skill_api": {
    "id": "Backend REST API (FastAPI / Express)",
    "en": "Backend REST API (FastAPI / Express)"
  },
  "res_skill_fast": {
    "id": "PostgreSQL & Supabase RLS",
    "en": "PostgreSQL & Supabase RLS"
  },
  "res_skill_team": {
    "id": "Integrasi AI & Agentic AI",
    "en": "Web AI & Agentic AI"
  },
  "res_skill_prob": {
    "id": "Pytest & Git/GitLab",
    "en": "Pytest & Git/GitLab"
  },
  "res_skill_adapt": {
    "id": "Figma UI/UX & Office Expert",
    "en": "Figma UI/UX & Office Expert"
  },
  "splash_kicker": {
    "id": "PORTOFOLIO · YOGYAKARTA",
    "en": "PORTFOLIO · YOGYAKARTA"
  },
  "splash_role_line": {
    "id": "Web Developer & UI/UX",
    "en": "Web Developer & UI/UX"
  },
  "splash_desc": {
    "id": "Mahasiswa Teknik Informatika UNU Yogyakarta yang membangun aplikasi web modern, API & database terstruktur, serta antarmuka yang bersih dan responsif.",
    "en": "Informatics student at UNU Yogyakarta crafting modern web applications, structured APIs & databases, and clean, responsive user interfaces."
  },
  "splash_enter_cta": {
    "id": "Masuk ke Beranda",
    "en": "Enter Portfolio"
  },
  "splash_scroll_hint": {
    "id": "Scroll ke bawah",
    "en": "Scroll down"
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

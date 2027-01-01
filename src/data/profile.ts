/**
 * DATA UTAMA PORTOFOLIO (TypeScript)
 * ==================================
 * Edit file ini untuk memperbarui semua konten situs.
 */
import type { ProfileData, ProjectItem } from "@/types/portfolio";

export const PROFILE: ProfileData = {
  "name": "Muchamad Yazid Ardani",
  "nickname": "Yazid",
  "tagline": {
    "id": "Mahasiswa Teknik Informatika · Web & Backend Developer · UI/UX",
    "en": "Informatics Student · Web & Backend Developer · UI/UX"
  },
  "taglineSub": {
    "id": "Mahasiswa Semester 5 Teknik Informatika UNU Yogyakarta yang membangun aplikasi web full-stack, backend REST API teruji, dan antarmuka responsif melalui proyek nyata.",
    "en": "5th-semester Informatics student at UNU Yogyakarta building full-stack web apps, tested backend REST APIs, and responsive interfaces through real projects."
  },
  "email": "muhzee16@gmail.com",
  "phone": "+62 819-1568-0315",
  "location": "Yogyakarta, Indonesia",
  "github": "https://github.com/yazid-solo",
  "linkedin": "https://www.linkedin.com/in/muchamad-yazid-ardani-a88a0931b/",
  "instagram": "https://www.instagram.com/muhzee17/",
  "whatsapp": "https://wa.me/6281915680315",
  "university": "Universitas Nahdlatul Ulama Yogyakarta",
  "semester": 5,
  "faculty": "Fakultas Teknologi Informasi",
  "major": "Teknik Informatika",
  "bio": {
    "id": "Mahasiswa Semester 5 Teknik Informatika di UNU Yogyakarta dengan fokus pada pengembangan web full-stack, arsitektur backend API & basis data, serta desain antarmuka. Terbiasa bekerja mandiri maupun bersama tim untuk mewujudkan kebutuhan nyata menjadi aplikasi yang terstruktur dan teruji.",
    "en": "5th-semester Informatics student at UNU Yogyakarta focused on full-stack web development, backend API & database architecture, and interface design. Experienced working solo and in teams to turn real requirements into structured, tested applications."
  },
  "about": {
    "id": "Saya adalah mahasiswa Semester 5 Teknik Informatika di Universitas Nahdlatul Ulama Yogyakarta yang berfokus pada pengembangan web modern, perancangan REST API dan basis data relasional, serta desain antarmuka (UI/UX). Melalui proyek perkuliahan, bootcamp industri, dan kompetisi perangkat lunak, saya terbiasa menulis kode terstruktur, menerapkan kontrol versi Git, menguji endpoint dengan pytest/Postman, serta menelusuri bug secara sistematis.\n\nDi samping pengembangan perangkat lunak, pengalaman praktik kerja lapangan, organisasi kampus, dan sertifikasi Microsoft Office melatih saya menjaga kerapian dokumentasi, disiplin jadwal, serta komunikasi kerja yang jelas.",
    "en": "I am a 5th-semester Informatics student at Universitas Nahdlatul Ulama Yogyakarta focused on modern web development, REST API and relational database design, and UI/UX prototyping. Across university projects, an industry bootcamp, and software competitions, I practice writing structured code, working with Git, verifying APIs with pytest/Postman, and debugging systematically.\n\nAlongside software development, field internships, campus leadership, and Microsoft Office certification trained me to keep documentation tidy, meet schedules reliably, and communicate clearly."
  },
  "highlights": [
    {
      "icon": "learning",
      "title": {
        "id": "Fokus Belajar",
        "en": "Structured Learning"
      },
      "desc": {
        "id": "Membiasakan belajar rutin dari dokumentasi resmi, studi kasus proyek, dan evaluasi kode untuk terus memperkuat dasar rekayasa perangkat lunak.",
        "en": "Building steady habits through official documentation, project case studies, and code reviews to strengthen software engineering fundamentals."
      },
      "color": "rgba(99,102,241,0.2)",
      "accentColor": "#818cf8",
      "glowColor": "rgba(99,102,241,0.3)",
      "borderHover": "rgba(99,102,241,0.4)",
      "tags": [
        {
          "id": "Self-learning",
          "en": "Self-learning"
        },
        {
          "id": "Dokumentasi",
          "en": "Documentation"
        },
        {
          "id": "Praktik",
          "en": "Practice"
        }
      ],
      "image": "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=960&q=80&auto=format&fit=crop"
    },
    {
      "icon": "web",
      "title": {
        "id": "Pengembangan Web",
        "en": "Web Development"
      },
      "desc": {
        "id": "Membangun aplikasi web dari sisi antarmuka React/Next.js hingga integrasi REST API (FastAPI, Node.js) dan database PostgreSQL/Supabase.",
        "en": "Building web applications from React/Next.js interfaces through REST API integration (FastAPI, Node.js) and PostgreSQL/Supabase databases."
      },
      "color": "rgba(20,184,166,0.2)",
      "accentColor": "#2dd4bf",
      "glowColor": "rgba(20,184,166,0.3)",
      "borderHover": "rgba(20,184,166,0.4)",
      "tags": [
        {
          "id": "Next.js",
          "en": "Next.js"
        },
        {
          "id": "React",
          "en": "React"
        },
        {
          "id": "FastAPI",
          "en": "FastAPI"
        },
        {
          "id": "Node.js",
          "en": "Node.js"
        }
      ],
      "image": "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=960&q=80&auto=format&fit=crop"
    },
    {
      "icon": "design",
      "title": {
        "id": "UI & Graphic Design",
        "en": "UI & Graphic Design"
      },
      "desc": {
        "id": "Merancang antarmuka dan materi visual yang rapi menggunakan Figma dan Canva, mulai dari wireframe, prototipe interaktif, hingga poster dan infografis acara.",
        "en": "Designing clean interfaces and visual assets in Figma and Canva, covering wireframes, interactive prototypes, event posters, and infographics."
      },
      "color": "rgba(244,63,94,0.2)",
      "accentColor": "#fb7185",
      "glowColor": "rgba(244,63,94,0.3)",
      "borderHover": "rgba(244,63,94,0.4)",
      "tags": [
        {
          "id": "Figma",
          "en": "Figma"
        },
        {
          "id": "Prototyping",
          "en": "Prototyping"
        },
        {
          "id": "UI Design",
          "en": "UI Design"
        },
        {
          "id": "Canva",
          "en": "Canva"
        }
      ],
      "image": "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=960&q=80&auto=format&fit=crop"
    },
    {
      "icon": "problem",
      "title": {
        "id": "Problem Solving",
        "en": "Problem Solving"
      },
      "desc": {
        "id": "Mengurai kendala teknis menjadi langkah kecil yang terukur, menelusuri akar error secara tenang, dan memverifikasi solusi sebelum diterapkan.",
        "en": "Breaking technical issues into manageable steps, tracing root causes calmly, and verifying fixes before shipping."
      },
      "color": "rgba(245,158,11,0.2)",
      "accentColor": "#fbbf24",
      "glowColor": "rgba(245,158,11,0.3)",
      "borderHover": "rgba(245,158,11,0.4)",
      "tags": [
        {
          "id": "Analitis",
          "en": "Analytical"
        },
        {
          "id": "Debugging",
          "en": "Debugging"
        },
        {
          "id": "Logika",
          "en": "Logic"
        }
      ],
      "image": "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=960&q=80&auto=format&fit=crop"
    },
    {
      "icon": "office",
      "title": {
        "id": "Office & Produktivitas",
        "en": "Office & Productivity"
      },
      "desc": {
        "id": "Terampil mengoperasikan Microsoft Office (Word, Excel, PowerPoint; tersertifikasi predikat Expert 25 JP) dan Google Workspace untuk administrasi dan pengolahan data.",
        "en": "Skilled in Microsoft Office (Word, Excel, PowerPoint; certified Expert predicate, 25 training hours) and Google Workspace for structured reporting and administration."
      },
      "color": "rgba(16,185,129,0.2)",
      "accentColor": "#34d399",
      "glowColor": "rgba(16,185,129,0.3)",
      "borderHover": "rgba(16,185,129,0.4)",
      "tags": [
        {
          "id": "Ms. Excel",
          "en": "Ms. Excel"
        },
        {
          "id": "Ms. Word",
          "en": "Ms. Word"
        },
        {
          "id": "PowerPoint",
          "en": "PowerPoint"
        },
        {
          "id": "Workspace",
          "en": "Workspace"
        }
      ],
      "image": "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=960&q=80&auto=format&fit=crop"
    },
    {
      "icon": "backend",
      "title": {
        "id": "Backend & Database",
        "en": "Backend & Database"
      },
      "desc": {
        "id": "Merancang RESTful API dengan FastAPI (Pydantic, pytest) dan Node.js (Express), autentikasi JWT, isolasi multi-tenant Supabase RLS, keamanan anti-SSRF, serta skema PostgreSQL dan MySQL.",
        "en": "Designing RESTful APIs with FastAPI (Pydantic, pytest) and Node.js (Express), JWT authentication, Supabase RLS multi-tenant isolation, anti-SSRF validation, and PostgreSQL/MySQL schemas."
      },
      "color": "rgba(59,130,246,0.2)",
      "accentColor": "#3b82f6",
      "glowColor": "rgba(59,130,246,0.3)",
      "borderHover": "rgba(59,130,246,0.4)",
      "tags": [
        "FastAPI",
        "PostgreSQL",
        "Supabase RLS",
        "Pytest"
      ],
      "image": "https://images.unsplash.com/photo-1555099962-4199c345e5dd?w=960&q=80&auto=format&fit=crop"
    },
    {
      "icon": "frontend",
      "title": {
        "id": "Modern Frontend",
        "en": "Modern Frontend"
      },
      "desc": {
        "id": "Membangun antarmuka responsif dan terstruktur dengan Next.js, React, TypeScript, Vite, dan Tailwind CSS untuk desktop maupun perangkat mobile.",
        "en": "Building responsive, maintainable interfaces with Next.js, React, TypeScript, Vite, and Tailwind CSS for both desktop and mobile devices."
      },
      "color": "rgba(168,85,247,0.2)",
      "accentColor": "#a855f7",
      "glowColor": "rgba(168,85,247,0.3)",
      "borderHover": "rgba(168,85,247,0.4)",
      "tags": [
        "Next.js",
        "React",
        "TypeScript",
        "Tailwind CSS"
      ],
      "image": "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=960&q=80&auto=format&fit=crop"
    },
    {
      "icon": "devops",
      "title": {
        "id": "Deployment & Docker",
        "en": "Deployment & Docker"
      },
      "desc": {
        "id": "Mengelola rilis aplikasi web di Vercel dan Netlify, kolaborasi branch melalui GitHub dan GitLab, serta menyusun konfigurasi dasar Dockerfile untuk kontainerisasi backend.",
        "en": "Managing web releases on Vercel and Netlify, branch workflows across GitHub and GitLab, and writing foundational Dockerfile setups for backend containerization."
      },
      "color": "rgba(14,165,233,0.2)",
      "accentColor": "#0ea5e9",
      "glowColor": "rgba(14,165,233,0.3)",
      "borderHover": "rgba(14,165,233,0.4)",
      "tags": [
        "Git/GitLab",
        "Docker",
        "Vercel",
        "Netlify"
      ],
      "image": "https://images.unsplash.com/photo-1605745341112-85968b19335b?w=960&q=80&auto=format&fit=crop"
    },
    {
      "icon": "workflow",
      "title": {
        "id": "Integrasi AI",
        "en": "AI & Agentic Integration"
      },
      "desc": {
        "id": "Mengintegrasikan kemampuan AI dan alur kerja Agentic AI ke dalam berbagai proyek aplikasi web secara menyeluruh—mencakup pemrosesan multimodal, orkestrasi tool-calling, validasi logika deterministik, hingga multi-provider AI gateway.",
        "en": "Integrating AI capabilities and Agentic AI workflows across web application projects end-to-end—covering multimodal input handling, tool-calling orchestration, deterministic logic validation, and multi-provider AI gateways."
      },
      "color": "rgba(217,70,239,0.2)",
      "accentColor": "#e879f9",
      "glowColor": "rgba(217,70,239,0.3)",
      "borderHover": "rgba(217,70,239,0.4)",
      "tags": [
        {
          "id": "Agentic AI",
          "en": "Agentic AI"
        },
        {
          "id": "AI WebApp",
          "en": "AI WebApp"
        },
        {
          "id": "AI Gateway",
          "en": "AI Gateway"
        }
      ],
      "image": "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=960&q=80&auto=format&fit=crop"
    }
  ],
  "stats": [
    {
      "label": {
        "id": "Semester Aktif",
        "en": "Active Semester"
      },
      "value": "5"
    },
    {
      "label": {
        "id": "Proyek Portofolio",
        "en": "Portfolio Projects"
      },
      "value": "15"
    },
    {
      "label": {
        "id": "Sertifikat",
        "en": "Certificates"
      },
      "value": "27"
    },
    {
      "label": {
        "id": "Organisasi",
        "en": "Organizations"
      },
      "value": "5"
    }
  ],
  "tools": [
    {
      "name": "HTML5",
      "icon": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/html5/html5-original.svg",
      "color": "#e34f26"
    },
    {
      "name": "CSS3",
      "icon": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/css3/css3-original.svg",
      "color": "#1572b6"
    },
    {
      "name": "JavaScript",
      "icon": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/javascript/javascript-original.svg",
      "color": "#f7df1e"
    },
    {
      "name": "TypeScript",
      "icon": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/typescript/typescript-original.svg",
      "color": "#3178c6"
    },
    {
      "name": "Python",
      "icon": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/python/python-original.svg",
      "color": "#3776ab"
    },
    {
      "name": "Next.js",
      "icon": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/nextjs/nextjs-original.svg",
      "style": "filter: invert(1);",
      "color": "#ffffff"
    },
    {
      "name": "React",
      "icon": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/react/react-original.svg",
      "color": "#61dafb"
    },
    {
      "name": "Tailwind CSS",
      "icon": "/assets/Foto_Logo/tailwindcss.svg",
      "color": "#38bdf8"
    },
    {
      "name": "Bootstrap",
      "icon": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/bootstrap/bootstrap-original.svg",
      "color": "#7952b3"
    },
    {
      "name": "FastAPI",
      "icon": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/fastapi/fastapi-original.svg",
      "color": "#009688"
    },
    {
      "name": "Pydantic",
      "icon": "/assets/Foto_Logo/pydantic.svg",
      "color": "#e520e9"
    },
    {
      "name": "Vite",
      "icon": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/vitejs/vitejs-original.svg",
      "color": "#646CFF"
    },
    {
      "name": "Zustand",
      "icon": "/assets/Foto_Logo/zustand.png",
      "color": "#d49a6a"
    },
    {
      "name": "Node.js",
      "icon": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/nodejs/nodejs-original.svg",
      "color": "#339933"
    },
    {
      "name": "Express.js",
      "icon": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/express/express-original.svg",
      "style": "filter: invert(1);",
      "color": "#ffffff"
    },
    {
      "name": "Figma",
      "icon": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/figma/figma-original.svg",
      "color": "#f24e1e"
    },
    {
      "name": "Git",
      "icon": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/git/git-original.svg",
      "color": "#f05032"
    },
    {
      "name": "GitHub",
      "icon": "https://cdn.simpleicons.org/github/white",
      "color": "#ffffff"
    },
    {
      "name": "GitLab",
      "icon": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/gitlab/gitlab-original.svg",
      "color": "#fc6d26"
    },
    {
      "name": "Vercel",
      "icon": "https://cdn.simpleicons.org/vercel/white",
      "style": "width: 20px; height: 20px;",
      "color": "#ffffff"
    },
    {
      "name": "Netlify",
      "icon": "/assets/Foto_Logo/netlify.svg",
      "style": "width: 22px; height: 22px;",
      "color": "#00C7B7"
    },
    {
      "name": "Postman",
      "icon": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/postman/postman-original.svg",
      "color": "#ff6c37"
    },
    {
      "name": "MySQL",
      "icon": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/mysql/mysql-original.svg",
      "color": "#4479a1"
    },
    {
      "name": "PostgreSQL",
      "icon": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/postgresql/postgresql-original.svg",
      "color": "#336791"
    },
    {
      "name": "Supabase",
      "icon": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/supabase/supabase-original.svg",
      "color": "#3ecf8e"
    },
    {
      "name": "Canva",
      "icon": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/canva/canva-original.svg",
      "style": "width: 28px; height: 28px;",
      "color": "#00c4cc"
    },
    {
      "name": "Photoshop",
      "icon": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/photoshop/photoshop-original.svg",
      "color": "#31a8ff"
    },
    {
      "name": "MS Excel",
      "icon": "/assets/Foto_Logo/excel.svg",
      "style": "width: 24px; height: 24px;",
      "color": "#107c41"
    },
    {
      "name": "MS Word",
      "icon": "/assets/Foto_Logo/word.svg",
      "style": "width: 24px; height: 24px;",
      "color": "#2b579a"
    },
    {
      "name": "MS PowerPoint",
      "icon": "/assets/Foto_Logo/powerpoint.svg",
      "style": "width: 24px; height: 24px;",
      "color": "#d24726"
    },
    {
      "name": "Pytest",
      "icon": "/assets/Foto_Logo/pytest.svg",
      "color": "#0a9edc"
    },
    {
      "name": "Docker",
      "icon": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/docker/docker-original.svg",
      "color": "#2496ed"
    },
    {
      "name": "Swagger",
      "icon": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/swagger/swagger-original.svg",
      "color": "#85ea2d"
    },
    {
      "name": "phpMyAdmin",
      "icon": "https://upload.wikimedia.org/wikipedia/commons/4/4f/PhpMyAdmin_logo.svg",
      "color": "#6c78af"
    },
    {
      "name": "Google Colab",
      "icon": "/assets/Foto_Logo/googlecolab.svg",
      "color": "#F9AB00"
    },
    {
      "name": "CapCut",
      "icon": "/assets/Foto_Logo/capcut.svg",
      "color": "#ffffff"
    },
    {
      "name": "ChatGPT",
      "icon": "/assets/Foto_Logo/chatgpt.svg",
      "color": "#10a37f"
    },
    {
      "name": "GitHub Copilot",
      "icon": "/assets/Foto_Logo/copilot.svg",
      "color": "#ffffff"
    },
    {
      "name": "Claude",
      "icon": "/assets/Foto_Logo/claude.svg",
      "color": "#d97757"
    },
    {
      "name": "Google Gemini",
      "icon": "/assets/Foto_Logo/gemini.svg",
      "color": "#1a73e8"
    },
    {
      "name": "Antigravity IDE",
      "icon": "/assets/Foto_Logo/antigravity.svg",
      "color": "#4285f4"
    },
    {
      "name": "Kiro",
      "icon": "/assets/Foto_Logo/kiro.svg",
      "color": "#9046ff"
    },
    {
      "name": "Stitch",
      "icon": "/assets/Foto_Logo/stitch.png",
      "style": "width: 26px; height: 26px; border-radius: 999px;",
      "color": "#60a5fa"
    }
  ],
  "skills": [
    {
      "category": {
        "id": "Pemrograman & Framework",
        "en": "Programming & Frameworks"
      },
      "image": "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600&q=80",
      "items": [
        {
          "name": "HTML5",
          "icon": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/html5/html5-original.svg"
        },
        {
          "name": "CSS3",
          "icon": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/css3/css3-original.svg"
        },
        {
          "name": "JavaScript",
          "icon": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/javascript/javascript-original.svg"
        },
        {
          "name": "TypeScript",
          "icon": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/typescript/typescript-original.svg"
        },
        {
          "name": "Python",
          "icon": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/python/python-original.svg"
        },
        {
          "name": "Next.js",
          "icon": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/nextjs/nextjs-original.svg",
          "filter": "invert(1)"
        },
        {
          "name": "React",
          "icon": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/react/react-original.svg"
        },
        {
          "name": "Vite",
          "icon": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/vitejs/vitejs-original.svg"
        },
        {
          "name": "Zustand",
          "icon": "/assets/Foto_Logo/zustand.png"
        },
        {
          "name": "Node.js",
          "icon": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/nodejs/nodejs-original.svg"
        },
        {
          "name": "Express.js",
          "icon": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/express/express-original.svg",
          "filter": "invert(1)"
        },
        {
          "name": "FastAPI",
          "icon": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/fastapi/fastapi-original.svg"
        },
        {
          "name": "Pydantic",
          "icon": "/assets/Foto_Logo/pydantic.svg"
        }
      ]
    },
    {
      "category": {
        "id": "Desain, Styling & Deployment",
        "en": "Design, Styling & Deployment"
      },
      "image": "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=600&q=80",
      "items": [
        {
          "name": "Figma UI/UX",
          "icon": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/figma/figma-original.svg"
        },
        {
          "name": "Tailwind CSS",
          "icon": "/assets/Foto_Logo/tailwindcss.svg"
        },
        {
          "name": "Bootstrap",
          "icon": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/bootstrap/bootstrap-original.svg"
        },
        {
          "name": "Canva",
          "icon": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/canva/canva-original.svg"
        },
        {
          "name": "Adobe Photoshop",
          "icon": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/photoshop/photoshop-original.svg"
        },
        {
          "name": "Git / GitHub",
          "icon": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/git/git-original.svg"
        },
        {
          "name": "GitLab",
          "icon": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/gitlab/gitlab-original.svg"
        },
        {
          "name": "Vercel",
          "icon": "https://cdn.simpleicons.org/vercel/white"
        },
        {
          "name": "Netlify",
          "icon": "/assets/Foto_Logo/netlify.svg"
        },
        {
          "name": "Docker",
          "icon": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/docker/docker-original.svg"
        },
        {
          "name": "CapCut",
          "icon": "/assets/Foto_Logo/capcut.svg"
        }
      ]
    },
    {
      "category": {
        "id": "Database, API & Testing",
        "en": "Database, API & Testing"
      },
      "image": "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&q=80",
      "items": [
        {
          "name": "PostgreSQL",
          "icon": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/postgresql/postgresql-original.svg"
        },
        {
          "name": "MySQL",
          "icon": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/mysql/mysql-original.svg"
        },
        {
          "name": "Supabase (RLS)",
          "icon": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/supabase/supabase-original.svg"
        },
        {
          "name": "Pytest",
          "icon": "/assets/Foto_Logo/pytest.svg"
        },
        {
          "name": "Postman",
          "icon": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/postman/postman-original.svg"
        },
        {
          "name": "Swagger",
          "icon": "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/swagger/swagger-original.svg"
        },
        {
          "name": "phpMyAdmin",
          "icon": "https://upload.wikimedia.org/wikipedia/commons/4/4f/PhpMyAdmin_logo.svg"
        }
      ]
    },
    {
      "category": {
        "id": "Produktivitas & Office",
        "en": "Productivity & Office"
      },
      "image": "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80",
      "items": [
        {
          "name": "MS Excel / Sheets",
          "icon": "/assets/Foto_Logo/excel.svg"
        },
        {
          "name": "MS Word / Docs",
          "icon": "/assets/Foto_Logo/word.svg"
        },
        {
          "name": "MS PowerPoint",
          "icon": "/assets/Foto_Logo/powerpoint.svg"
        },
        {
          "name": "Google Colab",
          "icon": "/assets/Foto_Logo/googlecolab.svg"
        }
      ]
    },
    {
      "category": {
        "id": "Integrasi AI & Alat Bantu",
        "en": "AI Integration & Workflow Tools"
      },
      "image": "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=600&q=80",
      "items": [
        {
          "name": "Google Gemini",
          "icon": "/assets/Foto_Logo/gemini.svg"
        },
        {
          "name": "GitHub Copilot",
          "icon": "/assets/Foto_Logo/copilot.svg"
        },
        {
          "name": "Claude",
          "icon": "/assets/Foto_Logo/claude.svg"
        },
        {
          "name": "ChatGPT",
          "icon": "/assets/Foto_Logo/chatgpt.svg"
        },
        {
          "name": "Antigravity IDE",
          "icon": "/assets/Foto_Logo/antigravity.svg"
        }
      ]
    }
  ],
  "education": [
    {
      "institution": {
        "id": "Universitas Nahdlatul Ulama Yogyakarta",
        "en": "Universitas Nahdlatul Ulama Yogyakarta"
      },
      "degree": {
        "id": "S1 Teknik Informatika · IPK 3,84 / 4,00",
        "en": "B.Sc. in Informatics Engineering · GPA 3.84 / 4.00"
      },
      "period": {
        "id": "2024 - Sekarang (Est. 2028)",
        "en": "2024 - Present (Exp. 2028)"
      },
      "desc": {
        "id": "Mahasiswa aktif Semester 5 (IPK 3,84 / 4,00) berfokus pada rekayasa perangkat lunak, struktur data, sistem basis data, dan pengembangan web melalui proyek kuliah, bootcamp industri, kompetisi perangkat lunak, serta organisasi kampus.",
        "en": "5th-semester undergraduate (GPA 3.84 / 4.00) focusing on software engineering, data structures, database systems, and web development through coursework, an industry bootcamp, software competitions, and campus organizations."
      },
      "current": true,
      "image": "/assets/Foto_Instansi/UNU JOGJA.png",
      "bgImage": "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&q=80",
      "mapUrl": "https://maps.app.goo.gl/nGRUfRuPUjgTZYW89"
    },
    {
      "institution": {
        "id": "SMK Ma'arif Al-Munawwir Yogyakarta",
        "en": "SMK Ma'arif Al-Munawwir Yogyakarta"
      },
      "degree": {
        "id": "Teknik Kendaraan Ringan Otomotif (TKRO)",
        "en": "Light Vehicle Automotive Engineering"
      },
      "period": "2021 - 2024",
      "desc": {
        "id": "Menyelesaikan pendidikan vokasi teknis dan dua program praktik kerja lapangan (PKL), ditunjang pembentukan disiplin kerja di lingkungan pesantren.",
        "en": "Completed vocational technical education and two field internships (PKL), supported by structured discipline in a boarding school environment."
      },
      "current": false,
      "image": "/assets/Foto_Instansi/SMK Almunawwir.png",
      "bgImage": "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=800&q=80",
      "mapUrl": "https://maps.app.goo.gl/Yaf47HziSARyHBvZ6"
    }
  ],
  "experience": [
    {
      "role": {
        "id": "Affiliate Marketer & Sales",
        "en": "Affiliate Marketer & Sales"
      },
      "company": {
        "id": "Binco Ran Nusantara",
        "en": "Binco Ran Nusantara"
      },
      "period": {
        "id": "Mei - Agustus 2024",
        "en": "May - August 2024"
      },
      "type": {
        "id": "Pekerja Lepas (Freelance)",
        "en": "Freelance"
      },
      "image": "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=800&q=80",
      "mapUrl": "https://maps.app.goo.gl/XStrV8xPTqCzMZFT7",
      "tasks": [
        {
          "id": "Memasarkan produk secara langsung ke konsumen melalui pameran UMKM dan pasar lokal.",
          "en": "Marketed products directly to customers at MSME exhibitions and local markets."
        },
        {
          "id": "Menjelaskan keunggulan produk ramah lingkungan serta melayani pertanyaan calon pembeli.",
          "en": "Communicated eco-friendly product benefits and assisted prospective buyers."
        },
        {
          "id": "Mengelola konten promosi digital melalui Instagram, TikTok, dan WhatsApp untuk memperluas jangkauan.",
          "en": "Managed digital promotional content across Instagram, TikTok, and WhatsApp to broaden reach."
        }
      ]
    },
    {
      "role": {
        "id": "Teknisi Lapangan (Magang)",
        "en": "Field Technical Intern"
      },
      "company": {
        "id": "JASATEC Yogyakarta",
        "en": "JASATEC Yogyakarta"
      },
      "period": {
        "id": "April - Juni 2024",
        "en": "April - June 2024"
      },
      "type": {
        "id": "Praktik Kerja Lapangan (PKL)",
        "en": "Field Work Internship (PKL)"
      },
      "image": "https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?w=800&q=80",
      "mapUrl": "https://maps.app.goo.gl/TATmJDyaN5MEzLCB6",
      "tasks": [
        {
          "id": "Membantu inspeksi dan pemeliharaan teknis rutin di bawah supervisi teknisi senior.",
          "en": "Assisted with routine technical inspections and maintenance under senior technician supervision."
        },
        {
          "id": "Melakukan pengecekan dan troubleshooting terstruktur untuk menemukan sumber kendala teknis.",
          "en": "Conducted structured diagnostics and troubleshooting to identify root technical issues."
        },
        {
          "id": "Menerapkan prosedur operasional standar (SOP), keselamatan kerja, dan pencatatan log harian secara tertib.",
          "en": "Followed standard operating procedures (SOP), workplace safety rules, and daily work logging."
        }
      ]
    },
    {
      "role": {
        "id": "Teknisi Pemeliharaan (Magang)",
        "en": "Maintenance Technician (Intern)"
      },
      "company": {
        "id": "Band Motor Yogyakarta",
        "en": "Band Motor Yogyakarta"
      },
      "type": {
        "id": "Praktik Kerja Lapangan (PKL)",
        "en": "Field Work Internship (PKL)"
      },
      "period": {
        "id": "Desember 2022 - Maret 2023",
        "en": "December 2022 - March 2023"
      },
      "image": "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=800&q=80",
      "mapUrl": "https://maps.app.goo.gl/eyYpXecH4JVaXpVh8",
      "tasks": [
        {
          "id": "Menjalankan perawatan preventif berkala dan pengujian fungsi komponen teknis sesuai jadwal.",
          "en": "Performed scheduled preventive maintenance and functional checks on technical components."
        },
        {
          "id": "Melakukan pemeriksaan kelistrikan dasar, pengecekan tegangan, dan penggantian unit daya.",
          "en": "Handled basic electrical inspections, voltage checks, and power unit replacements."
        },
        {
          "id": "Mendukung kelancaran operasional harian bengkel dengan ketelitian, disiplin, dan kerja sama tim.",
          "en": "Supported daily workshop operations with attention to detail, discipline, and teamwork."
        }
      ]
    }
  ],
  "training": [
    {
      "title": "Professional Developer Bootcamp Program Batch 1 under Stechoq Academy x Innovative Academy",
      "organizer": "Stechoq Academy x Innovative Academy",
      "period": "Mar - Apr 2026",
      "desc": {
        "id": "Bootcamp pengembangan perangkat lunak selama 1,5 bulan (9 Maret - 30 April 2026) di EDS Building UGM dengan predikat 'Excellent'. Menyelesaikan proyek akhir Warehouse Management System secara tim dengan alur Git dan simulasi kerja industri.",
        "en": "1.5-month software development bootcamp (March 9 - April 30, 2026) at EDS Building, Gadjah Mada University with 'Excellent' performance. Completed the collaborative Warehouse Management System final project using Git workflows."
      },
      "image": "/assets/Foto-Sertifikat/Sertifikat Professional Developer Bootcamp Program Batch 1 under Stechoq Academy x Innovative.png",
      "url": "/assets/Sertifikat/Sertifikat Professional Developer Bootcamp Program Batch 1 under Stechoq Academy x Innovative.pdf"
    },
    {
      "title": "Samsung Innovation Campus Batch 7",
      "organizer": "Samsung / Dibimbing.id",
      "period": "2025/2026",
      "desc": {
        "id": "Stage 1: Code Kickstart Python Programming (26 jam, 15 Agustus - 13 September 2025). Mencakup dasar pemrograman Python, alur kontrol, fungsi, list dan dictionary, pengolahan file & CSV, serta proyek praktik Python.",
        "en": "Stage 1: Code Kickstart Python Programming (26 hours, August 15 - September 13, 2025). Covered Python fundamentals, control flow, functions, lists & dictionaries, file/CSV handling, and a hands-on Python project."
      },
      "image": "/assets/Foto-Sertifikat/Sertifikat Samsung Innovation Campus.png",
      "url": "/assets/Sertifikat/Sertifikat Samsung Innovation Campus.pdf"
    },
    {
      "title": "Learning Track Digital Marketing - Future Talent Hub 2026",
      "organizer": "Pijar Foundation x Temasek Foundation",
      "period": "2026",
      "desc": {
        "id": "Pembelajaran asinkronus bidang Digital Marketing pada program Future Talent Hub oleh Pijar Foundation bersama Temasek Foundation. Menyelesaikan seluruh modul dengan Nilai Akhir 92,0 dan Predikat A (Sangat Baik).",
        "en": "Asynchronous Digital Marketing track under the Future Talent Hub program by Pijar Foundation and Temasek Foundation. Completed all modules with a Final Score of 92.0 and Grade A (Excellent)."
      },
      "image": "/assets/Foto-Sertifikat/Sertifikat Learning Track Digital Marketing Future Talent Hub 2026.png",
      "url": "/assets/Sertifikat/Sertifikat Learning Track Digital Marketing-Future Talent Hub 2026.pdf"
    },
    {
      "title": "Bootcamp Sertifikasi Microsoft Office Specialist (Excel, Word, PowerPoint)",
      "organizer": "KarirNex",
      "period": "2026",
      "desc": {
        "id": "Program pelatihan intensif 25 JP dengan predikat Expert. Mencakup pengolahan data Excel (rumus analisis, PivotTable, dasar Macro VBA), penyusunan dokumen Word, dan desain presentasi PowerPoint.",
        "en": "25-hour intensive training program completed with an Expert predicate. Covered Excel data analysis (lookup formulas, PivotTables, Macro VBA basics), structured Word documents, and PowerPoint design."
      },
      "image": "/assets/Foto-Sertifikat/Sertifikat bootcamp sertifikasi microsoft office excel word powerpoint specialist.png",
      "url": "/assets/Sertifikat/Sertifikat_Bootcamp_Microsoft_Office.pdf"
    },
    {
      "title": "Coding Camp: Intro to Software Engineering",
      "organizer": "RevoU",
      "period": "2026",
      "desc": {
        "id": "Pelatihan pengenalan rekayasa perangkat lunak selama 1 minggu dari RevoU yang mencakup alur kerja pengembangan web, dasar logika pemrograman, dan praktik membangun halaman web.",
        "en": "1-week introductory software engineering training from RevoU covering web development workflows, core programming logic, and hands-on web page building."
      },
      "image": "/assets/Foto-Sertifikat/Sertifikat Dicoding.png",
      "url": "/assets/Sertifikat/CCSE.pdf"
    },
    {
      "title": "AI Productivity and AI API Integration for Developers",
      "organizer": "Hacktiv8 Indonesia",
      "period": "Mei 2026",
      "desc": {
        "id": "Kursus program Maju Bareng AI selama 10 jam (9-11 Mei 2026) dari Hacktiv8 Indonesia mengenai produktivitas developer dan praktik integrasi AI API ke dalam aplikasi.",
        "en": "10-hour Maju Bareng AI course (May 9-11, 2026) hosted by Hacktiv8 Indonesia covering developer productivity and practical AI API integration into applications."
      },
      "image": "/assets/Foto-Sertifikat/Sertifikat AI Productivity and AI API Integration for Developers.png",
      "url": "/assets/Sertifikat/AI Productivity and AI API Integration for Developers.pdf"
    },
    {
      "title": {
        "id": "AI Praktis untuk Produktivitas",
        "en": "Practical AI for Productivity"
      },
      "organizer": "Dicoding Indonesia",
      "period": "Jun 2026",
      "desc": {
        "id": "Kelas kompetensi 20 jam (lulus 8 Juni 2026) mengenai pemanfaatan AI secara efektif, prompt engineering, serta prinsip etika dan keamanan penggunaan AI dalam pekerjaan sehari-hari.",
        "en": "20-hour competency course (completed June 8, 2026) covering effective AI adoption, prompt engineering, and responsible, secure AI usage in everyday work."
      },
      "image": "/assets/Foto-Sertifikat/Sertifikat AI Praktis untuk Produktivitas.png",
      "url": "/assets/Sertifikat/AI Praktis untuk Produktivitas.pdf"
    },
    {
      "title": {
        "id": "Siswa Tersertifikasi Gemini - Universitas",
        "en": "Gemini Certified Student - University"
      },
      "organizer": "Google for Education",
      "period": "Okt 2026",
      "desc": {
        "id": "Sertifikasi resmi dari Google for Education atas pemahaman dan kompetensi dasar penggunaan Google Gemini AI di lingkungan pendidikan (berlaku 2026-2029).",
        "en": "Official Google for Education certification verifying foundational knowledge and skills in using Google Gemini AI in higher education (valid 2026-2029)."
      },
      "image": "/assets/Foto-Sertifikat/Sertifikat Gemini Student.png",
      "url": "/assets/Sertifikat/Sertifikat Gemini Student.pdf"
    },
    {
      "title": "Graphic Design & UI/UX Series",
      "organizer": "Dibimbing.id",
      "period": "Agt 2026",
      "desc": {
        "id": "Sesi pelatihan online (26-27 Agustus 2026) mengenai dasar desain grafis, prinsip UI/UX, penyusunan wireframe, hingga pembuatan prototipe antarmuka.",
        "en": "Online training series (August 26-27, 2026) covering graphic design principles, UI/UX fundamentals, wireframing, and interface prototyping."
      },
      "image": "/assets/Foto-Sertifikat/Sertifikat Graphic Design and UIUX Series.png",
      "url": "/assets/Sertifikat/Sertifikat_Graphic_Design_UIUX_Series.pdf"
    },
    {
      "title": "Integrating AI in Penetration Testing - Best Practices",
      "organizer": "Codelamp Indonesia",
      "period": "2026",
      "desc": {
        "id": "Sesi pelatihan keamanan siber mengenai praktik penerapan AI dalam simulasi penetration testing dan evaluasi kerentanan sistem.",
        "en": "Cybersecurity training session covering practical ways to incorporate AI into penetration testing workflows and vulnerability assessments."
      },
      "image": "/assets/Foto-Sertifikat/Sertifikat Codelamp .png",
      "url": "/assets/Sertifikat/Sertifikat CodeLamp Integration Ai in penetration Testing.pdf"
    },
    {
      "title": {
        "id": "Praktik Kerja Lapangan: Band Motor",
        "en": "Field Work Internship (PKL): Band Motor"
      },
      "organizer": "Band Motor Yogyakarta",
      "period": "2023",
      "desc": {
        "id": "Praktik kerja lapangan teknis selama 3 bulan (15 Desember 2022 - 19 Maret 2023) yang melatih perawatan preventif, kepatuhan prosedur keselamatan, dan troubleshooting sistematis.",
        "en": "3-month technical field internship (December 15, 2022 - March 19, 2023) focused on preventive maintenance, safety compliance, and systematic troubleshooting."
      },
      "image": "/assets/Foto-Sertifikat/Sertifikat Kerja Lapangan.png",
      "url": "/assets/Sertifikat/Sertifikat Praktik Kerja Lapangan.pdf"
    },
    {
      "title": "AI-Powered Software Engineering: Practical AI Skills for Beginner",
      "organizer": "Codelamp Indonesia",
      "period": "2026",
      "desc": {
        "id": "Workshop penerapan AI untuk membantu perencanaan, penulisan kode, debugging, dan dokumentasi dalam siklus pengembangan perangkat lunak.",
        "en": "Workshop on using AI tools to assist planning, coding, debugging, and documentation across the software development lifecycle."
      },
      "image": "/assets/Foto-Sertifikat/Sertifikat AI-Powered Software Engineering Practical AI Skills for Beginner.png",
      "url": "/assets/Sertifikat/Sertifikat AI-Powered Software Engineering Practical AI Skills for Beginner.pdf"
    },
    {
      "title": "One API, Many AI Models: OpenRouter for Beginner Developers",
      "organizer": "Codelamp Indonesia",
      "period": "2026",
      "desc": {
        "id": "Workshop penggunaan OpenRouter API untuk mengakses berbagai model LLM melalui satu endpoint, termasuk pengelolaan API key dan implementasi dasar.",
        "en": "Workshop on using the OpenRouter API to connect multiple LLM models through a single endpoint, including API key handling and basic integration."
      },
      "image": "/assets/Foto-Sertifikat/Sertifikat OpenRouter for Beginner Developers.png",
      "url": "/assets/Sertifikat/Sertifikat OpenRouter for Beginner Developers.pdf"
    },
    {
      "title": {
        "id": "Pengenalan Web & Persiapan Lingkungan Kerja",
        "en": "Web Introduction & Development Environment Setup"
      },
      "organizer": "Codelamp Indonesia",
      "period": "2026",
      "desc": {
        "id": "Sesi pengenalan cara kerja web serta konfigurasi lingkungan pengembangan seperti VS Code, browser DevTools, dan Node.js.",
        "en": "Introductory session on how the web works and setting up a clean development environment with VS Code, browser DevTools, and Node.js."
      },
      "image": "/assets/Foto-Sertifikat/Sertifikat Pengenalan Web dan Persiapan Lingkungan Kerja.png",
      "url": "/assets/Sertifikat/Pengenalan Web & Persiapan Lingkungan Kerja.pdf"
    },
    {
      "title": "Introduction to JavaScript and Development Environment Setup",
      "organizer": "Codelamp Indonesia",
      "period": "2026",
      "desc": {
        "id": "Pelatihan pengenalan sintaks dasar JavaScript, tipe data, fungsi, dan penanganan event untuk proyek web.",
        "en": "Introductory training on JavaScript syntax, data types, functions, and event handling for web projects."
      },
      "image": "/assets/Foto-Sertifikat/Sertifikat Introduction to JavaScript and Development Environment Setup.png",
      "url": "/assets/Sertifikat/Sertifikat Introduction to JavaScript and Development Environment Setup.pdf"
    },
    {
      "title": "Introduction to Version Control & Git Installation",
      "organizer": "Codelamp Indonesia",
      "period": "2026",
      "desc": {
        "id": "Pelatihan dasar version control dengan Git meliputi repository, commit, branching, merge, dan kolaborasi melalui GitHub.",
        "en": "Introductory training on Git version control covering repositories, commits, branching, merging, and GitHub collaboration."
      },
      "image": "/assets/Foto-Sertifikat/Sertifikat Introduction to Version Control and Git Installation.png",
      "url": "/assets/Sertifikat/Sertifikat Introduction to Version Control & Git Installation.pdf"
    }
  ],
  "organization": [
    {
      "role": {
        "id": "Ketua UKM Badminton",
        "en": "Chair, Badminton Student Club (UKM)"
      },
      "org": "UNU Yogyakarta",
      "period": "2025 - 2026",
      "desc": {
        "id": "Memimpin kepengurusan dan anggota UKM Badminton UNU Yogyakarta periode 2025/2026. Bertanggung jawab menyusun program kerja tahunan, penjadwalan latihan, alokasi anggaran operasional, serta koordinasi lintas pihak kampus dan mitra.",
        "en": "Led the UNU Yogyakarta Badminton Student Club for the 2025/2026 term. Managed annual work programs, practice scheduling, operational budgeting, and coordination with university stakeholders and partners."
      },
      "icon": "/assets/Foto_Logo/Logo Ukm Badminton UNUYO.svg",
      "image": ""
    },
    {
      "role": {
        "id": "Departemen Organisasi",
        "en": "Organization Department"
      },
      "org": "PAC IPNU Mantrijeron",
      "period": {
        "id": "2026 - Sekarang",
        "en": "2026 - Present"
      },
      "desc": {
        "id": "Mengelola tata kelola administrasi, pengarsipan data anggota, dan dokumentasi program kerja organisasi agar arus informasi antar divisi berjalan tertib.",
        "en": "Managed organizational administration, member record archiving, and program documentation to keep communication across divisions well-organized."
      },
      "icon": "/assets/Foto_Logo/Logo IPNU Mantrijeron.svg",
      "image": ""
    },
    {
      "role": {
        "id": "Media Divisi Kaligrafi",
        "en": "Calligraphy Division Media"
      },
      "org": "UKM JQH IAC UNU Yogyakarta",
      "period": {
        "id": "2025 - Sekarang (2 Periode)",
        "en": "2025 - Present (2 Terms)"
      },
      "desc": {
        "id": "Dipercaya menjabat selama 2 periode berturut-turut untuk mengelola publikasi visual dan media sosial Divisi Kaligrafi UKM JQH IAC UNU Yogyakarta, termasuk desain poster acara, infografis kepengurusan, dan sertifikat pameran Ruang Aksara.",
        "en": "Serving across 2 consecutive terms managing visual communications and social media for the Calligraphy Division of UKM JQH IAC UNU Yogyakarta, including event posters, organizational infographics, and certificates for the Ruang Aksara exhibition."
      },
      "icon": "/assets/Foto_Logo/Logo JQH Kaligrafi UNUYO.svg",
      "image": ""
    },
    {
      "role": {
        "id": "Ketua Irmas Darussalam",
        "en": "Chair, Irmas Darussalam"
      },
      "org": "Irmas Darussalam",
      "period": "2023 - 2024",
      "desc": {
        "id": "Memimpin organisasi remaja masjid, menghimpun partisipasi pemuda setempat, dan menyusun perencanaan kegiatan komunitas yang berkelanjutan.",
        "en": "Led the mosque youth organization, engaged local youth members, and coordinated ongoing community programs."
      },
      "icon": "",
      "image": ""
    },
    {
      "role": {
        "id": "Departemen Dakwah",
        "en": "Da'wah Department"
      },
      "org": "PAC IPNU Mantrijeron",
      "period": "2023 - 2024",
      "desc": {
        "id": "Mengoordinasikan pelaksanaan kegiatan skala komunitas, menyusun penjadwalan acara, dan berkolaborasi lintas divisi untuk memastikan kelancaran program.",
        "en": "Coordinated community-scale events, handled scheduling, and worked across divisions to ensure smooth program execution."
      },
      "icon": "/assets/Foto_Logo/Logo IPNU Mantrijeron.svg",
      "image": ""
    }
  ],
  "certificates": [
    {
      "name": "Professional Developer Bootcamp Program Batch 1 under Stechoq Academy x Innovative Academy",
      "issuer": "Stechoq Academy x Innovative Academy",
      "year": "2026",
      "category": "bootcamp",
      "image": "/assets/Foto-Sertifikat/Sertifikat Professional Developer Bootcamp Program Batch 1 under Stechoq Academy x Innovative.png",
      "pdfUrl": "/assets/Sertifikat/Sertifikat Professional Developer Bootcamp Program Batch 1 under Stechoq Academy x Innovative.pdf"
    },
    {
      "name": "Samsung Innovation Campus Batch 7",
      "issuer": "Samsung / Dibimbing.id",
      "year": "2025/2026",
      "category": "bootcamp",
      "image": "/assets/Foto-Sertifikat/Sertifikat Samsung Innovation Campus.png",
      "pdfUrl": "/assets/Sertifikat/Sertifikat Samsung Innovation Campus.pdf"
    },
    {
      "name": {
        "id": "Learning Track Digital Marketing - Future Talent Hub 2026 (Nilai 92,0 · Predikat A)",
        "en": "Learning Track Digital Marketing - Future Talent Hub 2026 (Score 92.0 · Grade A)"
      },
      "issuer": "Pijar Foundation x Temasek Foundation",
      "year": "2026",
      "category": "bootcamp",
      "image": "/assets/Foto-Sertifikat/Sertifikat Learning Track Digital Marketing Future Talent Hub 2026.png",
      "pdfUrl": "/assets/Sertifikat/Sertifikat Learning Track Digital Marketing-Future Talent Hub 2026.pdf"
    },
    {
      "name": {
        "id": "Bootcamp Sertifikasi Microsoft Office Specialist (Predikat Expert · 25 JP)",
        "en": "Microsoft Office Specialist Certification Bootcamp (Expert Predicate · 25 Hours)"
      },
      "issuer": "KarirNex",
      "year": "2026",
      "category": "bootcamp",
      "image": "/assets/Foto-Sertifikat/Sertifikat bootcamp sertifikasi microsoft office excel word powerpoint specialist.png",
      "pdfUrl": "/assets/Sertifikat/Sertifikat_Bootcamp_Microsoft_Office.pdf"
    },
    {
      "name": "Coding Camp: Intro to Software Engineering",
      "issuer": "RevoU",
      "year": "2026",
      "category": "bootcamp",
      "image": "/assets/Foto-Sertifikat/Sertifikat Dicoding.png",
      "pdfUrl": "/assets/Sertifikat/CCSE.pdf"
    },
    {
      "name": "AI Productivity and AI API Integration for Developers",
      "issuer": "Hacktiv8 Indonesia",
      "year": "2026",
      "category": "bootcamp",
      "image": "/assets/Foto-Sertifikat/Sertifikat AI Productivity and AI API Integration for Developers.png",
      "pdfUrl": "/assets/Sertifikat/AI Productivity and AI API Integration for Developers.pdf"
    },
    {
      "name": {
        "id": "Siswa Tersertifikasi Gemini - Universitas",
        "en": "Gemini Certified Student - University"
      },
      "issuer": "Google for Education",
      "year": "2026",
      "category": "bootcamp",
      "image": "/assets/Foto-Sertifikat/Sertifikat Gemini Student.png",
      "pdfUrl": "/assets/Sertifikat/Sertifikat Gemini Student.pdf"
    },
    {
      "name": {
        "id": "AI Praktis untuk Produktivitas",
        "en": "Practical AI for Productivity"
      },
      "issuer": "Dicoding Indonesia",
      "year": "2026",
      "category": "bootcamp",
      "image": "/assets/Foto-Sertifikat/Sertifikat AI Praktis untuk Produktivitas.png",
      "pdfUrl": "/assets/Sertifikat/AI Praktis untuk Produktivitas.pdf"
    },
    {
      "name": "Graphic Design & UI/UX Series",
      "issuer": "Dibimbing.id",
      "year": "2026",
      "category": "bootcamp",
      "image": "/assets/Foto-Sertifikat/Sertifikat Graphic Design and UIUX Series.png",
      "pdfUrl": "/assets/Sertifikat/Sertifikat_Graphic_Design_UIUX_Series.pdf"
    },
    {
      "name": {
        "id": "Ketua UKM Badminton Universitas Nahdlatul Ulama Yogyakarta",
        "en": "Chair, Badminton Student Club (UKM) UNU Yogyakarta"
      },
      "issuer": "UNU Yogyakarta",
      "year": "2025/2026",
      "category": "organization",
      "image": "/assets/Foto-Sertifikat/Sertifikat Ketua UKM Badminton UNUYO.png",
      "pdfUrl": "/assets/Sertifikat/Sertifikat UKM Ketua Badminton UNUYO.pdf"
    },
    {
      "name": {
        "id": "Media Divisi Kaligrafi UKM JQH IAC Universitas Nahdlatul Ulama Yogyakarta",
        "en": "Calligraphy Division Media, UKM JQH IAC UNU Yogyakarta"
      },
      "issuer": "UKM JQH IAC UNU Yogyakarta",
      "year": "2025/2026",
      "category": "organization",
      "image": "/assets/Foto-Sertifikat/Sertifikat Media Divisi Kaligrafi JQH IAC UNUYO.png",
      "pdfUrl": "/assets/Sertifikat/Sertifikat Media Divisi Kaligrafi JQH IAC UNUYO.pdf"
    },
    {
      "name": "Web3 On Campus",
      "issuer": "FTI UNU Yogyakarta / UPbit Indonesia / IDNFT",
      "year": "2025",
      "category": "organization",
      "image": "/assets/Foto-Sertifikat/Sertifikat Web3.png",
      "pdfUrl": "/assets/Sertifikat/Sertifikat Web3.pdf"
    },
    {
      "name": "International Conference: Indonesia-Russia Cooperation",
      "issuer": "UNU Yogyakarta & Rusia",
      "year": "2024",
      "category": "organization",
      "image": "/assets/Foto-Sertifikat/Sertifikat International Conference.png",
      "pdfUrl": "/assets/Sertifikat/Sertifikat International Conference.pdf"
    },
    {
      "name": {
        "id": "Praktik Kerja Lapangan: Band Motor",
        "en": "Field Work Internship (PKL): Band Motor"
      },
      "issuer": "Band Motor Yogyakarta / SMK Ma'arif Al-Munawwir",
      "year": "2023",
      "category": "organization",
      "image": "/assets/Foto-Sertifikat/Sertifikat Kerja Lapangan.png",
      "pdfUrl": "/assets/Sertifikat/Sertifikat Praktik Kerja Lapangan.pdf"
    },
    {
      "name": {
        "id": "Lomba Kaligrafi Al-Mizan Fest 1444 H (Peserta)",
        "en": "Al-Mizan Fest 1444 H Calligraphy Competition (Participant)"
      },
      "issuer": "UKKI Politeknik YKPN Yogyakarta",
      "year": "2022",
      "category": "organization",
      "image": "/assets/Foto-Sertifikat/Sertifikat Lomba Kaligrafi.png",
      "pdfUrl": "/assets/Sertifikat/Sertifikat Lomba Kaligrafi.pdf"
    },
    {
      "name": "AI-Powered Software Engineering Practical AI Skills for Beginner",
      "issuer": "Codelamp Indonesia",
      "year": "2026",
      "category": "workshop",
      "image": "/assets/Foto-Sertifikat/Sertifikat AI-Powered Software Engineering Practical AI Skills for Beginner.png",
      "pdfUrl": "/assets/Sertifikat/Sertifikat AI-Powered Software Engineering Practical AI Skills for Beginner.pdf"
    },
    {
      "name": "One API, Many AI Models: OpenRouter for Beginner Developers",
      "issuer": "Codelamp Indonesia",
      "year": "2026",
      "category": "workshop",
      "image": "/assets/Foto-Sertifikat/Sertifikat OpenRouter for Beginner Developers.png",
      "pdfUrl": "/assets/Sertifikat/Sertifikat OpenRouter for Beginner Developers.pdf"
    },
    {
      "name": "Integrating AI in Penetration Testing - Best Practices",
      "issuer": "Codelamp Indonesia",
      "year": "2026",
      "category": "workshop",
      "image": "/assets/Foto-Sertifikat/Sertifikat Codelamp .png",
      "pdfUrl": "/assets/Sertifikat/Sertifikat CodeLamp Integration Ai in penetration Testing.pdf"
    },
    {
      "name": "Think Like a Pentester: Web Penetration Testing Fundamentals",
      "issuer": "Codelamp Indonesia",
      "year": "2026",
      "category": "workshop",
      "image": "/assets/Foto-Sertifikat/Sertifikat Think Like a Pentester Web Penetration Testing Fundamentals.png",
      "pdfUrl": "/assets/Sertifikat/Sertifikat Think Like a Pentester Web Penetration Testing Fundamentals.pdf"
    },
    {
      "name": "Breaking the Pocket: Intro to Mobile App Penetration Testing",
      "issuer": "Codelamp Indonesia",
      "year": "2026",
      "category": "workshop",
      "image": "/assets/Foto-Sertifikat/Sertifikat Breaking the Pocket Intro to Mobile App Penetration Testing.png",
      "pdfUrl": "/assets/Sertifikat/Sertifikat Intro to Mobile App Penetration Testing.pdf"
    },
    {
      "name": "IT Audit Fundamentals & Professional Standards",
      "issuer": "Codelamp Indonesia",
      "year": "2026",
      "category": "workshop",
      "image": "/assets/Foto-Sertifikat/Sertifikat IT Audit Fundamentals and Professional Standards.png",
      "pdfUrl": "/assets/Sertifikat/Sertifikat IT Audit Fundamentals & Professional Standards.pdf"
    },
    {
      "name": "Third-Party Risk Management for Vendors",
      "issuer": "Codelamp Indonesia",
      "year": "2026",
      "category": "workshop",
      "image": "/assets/Foto-Sertifikat/Sertifikat Third-Party Risk Management for Vendors.png",
      "pdfUrl": "/assets/Sertifikat/Sertifikat Third-Party Risk Management for Vendors.pdf"
    },
    {
      "name": "Introduction to JavaScript and Development Environment Setup",
      "issuer": "Codelamp Indonesia",
      "year": "2026",
      "category": "workshop",
      "image": "/assets/Foto-Sertifikat/Sertifikat Introduction to JavaScript and Development Environment Setup.png",
      "pdfUrl": "/assets/Sertifikat/Sertifikat Introduction to JavaScript and Development Environment Setup.pdf"
    },
    {
      "name": "Introduction to Version Control & Git Installation",
      "issuer": "Codelamp Indonesia",
      "year": "2026",
      "category": "workshop",
      "image": "/assets/Foto-Sertifikat/Sertifikat Introduction to Version Control and Git Installation.png",
      "pdfUrl": "/assets/Sertifikat/Sertifikat Introduction to Version Control & Git Installation.pdf"
    },
    {
      "name": {
        "id": "Pengenalan Web & Persiapan Lingkungan Kerja",
        "en": "Web Introduction & Development Environment Setup"
      },
      "issuer": "Codelamp Indonesia",
      "year": "2026",
      "category": "workshop",
      "image": "/assets/Foto-Sertifikat/Sertifikat Pengenalan Web dan Persiapan Lingkungan Kerja.png",
      "pdfUrl": "/assets/Sertifikat/Pengenalan Web & Persiapan Lingkungan Kerja.pdf"
    },
    {
      "name": "Stop Designing Without Structure",
      "issuer": "Codelamp Indonesia",
      "year": "2026",
      "category": "workshop",
      "image": "/assets/Foto-Sertifikat/Sertifikat Stop Designing Without Structure.png",
      "pdfUrl": "/assets/Sertifikat/Sertifikat Stop Designing Without Structure.pdf"
    },
    {
      "name": {
        "id": "Kenapa Game Roblox Kamu Gampang Di-Hack?",
        "en": "Why Are Roblox Games Easily Hacked? (Security Basics)"
      },
      "issuer": "Codelamp Indonesia",
      "year": "2026",
      "category": "workshop",
      "image": "/assets/Foto-Sertifikat/Sertifikat Kenapa Game Roblox Kamu Gampang DiHack.png",
      "pdfUrl": "/assets/Sertifikat/Sertifikat Kenapa Game Roblox Kamu Gampang DiHack.pdf"
    }
  ],
  "languages": [
    {
      "lang": {
        "id": "Bahasa Indonesia",
        "en": "Indonesian"
      },
      "level": {
        "id": "Fasih (Aktif)",
        "en": "Fluent (Native)"
      }
    },
    {
      "lang": {
        "id": "Bahasa Inggris",
        "en": "English"
      },
      "level": {
        "id": "Dasar (Dokumentasi Teknis)",
        "en": "Basic (Technical Docs)"
      }
    },
    {
      "lang": {
        "id": "Bahasa Arab",
        "en": "Arabic"
      },
      "level": {
        "id": "Dasar",
        "en": "Basic"
      }
    }
  ]
};

export const PROJECTS: ProjectItem[] = [
  {
    "id": 16,
    "title": "GitArch",
    "category": "web",
    "tags": [
      "FastAPI",
      "Python",
      "Supabase",
      "PostgreSQL",
      "Vue 3",
      "Three.js",
      "Agentic AI"
    ],
    "desc": {
      "id": "Aplikasi web co-pilot arsitektur rumah berbasis Agentic AI untuk perancangan denah presisi 2D/3D dan estimasi RAB Indonesia, dibangun bersama tim pada kompetisi Tech League 2026 (GDGoC IPB University). Berperan sebagai Backend Developer yang merancang seluruh layanan FastAPI REST API, skema Supabase PostgreSQL 17 dengan RLS, orkestrator agen 8-tool dengan 2 approval gate Human-in-the-Loop, 5-tier AI gateway, deterministic spatial solver (4 invariant geometri & grid kolom SNI), auditor tropis/Pre-PBG, kalkulator RAB AHSP (40 wilayah), ekspor PDF 2-mode & Excel BoQ, serta webhook anti-SSRF yang teruji dengan 6 suite pytest; terhubung dengan antarmuka Studio 2D/3D Vue 3 & Three.js yang terus dikembangkan.",
      "en": "Agentic AI architectural co-pilot web application for precision 2D/3D Indonesian house floorplans and deterministic RAB cost estimation, built with a team for Tech League 2026 (GDGoC IPB University). Served as Backend Developer architecting the FastAPI REST API, Supabase PostgreSQL 17 schema with RLS, 8-tool agentic orchestrator with 2 Human-in-the-Loop approval gates, 5-tier AI gateway, deterministic spatial solver (4 geometric invariants & SNI column grid), tropical/Pre-PBG auditor, integer-IDR AHSP RAB calculator (40 regions), 2-mode PDF & Excel BoQ exporters, and anti-SSRF webhooks verified by 6 pytest suites, connected to an actively evolving Vue 3 & Three.js 2D/3D Studio frontend."
    },
    "role": {
      "id": "Backend Developer (Tim Lomba Tech League 2026)",
      "en": "Backend Developer (Tech League 2026 Competition Team)"
    },
    "challenge": {
      "id": "Mencegah halusinasi skala denah serta ketidakcocokan antara visual 2D/3D dan anggaran biaya dengan memisahkan penalaran LLM (JSON tervalidasi Pydantic) dari mesin deterministik Python (4 invariant geometri dan kalkulasi RAB integer Rupiah), mengunci 2 gerbang persetujuan HITL di server, serta menjaga keamanan multi-tenant via Supabase RLS dan validasi webhook anti-SSRF.",
      "en": "Prevented floorplan scale hallucinations and mismatches between 2D/3D geometry and budget estimates by separating Pydantic-validated LLM reasoning from deterministic Python engines (4 geometric invariants and integer-IDR RAB calculation), enforcing 2 server-side HITL approval gates, and hardening multi-tenant security via Supabase RLS and anti-SSRF webhook validation."
    },
    "features": [
      {
        "id": "Orkestrator Agen 8-Tool, 2 Approval Gate (HITL) & 5-Tier AI Gateway",
        "en": "8-Tool Agentic Orchestrator, 2 HITL Approval Gates & 5-Tier AI Gateway"
      },
      {
        "id": "Deterministic Spatial Solver (4 Invariant Geometri & Grid Kolom SNI)",
        "en": "Deterministic Spatial Solver (4 Geometric Invariants & SNI Column Grid)"
      },
      {
        "id": "Auditor Kenyamanan Tropis, Arah Kiblat, MEP & Pre-PBG",
        "en": "Tropical Comfort, Qibla, MEP & Pre-PBG Compliance Auditor"
      },
      {
        "id": "Kalkulator RAB AHSP Integer Rupiah (40 Wilayah) + Ekspor PDF & Excel BoQ",
        "en": "Integer-IDR AHSP RAB Calculator (40 Regions) + 2-Mode PDF & Excel BoQ Export"
      },
      {
        "id": "Studio Denah 2D SVG & 3D Three.js, Supabase RLS, Anti-SSRF & 6 Suite Pytest",
        "en": "2D SVG & 3D Three.js Studio, Supabase RLS, Anti-SSRF Webhooks & 6 Pytest Suites"
      }
    ],
    "demo": "https://gitarch.vercel.app/login?redirect=/projects",
    "github": "https://github.com/yazid-solo/gitarch",
    "image": "/assets/Foto_Project/GitArch.png",
    "status": {
      "id": "Aktif & Dikembangkan",
      "en": "Live & In Development"
    },
    "year": "2026"
  },
  {
    "id": 15,
    "title": "CatatResik",
    "category": "web",
    "tags": [
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "FastAPI",
      "Supabase",
      "Gemini AI"
    ],
    "desc": {
      "id": "Aplikasi web PWA mobile-first untuk pembukuan UMKM laundry berbasis AI multimodal yang dibangun bersama Tim TechVibe pada Jogja AI Innovation Sprint 2026. Berperan dalam pengembangan Frontend (Next.js, TypeScript, Tailwind CSS) dan Backend (FastAPI, Supabase PostgreSQL + RLS, integrasi Gemini AI) untuk pencatatan transaksi via suara atau foto nota, kalkulasi harga deterministik, pencocokan bukti QRIS otomatis, tutup kas harian, dan pengiriman nota digital via WhatsApp.",
      "en": "Mobile-first PWA web application for laundry MSME bookkeeping powered by multimodal AI, built with Team TechVibe during Jogja AI Innovation Sprint 2026. Contributed across Frontend (Next.js, TypeScript, Tailwind CSS) and Backend (FastAPI, Supabase PostgreSQL + RLS, Gemini AI integration) for voice and receipt-photo order capture, deterministic pricing, automatic QRIS matching, daily cash closing, and 1-click WhatsApp receipts."
    },
    "role": {
      "id": "Frontend & Backend Developer (Tim TechVibe)",
      "en": "Frontend & Backend Developer (Team TechVibe)"
    },
    "challenge": {
      "id": "Mencegah kesalahan hitung harga dan pencatatan omzet ganda pada bukti transfer QRIS melalui mesin kalkulasi deterministik di backend, pencocokan nominal otomatis, serta isolasi data multi-tenant menggunakan Supabase RLS.",
      "en": "Prevented pricing errors and double-counted QRIS revenue using a deterministic backend pricing engine, automated transfer matching, and multi-tenant data isolation via Supabase RLS."
    },
    "features": [
      {
        "id": "Catat Transaksi via Suara & Foto Nota (AI Multimodal)",
        "en": "Voice & Receipt Photo Transaction Capture (Multimodal AI)"
      },
      {
        "id": "Deterministic Pricing Engine & Kartu Konfirmasi 1-Tap",
        "en": "Deterministic Pricing Engine & 1-Tap Confirmation Card"
      },
      {
        "id": "Smart QRIS Auto-Matcher (Anti Omzet Ganda)",
        "en": "Smart QRIS Auto-Matcher (Double-Revenue Prevention)"
      },
      {
        "id": "Tutup Kas Harian, Ekspor Excel & Multi-Tenant RLS",
        "en": "Daily Cash Closing, Excel Export & Multi-Tenant RLS"
      },
      {
        "id": "Nota Digital & Status Cucian 1-Klik via WhatsApp",
        "en": "1-Click Digital Receipts & Laundry Status via WhatsApp"
      }
    ],
    "demo": "https://catatresik.vercel.app/",
    "github": "https://github.com/yazid-solo/CatatResik",
    "image": "/assets/Foto_Project/CatatResik.png",
    "status": {
      "id": "Selesai",
      "en": "Finished"
    },
    "year": "2026"
  },
  {
    "id": 6,
    "title": "CMS Sibuku",
    "category": "web",
    "tags": [
      "React",
      "FastAPI",
      "Supabase"
    ],
    "desc": {
      "id": "Sistem inventarisasi dan e-commerce buku (CMS) yang dikembangkan secara kolaboratif untuk menggantikan pencatatan manual. Menggunakan React, FastAPI, dan Supabase untuk memusatkan data katalog, transaksi, dan pelacakan pesanan pelanggan secara real-time.",
      "en": "Book inventory and e-commerce system (CMS) built collaboratively to replace manual record-keeping. Uses React, FastAPI, and Supabase to centralize catalog data, transactions, and real-time order tracking."
    },
    "role": {
      "id": "Web Developer (Proyek Tim)",
      "en": "Web Developer (Team Project)"
    },
    "challenge": {
      "id": "Memusatkan katalog buku dinamis, autentikasi multi-role (Admin/User), keranjang belanja, dan pelacakan pesanan dalam satu alur REST API yang sinkron antara React, FastAPI, dan Supabase.",
      "en": "Centralized dynamic book catalogs, multi-role authentication (Admin/User), shopping cart flows, and order tracking in a synchronized REST API pipeline across React, FastAPI, and Supabase."
    },
    "features": [
      {
        "id": "Sistem Manajemen Konten (CMS)",
        "en": "Content Management System (CMS)"
      },
      {
        "id": "Katalog Buku Dinamis",
        "en": "Dynamic Book Catalog"
      },
      {
        "id": "Autentikasi Multi-Role (Admin/User)",
        "en": "Multi-Role Authentication (Admin/User)"
      },
      {
        "id": "Keranjang Belanja (Cart System)",
        "en": "Shopping Cart System"
      },
      {
        "id": "Integrasi RESTful API Backend",
        "en": "RESTful API Backend Integration"
      }
    ],
    "demo": "https://si-buku-sigma.vercel.app/",
    "github": "https://github.com/yazid-solo/SiBuku",
    "image": "/assets/Foto_Project/CMS_Sibuku.png",
    "status": {
      "id": "Selesai",
      "en": "Finished"
    },
    "year": "2026"
  },
  {
    "id": 5,
    "title": "JogjaCourt",
    "category": "fullstack",
    "tags": [
      "React",
      "Tailwind CSS",
      "FastAPI",
      "Supabase"
    ],
    "desc": {
      "id": "Platform reservasi lapangan olahraga full-stack di Yogyakarta yang dibangun untuk merespons kendala bentrok jadwal pemesanan manual. Menggunakan React, Tailwind CSS, FastAPI, dan Supabase agar pengguna dapat memeriksa ketersediaan dan melakukan booking mandiri sehingga meminimalkan double-booking.",
      "en": "Full-stack sports court reservation platform in Yogyakarta built to address manual scheduling conflicts. Uses React, Tailwind CSS, FastAPI, and Supabase so users can check availability and book slots directly, minimizing double-bookings."
    },
    "role": {
      "id": "Full-Stack Developer",
      "en": "Full-Stack Developer"
    },
    "challenge": {
      "id": "Meminimalkan bentrok jadwal (double-booking) pada pemesanan manual melalui pengecekan ketersediaan slot secara real-time serta pemisahan alur manajemen dasbor admin dan pengguna.",
      "en": "Minimized manual double-booking conflicts via real-time slot availability validation and dedicated admin and user dashboard workflows."
    },
    "features": [
      {
        "id": "Sistem Booking Real-time",
        "en": "Real-time Booking System"
      },
      {
        "id": "Dashboard Admin & User",
        "en": "Admin & User Dashboard"
      },
      {
        "id": "Sistem Autentikasi & Otorisasi",
        "en": "Authentication & Authorization System"
      },
      {
        "id": "Manajemen Lapangan & Pembayaran",
        "en": "Field & Payment Management"
      },
      {
        "id": "Desain Responsif Mobile & Desktop",
        "en": "Responsive Mobile & Desktop Design"
      }
    ],
    "demo": "https://jogja-court.vercel.app/",
    "github": "https://github.com/yazid-solo/Sistem-Boking-Lapangan-Badminton",
    "image": "/assets/Foto_Project/Sistem_boking_Lap.Badminton.png",
    "status": {
      "id": "Aktif & Dikembangkan",
      "en": "Live & Maintained"
    },
    "year": "2026"
  },
  {
    "id": 3,
    "title": "Warehouse-System",
    "category": "web",
    "tags": [
      "Vite",
      "Bootstrap",
      "Node.js",
      "PostgreSQL"
    ],
    "desc": {
      "id": "Sistem Informasi Manajemen Gudang (WMS) yang dikembangkan sebagai proyek akhir tim pada Professional Developer Bootcamp Batch 1 Stechoq Academy x Innovative Academy (predikat Excellent). Berperan sebagai Backend Developer (REST API Node.js Express, autentikasi JWT, PostgreSQL) sekaligus kontributor desain antarmuka.",
      "en": "Warehouse Management Information System (WMS) built as the collaborative final project for Stechoq Academy x Innovative Academy Professional Developer Bootcamp Batch 1 ('Excellent' performance). Contributed as Backend Developer (Node.js Express REST API, JWT auth, PostgreSQL) and UI design contributor."
    },
    "role": {
      "id": "Backend Developer & Kontributor Desain UI (Tim Bootcamp)",
      "en": "Backend Developer & UI Design Contributor (Bootcamp Team)"
    },
    "challenge": {
      "id": "Menjaga konsistensi data inventaris gudang dan keamanan akses pengguna melalui arsitektur RESTful API Node.js (Express), autentikasi JWT, dan skema relasional PostgreSQL dalam proyek akhir bootcamp 1,5 bulan.",
      "en": "Maintained warehouse inventory consistency and secure access control through Node.js (Express) RESTful APIs, JWT authentication, and relational PostgreSQL schemas during the 1.5-month bootcamp capstone."
    },
    "features": [
      {
        "id": "Autentikasi User (JWT)",
        "en": "User Authentication (JWT)"
      },
      {
        "id": "Manajemen Inventaris Gudang",
        "en": "Warehouse Inventory Management"
      },
      {
        "id": "CRUD Data Master Barang",
        "en": "CRUD Master Inventory Data"
      },
      {
        "id": "Integrasi RESTful API",
        "en": "RESTful API Integration"
      },
      {
        "id": "Antarmuka Dasbor Responsif",
        "en": "Responsive Dashboard Interface"
      }
    ],
    "demo": "",
    "github": "https://gitlab.com/bootcamp-stechoq/warehouse-system-cihuy",
    "image": "/assets/Foto_Project/Warehouse-system.png",
    "status": {
      "id": "Selesai",
      "en": "Finished"
    },
    "year": "2026"
  },
  {
    "id": 1,
    "title": {
      "id": "Portofolio Website",
      "en": "Personal Portfolio Website"
    },
    "category": "web",
    "tags": [
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS"
    ],
    "desc": {
      "id": "Website portofolio personal yang awalnya dibangun dengan HTML, CSS, dan JavaScript lalu dimigrasikan ke Next.js App Router, React, TypeScript, dan Tailwind CSS. Dilengkapi dukungan dwibahasa (ID/EN), pratinjau proyek & sertifikat PDF, optimasi performa scroll, metadata SEO/JSON-LD, serta security headers.",
      "en": "Personal portfolio site originally built with HTML, CSS, and JavaScript and later migrated to Next.js App Router, React, TypeScript, and Tailwind CSS. Features bilingual ID/EN support, interactive project & certificate previews, scroll performance optimizations, SEO/JSON-LD metadata, and security headers."
    },
    "role": {
      "id": "Pengembang Mandiri (Solo Developer)",
      "en": "Solo Developer"
    },
    "challenge": {
      "id": "Memigrasikan situs statis HTML/CSS/JS ke Next.js App Router + TypeScript tanpa regresi fitur, disertai optimasi GPU scroll, audit keamanan formulir & HTTP headers, serta konsistensi aset case-sensitive untuk Linux/Vercel.",
      "en": "Migrated a static HTML/CSS/JS site to Next.js App Router + TypeScript with zero feature regressions while tuning GPU smooth scrolling, form/HTTP security headers, and case-sensitive asset verification for Linux/Vercel."
    },
    "features": [
      {
        "id": "Arsitektur Next.js App Router & TypeScript",
        "en": "Next.js App Router & TypeScript Architecture"
      },
      {
        "id": "Dukungan Dwibahasa (ID/EN) & Tema Aksen",
        "en": "Bilingual (ID/EN) Support & Accent Switcher"
      },
      {
        "id": "Pencarian Proyek & Modal Lightbox Aksesibel",
        "en": "Project Search & Accessible Lightbox Modals"
      },
      {
        "id": "SEO Metadata, Sitemap & Structured Data JSON-LD",
        "en": "SEO Metadata, Sitemap & JSON-LD Structured Data"
      },
      {
        "id": "Responsif Mobile, Tablet, & Desktop",
        "en": "Responsive Across Mobile, Tablet & Desktop"
      }
    ],
    "demo": "https://portfolio-yazid-ardani.vercel.app/",
    "github": "https://github.com/yazid-solo/My-Portfolio-",
    "image": "/assets/Foto_Project/Portfolio.png",
    "status": {
      "id": "Aktif & Dikembangkan",
      "en": "Live & Maintained"
    },
    "year": "2025-2027"
  },
  {
    "id": 8,
    "title": "CASHNOTE",
    "category": "web",
    "tags": [
      "React",
      "Vite",
      "FastAPI",
      "Supabase",
      "Tailwind CSS"
    ],
    "desc": {
      "id": "Aplikasi pencatatan keuangan pribadi yang dikerjakan secara kolaboratif untuk tugas perkuliahan. Berperan dalam pengembangan Frontend (React, Vite, Tailwind CSS) dan Backend (RESTful API FastAPI & Supabase) agar pengguna dapat memantau pemasukan, pengeluaran, serta ringkasan arus kas dalam satu dasbor.",
      "en": "Personal finance tracking web app built collaboratively for university coursework. Contributed across Frontend (React, Vite, Tailwind CSS) and Backend (FastAPI RESTful API & Supabase) to help users record income, expenses, and cash-flow summaries in one dashboard."
    },
    "role": {
      "id": "Frontend & Backend Developer (Proyek Tim)",
      "en": "Frontend & Backend Developer (Team Project)"
    },
    "challenge": {
      "id": "Menyelaraskan antarmuka React + Vite dengan endpoint RESTful API FastAPI dan autentikasi Supabase agar pencatatan transaksi serta visualisasi ringkasan arus kas berjalan responsif dan konsisten.",
      "en": "Synchronized the React + Vite interface with FastAPI REST endpoints and Supabase authentication so transaction logging and cash-flow visualizations stay responsive and consistent."
    },
    "features": [
      {
        "id": "Aplikasi Web Responsif",
        "en": "Responsive Web App"
      },
      {
        "id": "Autentikasi Pengguna",
        "en": "User Authentication"
      },
      {
        "id": "CRUD Transaksi Keuangan",
        "en": "Financial Transaction CRUD"
      },
      {
        "id": "Integrasi RESTful API Backend",
        "en": "RESTful API Backend Integration"
      },
      {
        "id": "Ringkasan Arus Kas Visual",
        "en": "Visual Cash-Flow Summary"
      }
    ],
    "demo": "https://cashnote-webapp.vercel.app",
    "github": "https://github.com/yazid-solo/cash-note",
    "image": "/assets/Foto_Project/CASHNOTE.jpeg",
    "status": {
      "id": "Selesai",
      "en": "Finished"
    },
    "year": "2026"
  },
  {
    "id": 7,
    "title": {
      "id": "AkademiQ: Kalkulator Akademik IPK",
      "en": "AkademiQ: Academic GPA Calculator"
    },
    "category": "fullstack",
    "tags": [
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Zustand",
      "PWA"
    ],
    "desc": {
      "id": "Progressive Web App (PWA) kalkulator akademik yang dikembangkan end-to-end untuk membantu mahasiswa menghitung Indeks Prestasi Kumulatif (IPK) dan target nilai tanpa hitung manual. Dibangun dengan React 19, TypeScript, Tailwind CSS v4, dan Zustand, serta mendukung penyimpanan lokal via IndexedDB agar tetap berjalan offline.",
      "en": "End-to-end Progressive Web App (PWA) academic calculator helping students calculate cumulative GPA and grade targets without manual spreadsheets. Built with React 19, TypeScript, Tailwind CSS v4, and Zustand, using IndexedDB for offline-ready local persistence."
    },
    "role": {
      "id": "Full-Stack Developer",
      "en": "Full-Stack Developer"
    },
    "challenge": {
      "id": "Menyimpan data mata kuliah, SKS, dan simulasi target IPK secara lokal berbasis IndexedDB dan Zustand agar aplikasi PWA tetap cepat dan dapat dipakai tanpa koneksi internet.",
      "en": "Persisted courses, credit hours, and GPA target simulations locally via IndexedDB and Zustand so the installable PWA runs reliably offline."
    },
    "features": [
      {
        "id": "Perhitungan IPK & Target SKS Instan",
        "en": "Instant GPA & Credit Target Calculation"
      },
      {
        "id": "Penyimpanan Lokal Offline (IndexedDB)",
        "en": "Offline Local Storage (IndexedDB)"
      },
      {
        "id": "State Management dengan Zustand",
        "en": "State Management with Zustand"
      },
      {
        "id": "Instalasi PWA Mobile & Desktop",
        "en": "Installable Mobile & Desktop PWA"
      }
    ],
    "demo": "https://akademiq-app.netlify.app",
    "github": "https://github.com/yazid-solo/AkademiQ",
    "image": "/assets/Foto_Project/AkademiQ.jpeg",
    "status": {
      "id": "Selesai",
      "en": "Finished"
    },
    "year": "2025/2026"
  },
  {
    "id": 11,
    "title": "UI/UX Design: Vareway",
    "category": "ui",
    "tags": [
      "Figma",
      "UI/UX",
      "Prototyping",
      "Team Collaboration"
    ],
    "desc": {
      "id": "Prototipe antarmuka platform EduTech hasil kerja sama tim yang menyediakan jalur belajar terstruktur (Learning Path). Dirancang di Figma untuk membantu pengguna memilih kurikulum seperti Front-End, Cyber Security, hingga Machine Learning dengan navigasi yang jelas.",
      "en": "Collaborative EduTech platform interface prototype offering structured Learning Paths. Designed in Figma to guide learners through tracks such as Front-End, Cyber Security, and Machine Learning with clear navigation."
    },
    "role": {
      "id": "UI/UX Designer (Proyek Tim)",
      "en": "UI/UX Designer (Team Project)"
    },
    "challenge": {
      "id": "Menyusun alur pemilihan jalur belajar multi-bidang (Front-End, Cyber Security, Machine Learning) agar mudah dipahami pengguna baru tanpa navigasi berbelit, didukung komponen reusable dan Auto Layout di Figma.",
      "en": "Structured a multi-track learning-path flow (Front-End, Cyber Security, Machine Learning) so new learners can pick curricula without friction, built with reusable Figma components and Auto Layout."
    },
    "features": [
      {
        "id": "Interactive Prototype",
        "en": "Interactive Prototype"
      },
      {
        "id": "Design System",
        "en": "Design System"
      },
      {
        "id": "Auto Layout",
        "en": "Auto Layout"
      },
      {
        "id": "EduTech Platform",
        "en": "EduTech Platform"
      },
      {
        "id": "Responsive Web",
        "en": "Responsive Web"
      }
    ],
    "demo": "",
    "embed": "https://embed.figma.com/design/ixlEcoPHDG9k8gMxtuR4PZ/VAREWAY?node-id=3-2&embed-host=share",
    "github": "",
    "image": "/assets/Foto_Project/Desain UI Vareway.jpeg",
    "status": {
      "id": "Prototipe Selesai",
      "en": "Prototype Complete"
    },
    "year": "2026"
  },
  {
    "id": 10,
    "title": "UI/UX Design: Warehouse-System",
    "category": "ui",
    "tags": [
      "Figma",
      "UI/UX",
      "Prototyping",
      "Team Collaboration"
    ],
    "desc": {
      "id": "Rancangan dasbor web B2B hasil kolaborasi tim untuk proyek Warehouse Management System. Mencakup modul pemantauan stok (Storage Bin), pendataan barang, dan manajemen pemasok dengan tata letak tabel dan ringkasan yang mudah dibaca operator.",
      "en": "Collaborative B2B web dashboard design created for the Warehouse Management System project. Covers stock monitoring (Storage Bin), inventory cataloging, and supplier views with clean layouts built for daily operators."
    },
    "role": {
      "id": "Kontributor Desain UI (Tim Bootcamp Stechoq x Innovative Academy)",
      "en": "UI Design Contributor (Stechoq x Innovative Academy Bootcamp Team)"
    },
    "challenge": {
      "id": "Menyajikan data operasional gudang yang padat (Storage Bin, stok barang, dan pemasok) dalam tata letak dasbor B2B yang rapi sehingga operator dapat memindai status stok dan menjalankan aksi harian secara cepat.",
      "en": "Organized dense warehouse operational data (Storage Bins, stock records, and suppliers) into a clean B2B dashboard hierarchy so operators can scan inventory states and run daily actions efficiently."
    },
    "features": [
      {
        "id": "Interactive Prototype",
        "en": "Interactive Prototype"
      },
      {
        "id": "Design System",
        "en": "Design System"
      },
      {
        "id": "Auto Layout",
        "en": "Auto Layout"
      },
      {
        "id": "Dashboard UI",
        "en": "Dashboard UI"
      },
      {
        "id": "B2B WebApp",
        "en": "B2B WebApp"
      }
    ],
    "demo": "",
    "embed": "https://embed.figma.com/design/nK44ZokkywTLLl932sC77Y/stechoq?node-id=109-219&embed-host=share",
    "github": "",
    "image": "/assets/Foto_Project/Desain UI Warehouse-System.png",
    "status": {
      "id": "Prototipe Selesai",
      "en": "Prototype Complete"
    },
    "year": "2026"
  },
  {
    "id": 9,
    "title": "UI/UX Design: Warmindo Delivery",
    "category": "ui",
    "tags": [
      "Figma",
      "UI/UX",
      "Prototyping",
      "Team Collaboration"
    ],
    "desc": {
      "id": "Desain antarmuka aplikasi mobile pemesanan makanan (Warmindo) yang dikerjakan bersama tim di Figma. Berfokus pada navigasi kategori menu yang ringkas dan alur pemesanan yang mudah diikuti pengguna.",
      "en": "Collaborative mobile food-ordering interface design for a Warmindo concept built in Figma. Focused on clear menu categories and a straightforward checkout flow."
    },
    "role": {
      "id": "UI/UX Designer (Proyek Tim)",
      "en": "UI/UX Designer (Team Project)"
    },
    "challenge": {
      "id": "Menyederhanakan alur pemesanan makanan mobile dari pencarian kategori menu hingga konfirmasi checkout agar ringkas, minim langkah, dan nyaman dioperasikan dengan satu tangan.",
      "en": "Streamlined mobile food ordering from menu category browsing to checkout confirmation into minimal steps with comfortable one-handed touch hierarchy."
    },
    "features": [
      {
        "id": "Interactive Prototype",
        "en": "Interactive Prototype"
      },
      {
        "id": "Design System",
        "en": "Design System"
      },
      {
        "id": "Auto Layout",
        "en": "Auto Layout"
      },
      {
        "id": "Mobile App Design",
        "en": "Mobile App Design"
      },
      {
        "id": "User Flow",
        "en": "User Flow"
      }
    ],
    "demo": "",
    "embed": "https://embed.figma.com/design/8goiC7Nu277CYpj2Ns4no8/warmindo?node-id=0-1&embed-host=share",
    "github": "",
    "image": "/assets/Foto_Project/Desain UI Warmindo Delivery.png",
    "status": {
      "id": "Prototipe Selesai",
      "en": "Prototype Complete"
    },
    "year": "2026"
  },
  {
    "id": 4,
    "title": "Warmindo App",
    "category": "fullstack",
    "tags": [
      "JavaScript",
      "HTML",
      "Tailwind CSS",
      "FastAPI",
      "Supabase",
      "REST API"
    ],
    "desc": {
      "id": "Aplikasi web full-stack pemesanan makanan dan kasir ringan (POS) yang menghubungkan backend FastAPI dan Supabase dengan antarmuka JavaScript serta Tailwind CSS untuk pengelolaan menu dan pencatatan pesanan.",
      "en": "Full-stack food ordering and lightweight point-of-sale (POS) web app connecting a FastAPI and Supabase backend with a JavaScript and Tailwind CSS frontend for menu and order management."
    },
    "role": {
      "id": "Full-Stack Developer",
      "en": "Full-Stack Developer"
    },
    "challenge": {
      "id": "Menyatukan pengelolaan katalog menu CRUD, pencatatan pesanan kasir (POS), dan sinkronisasi data Supabase melalui endpoint REST API FastAPI dalam antarmuka web yang ringan dan responsif.",
      "en": "Unified CRUD menu management, lightweight POS order recording, and Supabase persistence behind FastAPI REST endpoints inside a fast, responsive web interface."
    },
    "features": [
      {
        "id": "Sistem Kasir (POS) Ringan",
        "en": "Lightweight POS System"
      },
      {
        "id": "Manajemen Menu Makanan (CRUD)",
        "en": "Food Menu Management (CRUD)"
      },
      {
        "id": "Integrasi Backend FastAPI",
        "en": "FastAPI Backend Integration"
      },
      {
        "id": "Database Supabase",
        "en": "Supabase Database"
      },
      {
        "id": "Antarmuka Ringkas",
        "en": "Clean Interface"
      }
    ],
    "demo": "",
    "github": "https://github.com/yazid-solo/Warmindo-App",
    "image": "/assets/Foto_Project/Warmindo_app.png",
    "status": {
      "id": "Dalam Proses",
      "en": "In Progress"
    },
    "year": "2026"
  },
  {
    "id": 12,
    "title": {
      "id": "Certificate Design: Ruang Aksara",
      "en": "Certificate Design: Ruang Aksara"
    },
    "category": "ui",
    "tags": [
      "Canva",
      "Certificate Design",
      "Typography",
      "Visual Layout"
    ],
    "desc": {
      "id": "Desain sertifikat penghargaan resmi untuk pemenang Juara 1 Lomba Kaligrafi pada pameran seni 'RUANG AKSARA' oleh UKM JQH IAC Divisi Kaligrafi UNU Yogyakarta. Menggunakan tata letak formal yang simetris dengan tipografi serif klasik dan hierarki informasi yang jelas.",
      "en": "Official award certificate design for the 1st Place winner of the Calligraphy Competition at the 'RUANG AKSARA' exhibition by UKM JQH IAC Calligraphy Division UNU Yogyakarta, using a formal symmetrical layout and classic serif hierarchy."
    },
    "role": {
      "id": "Desainer Visual (Media Divisi Kaligrafi UKM JQH IAC)",
      "en": "Visual Designer (Media Officer, Calligraphy Division UKM JQH IAC)"
    },
    "challenge": {
      "id": "Menjaga kesan resmi dan proporsional untuk dokumen penghargaan cetak agar selaras dengan identitas pameran seni Ruang Aksara, dengan keseimbangan tipografi serif klasik dan ruang bernapas yang rapi.",
      "en": "Maintained formal balance and print-ready proportions aligned with the Ruang Aksara exhibition identity through classic serif typography and disciplined whitespace."
    },
    "features": [
      {
        "id": "Desain Sertifikat Formal",
        "en": "Formal Certificate Design"
      },
      {
        "id": "Tipografi & Hierarki Visual",
        "en": "Typography & Visual Hierarchy"
      },
      {
        "id": "Konsistensi Identitas Acara",
        "en": "Event Identity Consistency"
      },
      {
        "id": "Tata Letak Simetris",
        "en": "Symmetrical Layout"
      }
    ],
    "demo": "",
    "embed": "https://www.canva.com/design/DAHO82CdT7g/xcEuPcVYgG1POlWiU8D9nw/view?embed",
    "github": "",
    "image": "/assets/Foto_Project/Sertifikat Penghargaan Kaligrafi.png",
    "status": {
      "id": "Selesai",
      "en": "Finished"
    },
    "year": "2026"
  },
  {
    "id": 13,
    "title": {
      "id": "Visual Infographic: Struktur Kepengurusan",
      "en": "Visual Infographic: Organizational Structure"
    },
    "category": "ui",
    "tags": [
      "Canva",
      "Graphic Design",
      "Infographic",
      "Scrapbook Aesthetic"
    ],
    "desc": {
      "id": "Desain spanduk dan infografis Struktur Organisasi Pengurus JQH Kaligrafi UNU Yogyakarta periode 2025/2026. Menggunakan gaya Scrapbook Modern yang mengombinasikan foto monokrom, aksen selotip (tape stickers), bingkai lengkung (arch frame), serta tipografi kuas (brush typography) kontras untuk label jabatan.",
      "en": "Organizational structure banner and infographic designed for the JQH Calligraphy Division of UNU Yogyakarta (2025/2026 term). Uses a Modern Scrapbook style combining monochrome photos, tape-sticker accents, arch frames, and high-contrast brush typography for role labels."
    },
    "role": {
      "id": "Desainer Visual (Media Divisi Kaligrafi UKM JQH IAC)",
      "en": "Visual Designer (Media Officer, Calligraphy Division UKM JQH IAC)"
    },
    "challenge": {
      "id": "Memvisualisasikan susunan kepengurusan yang cukup banyak ke dalam satu infografis agar tetap rapi, mudah dibaca dari jarak pandang spanduk, namun terasa segar lewat gaya kolase scrapbook modern.",
      "en": "Presented a multi-member organizational chart in a single visual layout that stays readable at banner distance while keeping a fresh modern scrapbook aesthetic."
    },
    "features": [
      {
        "id": "Tema Scrapbook Modern",
        "en": "Modern Scrapbook Aesthetic"
      },
      {
        "id": "Tata Letak Kolase",
        "en": "Collage Layout Design"
      },
      {
        "id": "Efek Foto Monokrom",
        "en": "Monochrome Photo Effects"
      },
      {
        "id": "Hierarki Tipografi Kontras",
        "en": "High-Contrast Typography"
      }
    ],
    "demo": "",
    "embed": "https://www.canva.com/design/DAHJqTp_R_c/ZeYQI7nv9Yi2tr95SYRk5w/view?embed",
    "github": "",
    "image": "/assets/Foto_Project/Struktur Kepengurusan.png",
    "status": {
      "id": "Selesai",
      "en": "Finished"
    },
    "year": "2026"
  },
  {
    "id": 14,
    "title": {
      "id": "Event Poster: Ruang Aksara Exhibition",
      "en": "Event Poster: Ruang Aksara Exhibition"
    },
    "category": "ui",
    "tags": [
      "Canva",
      "Poster Design",
      "Event Promotion",
      "Information Design"
    ],
    "desc": {
      "id": "Desain poster promosi untuk Pameran Seni & Lomba Kaligrafi 'RUANG AKSARA' dengan palet cokelat hangat dan aksen emas. Menyajikan jadwal acara, informasi hadiah kompetisi, serta denah empat zona pameran (Lorong Waktu, Galeri Kompetisi, Eksibisi Karya, dan Papan Ekspresi) dalam grid yang mudah dibaca.",
      "en": "Promotional event poster for the 'RUANG AKSARA' Art Exhibition and Calligraphy Competition in warm brown and gold tones. Organizes schedules, competition prizes, and a four-zone exhibition map (Time Tunnel, Competition Gallery, Main Exhibition, and Expression Board) into a readable grid."
    },
    "role": {
      "id": "Desainer Visual (Media Divisi Kaligrafi UKM JQH IAC)",
      "en": "Visual Designer (Media Officer, Calligraphy Division UKM JQH IAC)"
    },
    "challenge": {
      "id": "Menyatukan informasi acara yang padat—jadwal, detail kompetisi, hadiah, dan denah 4 zona pameran—ke dalam satu poster promosi yang tetap terstruktur dan mudah dipindai lewat grid yang jelas.",
      "en": "Consolidated dense event details—schedule, competition terms, prizes, and a 4-zone exhibition map—into a single promotional poster that stays scannable through a clear visual grid."
    },
    "features": [
      {
        "id": "Desain Promosi Acara",
        "en": "Event Promotion Design"
      },
      {
        "id": "Tata Letak Grid Terstruktur",
        "en": "Structured Grid Layout"
      },
      {
        "id": "Estetika Modern-Klasik Islami",
        "en": "Modern-Classic Islamic Aesthetic"
      },
      {
        "id": "Desain Informasi Acara",
        "en": "Event Information Design"
      }
    ],
    "demo": "",
    "embed": "https://www.canva.com/design/DAHNTkiiQU8/seqlRx_pCUnZc0XVJLMDvw/view?embed",
    "github": "",
    "image": "/assets/Foto_Project/Event Poster Ruang Aksara.png",
    "status": {
      "id": "Selesai",
      "en": "Finished"
    },
    "year": "2026"
  }
];

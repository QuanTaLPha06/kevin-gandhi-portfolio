export type ModalId =
  | 'projects'
  | 'about'
  | 'experience'
  | 'skills'
  | 'featured'
  | 'education'
  | 'leadership'
  | 'interests';

export interface ProjectItem {
  number: string;
  id: string;
  title: string;
  category: string;
  stack: string[];
  description: string;
  repoUrl: string;
  liveUrl?: string;
}

export interface EducationItem {
  institution: string;
  degree: string;
  period: string;
  note?: string;
}

export interface ExperienceItem {
  role: string;
  organization: string;
  period?: string;
  description: string;
}

export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  issuedDate: string;
  summary?: string;
  credentialId?: string;
  credentialUrl?: string;
  skills?: string[];
}

export interface ConsoleKeySpec {
  id: string;
  glyph: string;
  label: string;
  row: 'top' | 'bottom';
  cx: number;
  cy: number;
  w: number;
  h: number;
  faceHex: string;
  baseHex: string;
  inkHex: string;
  screenTitle: string;
  screenSubtitle: string;
  action:
    | { type: 'modal'; modalId: ModalId }
    | { type: 'anchor'; href: string }
    | { type: 'external'; href: string };
}

export const SITE_META = {
  fullName: 'Kevin Gandhi',
  shortName: 'KEVIN',
  navBrand: 'KEVIN GANDHI // CS+DATA SCIENCE',
  preloaderName: "I'M KEVIN",
  heroLine1: "I'M",
  heroLine2: 'KEVIN',
  heroTaglineLine1: 'Portfolio Console is the engineering work of',
  heroTaglineLine2: 'Kevin Gandhi, developer and data scientist',
  portraitAlt: 'Portrait of Kevin Gandhi',
  portraitImagePath: '/assets/aistudio/image_3532e995.png',
  consoleStatus: 'Available for work',
  consolePrompt: 'Pick a key.',
  terminalMetaLeft: 'KEVIN / BUILD INDEX',
  terminalWelcomeTitle: "Kevin's portfolio",
  terminalWelcomeSubtitle: 'Apps. AI. Quant. One console.',
  email: 'gandhikevin06@gmail.com',
  githubDisplay: 'github.com/QuanTaLPha06',
  githubUrl: 'https://github.com/QuanTaLPha06',
  linkedinDisplay: 'linkedin.com/in/kevin-gandhi0609',
  linkedinUrl: 'https://www.linkedin.com/in/kevin-gandhi0609/',
  linkedinCertsUrl: 'https://www.linkedin.com/in/kevin-gandhi0609/details/certifications/',
  hardwareImagePath: '/assets/aistudio/device-reference_306af11c.png',
} as const;

export const NAV_LINKS = [
  { label: 'WORK', href: '#projects' },
  { label: 'ABOUT', href: '#about' },
  { label: 'CAREER', href: '#experience' },
] as const;

export const TECH_MARQUEE_ITEMS = [
  'Flutter',
  'Next.js',
  'Python',
  'Firebase',
  'TensorFlow Lite',
  'Quant modelling',
] as const;

export const PROJECTS: ProjectItem[] = [
  {
    number: '01',
    id: 'nova-health-ai',
    title: 'NOVA AI',
    category: 'Virtual Health Companion · 2nd Place, Innovision NMIMS',
    stack: ['React', 'TypeScript', 'Next.js', 'Firebase', 'Local LLMs', 'Groq'],
    description:
      'Award-winning virtual health support companion (2nd place at Innovision, NMIMS MPSTME) bridging mental and physical well-being. Features 24/7 conversational AI with emotion detection, a Smart SOS crisis alert system, wellness and mood tracking, and AI-powered medical document analysis.',
    repoUrl: 'https://github.com/QuanTaLPha06/Nova-health-ai',
    liveUrl: 'https://nova-health-ai-five.vercel.app',
  },
  {
    number: '02',
    id: 'astral-quant',
    title: 'Astral_Quant',
    category: 'Algorithmic Quant Trading Model',
    stack: ['Python', 'Pandas', 'Ridge Regression', 'Alpha-10'],
    description:
      'Engineered a Robust Rank Pivot model in Python and Pandas for stock selection, applying Ridge Regression to manage multicollinearity and improve forecast stability. Integrated a proprietary Alpha-10 factor feature set, backtested against a zero-probe benchmark, achieving measurable alpha over baseline models.',
    repoUrl: 'https://github.com/QuanTaLPha06/Astral_Quant',
  },
  {
    number: '03',
    id: 'vigil',
    title: 'VIGIL',
    category: 'Cyber Risk Quantification & Blockchain Deal Platform',
    stack: ['TypeScript', 'Next.js 14', 'Monte Carlo', 'Firebase', 'Solidity'],
    description:
      'Continuous cyber risk quantification platform for MSMEs powered by Monte Carlo simulation. Computes a live Cyber Risk Index across transactions, verifies counterparties via GSTIN/PAN checklists, flags invoice and phishing scams with AI, and enforces B2B deal protection on-chain via DealLock smart contracts.',
    repoUrl: 'https://github.com/QuanTaLPha06/VIGIL',
  },
  {
    number: '04',
    id: 'nritya-ai',
    title: 'Nritya-AI',
    category: '3D Pose & Kinematic AI Dance Instructor',
    stack: ['Python', 'FastAPI', 'TypeScript', 'MediaPipe', 'Soft-DTW'],
    description:
      'Full-stack AI dance evaluation engine supporting Western Freestyle and Indian Classical (Kathak / Bharatanatyam) performances. Combines 3D pose landmark extraction, Procrustes spatial normalization, Soft-DTW temporal alignment, joint kinematics, and audio rhythm synchronization.',
    repoUrl: 'https://github.com/QuanTaLPha06/AI-Dance-Instructor',
  },
  {
    number: '05',
    id: 'cura',
    title: 'Cura',
    category: 'Privacy-First Student & Family Health Sanctuary',
    stack: ['Flutter', 'React', 'Firebase', '3D Avatar', 'Health Telemetry'],
    description:
      'Connects independent students and remote parents with frictionless, consent-first health tracking. Students log wellness via an interactive 3D avatar and 1-tap "Safe" pings while parents receive a read-only dashboard with traffic-light alerts and strict student-controlled privacy.',
    repoUrl: 'https://github.com/QuanTaLPha06/cura',
    liveUrl: 'https://cura-medical-app.vercel.app',
  },
];

const ABOUT_PARAGRAPHS = [
  "I'm a B.Tech Computer Science (Data Science) undergraduate at SVKM's NMIMS MPSTME, Mumbai, interested in building practical systems at the intersection of AI, software development, data, and cybersecurity.",
  'I enjoy turning ideas into working products. My recent work includes NOVA AI, a virtual health support companion featuring conversational AI, wellness tracking, crisis detection, and AI-based medical document analysis. Our team secured 2nd place at Innovision at NMIMS for the project.',
  "I've also worked on VIGIL, a continuous cyber risk quantification platform using Monte Carlo simulation, and contributed to the technical architecture of Nritya-AI, an AI instructor using 3D pose extraction and Soft-DTW temporal alignment.",
  'My current toolkit includes Python, SQL, C++, JavaScript, Next.js, React, RAG frameworks, MediaPipe, machine learning, and interactive web development. Alongside technical projects, I contribute to student technology communities through ACM MPSTME, the Technical and Research Cell, and previously GDG on Campus.',
  "I'm interested in opportunities where I can work on AI/ML, data science, software development, cloud, cybersecurity, and developer-focused projects while continuing to learn by building.",
  'Always open to connecting with people working on interesting technical problems, products, and research.',
];

export const ABOUT = {
  biography: ABOUT_PARAGRAPHS.join('\n\n'),
  biographyParagraphs: ABOUT_PARAGRAPHS,
  education: [
    {
      institution: "SVKM's NMIMS MPSTME, Mumbai",
      degree: 'B.Tech in Computer Science and Data Science',
      period: 'Second Year / Present',
    },
    {
      institution: 'Jamnabai Narsee School, Mumbai',
      degree: 'Class 10 — 95.2%',
      period: 'Completed July 2023',
    },
  ] as EducationItem[],
};

export const EXPERIENCE: ExperienceItem[] = [
  {
    role: 'Data Science Intern (Incoming)',
    organization: 'Decodelabs',
    period: 'Offer Accepted',
    description:
      'Joining Decodelabs as a Data Science Intern to execute hands-on data science projects, hit engineering milestones, and collaborate through mentor-led technical sessions.',
  },
  {
    role: 'Head of Logistics',
    organization: 'ACM MPSTME',
    period: 'Jun 2026 – Present',
    description:
      'Logistics planning and administrative operations for the student chapter, coordinating event resources, scheduling, and cross-team execution.',
  },
  {
    role: 'Senior Executive',
    organization: 'Technical and Research Cell, NMIMS MPSTME',
    period: 'Jul 2025 – Present',
    description:
      'Leading logistics management, object-oriented technical programming, and student research initiatives across the college technical cell.',
  },
  {
    role: 'Sub-Head Admin',
    organization: 'Taqneeq 19.0',
    period: 'Present',
    description:
      "Administrative workflows and operational coordination for NMIMS MPSTME's flagship annual technical festival.",
  },
  {
    role: 'Executive',
    organization: "Google Developer Group on Campus, SVKM's NMIMS MPSTME",
    period: 'Jun 2025 – Jul 2026',
    description:
      'Supported developer community programming, application development workshops, and on-campus technical events.',
  },
];

export const SKILLS = {
  languages: ['Python', 'Java', 'C', 'C++', 'TypeScript', 'JavaScript', 'HTML', 'CSS', 'Dart', 'SQL'],
  frameworksAndTools: [
    'React',
    'Next.js',
    'Docker',
    'Flutter',
    'Firebase',
    'Cloud Firestore',
    'FAISS / RAG',
    'MediaPipe',
    'Pandas',
    'TensorFlow Lite (TFLite)',
    'Groq',
    'OpenRouter',
    'Git',
    'GitHub',
  ],
  coreCompetencies: [
    'Object-oriented programming (OOP)',
    'Algorithmic trading & quantitative modelling',
    'AI / ML & Retrieval-Augmented Generation (RAG)',
    'Cloud security, DevOps & full-stack web/mobile',
  ],
  interests: [
    'Data-driven finance (time-series analysis, portfolio optimisation, market microstructure)',
    'Cloud security, DevOps & competitive programming',
  ],
};

export const CERTIFICATIONS: CertificationItem[] = [
  {
    id: 'iitg-summer-analytics-2026',
    title: 'Summer Analytics 2026 (6-Week Program)',
    issuer: 'Consulting & Analytics Club, IIT Guwahati',
    issuedDate: '2026 · Completed',
    summary:
      'Completed the 6-week Summer Analytics program focused on applied Data Science, Machine Learning foundations, and real-world analytical problem solving.',
    credentialUrl: 'https://www.linkedin.com/in/kevin-gandhi0609/details/certifications/',
    skills: ['Data Science', 'Machine Learning', 'Applied Analytics'],
  },
  {
    id: 'iitkgp-summer-of-quant-2026',
    title: 'Summer of Quant Program',
    issuer: 'Quant Club, IIT Kharagpur',
    issuedDate: '2026 · Intensive',
    summary:
      'Deep-dive curriculum covering Quantitative Finance Basics, Machine Learning for Finance, risk and volatility modeling, and systematic strategic implementation.',
    credentialUrl: 'https://www.linkedin.com/in/kevin-gandhi0609/details/certifications/',
    skills: ['Quantitative Finance', 'ML for Finance', 'Strategic Modeling'],
  },
  {
    id: 'nmims-innovision-2nd-place',
    title: '2nd Place — Innovision: Transforming Ideas to Reality',
    issuer: "Dept. of Basic Sciences & Humanities, SVKM's NMIMS MPSTME",
    issuedDate: '2026 · 1x Hackathon Podium',
    summary:
      'Secured 2nd place building NOVA AI, a virtual mental and physical health companion combining emotion-aware conversational AI, Smart SOS alerts, and medical document analysis.',
    credentialUrl: 'https://nova-health-ai-five.vercel.app',
    skills: ['NOVA AI', 'HealthTech', 'Full-Stack AI'],
  },
];

export const CONTACT = {
  heading: 'Good code starts with hello.',
  copy: 'Have a project, an opportunity or an idea? Say hi.',
  email: SITE_META.email,
  githubDisplay: SITE_META.githubDisplay,
  githubUrl: SITE_META.githubUrl,
  linkedinDisplay: SITE_META.linkedinDisplay,
  linkedinUrl: SITE_META.linkedinUrl,
  linkedinCertsUrl: SITE_META.linkedinCertsUrl,
};

export const CONSOLE_KEYS: ConsoleKeySpec[] = [
  {
    id: 'key-p-projects',
    glyph: 'P',
    label: 'PROJECTS',
    row: 'top',
    cx: 348,
    cy: 590,
    w: 94,
    h: 132,
    faceHex: '#EC6426',
    baseHex: '#AD4017',
    inkHex: '#66271B',
    screenTitle: 'Selected projects',
    screenSubtitle: 'NOVA AI, Astral_Quant, VIGIL, Nritya-AI, and Cura.',
    action: { type: 'modal', modalId: 'projects' },
  },
  {
    id: 'key-o-about',
    glyph: 'O',
    label: 'ABOUT',
    row: 'top',
    cx: 457,
    cy: 584,
    w: 94,
    h: 132,
    faceHex: '#F8A91F',
    baseHex: '#BC7512',
    inkHex: '#66271B',
    screenTitle: 'About Kevin',
    screenSubtitle: "CS & Data Science undergraduate at SVKM's NMIMS MPSTME.",
    action: { type: 'modal', modalId: 'about' },
  },
  {
    id: 'key-r-experience',
    glyph: 'R',
    label: 'CAREER',
    row: 'top',
    cx: 565,
    cy: 579,
    w: 94,
    h: 132,
    faceHex: '#FDE3CF',
    baseHex: '#CAA58A',
    inkHex: '#66271B',
    screenTitle: 'Where I lead',
    screenSubtitle: 'Decodelabs, ACM MPSTME, TRC, Taqneeq 19.0 & GDG.',
    action: { type: 'modal', modalId: 'experience' },
  },
  {
    id: 'key-t-toolkit',
    glyph: 'T',
    label: 'TOOLKIT',
    row: 'top',
    cx: 674,
    cy: 573,
    w: 94,
    h: 132,
    faceHex: '#2E573A',
    baseHex: '#193A23',
    inkHex: '#FDE3CF',
    screenTitle: 'My toolkit',
    screenSubtitle: 'Python, SQL, C++, React, Next.js, RAG & MediaPipe.',
    action: { type: 'modal', modalId: 'skills' },
  },
  {
    id: 'key-f-featured',
    glyph: 'F',
    label: 'CERTS',
    row: 'top',
    cx: 782,
    cy: 568,
    w: 94,
    h: 132,
    faceHex: '#72AC43',
    baseHex: '#487A26',
    inkHex: '#66271B',
    screenTitle: 'Certifications',
    screenSubtitle: 'IIT Guwahati, IIT Kharagpur, Innovision 2nd Place & LinkedIn.',
    action: { type: 'anchor', href: '#certifications' },
  },
  {
    id: 'key-o-education',
    glyph: 'O',
    label: 'EDU',
    row: 'top',
    cx: 891,
    cy: 562,
    w: 94,
    h: 132,
    faceHex: '#E4A5CA',
    baseHex: '#B76F9B',
    inkHex: '#66271B',
    screenTitle: 'Still learning',
    screenSubtitle: 'B.Tech CS & Data Science, NMIMS MPSTME, Mumbai.',
    action: { type: 'modal', modalId: 'education' },
  },
  {
    id: 'key-l-leadership',
    glyph: 'L',
    label: 'LEAD',
    row: 'top',
    cx: 999,
    cy: 557,
    w: 94,
    h: 132,
    faceHex: '#66271B',
    baseHex: '#40150E',
    inkHex: '#FDE3CF',
    screenTitle: 'Behind the fests',
    screenSubtitle: 'Operations and logistics across ACM, TRC, and Taqneeq.',
    action: { type: 'modal', modalId: 'leadership' },
  },
  {
    id: 'key-i-interests',
    glyph: 'I',
    label: 'FOCUS',
    row: 'top',
    cx: 1108,
    cy: 551,
    w: 94,
    h: 132,
    faceHex: '#EC6426',
    baseHex: '#AD4017',
    inkHex: '#66271B',
    screenTitle: 'Markets and code',
    screenSubtitle: 'AI/ML, data-driven finance, cloud security & DevOps.',
    action: { type: 'modal', modalId: 'interests' },
  },
  {
    id: 'key-o-hello',
    glyph: 'O',
    label: 'HELLO',
    row: 'top',
    cx: 1216,
    cy: 546,
    w: 94,
    h: 132,
    faceHex: '#F8A91F',
    baseHex: '#BC7512',
    inkHex: '#66271B',
    screenTitle: 'Say hello',
    screenSubtitle: 'Scroll down to email, GitHub, and LinkedIn links.',
    action: { type: 'anchor', href: '#contact' },
  },
  {
    id: 'key-star-github',
    glyph: '✦',
    label: 'GITHUB',
    row: 'bottom',
    cx: 506,
    cy: 765,
    w: 374,
    h: 122,
    faceHex: '#E4A5CA',
    baseHex: '#B76F9B',
    inkHex: '#66271B',
    screenTitle: 'Read the source',
    screenSubtitle: 'github.com/QuanTaLPha06',
    action: { type: 'external', href: SITE_META.githubUrl },
  },
  {
    id: 'key-return-talk',
    glyph: '↵',
    label: "LET'S TALK",
    row: 'bottom',
    cx: 1000,
    cy: 740,
    w: 574,
    h: 122,
    faceHex: '#252525',
    baseHex: '#101010',
    inkHex: '#FFFFFF',
    screenTitle: "Let's talk",
    screenSubtitle: 'Have a project, an opportunity or an idea?',
    action: { type: 'anchor', href: '#contact' },
  },
];

export type SupportedLang = "fr" | "en" | "es" | "ar" | "ko";
export type VoiceOption = "Charon" | "Orus" | "Fenrir";

export const CV_PDF_PATH = "/assets/aistudio/CV_Sofiane_NASSORI_EN__3__c941011c.pdf";

export const LANGUAGES: Array<{
  code: SupportedLang;
  short: string;
  label: string;
  nativeGreeting: string;
}> = [
  { code: "fr", short: "FR", label: "Français", nativeGreeting: "Bonjour" },
  { code: "en", short: "EN", label: "English", nativeGreeting: "Hello" },
  { code: "es", short: "ES", label: "Español", nativeGreeting: "Hola" },
  { code: "ar", short: "AR", label: "العربية", nativeGreeting: "مرحباً" },
  { code: "ko", short: "KO", label: "한국어", nativeGreeting: "안녕하세요" },
];

export const VOICE_OPTIONS: Array<{ id: VoiceOption; label: string }> = [
  { id: "Charon", label: "Charon" },
  { id: "Orus", label: "Orus" },
  { id: "Fenrir", label: "Fenrir" },
];

export interface UiCopy {
  nav: {
    soso: string;
    experience: string;
    education: string;
    contact: string;
  };
  ctaStart: string;
  ctaStop: string;
  ctaConnecting: string;
  kicker: string;
  heroTitle: string;
  heroSubtitle: string;
  voiceLabel: string;
  statusIdle: string;
  statusConnecting: string;
  statusListening: string;
  statusSpeaking: string;
  statusError: string;
  emptyTranscriptTitle: string;
  emptyTranscriptBody: string;
  speakerYou: string;
  speakerSoso: string;
  inputPlaceholder: string;
  sendLabel: string;
  muteLabel: string;
  unmuteLabel: string;
  clearLabel: string;
  viewCvLabel: string;
  downloadCvLabel: string;
  closeCvLabel: string;
  promptsTitle: string;
  prompts: string[];
  sections: {
    experienceTitle: string;
    experienceSubtitle: string;
    educationTitle: string;
    skillsTitle: string;
    contactTitle: string;
    contactSubtitle: string;
  };
  availabilityNote: string;
}

export const UI_COPY: Record<SupportedLang, UiCopy> = {
  fr: {
    nav: {
      soso: "Soso",
      experience: "Parcours",
      education: "Formation",
      contact: "Contact",
    },
    ctaStart: "Parler à Soso",
    ctaStop: "Terminer",
    ctaConnecting: "Connexion…",
    kicker: "Assistant vocal de Sofiane Nassori · FR · EN · ES · AR · KO",
    heroTitle: "Soso, la voix professionnelle du parcours de Sofiane.",
    heroSubtitle:
      "Posez vos questions à l'oral ou par écrit sur l'expérience, la formation et les projets de Sofiane Nassori. Soso répond en temps réel dans cinq langues.",
    voiceLabel: "Timbre masculin",
    statusIdle: "Prêt pour l'échange",
    statusConnecting: "Connexion vocale…",
    statusListening: "Soso écoute",
    statusSpeaking: "Soso répond",
    statusError: "Connexion interrompue",
    emptyTranscriptTitle: "Conversation en temps réel",
    emptyTranscriptBody:
      "Activez le microphone pour dialoguer naturellement avec Soso, ou choisissez une question ci-dessous.",
    speakerYou: "Vous",
    speakerSoso: "Soso",
    inputPlaceholder: "Écrire une question à Soso…",
    sendLabel: "Envoyer",
    muteLabel: "Couper le micro",
    unmuteLabel: "Réactiver le micro",
    clearLabel: "Effacer",
    viewCvLabel: "Consulter le CV (PDF)",
    downloadCvLabel: "Télécharger le PDF",
    closeCvLabel: "Fermer",
    promptsTitle: "Questions suggérées",
    prompts: [
      "Présente-moi le parcours de Sofiane en quelques mots.",
      "Quel est son rôle actuel chez Marioff ?",
      "Parle-moi de son expérience à l'aéroport Charles de Gaulle.",
      "Quelles sont ses compétences en finance et en développement web ?",
    ],
    sections: {
      experienceTitle: "01. Parcours Professionnel",
      experienceSubtitle: "Business development, coordination opérationnelle et gestion d'équipe.",
      educationTitle: "02. Formation & Certifications",
      skillsTitle: "Compétences & Langues",
      contactTitle: "03. Dossier & Contact",
      contactSubtitle: "Disponible en Business Development B2B & B2C à partir de septembre 2027.",
    },
    availabilityNote: "Master Business Engineering · ESCE Paris La Défense · Disponible sept. 2027",
  },
  en: {
    nav: {
      soso: "Soso",
      experience: "Experience",
      education: "Education",
      contact: "Contact",
    },
    ctaStart: "Speak with Soso",
    ctaStop: "End session",
    ctaConnecting: "Connecting…",
    kicker: "Sofiane Nassori's Voice Assistant · FR · EN · ES · AR · KO",
    heroTitle: "Soso, the professional voice behind Sofiane's profile.",
    heroSubtitle:
      "Ask by voice or text about Sofiane Nassori's experience, education, and skills. Soso responds in real time across five languages.",
    voiceLabel: "Voice tone",
    statusIdle: "Ready to talk",
    statusConnecting: "Connecting audio…",
    statusListening: "Soso is listening",
    statusSpeaking: "Soso is speaking",
    statusError: "Connection issue",
    emptyTranscriptTitle: "Real-time voice dialogue",
    emptyTranscriptBody:
      "Start the microphone for a live voice conversation with Soso, or select a starter question below.",
    speakerYou: "You",
    speakerSoso: "Soso",
    inputPlaceholder: "Ask Soso a question…",
    sendLabel: "Send",
    muteLabel: "Mute mic",
    unmuteLabel: "Unmute mic",
    clearLabel: "Clear",
    viewCvLabel: "View Resume (PDF)",
    downloadCvLabel: "Download PDF",
    closeCvLabel: "Close",
    promptsTitle: "Suggested questions",
    prompts: [
      "Introduce Sofiane's background and career goals.",
      "What does he do as Service Coordinator at Marioff?",
      "Tell me about his Assistant Manager role at CDG Airport.",
      "What are his finance, sales, and web development skills?",
    ],
    sections: {
      experienceTitle: "01. Professional Experience",
      experienceSubtitle: "Business development, operational coordination, and team management.",
      educationTitle: "02. Education & Certifications",
      skillsTitle: "Key Skills & Languages",
      contactTitle: "03. Resume & Contact",
      contactSubtitle: "Seeking B2B and B2C Business Development opportunities from September 2027.",
    },
    availabilityNote: "MSc Business Engineering · ESCE Paris La Défense · Available Sept 2027",
  },
  es: {
    nav: {
      soso: "Soso",
      experience: "Experiencia",
      education: "Formación",
      contact: "Contacto",
    },
    ctaStart: "Hablar con Soso",
    ctaStop: "Finalizar",
    ctaConnecting: "Conectando…",
    kicker: "Asistente de voz de Sofiane Nassori · FR · EN · ES · AR · KO",
    heroTitle: "Soso, la voz profesional del perfil de Sofiane.",
    heroSubtitle:
      "Pregunta por voz o por escrito sobre la experiencia, la formación y las competencias de Sofiane Nassori. Soso responde en tiempo real en cinco idiomas.",
    voiceLabel: "Voz masculina",
    statusIdle: "Listo para conversar",
    statusConnecting: "Conectando audio…",
    statusListening: "Soso escucha",
    statusSpeaking: "Soso responde",
    statusError: "Error de conexión",
    emptyTranscriptTitle: "Diálogo de voz en tiempo real",
    emptyTranscriptBody:
      "Activa el micrófono para hablar con Soso o elige una pregunta sugerida a continuación.",
    speakerYou: "Tú",
    speakerSoso: "Soso",
    inputPlaceholder: "Escribe una pregunta a Soso…",
    sendLabel: "Enviar",
    muteLabel: "Silenciar",
    unmuteLabel: "Activar micro",
    clearLabel: "Limpiar",
    viewCvLabel: "Ver CV (PDF)",
    downloadCvLabel: "Descargar PDF",
    closeCvLabel: "Cerrar",
    promptsTitle: "Preguntas sugeridas",
    prompts: [
      "Resume el perfil y los objetivos de Sofiane.",
      "¿Cuál es su papel actual en Marioff?",
      "Cuéntame su experiencia en el aeropuerto Charles de Gaulle.",
      "¿Qué idiomas y herramientas domina?",
    ],
    sections: {
      experienceTitle: "01. Experiencia Profesional",
      experienceSubtitle: "Desarrollo de negocio, coordinación operativa y gestión de equipos.",
      educationTitle: "02. Formación y Certificaciones",
      skillsTitle: "Competencias e Idiomas",
      contactTitle: "03. Currículum y Contacto",
      contactSubtitle: "Disponible para desarrollo de negocio B2B y B2C a partir de septiembre de 2027.",
    },
    availabilityNote: "Máster Business Engineering · ESCE Paris La Défense · Sept. 2027",
  },
  ar: {
    nav: {
      soso: "سوسو",
      experience: "الخبرة",
      education: "التعليم",
      contact: "التواصل",
    },
    ctaStart: "تحدث مع سوسو",
    ctaStop: "إنهاء",
    ctaConnecting: "جارٍ الاتصال…",
    kicker: "المساعد الصوتي لـ سفيان ناصوري · FR · EN · ES · AR · KO",
    heroTitle: "سوسو، الصوت المهني لمسيرة سفيان ناصوري.",
    heroSubtitle:
      "اطرح أسئلتك صوتياً أو كتابياً حول خبرة سفيان وتعليمه ومهاراته. يجيبك سوسو فوراً وبخمس لغات بطلاقة.",
    voiceLabel: "نبرة الصوت",
    statusIdle: "جاهز للاستماع",
    statusConnecting: "جارٍ توصيل الصوت…",
    statusListening: "سوسو يستمع",
    statusSpeaking: "سوسو يتحدث",
    statusError: "انقطع الاتصال",
    emptyTranscriptTitle: "محادثة صوتية فورية",
    emptyTranscriptBody:
      "فعّل الميكروفون للتحدث مباشرة مع سوسو، أو اختر أحد الأسئلة المقترحة أدناه.",
    speakerYou: "أنت",
    speakerSoso: "سوسو",
    inputPlaceholder: "اكتب سؤالاً إلى سوسو…",
    sendLabel: "إرسال",
    muteLabel: "كتم الميكروفون",
    unmuteLabel: "تشغيل الميكروفون",
    clearLabel: "مسح",
    viewCvLabel: "عرض السيرة الذاتية (PDF)",
    downloadCvLabel: "تحميل PDF",
    closeCvLabel: "إغلاق",
    promptsTitle: "أسئلة مقترحة",
    prompts: [
      "قدّم لي نبذة عن مسيرة سفيان وأهدافه المهنية.",
      "ما هي مهامه الحالية في شركة Marioff؟",
      "حدثني عن تجربته الإدارية في مطار شارل ديغول.",
      "ما هي مهاراته في المالية والمبيعات وتطوير الويب؟",
    ],
    sections: {
      experienceTitle: "01. الخبرة المهنية",
      experienceSubtitle: "تطوير الأعمال، التنسيق التشغيلي، وإدارة الفرق.",
      educationTitle: "02. التعليم والشهادات",
      skillsTitle: "المهارات واللغات",
      contactTitle: "03. السيرة الذاتية والتواصل",
      contactSubtitle: "متاح لتطوير الأعمال (B2B و B2C) اعتباراً من سبتمبر 2027.",
    },
    availabilityNote: "ماجستير هندسة الأعمال · ESCE باريس · متاح سبتمبر 2027",
  },
  ko: {
    nav: {
      soso: "Soso",
      experience: "경력",
      education: "학력",
      contact: "연락처",
    },
    ctaStart: "Soso와 대화하기",
    ctaStop: "종료",
    ctaConnecting: "연결 중…",
    kicker: "소피안 나소리 음성 비서 · FR · EN · ES · AR · KO",
    heroTitle: "소피안의 커리어를 전하는 전문 음성 어시스턴트, Soso.",
    heroSubtitle:
      "소피안 나소리의 경력, 학력, 역량에 대해 음성이나 텍스트로 질문해 보세요. Soso가 5개 언어로 실시간 답변합니다.",
    voiceLabel: "음성 톤",
    statusIdle: "대화 준비 완료",
    statusConnecting: "오디오 연결 중…",
    statusListening: "Soso가 듣고 있습니다",
    statusSpeaking: "Soso가 답변 중입니다",
    statusError: "연결 오류",
    emptyTranscriptTitle: "실시간 음성 대화",
    emptyTranscriptBody:
      "마이크를 켜고 Soso와 자연스럽게 대화하거나, 아래 추천 질문을 선택해 보세요.",
    speakerYou: "사용자",
    speakerSoso: "Soso",
    inputPlaceholder: "Soso에게 질문을 입력하세요…",
    sendLabel: "전송",
    muteLabel: "마이크 끄기",
    unmuteLabel: "마이크 켜기",
    clearLabel: "지우기",
    viewCvLabel: "이력서 보기 (PDF)",
    downloadCvLabel: "PDF 다운로드",
    closeCvLabel: "닫기",
    promptsTitle: "추천 질문",
    prompts: [
      "소피안의 경력과 커리어 목표를 소개해 주세요.",
      "현재 Marioff에서 어떤 역할을 맡고 있나요?",
      "샤를 드골 공항에서의 매니저 경력에 대해 알려주세요.",
      "재무, 영업, 웹 개발 관련 역량은 무엇인가요?",
    ],
    sections: {
      experienceTitle: "01. 경력 사항",
      experienceSubtitle: "비즈니스 개발, 운영 코디네이션 및 팀 관리.",
      educationTitle: "02. 학력 및 자격",
      skillsTitle: "핵심 역량 및 언어",
      contactTitle: "03. 이력서 및 연락처",
      contactSubtitle: "2027년 9월부터 B2B 및 B2C 비즈니스 개발 분야 합류 가능.",
    },
    availabilityNote: "ESCE 비즈니스 엔지니어링 석사 · 2027년 9월 합류 가능",
  },
};

export interface ExperienceItem {
  role: string;
  company: string;
  location: string;
  contract: string;
  period: string;
  highlights: string[];
}

export const EXPERIENCES: ExperienceItem[] = [
  {
    role: "Service Coordinator & Operational Support",
    company: "Marioff",
    location: "Colombes",
    contract: "Apprenticeship",
    period: "Apr 2026 — Present",
    highlights: [
      "Daily customer relations: orders, quotes, and satisfaction follow-up.",
      "Prospecting dozens of clients to secure new contracts.",
      "Coordinating requests and interventions across France, Belgium, Luxembourg, and Switzerland.",
      "Reporting via Excel pivot tables, database updates, and after-sales process improvement.",
    ],
  },
  {
    role: "Assistant Manager",
    company: "Maison Pradier & Gontran Cherrier",
    location: "Charles de Gaulle Airport",
    contract: "Apprenticeship & Permanent Contract",
    period: "Sep 2022 — Mar 2026",
    highlights: [
      "Operational management of a ~10-person team and cash desk supervision (Gontran Cherrier Sep 2022–Aug 2025; Maison Pradier Sep 2025–Mar 2026).",
      "Ordering, supplier relations, price negotiation, and local/partner prospecting.",
      "KPI monitoring, commercial strategy contribution, and sales target delivery.",
      "Service quality assurance, CRM management, and customer loyalty.",
    ],
  },
  {
    role: "Accounting Intern",
    company: "Duthilleul & Associés",
    location: "Paris",
    contract: "Internship",
    period: "Jun 2019 & Jun 2020",
    highlights: [
      "High-volume accounting entries, tax filings, balance sheet analysis, and legal documentation.",
    ],
  },
];

export interface EducationItem {
  degree: string;
  institution: string;
  period: string;
  detail?: string;
}

export const EDUCATION: EducationItem[] = [
  {
    degree: "Master's in Business Engineering",
    institution: "ESCE — Paris La Défense",
    period: "2025 — 2027",
    detail: "Finance, management, technology, and B2B/B2C business development.",
  },
  {
    degree: "Web Development Training",
    institution: "H3 Campus Online",
    period: "Sep 2024 — Jul 2025",
    detail: "Complete web project with HTML, CSS, JavaScript, PHP, Merise, and MySQL.",
  },
  {
    degree: "TOEIC Listening & Reading — 920 / 990",
    institution: "ETS Certification",
    period: "2023",
  },
  {
    degree: "Diploma in Accounting & Management (DCG)",
    institution: "Lycée Le Rebours — Paris",
    period: "2021",
  },
  {
    degree: "Baccalauréat STMG — Mention Bien (Honors)",
    institution: "Lycée Francs-Bourgeois — Paris",
    period: "2018",
    detail: "Information Systems option.",
  },
];

export const SKILL_GROUPS = [
  {
    title: "Business & Sales",
    items: ["Prospecting", "Negotiation", "Customer loyalty", "Competitive intelligence"],
  },
  {
    title: "Project & Management",
    items: ["Planning", "Team coordination", "Objective tracking", "KPI monitoring"],
  },
  {
    title: "Analysis & Tools",
    items: ["Accounting & reporting", "Excel pivot tables", "Sage & MySQL", "HTML / CSS / JS"],
  },
  {
    title: "Languages & Interests",
    items: [
      "French (Native) · English (Advanced)",
      "Arabic (Fluent) · Spanish (Upper-Int.)",
      "Judo, tennis & soccer",
      "World Vision sponsor (since 2013) · Korean & Japanese culture",
    ],
  },
];

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  AlertCircle,
  ArrowUpRight,
  FileText,
  Loader2,
  Mic,
  MicOff,
  Send,
  Square,
  Volume2,
} from "lucide-react";
import { AcousticWave } from "./components/AcousticWave";
import { CvModal } from "./components/CvModal";
import {
  CV_PDF_PATH,
  EDUCATION,
  EXPERIENCES,
  LANGUAGES,
  SKILL_GROUPS,
  UI_COPY,
  VOICE_OPTIONS,
  type SupportedLang,
  type VoiceOption,
} from "./data/sofiane";
import { useSosoLive } from "./hooks/useSosoLive";

export default function App() {
  const [lang, setLang] = useState<SupportedLang>("fr");
  const [voice, setVoice] = useState<VoiceOption>("Charon");
  const [draft, setDraft] = useState("");
  const [cvOpen, setCvOpen] = useState(false);

  const copy = UI_COPY[lang];
  const isRtl = lang === "ar";

  const {
    status,
    isMuted,
    isSendingText,
    errorMessage,
    transcript,
    audioLevel,
    startVoice,
    stopVoice,
    toggleMute,
    sendText,
    clearTranscript,
  } = useSosoLive(lang, voice);

  const transcriptEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [transcript]);

  const isLiveActive =
    status === "connecting" || status === "listening" || status === "speaking";

  const handlePrimaryVoiceClick = () => {
    if (isLiveActive) {
      stopVoice();
    } else {
      startVoice();
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!draft.trim() || isSendingText) return;
    const text = draft;
    setDraft("");
    await sendText(text);
  };

  const statusConfig = (() => {
    switch (status) {
      case "connecting":
        return {
          label: copy.statusConnecting,
          icon: <Loader2 className="h-3.5 w-3.5 animate-spin text-zinc-600" />,
          tone: "text-zinc-700",
        };
      case "listening":
        return {
          label: isMuted ? copy.muteLabel : copy.statusListening,
          icon: isMuted ? (
            <MicOff className="h-3.5 w-3.5 text-zinc-500" />
          ) : (
            <Mic className="h-3.5 w-3.5 text-zinc-950" />
          ),
          tone: "text-zinc-950",
        };
      case "speaking":
        return {
          label: copy.statusSpeaking,
          icon: <Volume2 className="h-3.5 w-3.5 text-[#1D4ED8]" />,
          tone: "text-[#1D4ED8]",
        };
      case "error":
        return {
          label: copy.statusError,
          icon: <AlertCircle className="h-3.5 w-3.5 text-red-700" />,
          tone: "text-red-700",
        };
      default:
        return {
          label: copy.statusIdle,
          icon: <Mic className="h-3.5 w-3.5 text-zinc-500" />,
          tone: "text-zinc-600",
        };
    }
  })();

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#141414]">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 border-b border-zinc-200/80 bg-[#FAFAFA]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1160px] items-center justify-between gap-8 px-6 py-4 md:px-10">
          <a
            href="#soso"
            className="font-display text-2xl font-medium tracking-tight text-zinc-950 whitespace-nowrap shrink-0"
          >
            Sofiane Nassori
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 text-sm font-normal text-zinc-600 md:flex"
          >
            <a
              href="#soso"
              className="transition-colors hover:text-zinc-950 hover:underline hover:underline-offset-4 whitespace-nowrap shrink-0"
            >
              {copy.nav.soso}
            </a>
            <a
              href="#experience"
              className="transition-colors hover:text-zinc-950 hover:underline hover:underline-offset-4 whitespace-nowrap shrink-0"
            >
              {copy.nav.experience}
            </a>
            <a
              href="#education"
              className="transition-colors hover:text-zinc-950 hover:underline hover:underline-offset-4 whitespace-nowrap shrink-0"
            >
              {copy.nav.education}
            </a>
            <a
              href="#contact"
              className="transition-colors hover:text-zinc-950 hover:underline hover:underline-offset-4 whitespace-nowrap shrink-0"
            >
              {copy.nav.contact}
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={handlePrimaryVoiceClick}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 ${
                isLiveActive
                  ? "border border-zinc-300 bg-white text-zinc-950 hover:bg-zinc-100"
                  : "bg-[#141414] text-white hover:bg-zinc-800"
              }`}
            >
              {status === "connecting" ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : isLiveActive ? (
                <Square className="h-3 w-3 fill-current" />
              ) : (
                <Mic className="h-3.5 w-3.5" />
              )}
              <span>
                {status === "connecting"
                  ? copy.ctaConnecting
                  : isLiveActive
                    ? copy.ctaStop
                    : copy.ctaStart}
              </span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1160px] px-6 md:px-10">
        {/* Hero & Soso Live Voice Studio */}
        <section
          id="soso"
          dir={isRtl ? "rtl" : "ltr"}
          className="grid grid-cols-1 items-stretch gap-10 py-12 md:py-16 lg:grid-cols-12 lg:gap-12"
        >
          {/* Left Editorial Column */}
          <div className="flex flex-col justify-between gap-8 lg:col-span-5">
            <div className="space-y-6">
              <p className="text-xs font-medium tracking-wide text-zinc-500">
                {copy.kicker}
              </p>

              <h1 className="font-display text-4xl font-normal leading-[1.06] tracking-tight text-zinc-950 text-balance sm:text-5xl lg:text-[3.35rem]">
                {copy.heroTitle}
              </h1>

              <p className="max-w-md text-[15px] leading-relaxed text-zinc-600">
                {copy.heroSubtitle}
              </p>

              {/* Language & Voice Controls */}
              <div className="space-y-4 pt-2">
                <div
                  role="group"
                  aria-label="Language"
                  className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white p-1"
                >
                  {LANGUAGES.map((item) => {
                    const active = lang === item.code;
                    return (
                      <button
                        key={item.code}
                        type="button"
                        onClick={() => setLang(item.code)}
                        title={item.label}
                        className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-zinc-950 ${
                          active
                            ? "bg-[#141414] text-white"
                            : "text-zinc-600 hover:text-zinc-950"
                        }`}
                      >
                        {item.short}
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-500">
                  <span>{copy.voiceLabel}</span>
                  <span aria-hidden="true">·</span>
                  <div className="inline-flex items-center gap-2" role="group" aria-label={copy.voiceLabel}>
                    {VOICE_OPTIONS.map((v) => {
                      const active = voice === v.id;
                      return (
                        <button
                          key={v.id}
                          type="button"
                          disabled={isLiveActive}
                          onClick={() => setVoice(v.id)}
                          className={`transition-colors whitespace-nowrap shrink-0 ${
                            active
                              ? "font-medium text-zinc-950 underline underline-offset-4"
                              : "text-zinc-500 hover:text-zinc-900"
                          } ${isLiveActive ? "cursor-not-allowed opacity-60" : ""}`}
                        >
                          {v.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Primary Actions & Unboxed CV Link */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={handlePrimaryVoiceClick}
                className={`inline-flex min-h-[44px] items-center gap-2.5 rounded-lg px-5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 ${
                  isLiveActive
                    ? "border border-zinc-300 bg-white text-zinc-950 hover:bg-zinc-100"
                    : "bg-[#141414] text-white hover:bg-zinc-800"
                }`}
              >
                {status === "connecting" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : isLiveActive ? (
                  <Square className="h-3.5 w-3.5 fill-current" />
                ) : (
                  <Mic className="h-4 w-4" />
                )}
                <span>
                  {status === "connecting"
                    ? copy.ctaConnecting
                    : isLiveActive
                      ? copy.ctaStop
                      : copy.ctaStart}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setCvOpen(true)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:border-zinc-400 hover:text-zinc-950 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950"
              >
                <FileText className="h-4 w-4" />
                <span>{copy.viewCvLabel}</span>
              </button>
            </div>
          </div>

          {/* Right Column: Minimalist Voice & Transcript Workspace */}
          <div className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-6 md:p-8 lg:col-span-7">
            {/* Studio Header & Acoustic Wave */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-100 pb-5">
              <div className={`inline-flex items-center gap-2 text-xs font-medium ${statusConfig.tone}`}>
                {statusConfig.icon}
                <span>{statusConfig.label}</span>
              </div>

              <div className="flex items-center gap-4">
                <AcousticWave status={status} level={audioLevel} />
              </div>

              <div className="flex items-center gap-2">
                {isLiveActive && (
                  <button
                    type="button"
                    onClick={toggleMute}
                    aria-label={isMuted ? copy.unmuteLabel : copy.muteLabel}
                    className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-400 hover:text-zinc-950 whitespace-nowrap shrink-0"
                  >
                    {isMuted ? (
                      <MicOff className="h-3.5 w-3.5" />
                    ) : (
                      <Mic className="h-3.5 w-3.5" />
                    )}
                    <span>{isMuted ? copy.unmuteLabel : copy.muteLabel}</span>
                  </button>
                )}

                {transcript.length > 0 && (
                  <button
                    type="button"
                    onClick={clearTranscript}
                    className="rounded-md px-2.5 py-1.5 text-xs font-medium text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 whitespace-nowrap shrink-0"
                  >
                    {copy.clearLabel}
                  </button>
                )}
              </div>
            </div>

            {/* Error Banner */}
            {errorMessage && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50/60 px-3.5 py-2.5 text-xs text-red-800"
              >
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Dialogue Stream */}
            <div className="my-5 flex-1 overflow-y-auto pr-1" style={{ minHeight: "220px", maxHeight: "300px" }}>
              {transcript.length === 0 ? (
                <div className="flex h-full flex-col justify-center space-y-5 py-4">
                  <div className="space-y-1.5">
                    <p className="text-sm font-medium text-zinc-900">
                      {copy.emptyTranscriptTitle}
                    </p>
                    <p className="max-w-lg text-xs leading-relaxed text-zinc-500">
                      {copy.emptyTranscriptBody}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-medium text-zinc-400">
                      {copy.promptsTitle}
                    </p>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {copy.prompts.map((promptText) => (
                        <button
                          key={promptText}
                          type="button"
                          onClick={() => sendText(promptText)}
                          className="rounded-lg border border-zinc-200 px-3.5 py-2.5 text-start text-xs leading-snug text-zinc-700 transition-colors hover:border-zinc-400 hover:bg-zinc-50 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950"
                        >
                          {promptText}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-5">
                  {transcript.map((entry) => (
                    <div key={entry.id} className="space-y-1">
                      <p
                        className={`text-xs font-medium ${
                          entry.speaker === "soso" ? "text-[#1D4ED8]" : "text-zinc-500"
                        }`}
                      >
                        {entry.speaker === "soso" ? copy.speakerSoso : copy.speakerYou}
                      </p>
                      <p className="text-[14px] leading-relaxed text-zinc-900">
                        {entry.text}
                      </p>
                    </div>
                  ))}
                  {isSendingText && (
                    <div className="flex items-center gap-2 text-xs text-zinc-400">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>{copy.speakerSoso}…</span>
                    </div>
                  )}
                  <div ref={transcriptEndRef} />
                </div>
              )}
            </div>

            {/* Text Input Complement */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-zinc-100 pt-4"
            >
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={copy.inputPlaceholder}
                aria-label={copy.inputPlaceholder}
                className="min-w-0 flex-1 bg-transparent py-2 text-sm text-zinc-950 placeholder:text-zinc-400 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!draft.trim() || isSendingText}
                aria-label={copy.sendLabel}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-700 transition-colors hover:border-zinc-400 hover:text-zinc-950 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>
        </section>

        {/* Quiet Metadata Strip */}
        <div className="border-y border-zinc-200/80 py-4 text-xs text-zinc-500">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <span>{copy.availabilityNote}</span>
            <span className="font-mono tabular-nums text-zinc-500">
              TOEIC 920/990 · Île-de-France · +33 7 77 68 01 41
            </span>
          </div>
        </div>

        {/* 01. Professional Experience */}
        <section id="experience" className="py-16 md:py-20">
          <div className="mb-10 flex flex-col justify-between gap-2 md:flex-row md:items-end">
            <h2 className="font-display text-3xl font-normal tracking-tight text-zinc-950 md:text-4xl">
              {copy.sections.experienceTitle}
            </h2>
            <p className="text-sm text-zinc-500">{copy.sections.experienceSubtitle}</p>
          </div>

          <div className="divide-y divide-zinc-200 border-t border-b border-zinc-200">
            {EXPERIENCES.map((exp) => (
              <div
                key={`${exp.company}-${exp.period}`}
                className="grid grid-cols-1 gap-4 py-8 md:grid-cols-12 md:gap-8"
              >
                <div className="md:col-span-4">
                  <p className="font-mono text-xs tabular-nums text-zinc-500">
                    {exp.period}
                  </p>
                  <p className="mt-1.5 text-sm font-medium text-zinc-900">
                    {exp.company}
                  </p>
                  <p className="mt-0.5 text-xs text-zinc-500">
                    {exp.location} · {exp.contract}
                  </p>
                </div>

                <div className="md:col-span-8">
                  <h3 className="text-base font-medium text-zinc-950">{exp.role}</h3>
                  <ul className="mt-3 space-y-2 text-sm leading-relaxed text-zinc-600">
                    {exp.highlights.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 02. Education & Key Skills */}
        <section id="education" className="pb-16 md:pb-20">
          <h2 className="font-display text-3xl font-normal tracking-tight text-zinc-950 md:text-4xl">
            {copy.sections.educationTitle}
          </h2>

          <div className="mt-10 grid grid-cols-1 gap-x-12 gap-y-8 border-t border-zinc-200 pt-8 md:grid-cols-2">
            {EDUCATION.map((edu) => (
              <div key={edu.degree} className="space-y-1">
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="text-sm font-medium text-zinc-950">{edu.degree}</h3>
                  <span className="font-mono text-xs tabular-nums text-zinc-500 shrink-0">
                    {edu.period}
                  </span>
                </div>
                <p className="text-xs text-zinc-500">{edu.institution}</p>
                {edu.detail && (
                  <p className="pt-1 text-xs leading-relaxed text-zinc-600">
                    {edu.detail}
                  </p>
                )}
              </div>
            ))}
          </div>

          <div className="mt-14 border-t border-zinc-200 pt-10">
            <h3 className="text-sm font-medium text-zinc-950">
              {copy.sections.skillsTitle}
            </h3>
            <div className="mt-6 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {SKILL_GROUPS.map((group) => (
                <div key={group.title} className="space-y-2.5">
                  <p className="text-xs font-medium text-zinc-500">{group.title}</p>
                  <ul className="space-y-1.5 text-sm text-zinc-700">
                    {group.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 03. CV & Contact */}
        <section id="contact" className="border-t border-zinc-200 py-16 md:py-20">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:items-end">
            <div className="space-y-3 md:col-span-6">
              <h2 className="font-display text-3xl font-normal tracking-tight text-zinc-950 md:text-4xl">
                {copy.sections.contactTitle}
              </h2>
              <p className="max-w-md text-sm leading-relaxed text-zinc-600">
                {copy.sections.contactSubtitle}
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-3">
                <button
                  type="button"
                  onClick={() => setCvOpen(true)}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#141414] px-4 py-2.5 text-xs font-medium text-white transition-colors hover:bg-zinc-800 whitespace-nowrap shrink-0"
                >
                  <FileText className="h-3.5 w-3.5" />
                  <span>{copy.viewCvLabel}</span>
                </button>
                <a
                  href={CV_PDF_PATH}
                  download="CV_Sofiane_Nassori.pdf"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-700 underline underline-offset-4 transition-colors hover:text-zinc-950 whitespace-nowrap shrink-0"
                >
                  <span>{copy.downloadCvLabel}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 text-sm sm:grid-cols-2 md:col-span-6">
              <div className="space-y-1">
                <p className="text-xs text-zinc-500">Email</p>
                <a
                  href="mailto:sofianenassori@hotmail.fr"
                  className="font-medium text-zinc-950 hover:underline hover:underline-offset-4"
                >
                  sofianenassori@hotmail.fr
                </a>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-zinc-500">Telephone</p>
                <a
                  href="tel:+33777680141"
                  className="font-mono text-sm tabular-nums font-medium text-zinc-950 hover:underline hover:underline-offset-4"
                >
                  +33 7 77 68 01 41
                </a>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-zinc-500">Location</p>
                <p className="text-zinc-800">Île-de-France · Driver&apos;s license (B)</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-zinc-500">LinkedIn</p>
                <p className="text-zinc-800">Sofiane Nassori</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-zinc-200/80 py-6">
        <div className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-4 px-6 text-xs text-zinc-500 md:px-10">
          <span>© 2026 Sofiane Nassori</span>
          <span>Soso · FR · EN · ES · AR · KO</span>
        </div>
      </footer>

      <CvModal
        open={cvOpen}
        onClose={() => setCvOpen(false)}
        title={copy.viewCvLabel}
        downloadLabel={copy.downloadCvLabel}
        closeLabel={copy.closeCvLabel}
      />
    </div>
  );
}

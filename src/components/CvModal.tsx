import { useEffect } from "react";
import { Download, X } from "lucide-react";
import { CV_PDF_PATH } from "../data/sofiane";

interface CvModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  downloadLabel: string;
  closeLabel: string;
}

export function CvModal({
  open,
  onClose,
  title,
  downloadLabel,
  closeLabel,
}: CvModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className="flex h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-4">
          <h3 className="text-sm font-medium tracking-tight text-zinc-900">
            Sofiane Nassori — Curriculum Vitae
          </h3>
          <div className="flex items-center gap-3">
            <a
              href={CV_PDF_PATH}
              download="CV_Sofiane_Nassori.pdf"
              className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-400 hover:text-zinc-950 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{downloadLabel}</span>
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label={closeLabel}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
        <div className="flex-1 bg-zinc-50">
          <iframe
            src={CV_PDF_PATH}
            title="CV Sofiane Nassori"
            className="h-full w-full border-0"
          />
        </div>
      </div>
    </div>
  );
}

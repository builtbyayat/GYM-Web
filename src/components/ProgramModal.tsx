import { useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { Lang, ProgramId } from "../types";
import type { TranslationDict } from "../i18n/translations";
import { programs } from "../data/programs";
import { useDialogAccessibility } from "../hooks/useDialogAccessibility";
import { InteractiveActionButton } from "./InteractiveActionButton";

interface ProgramModalProps {
  detail: ProgramId | null;
  lang: Lang;
  t: TranslationDict;
  selected: ProgramId[];
  onClose: () => void;
  onAddAndOpenDrawer: (id: ProgramId) => void;
}

export function ProgramModal({ detail, lang, t, selected, onClose, onAddAndOpenDrawer }: ProgramModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  useDialogAccessibility(Boolean(detail), onClose, dialogRef);

  const p = detail ? programs.find((x) => x.id === detail) : null;

  return (
    <AnimatePresence>
      {p && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[900] overflow-y-auto bg-black/80 pt-[max(1rem,var(--safe-area-inset-top))] backdrop-blur-md"
          onClick={onClose}
        >
          <div className="mx-auto flex min-h-full items-center justify-center p-4">
            <motion.div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="program-modal-title"
              tabIndex={-1}
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 16 }}
              transition={{ type: "spring", damping: 25, stiffness: 260 }}
              className="w-full max-w-2xl overflow-hidden rounded-2xl border border-zinc-800 bg-[#121318] text-white shadow-2xl outline-none"
              onClick={(e) => e.stopPropagation()}
            >
              {(() => {
                const copy = p.copy[lang];
                const isSelected = selected.includes(p.id);
                return (
                  <>
                    <div className="overflow-hidden">
                      <img src={p.img} alt={copy.alt} className="h-64 w-full object-cover" />
                    </div>
                    <div className="p-6 sm:p-7">
                      <div className="flex items-start justify-between gap-3">
                        <h2 id="program-modal-title" className="display text-2xl font-black text-white">
                          {copy.title}
                        </h2>
                        <InteractiveActionButton
                          lang={lang}
                          purpose={t.ttClosePurpose}
                          benefit={t.ttCloseBenefit}
                          tooltipPosition="bottom"
                          align="right"
                          onClick={onClose}
                          className="rounded-full border border-zinc-700 bg-[#1A1C24] px-3.5 py-1.5 text-sm font-bold text-zinc-200 hover:border-zinc-500"
                        >
                          {t.close}
                        </InteractiveActionButton>
                      </div>
                      <p className="mt-2 text-zinc-400">{copy.desc}</p>
                      <h3 className="mt-5 font-display font-bold text-white">{t.benefits}</h3>
                      <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm text-zinc-300">
                        {copy.benefits.map((b) => (
                          <li key={b}>{b}</li>
                        ))}
                      </ul>
                      <p className="mt-4 text-sm text-zinc-300">
                        <b className="text-white">{t.forWho}:</b> {copy.who}
                      </p>
                      <p className="mt-2 text-sm text-zinc-300">
                        <b className="text-white">{t.bring}:</b> {copy.bring}
                      </p>
                      <p className="mt-4 font-bold text-[#F59E0B]">{t.enquirePricing}</p>
                      <div className="mt-5 flex flex-wrap gap-3">
                        <InteractiveActionButton
                          lang={lang}
                          purpose={t.ttAddProgramPurpose}
                          benefit={t.ttAddProgramBenefit}
                          align="left"
                          onClick={() => onAddAndOpenDrawer(p.id)}
                          className="press rounded-full bg-[#E11D48] px-5 py-2.5 text-sm font-extrabold text-white shadow-md hover:bg-[#BE123C]"
                        >
                          {isSelected ? t.enquiry : t.add}
                        </InteractiveActionButton>
                        <InteractiveActionButton
                          lang={lang}
                          purpose={t.ttClosePurpose}
                          benefit={t.ttCloseBenefit}
                          align="center"
                          onClick={onClose}
                          className="rounded-full border border-zinc-700 bg-[#1A1C24] px-5 py-2.5 text-sm font-bold text-zinc-200 hover:border-zinc-500"
                        >
                          {t.back}
                        </InteractiveActionButton>
                      </div>
                    </div>
                  </>
                );
              })()}
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

import { useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MessageCircle } from "lucide-react";
import type { EnquiryForm, GoalValue, Lang, ProgramId } from "../types";
import type { TranslationDict, TranslationKey } from "../i18n/translations";
import { getProgramCopy } from "../data/programs";
import { useDialogAccessibility } from "../hooks/useDialogAccessibility";
import { InteractiveActionButton } from "./InteractiveActionButton";

interface EnquiryDrawerProps {
  open: boolean;
  lang: Lang;
  t: TranslationDict;
  selected: ProgramId[];
  enquiry: EnquiryForm;
  enquiryErrorKeys: Partial<Record<"name" | "phone" | "goal", TranslationKey>>;
  enquiryMessage: string;
  waDigits: string;
  onClose: () => void;
  onRemoveProgram: (id: ProgramId) => void;
  onClearAll: () => void;
  onSetEnquiry: (form: EnquiryForm) => void;
  onSaveEnquiry: () => void;
  onCopyMessage: (msg: string) => void;
  waUrl: (msg: string) => string;
}

export function EnquiryDrawer({
  open,
  lang,
  t,
  selected,
  enquiry,
  enquiryErrorKeys,
  enquiryMessage,
  waDigits,
  onClose,
  onRemoveProgram,
  onClearAll,
  onSetEnquiry,
  onSaveEnquiry,
  onCopyMessage,
  waUrl,
}: EnquiryDrawerProps) {
  const drawerRef = useRef<HTMLElement>(null);
  useDialogAccessibility(open, onClose, drawerRef);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-[900] overflow-y-auto bg-black/80 pt-[max(1rem,var(--safe-area-inset-top))] backdrop-blur-md"
          onClick={onClose}
        >
          <div className="flex min-h-full items-end justify-end sm:items-center">
            <motion.aside
              ref={drawerRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="enquiry-drawer-title"
              tabIndex={-1}
              initial={{ x: "100%", opacity: 0.5 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: "100%", opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="max-h-none w-full max-w-md rounded-t-3xl border border-zinc-800 bg-[#121318] p-6 text-white shadow-2xl outline-none sm:mr-4 sm:rounded-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-3">
                <h2 id="enquiry-drawer-title" className="display text-2xl font-black text-white">
                  {t.drawerTitle} ({selected.length})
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
              <p className="mt-1.5 text-sm text-zinc-400">{t.drawerSub}</p>

              {selected.length === 0 ? (
                <p className="mt-4 rounded-2xl border border-zinc-800 bg-[#070709] p-4 text-sm text-zinc-400">
                  {t.drawerEmpty}
                </p>
              ) : (
                <ul className="mt-4 space-y-2">
                  <AnimatePresence initial={false}>
                    {selected.map((id) => (
                      <motion.li
                        key={id}
                        layout
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.2 }}
                        className="flex items-center justify-between gap-2 rounded-xl border border-zinc-800 bg-[#070709] p-3 text-sm font-bold text-white"
                      >
                        <span>{getProgramCopy(id, lang).title}</span>
                        <InteractiveActionButton
                          lang={lang}
                          purpose={t.ttRemoveItemPurpose}
                          benefit={t.ttRemoveItemBenefit}
                          align="right"
                          onClick={() => onRemoveProgram(id)}
                          className="text-xs font-bold text-rose-400 hover:underline"
                        >
                          {t.remove}
                        </InteractiveActionButton>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}

              <form
                className="mt-4 space-y-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  onSaveEnquiry();
                }}
              >
                <div>
                  <input
                    autoComplete="name"
                    placeholder={t.yourName}
                    aria-label={t.yourName}
                    aria-invalid={Boolean(enquiryErrorKeys.name)}
                    aria-describedby={enquiryErrorKeys.name ? "drawer-name-err" : undefined}
                    value={enquiry.name}
                    onChange={(e) => onSetEnquiry({ ...enquiry, name: e.target.value })}
                    className="w-full rounded-xl border border-zinc-700 bg-[#070709] p-3 text-white"
                  />
                  {enquiryErrorKeys.name && (
                    <span id="drawer-name-err" className="mt-1 block text-xs font-medium text-rose-400">
                      {t[enquiryErrorKeys.name]}
                    </span>
                  )}
                </div>
                <div>
                  <input
                    type="tel"
                    autoComplete="tel"
                    placeholder={t.phone}
                    aria-label={t.phone}
                    aria-invalid={Boolean(enquiryErrorKeys.phone)}
                    aria-describedby={enquiryErrorKeys.phone ? "drawer-phone-err" : undefined}
                    value={enquiry.phone}
                    onChange={(e) => onSetEnquiry({ ...enquiry, phone: e.target.value })}
                    className="w-full rounded-xl border border-zinc-700 bg-[#070709] p-3 text-white"
                  />
                  {enquiryErrorKeys.phone && (
                    <span id="drawer-phone-err" className="mt-1 block text-xs font-medium text-rose-400">
                      {t[enquiryErrorKeys.phone]}
                    </span>
                  )}
                </div>
                <div>
                  <select
                    aria-label={t.goal}
                    aria-invalid={Boolean(enquiryErrorKeys.goal)}
                    aria-describedby={enquiryErrorKeys.goal ? "drawer-goal-err" : undefined}
                    value={enquiry.goal}
                    onChange={(e) => onSetEnquiry({ ...enquiry, goal: e.target.value as "" | GoalValue })}
                    className="w-full rounded-xl border border-zinc-700 bg-[#070709] p-3 text-white"
                  >
                    <option value="">{t.selectGoal}</option>
                    <option value="fat_loss">{t.fatLoss}</option>
                    <option value="muscle_gain">{t.muscle}</option>
                    <option value="strength">{t.strengthGoal}</option>
                    <option value="general">{t.general}</option>
                  </select>
                  {enquiryErrorKeys.goal && (
                    <span id="drawer-goal-err" className="mt-1 block text-xs font-medium text-rose-400">
                      {t[enquiryErrorKeys.goal]}
                    </span>
                  )}
                </div>
                <InteractiveActionButton
                  lang={lang}
                  purpose={t.ttSaveDrawerPurpose}
                  benefit={t.ttSaveDrawerBenefit}
                  type="submit"
                  fullWidth
                  align="center"
                  className="press rounded-full bg-[#E11D48] py-2.5 text-sm font-extrabold text-white shadow-md hover:bg-[#BE123C]"
                >
                  {t.savePrepareEnquiry}
                </InteractiveActionButton>
              </form>

              <div className="mt-4 whitespace-pre-line rounded-xl border border-zinc-800 bg-[#070709] p-3.5 text-xs leading-relaxed text-zinc-300 [overflow-wrap:anywhere]">
                {enquiryMessage}
              </div>
              {!waDigits && <p className="mt-2 text-xs font-medium text-[#F59E0B]">{t.waEmpty}</p>}

              <div className="mt-4 flex flex-wrap gap-2">
                <InteractiveActionButton
                  lang={lang}
                  purpose={t.ttCopyMsgPurpose}
                  benefit={t.ttCopyMsgBenefit}
                  align="left"
                  hideMobileInfo
                  onClick={() => onCopyMessage(enquiryMessage)}
                  className="rounded-full border border-zinc-700 bg-[#1A1C24] px-4 py-2 text-sm font-bold text-white hover:border-zinc-500"
                >
                  {t.copyMsg}
                </InteractiveActionButton>
                {waDigits && (
                  <InteractiveActionButton
                    lang={lang}
                    purpose={t.ttSendWaPurpose}
                    benefit={t.ttSendWaBenefit}
                    align="center"
                    hideMobileInfo
                    href={waUrl(enquiryMessage)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#16A34A] px-4 py-2 text-sm font-bold text-white shadow-md hover:bg-[#15803D]"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>{t.sendWhats}</span>
                  </InteractiveActionButton>
                )}
                <InteractiveActionButton
                  lang={lang}
                  purpose={t.ttClearAllPurpose}
                  benefit={t.ttClearAllBenefit}
                  align="right"
                  hideMobileInfo
                  onClick={onClearAll}
                  className="rounded-full border border-zinc-700 bg-[#1A1C24] px-4 py-2 text-sm font-bold text-zinc-300 hover:border-zinc-500"
                >
                  {t.clear}
                </InteractiveActionButton>
              </div>
            </motion.aside>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

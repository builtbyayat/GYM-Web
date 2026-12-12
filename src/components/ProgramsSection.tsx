import type { KeyboardEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check } from "lucide-react";
import type { Lang, Program, ProgramId } from "../types";
import type { TranslationDict } from "../i18n/translations";
import { InteractiveActionButton } from "./InteractiveActionButton";

const FILTER_OPTIONS = ["All", "Strength", "Cardio", "Functional", "Coaching", "Recovery"] as const;

interface ProgramsSectionProps {
  lang: Lang;
  t: TranslationDict;
  filter: string;
  filtered: Program[];
  selected: ProgramId[];
  onSetFilter: (filter: string) => void;
  onViewDetail: (id: ProgramId) => void;
  onToggleProgram: (id: ProgramId) => void;
}

export function ProgramsSection({
  lang,
  t,
  filter,
  filtered,
  selected,
  onSetFilter,
  onViewDetail,
  onToggleProgram,
}: ProgramsSectionProps) {
  const filterLabels: Record<string, string> = {
    All: t.all,
    Strength: t.strength,
    Cardio: t.cardio,
    Functional: t.functional,
    Coaching: t.coaching,
    Recovery: t.recovery,
  };

  const handleTabKeyDown = (e: KeyboardEvent<HTMLButtonElement | HTMLAnchorElement>, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === "ArrowRight") nextIdx = (idx + 1) % FILTER_OPTIONS.length;
    else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + FILTER_OPTIONS.length) % FILTER_OPTIONS.length;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = FILTER_OPTIONS.length - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      const nextFilter = FILTER_OPTIONS[nextIdx];
      onSetFilter(nextFilter);
      document.getElementById(`tab-${nextFilter}`)?.focus();
    }
  };

  return (
    <section id="programs" className="relative bg-[#070709] py-12 sm:py-24">
      <div className="relative mx-auto max-w-7xl px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="text-xs font-extrabold uppercase tracking-widest text-[#E11D48]">
            {t.programsTitle}
          </span>
          <h2 className="display mt-2 text-3xl font-black text-white sm:text-5xl">
            {t.programsTitle}
          </h2>
          <p className="mt-3 max-w-2xl text-base text-zinc-400">{t.programsSub}</p>
        </motion.div>

        <div
          className="no-scrollbar mt-6 flex w-full flex-nowrap gap-1.5 overflow-x-auto rounded-2xl border border-zinc-800 bg-[#121318] p-1.5 shadow-xl sm:mt-8 sm:inline-flex sm:w-auto sm:flex-wrap"
          role="tablist"
          aria-label={t.programsTitle}
        >
          {FILTER_OPTIONS.map((f, idx) => {
            const active = filter === f;
            return (
              <InteractiveActionButton
                key={f}
                id={`tab-${f}`}
                lang={lang}
                purpose={t.ttFilterPurpose}
                benefit={t.ttFilterBenefit}
                align={idx === 0 ? "left" : "center"}
                hideMobileInfo
                role="tab"
                ariaSelected={active}
                ariaControls="programs-panel"
                tabIndex={active ? 0 : -1}
                onClick={() => onSetFilter(f)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                className={`relative rounded-xl px-4 py-2 text-xs font-bold transition-colors sm:text-sm ${
                  active ? "text-white" : "text-zinc-300 hover:text-white"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="activeTab"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-[#E11D48] shadow-md shadow-rose-600/25"
                  />
                )}
                <span className="relative z-10">{filterLabels[f] || f}</span>
              </InteractiveActionButton>
            );
          })}
        </div>

        <div
          id="programs-panel"
          role="tabpanel"
          aria-labelledby={`tab-${filter}`}
          className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {filtered.map((p) => {
              const copy = p.copy[lang];
              const isSelected = selected.includes(p.id);
              return (
                <motion.article
                  key={p.id}
                  layout
                  initial={{ opacity: 0, y: 20, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  whileHover={{ y: -8 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="group relative flex flex-col rounded-2xl border border-zinc-800 bg-[#121318] shadow-2xl shadow-black/60 transition-all duration-300 hover:z-20 hover:border-[#E11D48]/60 focus-within:z-20"
                >
                  <div className="relative overflow-hidden rounded-t-2xl">
                    <img
                      src={p.img}
                      alt={copy.alt}
                      loading="lazy"
                      className="h-56 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#121318] via-transparent to-transparent" />
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <span className="w-fit rounded-full border border-zinc-700 bg-[#1A1C24] px-3 py-1 text-xs font-bold text-[#F59E0B]">
                      {copy.catLabel}
                    </span>
                    <h3 className="display mt-3 text-xl font-extrabold text-white">{copy.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-400">{copy.desc}</p>
                    <ul className="mt-4 space-y-2 text-sm text-zinc-200">
                      {copy.features.map((f) => (
                        <li key={f} className="flex items-center gap-2">
                          <Check className="h-4 w-4 shrink-0 text-[#E11D48]" aria-hidden="true" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="mt-4 text-sm font-bold text-[#F59E0B]">{t.enquirePricing}</p>
                    <div className="mt-auto grid grid-cols-2 gap-2 pt-5 sm:flex sm:flex-wrap sm:gap-2.5">
                      <InteractiveActionButton
                        lang={lang}
                        purpose={t.ttViewDetailPurpose}
                        benefit={t.ttViewDetailBenefit}
                        align="left"
                        hideMobileInfo
                        wrapperClassName="w-full sm:w-auto"
                        onClick={() => onViewDetail(p.id)}
                        className="press flex w-full items-center justify-center whitespace-nowrap rounded-full border border-zinc-700 bg-[#1A1C24] px-3 py-2.5 text-xs font-bold text-white transition-colors hover:border-zinc-500 sm:px-4 sm:text-sm"
                      >
                        {t.view}
                      </InteractiveActionButton>

                      <InteractiveActionButton
                        lang={lang}
                        purpose={t.ttAddProgramPurpose}
                        benefit={t.ttAddProgramBenefit}
                        align="right"
                        hideMobileInfo
                        wrapperClassName="w-full sm:w-auto"
                        ariaPressed={isSelected}
                        onClick={() => onToggleProgram(p.id)}
                        className={`press flex w-full items-center justify-center whitespace-nowrap rounded-full px-3 py-2.5 text-xs font-extrabold transition-all sm:px-4 sm:text-sm ${
                          isSelected
                            ? "bg-white text-[#070709]"
                            : "bg-[#E11D48] text-white shadow-md shadow-rose-600/20 hover:bg-[#BE123C]"
                        }`}
                      >
                        {isSelected ? t.addedBadge : t.add}
                      </InteractiveActionButton>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

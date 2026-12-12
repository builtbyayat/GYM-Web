import { motion } from "framer-motion";
import { Activity, ArrowRight, CheckCircle2, Flame } from "lucide-react";
import type { Lang, Settings } from "../types";
import type { TranslationDict } from "../i18n/translations";
import { heroImg } from "../data/programs";
import { InteractiveActionButton } from "./InteractiveActionButton";
import { GymRouteMapCard } from "./GymRouteMapCard";

interface HeroProps {
  lang: Lang;
  t: TranslationDict;
  brandName: string;
  selectedCount: number;
  settings: Settings;
  onOpenDrawer: () => void;
  onOpenSettings: () => void;
}

const EASE = [0.22, 1, 0.36, 1] as const;

export function Hero({
  lang,
  t,
  brandName,
  selectedCount,
  settings,
  onOpenDrawer,
  onOpenSettings,
}: HeroProps) {
  const tickerItems = [
    "STRENGTH",
    "HYPERTROPHY",
    "CARDIO CONDITIONING",
    "FUNCTIONAL TURF",
    "1-ON-1 COACHING",
    "MOBILITY & RECOVERY",
  ];

  return (
    <>
      <section id="home" className="relative overflow-x-clip bg-[#070709] text-white">
        <img
          src={heroImg}
          alt="Luxury gym interior background"
          className="absolute inset-0 h-full w-full object-cover opacity-25 saturate-[0.7]"
        />
        <div className="pointer-events-none absolute -left-24 top-10 h-96 w-96 rounded-full bg-[#E11D48]/12 blur-3xl" />
        <div className="pointer-events-none absolute -right-24 bottom-0 h-96 w-96 rounded-full bg-[#F59E0B]/10 blur-3xl" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#070709]/80 via-[#070709]/85 to-[#070709]" />

        <div className="relative mx-auto grid max-w-7xl items-stretch gap-5 px-4 py-6 sm:py-16 lg:grid-cols-2 lg:gap-8 lg:py-20">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: EASE }}
            className="h-full"
          >
            <GymRouteMapCard
              lang={lang}
              t={t}
              brandName={brandName}
              settings={settings}
              onOpenSettings={onOpenSettings}
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.1, ease: EASE }}
            className="h-full"
          >
            <div className="relative z-10 flex h-full flex-col justify-between rounded-2xl border border-zinc-800 bg-[#121318] p-5 shadow-[0_25px_70px_rgba(0,0,0,0.8)] hover:z-20 focus-within:z-20 sm:p-7">
              <div className="pointer-events-none absolute inset-x-0 top-0 h-0.5 rounded-t-2xl bg-gradient-to-r from-[#E11D48] via-[#F59E0B] to-[#E11D48]" />

              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#F59E0B]">
                    <CheckCircle2 className="h-4 w-4 text-[#E11D48]" aria-hidden="true" />
                    {t.heroCardEyebrow}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E11D48]/40 bg-[#E11D48]/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#FB7185]">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#E11D48]" />
                    Live
                  </span>
                </div>

                <h2 className="display mt-2.5 text-2xl font-black text-white sm:text-3xl">
                  {t.heroCardTitle}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">{t.heroSub}</p>

                <div className="mt-6 grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-zinc-800 bg-[#070709] p-4">
                    <p className="flex items-center gap-1.5 text-xs font-medium text-zinc-400">
                      <Flame className="h-3.5 w-3.5 text-[#F59E0B]" aria-hidden="true" />
                      {t.heroCardStat1Label}
                    </p>
                    <p className="display mt-1 text-xl font-extrabold text-white">{t.heroCardStat1Value}</p>
                  </div>
                  <div className="rounded-xl border border-zinc-800 bg-[#070709] p-4">
                    <p className="flex items-center gap-1.5 text-xs font-medium text-zinc-400">
                      <Activity className="h-3.5 w-3.5 text-[#E11D48]" aria-hidden="true" />
                      {t.heroCardStat2Label}
                    </p>
                    <p className="display mt-1 text-xl font-extrabold text-[#F59E0B]">
                      {selectedCount} {t.heroCardStat2Value}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-2 text-xs font-semibold text-zinc-300">
                  <span className="rounded-full border border-zinc-800 bg-[#070709] px-3 py-1.5">
                    {t.chip1}
                  </span>
                  <span className="rounded-full border border-zinc-800 bg-[#070709] px-3 py-1.5">
                    {t.chip2}
                  </span>
                </div>
              </div>

              <div className="mt-6 space-y-2.5 border-t border-zinc-800 pt-5">
                <InteractiveActionButton
                  lang={lang}
                  purpose={t.ttHeroCardPurpose}
                  benefit={t.ttHeroCardBenefit}
                  fullWidth
                  hideMobileInfo
                  align="right"
                  onClick={onOpenDrawer}
                  className="press flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3.5 text-sm font-extrabold text-[#070709] shadow-md transition-colors hover:bg-zinc-200"
                >
                  <span>{t.heroCardAction}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </InteractiveActionButton>

                <div className="grid grid-cols-2 gap-2.5">
                  <InteractiveActionButton
                    lang={lang}
                    purpose={t.ttBookTrialPurpose}
                    benefit={t.ttBookTrialBenefit}
                    align="left"
                    hideMobileInfo
                    wrapperClassName="w-full"
                    href="#visit"
                    className="press flex flex-1 items-center justify-center whitespace-nowrap rounded-xl bg-[#E11D48] px-3 py-2.5 text-xs font-extrabold text-white transition-colors hover:bg-[#BE123C] sm:text-sm"
                  >
                    {t.bookTrial}
                  </InteractiveActionButton>

                  <InteractiveActionButton
                    lang={lang}
                    purpose={t.ttExplorePurpose}
                    benefit={t.ttExploreBenefit}
                    align="right"
                    hideMobileInfo
                    wrapperClassName="w-full"
                    href="#programs"
                    className="press flex flex-1 items-center justify-center whitespace-nowrap rounded-xl border border-zinc-700 bg-[#1A1C24] px-3 py-2.5 text-xs font-bold text-white transition-colors hover:border-zinc-500 sm:text-sm"
                  >
                    {t.explore}
                  </InteractiveActionButton>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <div className="overflow-hidden border-y border-zinc-800 bg-[#0E0F14] py-3">
        <motion.div
          className="flex w-max items-center gap-8 whitespace-nowrap font-display text-xs font-extrabold tracking-[0.22em] text-zinc-300"
          animate={{ x: ["0%", "-50%"] }}
          transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
        >
          {[...tickerItems, ...tickerItems].map((item, i) => (
            <span key={`${item}-${i}`} className="inline-flex items-center gap-8">
              <span className={i % 2 === 0 ? "text-white" : "text-[#F59E0B]"}>{item}</span>
              <span className="text-[#E11D48]">◆</span>
            </span>
          ))}
        </motion.div>
      </div>
    </>
  );
}

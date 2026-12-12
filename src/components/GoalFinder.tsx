import { motion } from "framer-motion";
import type { GoalValue, Lang, LevelValue, ProgramId } from "../types";
import type { TranslationDict } from "../i18n/translations";
import { getProgramCopy } from "../data/programs";
import { InteractiveActionButton } from "./InteractiveActionButton";

interface GoalFinderProps {
  lang: Lang;
  t: TranslationDict;
  goal: GoalValue;
  level: LevelValue;
  days: number;
  recommended: ProgramId[];
  splitText: string;
  onSetGoal: (goal: GoalValue) => void;
  onSetLevel: (level: LevelValue) => void;
  onSetDays: (days: number) => void;
  onAddRecommended: () => void;
}

const WEEK_DAYS = ["M", "T", "W", "T", "F", "S", "S"];

export function GoalFinder({
  lang,
  t,
  goal,
  level,
  days,
  recommended,
  splitText,
  onSetGoal,
  onSetLevel,
  onSetDays,
  onAddRecommended,
}: GoalFinderProps) {
  return (
    <section className="bg-[#070709] py-12 sm:py-24">
      <div className="mx-auto max-w-7xl px-4">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="relative rounded-2xl border border-zinc-800 bg-[#121318] p-6 shadow-2xl shadow-black/60 sm:p-10"
        >
          <div className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-[#E11D48] via-[#F59E0B] to-[#E11D48]" />
          <h2 className="display text-3xl font-black text-white sm:text-4xl">{t.finderTitle}</h2>
          <p className="mt-2 text-zinc-400">{t.finderSub}</p>

          <div className="mt-7 grid gap-5 md:grid-cols-3">
            <label className="block">
              <span className="text-sm font-bold text-zinc-200">{t.goal}</span>
              <select
                value={goal}
                onChange={(e) => onSetGoal(e.target.value as GoalValue)}
                className="mt-2 w-full rounded-xl border border-zinc-700 bg-[#070709] p-3 text-white"
              >
                <option value="fat_loss">{t.fatLoss}</option>
                <option value="muscle_gain">{t.muscle}</option>
                <option value="strength">{t.strengthGoal}</option>
                <option value="general">{t.general}</option>
              </select>
            </label>

            <label className="block">
              <span className="text-sm font-bold text-zinc-200">{t.level}</span>
              <select
                value={level}
                onChange={(e) => onSetLevel(e.target.value as LevelValue)}
                className="mt-2 w-full rounded-xl border border-zinc-700 bg-[#070709] p-3 text-white"
              >
                <option value="beginner">{t.beginner}</option>
                <option value="intermediate">{t.intermediate}</option>
                <option value="advanced">{t.advanced}</option>
              </select>
            </label>

            <div>
              <span className="text-sm font-bold text-zinc-200">
                {t.days}: <span className="text-[#F59E0B]">{days} {t.daysVal}</span>
              </span>
              <input
                type="range"
                min={2}
                max={6}
                value={days}
                onChange={(e) => onSetDays(Number(e.target.value))}
                className="mt-4 w-full"
                aria-label={t.days}
              />
              <div className="mt-3 flex gap-1.5" aria-hidden="true">
                {WEEK_DAYS.map((d, i) => {
                  const active = i < days;
                  return (
                    <motion.span
                      key={`${d}-${i}`}
                      animate={{
                        scale: active ? 1 : 0.92,
                        backgroundColor: active ? "#E11D48" : "#1A1C24",
                        color: active ? "#FFFFFF" : "#71717A",
                      }}
                      transition={{ duration: 0.2 }}
                      className="grid h-7 flex-1 place-items-center rounded-lg text-[11px] font-extrabold"
                    >
                      {d}
                    </motion.span>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-7 rounded-2xl border border-zinc-800 bg-[#070709] p-5">
            <h3 className="font-display font-bold text-white">{t.recommended}</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {recommended.map((id) => (
                <span
                  key={id}
                  className="rounded-full bg-[#F59E0B] px-3.5 py-1 text-xs font-extrabold text-[#070709] shadow-sm"
                >
                  {getProgramCopy(id, lang).title}
                </span>
              ))}
            </div>
            <p className="mt-3 text-sm text-zinc-300">
              <strong className="text-white">{t.split}:</strong> {splitText}
            </p>
            <p className="mt-2 text-xs text-zinc-500">{t.disclaimer}</p>
          </div>

          <div className="mt-6">
            <InteractiveActionButton
              lang={lang}
              purpose={t.ttAddRecPurpose}
              benefit={t.ttAddRecBenefit}
              align="left"
              hideMobileInfo
              wrapperClassName="w-full sm:w-auto"
              onClick={onAddRecommended}
              className="press flex w-full items-center justify-center rounded-full bg-[#E11D48] px-6 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-rose-600/20 transition-colors hover:bg-[#BE123C] sm:w-auto"
            >
              {t.addRec}
            </InteractiveActionButton>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

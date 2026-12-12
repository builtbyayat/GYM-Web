import { motion } from "framer-motion";
import type { Lang, ProgramId, ReviewForm, ReviewRecord } from "../types";
import type { TranslationDict, TranslationKey } from "../i18n/translations";
import { programs, resolveProgramDisplayTitle } from "../data/programs";
import { clampRating } from "../utils/validation";
import { InteractiveActionButton } from "./InteractiveActionButton";

interface ReviewsSectionProps {
  lang: Lang;
  t: TranslationDict;
  reviews: ReviewRecord[];
  reviewForm: ReviewForm;
  reviewErrorKey: TranslationKey | null;
  busy: boolean;
  onSetReviewForm: (form: ReviewForm) => void;
  onSubmitReview: () => void;
}

export function ReviewsSection({
  lang,
  t,
  reviews,
  reviewForm,
  reviewErrorKey,
  busy,
  onSetReviewForm,
  onSubmitReview,
}: ReviewsSectionProps) {
  return (
    <section id="reviews" className="bg-[#070709] pb-12 sm:pb-24">
      <div className="mx-auto max-w-7xl px-4">
        <div className="flex flex-wrap items-baseline gap-3">
          <h2 className="display text-3xl font-black text-white sm:text-4xl">{t.reviewsTitle}</h2>
          {reviews.length > 0 && (
            <span className="rounded-full border border-zinc-700 bg-[#121318] px-3.5 py-1 text-xs font-bold text-[#F59E0B]">
              {reviews.length} {t.reviewsCount}
            </span>
          )}
        </div>
        <p className="mt-2 text-sm text-zinc-400">{t.reviewsNote}</p>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <div>
            {reviews.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-zinc-700 bg-[#121318] p-8">
                <p className="font-bold text-zinc-200">{t.reviewsEmpty}</p>
              </div>
            ) : (
              <div className="space-y-4">
                {reviews.map((r) => (
                  <motion.article
                    key={r.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-2xl border border-zinc-800 bg-[#121318] p-5 shadow-xl shadow-black/40"
                  >
                    <div className="flex justify-between gap-3">
                      <h3 className="font-display font-extrabold text-white [overflow-wrap:anywhere]">
                        {r.value.name}
                      </h3>
                      <span
                        className="shrink-0 text-[#F59E0B]"
                        aria-label={`${clampRating(r.value.rating)} out of 5 stars`}
                      >
                        {"★".repeat(clampRating(r.value.rating))}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs font-semibold text-[#E11D48]">
                      {resolveProgramDisplayTitle(r.value.program, lang)}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-zinc-300 [overflow-wrap:anywhere]">
                      {r.value.message}
                    </p>
                  </motion.article>
                ))}
              </div>
            )}
          </div>

          <form
            className="h-fit rounded-2xl border border-zinc-800 bg-[#121318] p-6 shadow-2xl shadow-black/50 sm:p-7"
            onSubmit={(e) => {
              e.preventDefault();
              onSubmitReview();
            }}
          >
            <h3 className="display text-2xl font-extrabold text-white">{t.addReview}</h3>
            <label className="mt-4 block text-sm font-bold text-zinc-200">
              {t.yourName}
              <input
                autoComplete="name"
                aria-invalid={reviewErrorKey === "nameReq"}
                value={reviewForm.name}
                onChange={(e) => onSetReviewForm({ ...reviewForm, name: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-zinc-700 bg-[#070709] p-3 text-white"
              />
            </label>
            <label className="mt-3.5 block text-sm font-bold text-zinc-200">
              {t.programLabel}
              <select
                value={reviewForm.program}
                onChange={(e) => onSetReviewForm({ ...reviewForm, program: e.target.value as ProgramId })}
                className="mt-1.5 w-full rounded-xl border border-zinc-700 bg-[#070709] p-3 text-white"
              >
                {programs.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.copy[lang].title}
                  </option>
                ))}
              </select>
            </label>
            <label className="mt-3.5 block text-sm font-bold text-zinc-200">
              {t.rating}
              <select
                value={reviewForm.rating}
                onChange={(e) => onSetReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
                className="mt-1.5 w-full rounded-xl border border-zinc-700 bg-[#070709] p-3 text-white"
              >
                <option value={5}>5 ★</option>
                <option value={4}>4 ★</option>
                <option value={3}>3 ★</option>
                <option value={2}>2 ★</option>
                <option value={1}>1 ★</option>
              </select>
            </label>
            <label className="mt-3.5 block text-sm font-bold text-zinc-200">
              {t.message}
              <textarea
                aria-invalid={reviewErrorKey === "msgReq"}
                value={reviewForm.message}
                onChange={(e) => onSetReviewForm({ ...reviewForm, message: e.target.value })}
                rows={4}
                className="mt-1.5 w-full rounded-xl border border-zinc-700 bg-[#070709] p-3 text-white"
              />
            </label>
            {reviewErrorKey && (
              <p role="alert" className="mt-2 text-sm font-medium text-rose-400">
                {t[reviewErrorKey]}
              </p>
            )}
            <div className="mt-5">
              <InteractiveActionButton
                lang={lang}
                purpose={t.ttSubmitReviewPurpose}
                benefit={t.ttSubmitReviewBenefit}
                type="submit"
                fullWidth
                hideMobileInfo
                align="center"
                disabled={busy}
                className="press rounded-full bg-[#E11D48] py-3.5 text-sm font-extrabold text-white shadow-lg shadow-rose-600/20 transition-colors hover:bg-[#BE123C] disabled:opacity-50"
              >
                {t.submitReview}
              </InteractiveActionButton>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}

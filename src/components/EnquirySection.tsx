import { MapPin, MessageCircle } from "lucide-react";
import type { EnquiryForm, GoalValue, Lang, PreferredTimeValue, Settings } from "../types";
import type { TranslationDict, TranslationKey } from "../i18n/translations";
import { isSafeHttpUrl } from "../utils/validation";
import { buildDirectionsUrl } from "../utils/maps";
import { InteractiveActionButton } from "./InteractiveActionButton";

interface EnquirySectionProps {
  lang: Lang;
  t: TranslationDict;
  enquiry: EnquiryForm;
  enquiryErrorKeys: Partial<Record<"name" | "phone" | "goal", TranslationKey>>;
  enquiryReady: boolean;
  mainMessage: string;
  settings: Settings;
  loading: boolean;
  loadErrorKey: TranslationKey | null;
  waDigits: string;
  onSetEnquiry: (form: EnquiryForm) => void;
  onSubmitEnquiry: () => void;
  onCopyText: (text: string) => void;
  onOpenSettings: () => void;
  waUrl: (msg: string) => string;
}

export function EnquirySection({
  lang,
  t,
  enquiry,
  enquiryErrorKeys,
  enquiryReady,
  mainMessage,
  settings,
  loading,
  loadErrorKey,
  waDigits,
  onSetEnquiry,
  onSubmitEnquiry,
  onCopyText,
  onOpenSettings,
  waUrl,
}: EnquirySectionProps) {
  const trimmedAddress = settings.address.trim();
  const directionsUrl = buildDirectionsUrl(settings);

  return (
    <section id="visit" className="bg-[#070709] pb-12 sm:pb-24">
      <div className="mx-auto max-w-7xl px-4">
        <div className="grid gap-6 lg:grid-cols-5">
          <form
            className="rounded-2xl border border-zinc-800 bg-[#121318] p-6 shadow-2xl shadow-black/50 sm:p-8 lg:col-span-3"
            onSubmit={(e) => {
              e.preventDefault();
              onSubmitEnquiry();
            }}
          >
            <h2 className="display text-3xl font-black text-white">{t.enquiryTitle}</h2>
            <p className="mt-2 text-sm text-zinc-400">{t.enquirySub}</p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-bold text-zinc-200">
                {t.yourName}
                <input
                  autoComplete="name"
                  aria-invalid={Boolean(enquiryErrorKeys.name)}
                  aria-describedby={enquiryErrorKeys.name ? "enquiry-name-err" : undefined}
                  value={enquiry.name}
                  onChange={(e) => onSetEnquiry({ ...enquiry, name: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-zinc-700 bg-[#070709] p-3 text-white"
                />
                {enquiryErrorKeys.name && (
                  <span id="enquiry-name-err" className="mt-1 block text-xs font-medium text-rose-400">
                    {t[enquiryErrorKeys.name]}
                  </span>
                )}
              </label>
              <label className="block text-sm font-bold text-zinc-200">
                {t.phone}
                <input
                  type="tel"
                  autoComplete="tel"
                  aria-invalid={Boolean(enquiryErrorKeys.phone)}
                  aria-describedby={enquiryErrorKeys.phone ? "enquiry-phone-err" : undefined}
                  value={enquiry.phone}
                  onChange={(e) => onSetEnquiry({ ...enquiry, phone: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-zinc-700 bg-[#070709] p-3 text-white"
                />
                {enquiryErrorKeys.phone && (
                  <span id="enquiry-phone-err" className="mt-1 block text-xs font-medium text-rose-400">
                    {t[enquiryErrorKeys.phone]}
                  </span>
                )}
              </label>
              <label className="block text-sm font-bold text-zinc-200">
                {t.goal}
                <select
                  aria-invalid={Boolean(enquiryErrorKeys.goal)}
                  aria-describedby={enquiryErrorKeys.goal ? "enquiry-goal-err" : undefined}
                  value={enquiry.goal}
                  onChange={(e) => onSetEnquiry({ ...enquiry, goal: e.target.value as "" | GoalValue })}
                  className="mt-1.5 w-full rounded-xl border border-zinc-700 bg-[#070709] p-3 text-white"
                >
                  <option value="">{t.selectGoal}</option>
                  <option value="fat_loss">{t.fatLoss}</option>
                  <option value="muscle_gain">{t.muscle}</option>
                  <option value="strength">{t.strengthGoal}</option>
                  <option value="general">{t.general}</option>
                </select>
                {enquiryErrorKeys.goal && (
                  <span id="enquiry-goal-err" className="mt-1 block text-xs font-medium text-rose-400">
                    {t[enquiryErrorKeys.goal]}
                  </span>
                )}
              </label>
              <label className="block text-sm font-bold text-zinc-200">
                {t.prefTime}
                <select
                  value={enquiry.time}
                  onChange={(e) => onSetEnquiry({ ...enquiry, time: e.target.value as PreferredTimeValue })}
                  className="mt-1.5 w-full rounded-xl border border-zinc-700 bg-[#070709] p-3 text-white"
                >
                  <option value="">{t.selectTime}</option>
                  <option value="morning">{t.morning}</option>
                  <option value="afternoon">{t.afternoon}</option>
                  <option value="evening">{t.evening}</option>
                </select>
              </label>
            </div>
            <label className="mt-4 block text-sm font-bold text-zinc-200">
              {t.yourMessage}
              <textarea
                value={enquiry.message}
                onChange={(e) => onSetEnquiry({ ...enquiry, message: e.target.value })}
                rows={4}
                className="mt-1.5 w-full rounded-xl border border-zinc-700 bg-[#070709] p-3 text-white"
              />
            </label>

            <div className="mt-5">
              <InteractiveActionButton
                lang={lang}
                purpose={t.ttSendEnquiryPurpose}
                benefit={t.ttSendEnquiryBenefit}
                type="submit"
                fullWidth
                hideMobileInfo
                align="center"
                className="press rounded-full bg-[#E11D48] py-3.5 text-sm font-extrabold text-white shadow-lg shadow-rose-600/20 transition-colors hover:bg-[#BE123C]"
              >
                {t.sendEnquiry}
              </InteractiveActionButton>
            </div>

            {enquiryReady && (
              <div className="mt-5 rounded-2xl border border-zinc-700 bg-[#070709] p-4">
                <p className="font-bold text-[#F59E0B]">{t.enquiryReady}</p>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-zinc-300 [overflow-wrap:anywhere]">{mainMessage}</p>
                <div className="mt-3.5 flex flex-wrap gap-2.5">
                  <InteractiveActionButton
                    lang={lang}
                    purpose={t.ttCopyMsgPurpose}
                    benefit={t.ttCopyMsgBenefit}
                    align="left"
                    hideMobileInfo
                    onClick={() => onCopyText(mainMessage)}
                    className="rounded-full border border-zinc-700 bg-[#1A1C24] px-4 py-2 text-sm font-bold text-white hover:border-zinc-500"
                  >
                    {t.copyMsg}
                  </InteractiveActionButton>

                  {waDigits ? (
                    <InteractiveActionButton
                      lang={lang}
                      purpose={t.ttSendWaPurpose}
                      benefit={t.ttSendWaBenefit}
                      align="center"
                      hideMobileInfo
                      href={waUrl(mainMessage)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#16A34A] px-5 py-2 text-sm font-bold text-white shadow-md hover:bg-[#15803D]"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      <span>{t.sendWhats}</span>
                    </InteractiveActionButton>
                  ) : (
                    <p className="w-full text-sm font-medium text-[#F59E0B]">{t.waEmpty}</p>
                  )}
                </div>
              </div>
            )}
          </form>

          <aside className="rounded-2xl border border-zinc-800 bg-[#121318] p-6 shadow-2xl shadow-black/50 sm:p-8 lg:col-span-2">
            <h3 className="display text-2xl font-extrabold text-white">{t.business}</h3>
            {loading ? (
              <p className="mt-3 text-sm text-zinc-400">{t.loading}</p>
            ) : (
              <dl className="mt-5 space-y-4 text-sm">
                <div>
                  <dt className="font-bold text-zinc-400">{t.address}</dt>
                  <dd className="mt-1 font-medium text-white [overflow-wrap:anywhere]">
                    {settings.address || t.placeholderAddress}
                  </dd>
                </div>
                <div>
                  <dt className="font-bold text-zinc-400">{t.hours}</dt>
                  <dd className="mt-1 font-medium text-white">{settings.hours || t.placeholderHours}</dd>
                </div>
                <div>
                  <dt className="font-bold text-zinc-400">{t.phoneLabel}</dt>
                  <dd className="mt-1 font-medium text-white">{settings.phone || t.placeholderPhone}</dd>
                </div>
                <div>
                  <dt className="font-bold text-zinc-400">{t.waNumber}</dt>
                  <dd className="mt-1 font-medium text-white">{settings.whatsapp || t.placeholderWA}</dd>
                </div>
              </dl>
            )}
            {loadErrorKey && <p className="mt-2 text-xs text-amber-300">{t[loadErrorKey]}</p>}

            <div className="mt-6 grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap">
              <InteractiveActionButton
                lang={lang}
                purpose={t.ttDirectionsPurpose}
                benefit={t.ttDirectionsBenefit}
                align="left"
                hideMobileInfo
                wrapperClassName="w-full sm:w-auto"
                href={directionsUrl}
                target={directionsUrl ? "_blank" : undefined}
                rel={directionsUrl ? "noopener noreferrer" : undefined}
                ariaDisabled={!directionsUrl}
                onClick={(e) => {
                  if (!directionsUrl) e.preventDefault();
                }}
                className={`flex w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-2.5 text-xs font-bold sm:px-4 sm:text-sm ${
                  directionsUrl
                    ? "bg-white text-[#070709] shadow-md hover:bg-zinc-200"
                    : "cursor-not-allowed border border-zinc-800 bg-[#1A1C24] text-zinc-500"
                }`}
              >
                <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t.getDirections}</span>
              </InteractiveActionButton>

              <InteractiveActionButton
                lang={lang}
                purpose={t.ttEditBusinessPurpose}
                benefit={t.ttEditBusinessBenefit}
                align="right"
                hideMobileInfo
                wrapperClassName="w-full sm:w-auto"
                onClick={onOpenSettings}
                className="flex w-full items-center justify-center whitespace-nowrap rounded-full border border-zinc-700 bg-[#1A1C24] px-3.5 py-2.5 text-xs font-bold text-white transition-colors hover:border-[#E11D48] sm:px-4 sm:text-sm"
              >
                {t.editBusiness}
              </InteractiveActionButton>
            </div>

            {!trimmedAddress && <p className="mt-3 text-xs font-medium text-[#F59E0B]">{t.directionsNote}</p>}
            {!waDigits && <p className="mt-2 text-xs font-medium text-[#F59E0B]">{t.waEmpty}</p>}
            {isSafeHttpUrl(settings.instagram) && (
              <a
                href={settings.instagram.trim()}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-block text-sm font-bold text-[#F59E0B] underline [overflow-wrap:anywhere]"
              >
                Instagram
              </a>
            )}
          </aside>
        </div>
      </div>
    </section>
  );
}

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Lock, Settings as SettingsIcon, X } from "lucide-react";
import type { Lang, Settings } from "../types";
import type { TranslationDict, TranslationKey } from "../i18n/translations";
import { needsCountryCodeHint } from "../utils/validation";
import { useDialogAccessibility } from "../hooks/useDialogAccessibility";
import { InteractiveActionButton } from "./InteractiveActionButton";

interface BusinessSettingsProps {
  open: boolean;
  lang: Lang;
  t: TranslationDict;
  unlocked: boolean;
  draftSettings: Settings;
  settingsErrorKeys: Partial<Record<"phone" | "whatsapp" | "instagram" | "mapLink", TranslationKey>>;
  busy: boolean;
  settingsMsgKey: TranslationKey | null;
  settingsIsError: boolean;
  onClose: () => void;
  onUnlock: (pin: string) => boolean;
  onLock: () => void;
  onResetDraft: () => void;
  onSetDraftSettings: (settings: Settings) => void;
  onSaveSettings: () => void;
}

export function BusinessSettings({
  open,
  lang,
  t,
  unlocked,
  draftSettings,
  settingsErrorKeys,
  busy,
  settingsMsgKey,
  settingsIsError,
  onClose,
  onUnlock,
  onLock,
  onResetDraft,
  onSetDraftSettings,
  onSaveSettings,
}: BusinessSettingsProps) {
  const [pin, setPin] = useState("");
  const [pinInvalid, setPinInvalid] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);

  useDialogAccessibility(open, onClose, dialogRef);

  const handleUnlock = () => {
    if (onUnlock(pin.trim())) {
      setPin("");
      setPinInvalid(false);
    } else {
      setPinInvalid(true);
    }
  };

  return (
    <AnimatePresence>
      {open && (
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
              id="business-settings"
              role="dialog"
              aria-modal="true"
              aria-labelledby="business-settings-title"
              tabIndex={-1}
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 16 }}
              transition={{ type: "spring", damping: 26, stiffness: 280 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl rounded-2xl border border-zinc-800 bg-[#121318] p-6 text-white shadow-2xl outline-none sm:p-7"
            >
              <div className="flex items-start justify-between gap-3 border-b border-zinc-800 pb-4">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#E11D48] text-white shadow-md shadow-rose-600/20">
                    <SettingsIcon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 id="business-settings-title" className="display text-2xl font-black text-white">
                      {t.settingsTitle}
                    </h2>
                    <p className="mt-0.5 text-xs text-zinc-400 sm:text-sm">{t.settingsSub}</p>
                  </div>
                </div>
                <InteractiveActionButton
                  lang={lang}
                  purpose={t.ttClosePurpose}
                  benefit={t.ttCloseBenefit}
                  tooltipPosition="bottom"
                  align="right"
                  onClick={onClose}
                  ariaLabel={t.close}
                  className="grid h-9 w-9 place-items-center rounded-full border border-zinc-700 bg-[#1A1C24] text-zinc-200 hover:border-zinc-500"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </InteractiveActionButton>
              </div>

              {!unlocked ? (
                <form
                  className="mt-5 rounded-2xl border border-zinc-800 bg-[#070709] p-5"
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleUnlock();
                  }}
                >
                  <div className="flex items-center gap-2 text-[#F59E0B]">
                    <Lock className="h-4 w-4" aria-hidden="true" />
                    <h3 className="font-display font-bold">{t.ownerPinTitle}</h3>
                  </div>
                  <p className="mt-1 text-sm text-zinc-400">{t.ownerPinSub}</p>
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <input
                      type="password"
                      inputMode="numeric"
                      autoComplete="off"
                      aria-invalid={pinInvalid}
                      value={pin}
                      onChange={(e) => {
                        setPin(e.target.value);
                        if (pinInvalid) setPinInvalid(false);
                      }}
                      placeholder={t.ownerPinPlaceholder}
                      aria-label={t.ownerPinTitle}
                      className="w-full max-w-xs rounded-xl border border-zinc-700 bg-[#121318] p-3 text-sm text-white"
                    />
                    <InteractiveActionButton
                      lang={lang}
                      purpose={t.ttUnlockPurpose}
                      benefit={t.ttUnlockBenefit}
                      type="submit"
                      align="left"
                      className="press rounded-full bg-[#E11D48] px-5 py-3 text-sm font-extrabold text-white shadow-md hover:bg-[#BE123C]"
                    >
                      {t.unlockSettings}
                    </InteractiveActionButton>
                  </div>
                  {pinInvalid && (
                    <p role="alert" className="mt-2 text-xs font-medium text-rose-400">
                      {t.invalidPin}
                    </p>
                  )}
                </form>
              ) : (
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <label className="block text-sm font-bold text-zinc-200 sm:col-span-2">
                    {t.gymNameLabel}
                    <input
                      value={draftSettings.brandName}
                      onChange={(e) => onSetDraftSettings({ ...draftSettings, brandName: e.target.value })}
                      placeholder={t.placeholderBrand}
                      className="mt-1.5 w-full rounded-xl border border-zinc-700 bg-[#070709] p-3 text-white"
                    />
                  </label>
                  <label className="block text-sm font-bold text-zinc-200">
                    {t.gymAddress}
                    <input
                      value={draftSettings.address}
                      onChange={(e) =>
                        onSetDraftSettings({
                          ...draftSettings,
                          address: e.target.value,
                          lat: undefined,
                          lng: undefined,
                        })
                      }
                      className="mt-1.5 w-full rounded-xl border border-zinc-700 bg-[#070709] p-3 text-white"
                    />
                  </label>
                  <label className="block text-sm font-bold text-zinc-200 sm:col-span-2">
                    {t.mapLinkLabel}
                    <input
                      aria-invalid={Boolean(settingsErrorKeys.mapLink)}
                      placeholder={t.mapLinkPlaceholder}
                      value={draftSettings.mapLink}
                      onChange={(e) =>
                        onSetDraftSettings({
                          ...draftSettings,
                          mapLink: e.target.value,
                          lat: undefined,
                          lng: undefined,
                        })
                      }
                      className="mt-1.5 w-full rounded-xl border border-zinc-700 bg-[#070709] p-3 text-white"
                    />
                    {settingsErrorKeys.mapLink ? (
                      <span className="mt-1 block text-xs font-medium text-rose-400">
                        {t[settingsErrorKeys.mapLink]}
                      </span>
                    ) : (
                      <span className="mt-1 block text-xs font-normal text-zinc-400">{t.mapLinkHint}</span>
                    )}
                  </label>
                  <label className="block text-sm font-bold text-zinc-200">
                    {t.openingHours}
                    <input
                      value={draftSettings.hours}
                      onChange={(e) => onSetDraftSettings({ ...draftSettings, hours: e.target.value })}
                      className="mt-1.5 w-full rounded-xl border border-zinc-700 bg-[#070709] p-3 text-white"
                    />
                  </label>
                  <label className="block text-sm font-bold text-zinc-200">
                    {t.phoneLabel}
                    <input
                      type="tel"
                      autoComplete="tel"
                      aria-invalid={Boolean(settingsErrorKeys.phone)}
                      value={draftSettings.phone}
                      onChange={(e) => onSetDraftSettings({ ...draftSettings, phone: e.target.value })}
                      className="mt-1.5 w-full rounded-xl border border-zinc-700 bg-[#070709] p-3 text-white"
                    />
                    {settingsErrorKeys.phone && (
                      <span className="mt-1 block text-xs font-medium text-rose-400">
                        {t[settingsErrorKeys.phone]}
                      </span>
                    )}
                  </label>
                  <label className="block text-sm font-bold text-zinc-200">
                    {t.waNumber} <span className="font-normal text-zinc-400">(e.g. +91…)</span>
                    <input
                      type="tel"
                      autoComplete="tel"
                      aria-invalid={Boolean(settingsErrorKeys.whatsapp)}
                      value={draftSettings.whatsapp}
                      onChange={(e) => onSetDraftSettings({ ...draftSettings, whatsapp: e.target.value })}
                      className="mt-1.5 w-full rounded-xl border border-zinc-700 bg-[#070709] p-3 text-white"
                    />
                    {settingsErrorKeys.whatsapp && (
                      <span className="mt-1 block text-xs font-medium text-rose-400">
                        {t[settingsErrorKeys.whatsapp]}
                      </span>
                    )}
                    {!settingsErrorKeys.whatsapp && needsCountryCodeHint(draftSettings.whatsapp) && (
                      <span className="mt-1 block text-xs font-medium text-[#F59E0B]">{t.waCountryHint}</span>
                    )}
                  </label>
                  <label className="block text-sm font-bold text-zinc-200 sm:col-span-2">
                    {t.insta}
                    <input
                      type="url"
                      aria-invalid={Boolean(settingsErrorKeys.instagram)}
                      placeholder="https://instagram.com/yourgym"
                      value={draftSettings.instagram}
                      onChange={(e) => onSetDraftSettings({ ...draftSettings, instagram: e.target.value })}
                      className="mt-1.5 w-full rounded-xl border border-zinc-700 bg-[#070709] p-3 text-white"
                    />
                    {settingsErrorKeys.instagram && (
                      <span className="mt-1 block text-xs font-medium text-rose-400">
                        {t[settingsErrorKeys.instagram]}
                      </span>
                    )}
                  </label>

                  <div className="flex flex-wrap items-center gap-3 pt-2 sm:col-span-2">
                    <InteractiveActionButton
                      lang={lang}
                      purpose={t.ttSaveSettingsPurpose}
                      benefit={t.ttSaveSettingsBenefit}
                      align="left"
                      onClick={onSaveSettings}
                      disabled={busy}
                      className="press rounded-full bg-[#E11D48] px-6 py-3 text-sm font-extrabold text-white shadow-md hover:bg-[#BE123C] disabled:opacity-50"
                    >
                      {t.save}
                    </InteractiveActionButton>

                    <InteractiveActionButton
                      lang={lang}
                      purpose={t.ttResetSettingsPurpose}
                      benefit={t.ttResetSettingsBenefit}
                      align="center"
                      onClick={onResetDraft}
                      className="rounded-full border border-zinc-700 bg-[#1A1C24] px-4 py-3 text-sm font-bold text-white hover:border-zinc-500"
                    >
                      {t.cancelChanges}
                    </InteractiveActionButton>

                    <InteractiveActionButton
                      lang={lang}
                      purpose={t.ttLockSettingsPurpose}
                      benefit={t.ttLockSettingsBenefit}
                      align="right"
                      onClick={onLock}
                      className="rounded-full border border-zinc-800 px-4 py-3 text-sm font-bold text-zinc-400 hover:bg-white/5"
                    >
                      {t.lockSettings}
                    </InteractiveActionButton>

                    {settingsMsgKey && (
                      <span
                        role="status"
                        className={`text-sm font-semibold ${settingsIsError ? "text-rose-400" : "text-[#F59E0B]"}`}
                      >
                        {t[settingsMsgKey]}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

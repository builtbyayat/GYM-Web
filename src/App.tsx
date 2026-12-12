import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import type {
  EnquiryForm,
  GoalValue,
  Lang,
  LevelValue,
  PreferredTimeValue,
  ProgramId,
  ReviewForm,
  ReviewRecord,
  Settings,
} from "./types";
import { getProgramCopy, programs } from "./data/programs";
import { T, type TranslationKey } from "./i18n/translations";
import { emptySettings, loadInitialData, persistEnquiry, persistReview, persistSettings } from "./services/storage";
import { copyToClipboard } from "./utils/clipboard";
import { geocodeAddress, parseCoordinates, resolveSettingsCoords } from "./utils/maps";
import { extractDigits, isSafeHttpUrl, isValidPhone } from "./utils/validation";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { ProgramsSection } from "./components/ProgramsSection";
import { WhySection } from "./components/WhySection";
import { GoalFinder } from "./components/GoalFinder";
import { ReviewsSection } from "./components/ReviewsSection";
import { EnquirySection } from "./components/EnquirySection";
import { BusinessSettings } from "./components/BusinessSettings";
import { Footer } from "./components/Footer";
import { ProgramModal } from "./components/ProgramModal";
import { EnquiryDrawer } from "./components/EnquiryDrawer";

const OWNER_PIN = (import.meta.env.VITE_OWNER_PIN as string | undefined)?.trim() || "1234";

export default function App() {
  const [lang, setLang] = useState<Lang>("en");
  const t = T[lang];
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState<ProgramId[]>([]);
  const [detail, setDetail] = useState<ProgramId | null>(null);
  const [drawer, setDrawer] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [toastKey, setToastKey] = useState<TranslationKey | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [settings, setSettings] = useState<Settings>(emptySettings);
  const [draftSettings, setDraftSettings] = useState<Settings>(emptySettings);
  const [settingsId, setSettingsId] = useState<string | null>(null);
  const [settingsUnlocked, setSettingsUnlocked] = useState(false);
  const [settingsErrorKeys, setSettingsErrorKeys] = useState<
    Partial<Record<"phone" | "whatsapp" | "instagram" | "mapLink", TranslationKey>>
  >({});
  const [settingsMsgKey, setSettingsMsgKey] = useState<TranslationKey | null>(null);
  const [settingsIsError, setSettingsIsError] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadErrorKey, setLoadErrorKey] = useState<TranslationKey | null>(null);

  const [goal, setGoal] = useState<GoalValue>("fat_loss");
  const [level, setLevel] = useState<LevelValue>("beginner");
  const [days, setDays] = useState(3);
  const [reviewForm, setReviewForm] = useState<ReviewForm>({
    name: "",
    program: "strength",
    rating: 5,
    message: "",
  });
  const [reviewErrorKey, setReviewErrorKey] = useState<TranslationKey | null>(null);
  const [enquiry, setEnquiry] = useState<EnquiryForm>({
    name: "",
    phone: "",
    goal: "",
    time: "",
    message: "",
  });
  const [enquiryErrorKeys, setEnquiryErrorKeys] = useState<
    Partial<Record<"name" | "phone" | "goal", TranslationKey>>
  >({});
  const [enquiryReady, setEnquiryReady] = useState(false);
  const [busy, setBusy] = useState(false);

  const brandName = settings.brandName.trim() || "GYM";
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 260, damping: 30, restDelta: 0.001 });

  useEffect(() => {
    document.title = `${brandName} • Train Strong. Live Strong.`;
  }, [brandName]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const data = await loadInitialData();
        setSettings(data.settings);
        setDraftSettings(data.settings);
        setSettingsId(data.settingsId);
        setReviews(data.reviews);
      } catch {
        setLoadErrorKey("loadError");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    if (!settings.address.trim() || resolveSettingsCoords(settings) !== null) return;
    let active = true;
    (async () => {
      const coords = await geocodeAddress(settings.address);
      if (!active || !coords) return;
      const updated: Settings = { ...settings, lat: coords.lat, lng: coords.lng };
      setSettings(updated);
      setDraftSettings((prev) =>
        prev.address === settings.address ? { ...prev, lat: coords.lat, lng: coords.lng } : prev
      );
      persistSettings(updated, settingsId).catch(() => {});
    })();
    return () => {
      active = false;
    };
  }, [settings, settingsId]);

  const filtered = useMemo(() => programs.filter((p) => filter === "All" || p.cat === filter), [filter]);

  const recommended = useMemo<ProgramId[]>(() => {
    if (goal === "fat_loss") return ["cardio", "functional", "recovery"];
    if (goal === "muscle_gain") return ["strength", "personal", "nutrition"];
    if (goal === "strength") return ["strength", "functional", "personal"];
    return ["functional", "cardio", "recovery"];
  }, [goal]);

  const goalLabelMap: Record<GoalValue, string> = {
    fat_loss: t.fatLoss,
    muscle_gain: t.muscle,
    strength: t.strengthGoal,
    general: t.general,
  };

  const levelLabelMap: Record<LevelValue, string> = {
    beginner: t.beginner,
    intermediate: t.intermediate,
    advanced: t.advanced,
  };

  const timeLabelMap: Record<Exclude<PreferredTimeValue, "">, string> = {
    morning: t.morning,
    afternoon: t.afternoon,
    evening: t.evening,
  };

  const splitText =
    lang === "en"
      ? `${days} days per week • ${levelLabelMap[level]} level • ${goalLabelMap[goal]} focus. Example: alternate strength / functional days, add cardio for stamina and keep one recovery day.`
      : `${days} din hafte me • ${levelLabelMap[level]} level • ${goalLabelMap[goal]} focus. Example: strength / functional days alternate karein, stamina ke liye cardio add karein aur ek recovery day rakhein.`;

  const waDigits = extractDigits(settings.whatsapp);

  const mainMessage = useMemo(() => {
    const programNames = selected.map((id) => getProgramCopy(id, lang).title).join(", ");
    const goalText = enquiry.goal ? goalLabelMap[enquiry.goal] : "";
    const timeText = enquiry.time ? timeLabelMap[enquiry.time] : "";
    const nameText = enquiry.name.trim();
    const phoneText = enquiry.phone.trim();
    const noteText = enquiry.message.trim();

    if (lang === "hi") {
      const lines = [
        `Hello ${brandName} Team,`,
        `Mujhe aapke gym join karne ke baare me jaankari chahiye.`,
        "",
      ];
      if (nameText) lines.push(`*Naam:* ${nameText}`);
      if (phoneText) lines.push(`*Phone:* ${phoneText}`);
      if (goalText) lines.push(`*Goal:* ${goalText}`);
      if (programNames) lines.push(`*Programs:* ${programNames}`);
      if (timeText) lines.push(`*Preferred Time:* ${timeText}`);
      if (noteText) lines.push(`*Message:* ${noteText}`);
      lines.push("", "Kripya membership plans aur free trial ki details share karein.");
      return lines.join("\n");
    }

    const lines = [
      `Hello ${brandName} Team,`,
      `I would like to enquire about joining your gym.`,
      "",
    ];
    if (nameText) lines.push(`*Name:* ${nameText}`);
    if (phoneText) lines.push(`*Phone:* ${phoneText}`);
    if (goalText) lines.push(`*Fitness Goal:* ${goalText}`);
    if (programNames) lines.push(`*Programs:* ${programNames}`);
    if (timeText) lines.push(`*Preferred Time:* ${timeText}`);
    if (noteText) lines.push(`*Note:* ${noteText}`);
    lines.push("", "Please share membership plans and free trial details.");
    return lines.join("\n");
  }, [brandName, enquiry, lang, selected, goalLabelMap, timeLabelMap]);

  const showToast = (key: TranslationKey) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToastKey(key);
    toastTimerRef.current = window.setTimeout(() => {
      setToastKey(null);
      toastTimerRef.current = null;
    }, 2600);
  };

  const toggleProgram = (id: ProgramId) => {
    if (selected.includes(id)) {
      setSelected(selected.filter((x) => x !== id));
      showToast("removedToast");
    } else {
      setSelected([...selected, id]);
      showToast("added");
    }
  };

  const addProgramOnly = (id: ProgramId) => {
    if (!selected.includes(id)) {
      setSelected([...selected, id]);
    }
    showToast("added");
  };

  const copyText = async (text: string) => {
    const ok = await copyToClipboard(text);
    showToast(ok ? "copied" : "copyFailed");
  };

  const waUrl = (msg: string) => `https://wa.me/${waDigits}?text=${encodeURIComponent(msg)}`;

  const openSettingsModal = () => {
    setSettingsOpen(true);
  };

  const saveSettings = async () => {
    const errs: Partial<Record<"phone" | "whatsapp" | "instagram" | "mapLink", TranslationKey>> = {};
    if (draftSettings.phone.trim() && !isValidPhone(draftSettings.phone)) {
      errs.phone = "invalidPhoneOptional";
    }
    if (draftSettings.whatsapp.trim() && !isValidPhone(draftSettings.whatsapp)) {
      errs.whatsapp = "invalidWaOptional";
    }
    if (draftSettings.instagram.trim() && !isSafeHttpUrl(draftSettings.instagram)) {
      errs.instagram = "invalidUrl";
    }
    if (
      draftSettings.mapLink.trim() &&
      !parseCoordinates(draftSettings.mapLink) &&
      !isSafeHttpUrl(draftSettings.mapLink)
    ) {
      errs.mapLink = "invalidMapLink";
    }
    setSettingsErrorKeys(errs);
    if (Object.keys(errs).length > 0) {
      setSettingsMsgKey(null);
      return;
    }

    setBusy(true);
    setSettingsMsgKey(null);
    setSettingsIsError(false);
    try {
      const locationUnchanged =
        draftSettings.address.trim() === settings.address.trim() &&
        draftSettings.mapLink.trim() === settings.mapLink.trim();
      let coords =
        parseCoordinates(draftSettings.mapLink) ||
        parseCoordinates(draftSettings.address) ||
        (locationUnchanged &&
        typeof draftSettings.lat === "number" &&
        typeof draftSettings.lng === "number"
          ? { lat: draftSettings.lat, lng: draftSettings.lng }
          : null);
      if (!coords && draftSettings.address.trim()) {
        coords = await geocodeAddress(draftSettings.address);
      }
      const nextToSave: Settings = {
        ...draftSettings,
        lat: coords?.lat,
        lng: coords?.lng,
      };
      const saved = await persistSettings(nextToSave, settingsId);
      setSettingsId(saved.id);
      setSettings(saved.value);
      setDraftSettings(saved.value);
      setSettingsMsgKey("saved");
    } catch {
      setSettingsIsError(true);
      setSettingsMsgKey("saveError");
    } finally {
      setBusy(false);
    }
  };

  const submitReview = async () => {
    if (!reviewForm.name.trim()) {
      setReviewErrorKey("nameReq");
      return;
    }
    if (!reviewForm.message.trim()) {
      setReviewErrorKey("msgReq");
      return;
    }
    setBusy(true);
    try {
      const rec = await persistReview({
        ...reviewForm,
        lang,
        createdLabel: new Date().toLocaleDateString(),
      });
      setReviews([rec, ...reviews]);
      setReviewForm({ name: "", program: "strength", rating: 5, message: "" });
      setReviewErrorKey(null);
      showToast("reviewSubmitted");
    } catch {
      setReviewErrorKey("saveError");
    } finally {
      setBusy(false);
    }
  };

  const submitEnquiry = async () => {
    const errs: Partial<Record<"name" | "phone" | "goal", TranslationKey>> = {};
    if (!enquiry.name.trim()) errs.name = "nameReq";
    if (!isValidPhone(enquiry.phone)) errs.phone = "phoneReq";
    if (!enquiry.goal) errs.goal = "goalReq";
    setEnquiryErrorKeys(errs);
    if (Object.keys(errs).length) return;

    setEnquiryReady(true);
    try {
      await persistEnquiry(enquiry, selected, mainMessage);
      showToast("enquiryReady");
    } catch {
      showToast("enquirySaveError");
    }
  };

  return (
    <div
      data-safe-area-inset-root
      style={{
        boxSizing: "border-box",
        paddingTop: "var(--safe-area-inset-top)",
        minHeight: "100vh",
        background: "var(--bg)",
      }}
      className="overflow-x-clip text-slate-100"
    >
      <motion.div
        style={{ scaleX }}
        aria-hidden="true"
        className="fixed left-0 right-0 top-0 z-50 h-0.5 origin-left bg-gradient-to-r from-[#E11D48] via-[#F59E0B] to-white"
      />
      <Header
        lang={lang}
        t={t}
        brandName={brandName}
        selectedCount={selected.length}
        mobileMenu={mobileMenu}
        waDigits={waDigits}
        enquiryMessage={mainMessage}
        onToggleLang={() => setLang(lang === "en" ? "hi" : "en")}
        onOpenDrawer={() => setDrawer(true)}
        onOpenSettings={openSettingsModal}
        onToggleMobileMenu={() => setMobileMenu(!mobileMenu)}
        onCloseMobileMenu={() => setMobileMenu(false)}
        waUrl={waUrl}
      />

      <main>
        <Hero
          lang={lang}
          t={t}
          brandName={brandName}
          selectedCount={selected.length}
          settings={settings}
          onOpenDrawer={() => setDrawer(true)}
          onOpenSettings={openSettingsModal}
        />
        <ProgramsSection
          lang={lang}
          t={t}
          filter={filter}
          filtered={filtered}
          selected={selected}
          onSetFilter={setFilter}
          onViewDetail={setDetail}
          onToggleProgram={toggleProgram}
        />
        <WhySection lang={lang} t={t} brandName={brandName} />
        <GoalFinder
          lang={lang}
          t={t}
          goal={goal}
          level={level}
          days={days}
          recommended={recommended}
          splitText={splitText}
          onSetGoal={setGoal}
          onSetLevel={setLevel}
          onSetDays={setDays}
          onAddRecommended={() => {
            setSelected((prev) => Array.from(new Set([...prev, ...recommended])));
            showToast("added");
            setDrawer(true);
          }}
        />
        <ReviewsSection
          lang={lang}
          t={t}
          reviews={reviews}
          reviewForm={reviewForm}
          reviewErrorKey={reviewErrorKey}
          busy={busy}
          onSetReviewForm={setReviewForm}
          onSubmitReview={submitReview}
        />
        <EnquirySection
          lang={lang}
          t={t}
          enquiry={enquiry}
          enquiryErrorKeys={enquiryErrorKeys}
          enquiryReady={enquiryReady}
          mainMessage={mainMessage}
          settings={settings}
          loading={loading}
          loadErrorKey={loadErrorKey}
          waDigits={waDigits}
          onSetEnquiry={setEnquiry}
          onSubmitEnquiry={submitEnquiry}
          onCopyText={copyText}
          onOpenSettings={openSettingsModal}
          waUrl={waUrl}
        />
      </main>

      <Footer t={t} settings={settings} />

      <BusinessSettings
        open={settingsOpen}
        lang={lang}
        t={t}
        unlocked={settingsUnlocked}
        draftSettings={draftSettings}
        settingsErrorKeys={settingsErrorKeys}
        busy={busy}
        settingsMsgKey={settingsMsgKey}
        settingsIsError={settingsIsError}
        onClose={() => setSettingsOpen(false)}
        onUnlock={(pin) => {
          const ok = pin === OWNER_PIN;
          if (ok) {
            setSettingsUnlocked(true);
            setDraftSettings(settings);
            setSettingsErrorKeys({});
            setSettingsMsgKey(null);
          }
          return ok;
        }}
        onLock={() => {
          setSettingsUnlocked(false);
          setSettingsErrorKeys({});
          setSettingsMsgKey(null);
        }}
        onResetDraft={() => {
          setDraftSettings(settings);
          setSettingsErrorKeys({});
          setSettingsMsgKey(null);
        }}
        onSetDraftSettings={setDraftSettings}
        onSaveSettings={saveSettings}
      />

      <ProgramModal
        detail={detail}
        lang={lang}
        t={t}
        selected={selected}
        onClose={() => setDetail(null)}
        onAddAndOpenDrawer={(id) => {
          addProgramOnly(id);
          setDetail(null);
          setDrawer(true);
        }}
      />

      <EnquiryDrawer
        open={drawer}
        lang={lang}
        t={t}
        selected={selected}
        enquiry={enquiry}
        enquiryErrorKeys={enquiryErrorKeys}
        enquiryMessage={mainMessage}
        waDigits={waDigits}
        onClose={() => setDrawer(false)}
        onRemoveProgram={(id) => setSelected(selected.filter((x) => x !== id))}
        onClearAll={() => setSelected([])}
        onSetEnquiry={setEnquiry}
        onSaveEnquiry={submitEnquiry}
        onCopyMessage={copyText}
        waUrl={waUrl}
      />

      <AnimatePresence>
        {toastKey && (
          <motion.div
            role="status"
            initial={{ opacity: 0, y: 16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
                className="fixed bottom-5 left-1/2 z-[60] -translate-x-1/2 rounded-full border border-zinc-700 bg-[#121318] px-5 py-2.5 text-sm font-extrabold text-white shadow-2xl"
          >
            {t[toastKey]}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

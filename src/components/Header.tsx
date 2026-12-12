import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, MessageCircle, Settings, X } from "lucide-react";
import type { Lang } from "../types";
import type { TranslationDict } from "../i18n/translations";
import { InteractiveActionButton } from "./InteractiveActionButton";

interface HeaderProps {
  lang: Lang;
  t: TranslationDict;
  brandName: string;
  selectedCount: number;
  mobileMenu: boolean;
  waDigits: string;
  enquiryMessage: string;
  onToggleLang: () => void;
  onOpenDrawer: () => void;
  onOpenSettings: () => void;
  onToggleMobileMenu: () => void;
  onCloseMobileMenu: () => void;
  waUrl: (msg: string) => string;
}

export function Header({
  lang,
  t,
  brandName,
  selectedCount,
  mobileMenu,
  waDigits,
  enquiryMessage,
  onToggleLang,
  onOpenDrawer,
  onOpenSettings,
  onToggleMobileMenu,
  onCloseMobileMenu,
  waUrl,
}: HeaderProps) {
  const whyNavLabel = lang === "hi" ? `${brandName} ${t.why}` : `${t.why} ${brandName}`;

  useEffect(() => {
    if (!mobileMenu) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseMobileMenu();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileMenu, onCloseMobileMenu]);

  const navLinks = [
    { href: "#home", label: t.home },
    { href: "#programs", label: t.programs },
    { href: "#why", label: whyNavLabel },
    { href: "#reviews", label: t.reviews },
    { href: "#visit", label: t.visit },
  ];

  return (
    <>
      <header
        data-safe-area-sticky-top
        style={{ top: "var(--safe-area-inset-top)" }}
        className="sticky z-40 border-b border-zinc-800 bg-[#070709]/95 text-white backdrop-blur-xl"
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-1.5 px-2.5 py-2.5 sm:gap-3 sm:px-4 sm:py-3">
          <a href="#home" className="flex min-w-0 items-center gap-1.5 sm:gap-2" aria-label={`${brandName} home`}>
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[#E11D48] font-display text-xs font-black leading-none text-white shadow-lg shadow-rose-600/25 sm:h-10 sm:w-10 sm:rounded-xl sm:text-lg">
              {brandName.charAt(0).toUpperCase()}
            </span>
            <span className="truncate font-display text-[13px] font-extrabold tracking-tight text-white sm:text-base sm:tracking-wide">
              {brandName}
            </span>
          </a>

          <nav
            className="hidden items-center gap-6 text-sm font-semibold text-zinc-300 lg:flex"
            aria-label="Main"
          >
            {navLinks.map((item) => (
              <a key={item.href} href={item.href} className="transition-colors hover:text-[#E11D48]">
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <InteractiveActionButton
              lang={lang}
              purpose={t.ttLangPurpose}
              benefit={t.ttLangBenefit}
              tooltipPosition="bottom"
              align="right"
              hideMobileInfo
              onClick={onToggleLang}
              ariaLabel="Toggle language"
              className="flex items-center rounded-full border border-zinc-700 bg-[#121318] p-0.5 text-[10px] font-bold text-zinc-200 transition-colors hover:border-zinc-500 sm:p-1 sm:text-xs"
            >
              <span
                className={`rounded-full px-1.5 py-0.5 transition-all sm:px-2.5 sm:py-1 ${
                  lang === "en" ? "bg-[#E11D48] text-white shadow-sm" : "text-zinc-300"
                }`}
              >
                EN
              </span>
              <span
                className={`rounded-full px-1.5 py-0.5 transition-all sm:px-2.5 sm:py-1 ${
                  lang === "hi" ? "bg-[#E11D48] text-white shadow-sm" : "text-zinc-300"
                }`}
              >
                Hinglish
              </span>
            </InteractiveActionButton>

            <InteractiveActionButton
              lang={lang}
              purpose={t.ttDrawerPurpose}
              benefit={t.ttDrawerBenefit}
              tooltipPosition="bottom"
              align="right"
              hideMobileInfo
              onClick={onOpenDrawer}
              className="press relative rounded-full bg-white px-2 py-1 text-[10px] font-extrabold text-[#070709] shadow-md transition-colors hover:bg-zinc-200 sm:px-4 sm:py-2 sm:text-sm"
            >
              {t.enquiry}
              {selectedCount > 0 && (
                <span className="absolute -right-1 -top-1 grid h-4 w-4 place-items-center rounded-full bg-[#E11D48] text-[10px] font-extrabold text-white ring-2 ring-[#070709] sm:-right-1.5 sm:-top-1.5 sm:h-5 sm:w-5 sm:text-[11px]">
                  {selectedCount}
                </span>
              )}
            </InteractiveActionButton>

            <InteractiveActionButton
              lang={lang}
              purpose={t.ttWaHeaderPurpose}
              benefit={t.ttWaHeaderBenefit}
              tooltipPosition="bottom"
              align="right"
              hideMobileInfo
              wrapperClassName="hidden lg:inline-flex"
              href={waDigits ? waUrl(enquiryMessage) : "#visit"}
              target={waDigits ? "_blank" : undefined}
              rel={waDigits ? "noopener noreferrer" : undefined}
              className="press inline-flex items-center gap-1.5 rounded-full bg-[#16A34A] px-3.5 py-2 text-sm font-bold text-white shadow-md transition-colors hover:bg-[#15803D]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>{t.whatsapp}</span>
            </InteractiveActionButton>

            <InteractiveActionButton
              lang={lang}
              purpose={t.ttEditBusinessPurpose}
              benefit={t.ttEditBusinessBenefit}
              tooltipPosition="bottom"
              align="right"
              hideMobileInfo
              onClick={onOpenSettings}
              ariaLabel={t.settingsTitle}
              className="grid h-7 w-7 place-items-center rounded-lg border border-zinc-700 bg-[#121318] text-zinc-200 transition-colors hover:border-[#E11D48] hover:text-white sm:h-9 sm:w-9 sm:rounded-xl"
            >
              <Settings className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
            </InteractiveActionButton>

            <InteractiveActionButton
              lang={lang}
              purpose={t.ttMenuPurpose}
              benefit={t.ttMenuBenefit}
              tooltipPosition="bottom"
              align="right"
              hideMobileInfo
              wrapperClassName="lg:hidden"
              onClick={onToggleMobileMenu}
              ariaExpanded={mobileMenu}
              ariaControls="mobile-nav"
              ariaLabel={mobileMenu ? t.close : t.menu}
              className="grid h-7 w-7 place-items-center rounded-lg border border-zinc-700 bg-[#121318] text-white transition-colors hover:border-[#E11D48] sm:h-9 sm:w-9 sm:rounded-xl"
            >
              <span className="relative flex h-3.5 w-4 flex-col items-center justify-center sm:h-4 sm:w-5">
                <motion.span
                  animate={mobileMenu ? { rotate: 45, y: 0 } : { rotate: 0, y: -5 }}
                  transition={{ duration: 0.22 }}
                  className="absolute h-0.5 w-5 rounded-full bg-current"
                />
                <motion.span
                  animate={mobileMenu ? { opacity: 0, scaleX: 0 } : { opacity: 1, scaleX: 1 }}
                  transition={{ duration: 0.16 }}
                  className="absolute h-0.5 w-3.5 self-end rounded-full bg-[#E11D48]"
                />
                <motion.span
                  animate={mobileMenu ? { rotate: -45, y: 0 } : { rotate: 0, y: 5 }}
                  transition={{ duration: 0.22 }}
                  className="absolute h-0.5 w-5 rounded-full bg-current"
                />
              </span>
            </InteractiveActionButton>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileMenu && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[900] bg-black/80 backdrop-blur-md lg:hidden"
            onClick={onCloseMobileMenu}
          >
            <motion.aside
              id="mobile-nav"
              role="dialog"
              aria-modal="true"
              aria-label="Mobile Navigation"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 280 }}
              onClick={(e) => e.stopPropagation()}
              className="ml-auto flex h-full w-full max-w-xs flex-col justify-between border-l border-zinc-800 bg-[#0C0D11] p-6 text-white shadow-2xl"
            >
              <div>
                <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
                  <div className="flex items-center gap-2.5">
                    <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#E11D48] font-display text-base font-black text-white">
                      {brandName.charAt(0).toUpperCase()}
                    </span>
                    <span className="font-display text-base font-extrabold tracking-wide">{brandName}</span>
                  </div>
                  <button
                    type="button"
                    onClick={onCloseMobileMenu}
                    aria-label={t.close}
                    className="grid h-9 w-9 place-items-center rounded-xl border border-zinc-700 bg-[#161820] text-zinc-300 hover:border-[#E11D48] hover:text-white"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <nav className="mt-6 flex flex-col gap-2" aria-label="Mobile links">
                  {navLinks.map((item, idx) => (
                    <motion.a
                      key={item.href}
                      href={item.href}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.05 + idx * 0.04, duration: 0.25 }}
                      onClick={onCloseMobileMenu}
                      className="flex items-center justify-between rounded-xl border border-transparent px-3.5 py-3 font-display text-lg font-bold text-zinc-200 transition-colors hover:border-zinc-800 hover:bg-[#161820] hover:text-[#E11D48]"
                    >
                      <span>{item.label}</span>
                      <ArrowRight className="h-4 w-4 text-zinc-500" aria-hidden="true" />
                    </motion.a>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      onCloseMobileMenu();
                      onOpenSettings();
                    }}
                    className="flex items-center justify-between rounded-xl border border-transparent px-3.5 py-3 text-left font-display text-lg font-bold text-zinc-200 transition-colors hover:border-zinc-800 hover:bg-[#161820] hover:text-[#E11D48]"
                  >
                    <span className="flex items-center gap-2">
                      <Settings className="h-4 w-4 text-[#F59E0B]" aria-hidden="true" />
                      {t.settingsTitle}
                    </span>
                    <ArrowRight className="h-4 w-4 text-zinc-500" aria-hidden="true" />
                  </button>
                </nav>
              </div>

              <div className="space-y-3 border-t border-zinc-800 pt-5">
                <a
                  href="#visit"
                  onClick={onCloseMobileMenu}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#E11D48] px-5 py-3 text-sm font-extrabold text-white shadow-lg shadow-rose-600/25"
                >
                  <span>{t.bookTrial}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <a
                  href={waDigits ? waUrl(enquiryMessage) : "#visit"}
                  target={waDigits ? "_blank" : undefined}
                  rel={waDigits ? "noopener noreferrer" : undefined}
                  onClick={onCloseMobileMenu}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#16A34A] px-5 py-3 text-sm font-bold text-white"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>{t.whatsapp}</span>
                </a>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

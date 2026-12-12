import type { Settings } from "../types";
import type { TranslationDict } from "../i18n/translations";

interface FooterProps {
  t: TranslationDict;
  settings: Settings;
}

export function Footer({ t, settings }: FooterProps) {
  const brand = settings.brandName.trim() || "GYM";
  return (
    <footer className="border-t border-zinc-800 bg-[#0D0E12] text-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-14 md:grid-cols-3">
        <div>
          <span className="inline-grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#E11D48] font-display text-base font-black leading-none text-white">
            {brand.charAt(0).toUpperCase()}
          </span>
          <p className="mt-3 text-sm text-zinc-400">{t.footerTag}</p>
        </div>
        <nav className="flex flex-col gap-2.5 text-sm font-medium text-zinc-300" aria-label="Footer">
          <a href="#home" className="hover:text-[#E11D48]">{t.home}</a>
          <a href="#programs" className="hover:text-[#E11D48]">{t.programs}</a>
          <a href="#why" className="hover:text-[#E11D48]">{t.why}</a>
          <a href="#reviews" className="hover:text-[#E11D48]">{t.reviews}</a>
          <a href="#visit" className="hover:text-[#E11D48]">{t.visit}</a>
        </nav>
        <div className="text-sm text-zinc-300">
          <p className="font-bold text-white">{t.business}</p>
          <p className="mt-2 [overflow-wrap:anywhere]">{settings.address || t.placeholderAddress}</p>
          <p className="mt-1">{settings.hours || t.placeholderHours}</p>
          <p className="mt-1">{settings.phone || t.placeholderPhone}</p>
        </div>
      </div>
      <div className="border-t border-zinc-800 px-4 py-5 text-center text-xs text-zinc-500">
        <p>{t.footerNote}</p>
        <p className="mt-1">{t.copyright.replace("GYM", brand)}</p>
      </div>
    </footer>
  );
}

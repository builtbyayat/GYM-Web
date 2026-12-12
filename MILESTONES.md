# Gym+Premium — Fix & Upgrade Roadmap (5 Milestones)

This roadmap tracks every bug, security issue, architectural flaw, translation glitch, UI/UX problem, and missing project configuration identified in the initial audit of `Gym+Premium`.

---

## Milestone 1: Runnable Project Foundation, Asset Paths & Clean Architecture
- [x] Add `package.json`, `index.html`, `vite.config.ts`, `tsconfig.json`, `tailwind.config.js`, `postcss.config.js`, and `src/main.tsx`.
- [x] Move source files (`App.tsx`, `index.css`, `assets/`) into standard `src/` structure while preserving original assets.
- [x] Replace broken `container:///mnt/data/src/assets/...` imports with valid Vite ES module imports from `src/assets/`.
- [x] Ensure `index.css` is imported in `src/main.tsx` and Tailwind directives compile cleanly.
- [x] Split the 412-line monolithic `App.tsx` into clean, maintainable modules:
  - `src/types/index.ts`
  - `src/data/programs.ts`
  - `src/i18n/translations.ts`
  - `src/services/api.ts`
  - `src/components/` (`Header`, `Hero`, `ProgramsSection`, `WhySection`, `GoalFinder`, `ReviewsSection`, `EnquirySection`, `BusinessSettings`, `Footer`, `ProgramModal`, `EnquiryDrawer`, `Tooltip`)
- [x] Remove unused `revealRef` and clean up dead code scaffolding.
- [x] Verify `npx tsc --noEmit` and `npm run build` succeed cleanly.

---

## Milestone 2: Persistence Layer, Security & Input Validation
- [x] Replace the missing `fetch("actions", ...)` dependency with a resilient `storage` service (`src/services/storage.ts`) supporting optional API endpoint with automatic `localStorage` persistence fallback and proper error handling (remove silent `.catch(() => {})`).
- [x] Fix **Publicly Editable Business Settings** vulnerability: protect Business Settings behind an Owner/Admin PIN lock (`Edit Mode` unlock/lock, cancel/reset draft changes), and add editable `brandName` so `"GYM"` is not hardcoded.
- [x] Fix **XSS / Unsafe URL** risk on Instagram URL (`http://`/`https://` protocol validation) and add `rel="noopener noreferrer"` to all external links.
- [x] Fix **Phone & WhatsApp Validation**: enforce valid digit length (10–15 digits) instead of weak regex `/^[+\d][\d\s-]{7,}$/`, and handle country code formatting/warnings for `wa.me/` links.
- [x] Replace deprecated `document.execCommand("copy")` with `navigator.clipboard.writeText()` (with fallback) and accurate success/error feedback.
- [x] Fix `showToast` timeout race condition using `clearTimeout` cleanup.
- [x] Guard `{"★".repeat(rating)}` against invalid/out-of-range values and wrap the app in an `ErrorBoundary`.

---

## Milestone 3: Complete i18n (EN + Hinglish), Copy Fixes & State Synchronization
- [x] Fix `T.en.waEmpty` and `T.en.directionsNote` (currently Hinglish text inside English translations).
- [x] Fix `{t.enquirePricing} • {t.priceHinglish}` so English mode only shows English and Hinglish mode only shows Hinglish.
- [x] Translate all program titles, descriptions, categories, features, benefits, `who`, and `bring` arrays for both `en` and `hi` (Hinglish).
- [x] Fix Goal Finder and Enquiry `<select>` controls to use stable internal values (`fat_loss`, `muscle_gain`, `morning`, etc.) with localized option labels (`t.fatLoss`, `t.morning`, etc.).
- [x] Fix `buildMessage` and `splitText` to generate consistent, properly localized summaries.
- [x] Store error/status message *keys* instead of pre-translated strings in React state so toggling language updates active messages immediately.
- [x] Fix `submitReview` toast (currently shows `"Added to Enquiry"` instead of a review confirmation).
- [x] Sync main Enquiry form and Enquiry Drawer state, add validation + submission/save in the Drawer, and wire header `WhatsApp` button to use active enquiry context.
- [x] Fix Program card `"Add to Enquiry"` button to reflect already-added state (toggle/remove) and refactor Goal Finder `addRec` to a single clean `setSelected` update.
- [x] Add smooth scroll to Business Settings when clicking `"Edit Business Details"`.
- [x] Clean up unused translation keys or wire useful ones (e.g., review count badge).

---

## Milestone 4: UI/UX Polish, Accessibility (a11y) & Visual Fixes
- [x] Remove cluttered `(i)` developer tooltips (`Purpose / Business Benefit`) from customer-facing CTA buttons so the UI feels clean, authentic, and unclipped on mobile/desktop.
- [x] Address duplicate imagery across Hero, Why Choose GYM, Personal Training, Nutrition, and Recovery (unique visuals or distinct visual treatments/assets).
- [x] Fix Modal & Drawer accessibility: `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, `Escape` key closing, background scroll lock, and focus management.
- [x] Fix Program filter `role="tablist"` semantics: direct `role="tab"` children with `aria-selected` and proper keyboard support.
- [x] Enhance form UX (`type="tel"`, `type="url"`, `aria-invalid`, `aria-describedby`, accessible labels in Drawer inputs) and verify IntersectionObserver reveal behavior across filter/language changes.

---

## Milestone 5: Automated Testing, Browser Verification & Production Audit
- [x] Add Vitest + React Testing Library setup and write tests for:
  - Phone, WhatsApp, and Instagram URL validation
  - EN ↔ Hinglish language switching & dynamic error translation
  - Goal Finder recommendations & single-click add to enquiry
  - Enquiry Drawer sync, validation & WhatsApp URL generation
  - Admin PIN lock & localStorage persistence fallback
- [x] Run `npx tsc --noEmit`, `npm test`, and `npm run build` with zero errors/warnings.
- [x] Start local server and visually verify the running site in a real browser across desktop and mobile viewports (zero console errors, no clipping/overflow, all interactive flows working).

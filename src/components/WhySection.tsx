import { motion } from "framer-motion";
import { Compass, Layers, MessageCircle, ShieldCheck } from "lucide-react";
import type { Lang } from "../types";
import type { TranslationDict } from "../i18n/translations";
import { whyFloorImg } from "../data/programs";

interface WhySectionProps {
  lang: Lang;
  t: TranslationDict;
  brandName: string;
}

export function WhySection({ lang, t, brandName }: WhySectionProps) {
  const items = [
    { title: t.why1, desc: t.why1d, body: t.why1b, Icon: Compass },
    { title: t.why2, desc: t.why2d, body: t.why2b, Icon: ShieldCheck },
    { title: t.why3, desc: t.why3d, body: t.why3b, Icon: Layers },
    { title: t.why4, desc: t.why4d, body: t.why4b, Icon: MessageCircle },
  ];

  const heading = lang === "hi" ? `${brandName} ${t.whyTitle}` : `${t.whyTitle} ${brandName}`;

  return (
    <section id="why" className="border-y border-zinc-800 bg-[#0D0E12] py-20 sm:py-28">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="group relative overflow-hidden rounded-2xl border border-zinc-800 shadow-2xl shadow-black/60"
        >
          <img
            src={whyFloorImg}
            alt={`${brandName} clean organized floor with turf, racks, and training zones`}
            loading="lazy"
            className="h-full min-h-[340px] w-full object-cover saturate-[0.75] transition-transform duration-500 group-hover:scale-105"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070709]/80 via-transparent to-transparent" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 24 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        >
          <h2 className="display text-3xl font-black text-white sm:text-4xl">{heading}</h2>
          <p className="mt-3 text-base text-zinc-400">{t.whySub}</p>
          <div className="mt-7 grid gap-4 sm:grid-cols-2">
            {items.map(({ title, desc, body, Icon }) => (
              <motion.div
                key={title}
                whileHover={{ y: -4 }}
                transition={{ duration: 0.2 }}
                className="flex flex-col gap-3 rounded-2xl border border-zinc-800 bg-[#121318] p-5 shadow-lg transition-colors hover:border-[#E11D48]/60"
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#E11D48] text-white shadow-md shadow-rose-600/20">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-display font-bold text-white">{title}</h3>
                  <p className="mt-1 text-sm text-zinc-400">
                    {desc} — {body}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

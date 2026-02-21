import { motion } from "framer-motion";

type BreathFrameProps = {
  kicker?: string;   // ex: "INTERLÚDIO"
  line1: string;     // ex: "Algumas imagens não explicam."
  line2?: string;    // ex: "Elas só lembram."
  note?: string;     // ex: "— registro subjetivo"
};

export default function BreathFrame({ kicker, line1, line2, note }: BreathFrameProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.4, margin: "0px 0px -120px 0px" }}
      transition={{ duration: 0.7, ease: "easeOut" }}
      className="w-full"
    >
      <div className="relative w-full rounded-[2rem] border border-white/10 bg-white/5 overflow-hidden">
        {/* textura/vinheta bem leve */}
        <div className="absolute inset-0 pointer-events-none opacity-60 bg-[radial-gradient(closest-side,transparent_55%,rgba(0,0,0,0.55)_100%)]" />
        <div className="absolute inset-0 pointer-events-none opacity-[0.08] bg-[repeating-linear-gradient(0deg,rgba(255,255,255,0.08)_0px,rgba(255,255,255,0.08)_1px,transparent_2px,transparent_10px)]" />

        <div className="relative px-8 md:px-14 py-16 md:py-20 text-center">
          {kicker && (
            <div className="font-body text-white/45 text-[10px] md:text-[11px] tracking-[0.55em] uppercase">
              {kicker}
            </div>
          )}

          <div className="mt-5 font-display text-white text-2xl md:text-4xl tracking-widest uppercase leading-tight">
            {line1}
          </div>

          {line2 && (
            <div className="mt-3 font-display text-white/85 text-xl md:text-3xl tracking-widest uppercase leading-tight">
              {line2}
            </div>
          )}

          {note && (
            <div className="mt-8 font-body text-white/40 text-[10px] tracking-[0.4em] uppercase">
              {note}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
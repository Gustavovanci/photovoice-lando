import { motion } from "framer-motion";
import { useRef } from "react";

type Props = {
  title: string;
  subtitle: string;
  img: string;
  colSpan?: string;
  chapter?: string;
  stampLeft?: string;
  stampRight?: string;
  priority?: boolean;
};

export default function BentoItem({
  title,
  subtitle,
  img,
  colSpan = "",
  chapter,
  stampLeft,
  stampRight,
  priority = false,
}: Props) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const last = useRef({ px: 0, py: 0 });

  const commit = () => {
    rafRef.current = null;
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty("--px", String(last.current.px));
    el.style.setProperty("--py", String(last.current.py));
  };

  const onMove = (e: React.PointerEvent) => {
    const el = cardRef.current;
    if (!el) return;

    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width; // 0..1
    const y = (e.clientY - r.top) / r.height; // 0..1

    // -1..1
    last.current.px = (x - 0.5) * 2;
    last.current.py = (y - 0.5) * 2;

    if (!rafRef.current) rafRef.current = requestAnimationFrame(commit);
  };

  const onLeave = () => {
    last.current.px = 0;
    last.current.py = 0;
    if (!rafRef.current) rafRef.current = requestAnimationFrame(commit);
  };

  return (
    <motion.div
      ref={cardRef}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      whileHover={{ scale: 0.99 }}
      className={`bento-tilt relative overflow-hidden rounded-[2rem] bg-zinc-900 group cursor-pointer border border-white/10 hover:border-white/35 transition-colors duration-500 w-full h-full ${colSpan}`}
      style={
        {
          // defaults
          "--px": 0,
          "--py": 0,
        } as React.CSSProperties
      }
    >
      {/* imagem */}
      <div className="absolute inset-0 overflow-hidden">
        <img
          src={img}
          alt={title}
          className="bento-img w-full h-full object-cover opacity-60 group-hover:opacity-80 transition-opacity duration-500 grayscale group-hover:grayscale-0"
          loading={priority ? "eager" : "lazy"}
          decoding="async"
        />
      </div>

      {/* overlays */}
      <div className="absolute inset-0 bento-light pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent pointer-events-none" />

      {/* stamps (opcionais) */}
      {(chapter || stampLeft || stampRight) && (
        <div className="absolute top-6 left-6 right-6 flex items-start justify-between pointer-events-none">
          <div className="flex flex-col gap-1">
            {chapter && (
              <div className="font-display text-[10px] tracking-[0.35em] uppercase text-white/60">{chapter}</div>
            )}
            {stampLeft && (
              <div className="font-body text-[9px] tracking-[0.35em] uppercase text-white/35">{stampLeft}</div>
            )}
          </div>
          {stampRight && (
            <div className="font-body text-[9px] tracking-[0.35em] uppercase text-white/35 text-right">
              {stampRight}
            </div>
          )}
        </div>
      )}

      {/* textos */}
      <div className="absolute bottom-8 left-8 right-8 pointer-events-none">
        <h3 className="font-display text-2xl md:text-4xl font-bold uppercase tracking-widest text-white mb-2 translate-y-2 group-hover:translate-y-0 transition-transform duration-500">
          {title}
        </h3>
        <p className="font-body text-zinc-300/70 font-light tracking-widest text-xs uppercase opacity-90 group-hover:opacity-100 transition-opacity duration-500">
          {subtitle}
        </p>
      </div>
    </motion.div>
  );
}
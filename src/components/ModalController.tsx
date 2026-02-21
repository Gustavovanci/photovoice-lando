import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

type ZoomContent = { image: string; title?: string };
type CarouselContent = { images: string[]; title?: string };
type ModalContent = ZoomContent | CarouselContent;

export default function ModalController({
  type,
  content,
  onClose,
}: {
  type: "zoom" | "carousel" | string;
  content: ModalContent;
  onClose: () => void;
}) {
  const isCarousel = type === "carousel";
  const isZoom = type === "zoom" || type === "lando-anim";

  const images = useMemo(() => {
    if (!isCarousel) return [];
    const c = content as CarouselContent;
    return Array.isArray(c.images) ? c.images : [];
  }, [content, isCarousel]);

  const [idx, setIdx] = useState(0);
  const [prevContent, setPrevContent] = useState<ModalContent | null>(null);

  // reset idx quando abrir outro modal
  if (content !== prevContent) {
    setPrevContent(content);
    setIdx(0);
  }

  const total = images.length;

  const prev = () => setIdx((v) => Math.max(0, v - 1));
  const next = () =>
    setIdx((v) => {
      const nv = v + 1;
      if (nv >= total) {
        onClose();
        return v;
      }
      return nv;
    });

  // teclado
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (!isCarousel) return;
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isCarousel, total]);

  // swipe (mobile)
  const startX = useRef<number | null>(null);

  return (
    <motion.div
      initial={{ opacity: 0, backdropFilter: "blur(0px)" }}
      animate={{ opacity: 1, backdropFilter: "blur(18px)" }}
      exit={{ opacity: 0, backdropFilter: "blur(0px)" }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4"
      onClick={isZoom ? onClose : undefined}
    >
      <button
        onClick={onClose}
        className="absolute top-6 right-6 z-50 text-white/80 hover:text-white font-display text-xs tracking-[0.25em] transition-colors"
      >
        [ FECHAR ]
      </button>

      <motion.div
        initial={{ scale: 0.96, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.96, opacity: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="relative w-full h-full max-w-7xl max-h-[92vh] flex flex-col items-center justify-center rounded-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        onTouchStart={(e) => {
          if (!isCarousel) return;
          startX.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          if (!isCarousel) return;
          const sx = startX.current;
          const ex = e.changedTouches[0]?.clientX ?? null;
          startX.current = null;
          if (sx == null || ex == null) return;

          const dx = ex - sx;
          if (Math.abs(dx) < 40) return;
          if (dx > 0) prev();
          else next();
        }}
      >
        {/* ZOOM */}
        {isZoom && (
          <div className="w-full h-full flex flex-col items-center justify-center">
            <img
              src={(content as ZoomContent).image}
              className="max-w-full max-h-full object-contain shadow-2xl"
              alt={(content as ZoomContent).title ?? "Imagem"}
              decoding="async"
              loading="eager"
            />
            {(content as ZoomContent).title && (
              <p className="mt-4 font-display text-white/55 text-[10px] tracking-[0.25em] uppercase">
                {(content as ZoomContent).title}
              </p>
            )}
          </div>
        )}

        {/* CAROUSEL */}
        {isCarousel && (
          <div className="w-full h-full flex flex-col">
            <div className="flex-1 relative flex items-center justify-center p-4">
              <AnimatePresence mode="wait">
                <motion.img
                  key={idx}
                  src={images[idx]}
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.25 }}
                  className="max-w-full max-h-[72vh] object-contain shadow-2xl"
                  alt={`Slide ${idx + 1}`}
                  decoding="async"
                  loading="eager"
                />
              </AnimatePresence>

              <button
                onClick={prev}
                className="absolute left-4 text-4xl text-white/30 hover:text-white transition-colors disabled:opacity-10"
                disabled={idx === 0}
              >
                ‹
              </button>

              <button
                onClick={next}
                className="absolute right-4 text-4xl text-white/30 hover:text-white transition-colors"
              >
                {idx === total - 1 ? "✕" : "›"}
              </button>

              {/* contador */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 font-display text-[10px] tracking-[0.25em] uppercase text-white/55">
                {String(idx + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
              </div>
            </div>

            {/* thumbs */}
            <div className="h-20 flex items-center justify-center gap-2 mt-4 pb-2">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setIdx(i)}
                  className={`h-12 w-16 overflow-hidden transition-all border ${idx === i ? "opacity-100 border-white/70" : "opacity-30 border-white/0 hover:opacity-80"
                    }`}
                >
                  <img src={img} className="w-full h-full object-cover" alt={`Thumb ${i + 1}`} decoding="async" />
                </button>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
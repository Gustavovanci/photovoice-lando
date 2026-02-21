import { useEffect, useMemo, useRef, useState } from "react";
import Lenis from "lenis";
import { AnimatePresence, motion, useMotionValue } from "framer-motion";

import Marquee from "./components/Marquee";
import BentoItem from "./components/BentoItem";
import ModalController from "./components/ModalController";
import FilmOverlay from "./components/FilmOverlay";
import { usePreloadImages } from "./hooks/usePreloadImages";

type ModalState =
  | { type: "zoom"; content: { image: string; title?: string } }
  | { type: "carousel"; content: { images: string[]; title?: string } }
  | null;

const BASE = import.meta.env.BASE_URL;

// ======== PLAYLIST =========
// ✅ troque/adicione músicas aqui
// startAt: de onde começa cada faixa (segundos)
const PLAYLIST = [
  { url: `${BASE}sounds/bgm.mp3`, startAt: 44, name: "Faixa 1" },
  { url: `${BASE}sounds/bgm2.mp3`, startAt: 0, name: "Faixa 2" },
];

// volumes
const MUSIC_TARGET_VOL = 0.16;
const DUCK_VOL = 0.055; // modal duck (mais baixo)
const HOVER_DUCK_VOL = 0.13; // hover duck (sutil)

const imgs = {
  chegada: `${BASE}photos/chegada.jpg`,
  impacto: [
    `${BASE}photos/impacto/01.jpg`,
    `${BASE}photos/impacto/02.jpg`,
    `${BASE}photos/impacto/03.jpg`,
    `${BASE}photos/impacto/04.jpg`,
    `${BASE}photos/impacto/05.jpg`,
    `${BASE}photos/impacto/06.jpg`,
    `${BASE}photos/impacto/07.jpg`,
    `${BASE}photos/impacto/08.jpg`,
    `${BASE}photos/impacto/09.jpg`,

  ],
  r2: [
    `${BASE}photos/r2/01.jpg`,
    `${BASE}photos/r2/02.jpg`,
    `${BASE}photos/r2/03.jpg`,
    `${BASE}photos/r2/04.jpg`,
    `${BASE}photos/r2/05.jpg`,
    `${BASE}photos/r2/06.jpg`,
    `${BASE}photos/r2/07.jpg`,
  ],
  equipe: [
    `${BASE}photos/equipe/01.jpg`,
    `${BASE}photos/equipe/02.jpg`,
    `${BASE}photos/equipe/03.jpg`,
    `${BASE}photos/equipe/04.jpg`,
    `${BASE}photos/equipe/05.jpg`,
    `${BASE}photos/equipe/06.jpg`,
    `${BASE}photos/equipe/07.jpg`,
    `${BASE}photos/equipe/08.jpg`,
    `${BASE}photos/equipe/09.jpg`,
    `${BASE}photos/equipe/10.jpg`,
  ],
  legado: [
    `${BASE}photos/legado/01.jpg`,
    `${BASE}photos/legado/02.jpg`,
    `${BASE}photos/legado/03.jpg`,
    `${BASE}photos/legado/04.jpg`,
  ],


};

function DynamicReveal({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18, scale: 0.995 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.35, margin: "0px 0px -120px 0px" }}
      transition={{ duration: 0.65, ease: "easeOut" }}
      className="w-full h-full"
    >
      {children}
    </motion.div>
  );
}

function TimelineBlock({
  label,
  subtle,
  children,
}: {
  label?: string;
  subtle?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="relative pl-10 md:pl-14">
      <div className="absolute left-[10px] md:left-[14px] top-10">
        <div className="w-[10px] h-[10px] rounded-full bg-white/70 shadow-[0_0_16px_rgba(255,255,255,0.35)]" />
      </div>

      {(label || subtle) && (
        <div className="absolute left-0 top-6 w-10 md:w-14 flex flex-col items-center gap-1">
          {label && (
            <div className="font-display text-[10px] tracking-[0.45em] uppercase text-white/70">
              {label}
            </div>
          )}
          {subtle && (
            <div className="font-body text-[9px] tracking-[0.35em] uppercase text-white/35">
              {subtle}
            </div>
          )}
        </div>
      )}

      {children}
    </div>
  );
}

export default function App() {
  const [hasEntered, setHasEntered] = useState(false);
  const [modal, setModal] = useState<ModalState>(null);
  const [isHoveringCard, setIsHoveringCard] = useState(false);

  // (opcional) se quiser mostrar o nome da música no nav, mantenha:
  const [trackUI, setTrackUI] = useState(0);

  // --- Preload só capas
  const coverUrls = useMemo(
    () => [imgs.chegada, imgs.impacto[0], imgs.r2[0], imgs.equipe[0], Array.isArray(imgs.legado) ? imgs.legado[0] : imgs.legado],
    []
  );
  const preload = usePreloadImages(coverUrls, hasEntered);

  // -------------------------
  // Lenis
  // -------------------------
  const lenisRef = useRef<Lenis | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (!hasEntered) return;

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenisRef.current = lenis;

    const raf = (time: number) => {
      lenis.raf(time);
      rafRef.current = requestAnimationFrame(raf);
    };
    rafRef.current = requestAnimationFrame(raf);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [hasEntered]);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;

    if (modal) {
      lenis.stop();
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
      lenis.start();
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [modal]);

  // -------------------------
  // Cursor leve
  // -------------------------
  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);
  const [cursorEnabled, setCursorEnabled] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(pointer: fine)");
    const update = () => setCursorEnabled(mq.matches);
    update();
    mq.addEventListener?.("change", update);
    return () => mq.removeEventListener?.("change", update);
  }, []);

  useEffect(() => {
    if (!cursorEnabled) return;

    let raf = 0;
    let lx = -100;
    let ly = -100;

    const commit = () => {
      raf = 0;
      cursorX.set(lx);
      cursorY.set(ly);
    };

    const onMove = (e: MouseEvent) => {
      lx = e.clientX - 10;
      ly = e.clientY - 10;
      if (!raf) raf = requestAnimationFrame(commit);
    };

    const onLeave = () => {
      lx = -100;
      ly = -100;
      if (!raf) raf = requestAnimationFrame(commit);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mouseleave", onLeave);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseleave", onLeave);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [cursorEnabled, cursorX, cursorY]);

  // -------------------------
  // Música: Playlist + Ducking
  // -------------------------
  const [musicOn, setMusicOn] = useState(true);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeTimerRef = useRef<number | null>(null);
  const lastTargetRef = useRef<number | null>(null);

  const trackIdxRef = useRef<number>(0);
  const seekAppliedRef = useRef<boolean>(false);

  const absUrl = (u: string) => new URL(u, window.location.href).href;

  const clearFade = () => {
    if (fadeTimerRef.current) {
      window.clearInterval(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
  };

  const fadeTo = (target: number, ms: number) => {
    const a = audioRef.current;
    if (!a) return;

    clearFade();

    const fps = 30;
    const stepMs = 1000 / fps;
    const steps = Math.max(1, Math.round(ms / stepMs));
    const start = a.volume;
    const delta = (target - start) / steps;

    let i = 0;
    fadeTimerRef.current = window.setInterval(() => {
      i += 1;
      a.volume = Math.max(0, Math.min(1, start + delta * i));
      if (i >= steps) {
        a.volume = target;
        clearFade();
      }
    }, stepMs);
  };

  const getVolumeTarget = () => {
    if (!musicOn) return 0;
    if (modal) return DUCK_VOL;
    if (cursorEnabled && isHoveringCard) return HOVER_DUCK_VOL;
    return MUSIC_TARGET_VOL;
  };

  const applyVolumeTarget = (msDown = 220, msUp = 320) => {
    const a = audioRef.current;
    if (!a) return;

    const target = getVolumeTarget();
    if (lastTargetRef.current !== null && Math.abs(lastTargetRef.current - target) < 0.001) return;
    lastTargetRef.current = target;

    const goingDown = target < a.volume;
    fadeTo(target, goingDown ? msDown : msUp);
  };

  const setTrackSource = (index: number) => {
    const a = audioRef.current;
    if (!a) return;

    const safe = ((index % PLAYLIST.length) + PLAYLIST.length) % PLAYLIST.length;
    trackIdxRef.current = safe;
    setTrackUI(safe);

    const next = PLAYLIST[safe];
    const nextAbs = absUrl(next.url);

    // se já está com o mesmo src, não troca
    if (a.src && a.src === nextAbs) return;

    seekAppliedRef.current = false;
    a.src = nextAbs;
    a.load();
  };

  const applyStartOffsetOnce = () => {
    const a = audioRef.current;
    if (!a) return;
    if (seekAppliedRef.current) return;
    if (!Number.isFinite(a.duration) || a.duration <= 0) return;

    const { startAt } = PLAYLIST[trackIdxRef.current] ?? { startAt: 0 };
    const t = Math.min(startAt ?? 0, Math.max(0, a.duration - 0.25));
    a.currentTime = t;
    seekAppliedRef.current = true;
  };

  const ensureAudio = () => {
    if (audioRef.current) return audioRef.current;

    const a = new Audio();
    a.preload = "auto";
    a.loop = false; // ✅ important: playlist controla o loop
    a.volume = 0;

    a.addEventListener("error", () => {
      console.error("Audio error. src:", a.src, "code:", a.error?.code);
    });

    // ✅ quando uma faixa termina, troca pra próxima
    a.addEventListener("ended", async () => {
      if (!musicOn) return;

      // fade out curtinho, troca, toca, fade in
      lastTargetRef.current = null;
      fadeTo(0, 180);

      window.setTimeout(async () => {
        const nextIdx = (trackIdxRef.current + 1) % PLAYLIST.length;
        setTrackSource(nextIdx);

        // garante seek no metadata
        const onMeta = () => applyStartOffsetOnce();
        a.addEventListener("loadedmetadata", onMeta, { once: true });

        try {
          await a.play();
          applyStartOffsetOnce();
          applyVolumeTarget(900, 900);
        } catch (e) {
          console.warn("play() falhou ao avançar playlist:", e);
        }
      }, 190);
    });

    audioRef.current = a;

    // seta a faixa inicial
    setTrackSource(trackIdxRef.current);

    return a;
  };

  const startMusic = async () => {
    if (!musicOn) return;

    try {
      const a = ensureAudio();

      // se por algum motivo o src está vazio, re-seta
      if (!a.src) setTrackSource(trackIdxRef.current);

      // seek só quando metadata estiver pronto
      const onMeta = () => applyStartOffsetOnce();
      a.addEventListener("loadedmetadata", onMeta, { once: true });

      await a.play();

      // fallback se metadata já estava pronto
      applyStartOffsetOnce();

      lastTargetRef.current = null;
      applyVolumeTarget(900, 900);
    } catch (e) {
      console.warn("play() falhou:", e);
    }
  };

  const stopMusic = () => {
    const a = audioRef.current;
    if (!a) return;
    lastTargetRef.current = null;
    fadeTo(0, 260);
    window.setTimeout(() => a.pause(), 290);
  };

  // liga/desliga
  useEffect(() => {
    if (!hasEntered) return;
    if (musicOn) void startMusic();
    else stopMusic();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [musicOn, hasEntered]);

  // duck reagindo ao modal/hover
  useEffect(() => {
    if (!hasEntered) return;
    if (!musicOn) return;
    if (!audioRef.current) return;
    applyVolumeTarget(220, 320);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modal, isHoveringCard, cursorEnabled, hasEntered, musicOn]);

  useEffect(() => {
    return () => {
      clearFade();
      const a = audioRef.current;
      if (a) a.pause();
      audioRef.current = null;
    };
  }, []);

  // -------------------------
  // Capítulos (capas fora dos slides)
  // -------------------------
  const chapters = useMemo(() => {
    const impactoSlides = imgs.impacto.length > 1 ? imgs.impacto.slice(1) : imgs.impacto;
    const r2Slides = imgs.r2.length > 1 ? imgs.r2.slice(1) : imgs.r2;
    const equipeSlides = imgs.equipe.length > 1 ? imgs.equipe.slice(1) : imgs.equipe;
    const legadoSlides = Array.isArray(imgs.legado) && imgs.legado.length > 1 ? imgs.legado.slice(1) : (Array.isArray(imgs.legado) ? imgs.legado : [imgs.legado]);

    return [
      {
        label: "R1",
        subtle: "MAR 2024",
        chapter: "R1 — CHEGADA",
        stampLeft: "MAR–ABR 2024",
        stampRight: "HCFMUSP — SP",
        title: "A Chegada",
        subtitle: "A percepção do espaço",
        cover: imgs.chegada,
        modal: { type: "zoom" as const, content: { image: imgs.chegada, title: "A Chegada" } },
      },
      {
        label: "R1",
        subtle: "MAI 2024",
        chapter: "R1 — IMPACTO",
        stampLeft: "MAI–JUN 2024",
        stampRight: "Rotina / choque",
        title: "O Primeiro Impacto",
        subtitle: "Fragmentos iniciais",
        cover: imgs.impacto[0],
        modal: { type: "carousel" as const, content: { images: impactoSlides, title: "O Primeiro Impacto" } },
      },
      {
        label: "R2",
        subtle: "2025",
        chapter: "R2 — METAMORFOSE",
        stampLeft: "JAN–JUN 2025",
        stampRight: "Mais autonomia",
        title: "Virando R2",
        subtitle: "a metamorfose",
        cover: imgs.r2[0],
        modal: { type: "carousel" as const, content: { images: r2Slides, title: "Virando R2" } },
      },
      {
        label: "R2",
        subtle: "2025",
        chapter: "R2 — BASTIDORES",
        stampLeft: "JUL–DEZ 2025",
        stampRight: "Equipe / fluxo",
        title: "Bastidores",
        subtitle: "o invisível que sustenta",
        cover: imgs.equipe[0],
        modal: { type: "carousel" as const, content: { images: equipeSlides, title: "Bastidores" } },
      },
      {
        label: "R Rua",
        subtle: "2026",
        chapter: "R Rua — LEGADO",
        stampLeft: "JAN–FEV 2026",
        stampRight: "O que permanece",
        title: "O Legado",
        subtitle: "o que permanece",
        cover: Array.isArray(imgs.legado) ? imgs.legado[0] : imgs.legado,
        modal: { type: "carousel" as const, content: { images: legadoSlides, title: "O Legado" } },
      },
    ];
  }, []);

  return (
    <div
      className={`bg-[#050505] min-h-screen text-white relative selection:bg-fuchsia-500 selection:text-white ${!hasEntered ? "h-screen overflow-hidden" : ""
        }`}
    >
      <FilmOverlay />

      {cursorEnabled && (
        <motion.div
          className="fixed top-0 left-0 w-4 h-4 rounded-full pointer-events-none z-[999]"
          style={{ x: cursorX, y: cursorY, backgroundColor: "rgba(255,255,255,0.9)" }}
        />
      )}

      {/* CAPA */}
      <AnimatePresence>
        {!hasEntered && (
          <motion.div
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#050505] cursor-pointer overflow-hidden"
            onClick={async () => {
              window.scrollTo({ top: 0, left: 0, behavior: "auto" });
              await startMusic();
              setHasEntered(true);
            }}
            exit={{
              opacity: 0,
              scale: 1.08,
              filter: "blur(18px)",
              transition: { duration: 1.3, ease: "easeInOut" },
            }}
          >
            <motion.div
              className="smoke-layer pointer-events-none absolute inset-0"
              initial={{ opacity: 0.1 }}
              animate={{ opacity: 0.18 }}
              exit={{
                opacity: [0.28, 0.0],
                scale: [1, 1.25],
                filter: ["blur(0px)", "blur(30px)"],
                transition: { duration: 1.3, ease: "easeInOut" },
              }}
            />

            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="font-display text-[18vw] md:text-[14vw] leading-none tracking-tighter text-white/10 select-none">
                PHOTO
                <br />
                VOICER
              </div>
            </div>

            <h1 className="neon-motel font-display text-[18vw] md:text-[11vw] leading-none tracking-tight text-center select-none relative z-20">
              GUSTAVO
            </h1>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.55 }}
              transition={{ delay: 0.9, duration: 1 }}
              className="mt-8 font-body text-xs tracking-[0.5em] uppercase text-white animate-pulse relative z-20"
            >

            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Loader das capas */}
      {hasEntered && !preload.done && (
        <div className="fixed inset-0 z-[60] pointer-events-none flex items-end justify-center pb-10">
          <div className="px-4 py-2 rounded-full border border-white/10 bg-black/40 backdrop-blur-md">
            <div className="font-display text-[10px] tracking-[0.35em] uppercase text-white/70">
              carregando frames… {Math.round(preload.progress * 100)}%
            </div>
          </div>
        </div>
      )}

      {/* CONTEÚDO */}
      {hasEntered && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.9, delay: 0.15 }}>
          <nav className="fixed top-0 w-full p-8 flex justify-between items-center z-40 mix-blend-difference">
            <div className="font-display font-bold text-sm tracking-[0.3em] text-white uppercase">ReGISS</div>

            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={async () => {
                  setMusicOn((v) => !v);
                  if (!musicOn) await startMusic();
                }}
                className="font-display text-[10px] tracking-[0.35em] uppercase text-white/70 hover:text-white transition-colors"
                title="Música de fundo"
              >
                MÚSICA {musicOn ? "ON" : "OFF"}
              </button>

              {/* opcional: mostra a faixa atual */}
              <div className="hidden md:block font-display text-[10px] tracking-[0.25em] uppercase text-white/40">
                {PLAYLIST[trackUI]?.name ?? `Faixa ${trackUI + 1}`}
              </div>

              <div className="font-display text-[10px] tracking-widest text-white/60">2024 — 2026</div>
            </div>
          </nav>

          <div className="pt-40 pb-20">
            <Marquee />
          </div>

          <div className="min-h-[50vh] flex flex-col items-center justify-center text-center px-6 mb-20">
            <p className="font-body text-white/40 tracking-[0.3em] text-xs uppercase mb-6">A Narrativa Subjetiva</p>

            <motion.h2
              initial={{ color: "#333333", textShadow: "none", opacity: 0.25 }}
              whileInView={{
                color: "#e879f9",
                textShadow: "0 0 10px #d946ef, 0 0 30px #d946ef, 0 0 60px #c026d3",
                opacity: 1,
              }}
              viewport={{ once: true, margin: "-120px" }}
              transition={{ duration: 1.2 }}
              className="font-display text-4xl md:text-7xl tracking-widest uppercase leading-tight"
            >
              A Metamorfose
              <br />
              de um Residente
            </motion.h2>
          </div>

          <section className="relative px-4 md:px-12 max-w-[1200px] mx-auto pb-60 flex flex-col gap-20">
            <div className="pointer-events-none absolute left-[18px] md:left-[26px] top-0 bottom-0 w-px bg-white/10" />
            <div className="pointer-events-none absolute left-[18px] md:left-[26px] top-0 bottom-0 w-px bg-gradient-to-b from-white/0 via-white/10 to-white/0" />

            {chapters.map((c, idx) => (
              <TimelineBlock key={`${c.chapter}-${idx}`} label={c.label} subtle={c.subtle}>
                <div
                  className="w-full h-[60vh] md:h-[80vh] cursor-pointer"
                  onClick={() => setModal(c.modal)}
                  onPointerEnter={() => setIsHoveringCard(true)}
                  onPointerLeave={() => setIsHoveringCard(false)}
                  onFocus={() => setIsHoveringCard(true)}
                  onBlur={() => setIsHoveringCard(false)}
                  tabIndex={0}
                >
                  <DynamicReveal>
                    <BentoItem
                      title={c.title}
                      subtitle={c.subtitle}
                      img={c.cover}
                      colSpan=""
                      priority={idx === 0}
                      chapter={c.chapter}
                      stampLeft={c.stampLeft}
                      stampRight={c.stampRight}
                    />
                  </DynamicReveal>
                </div>
              </TimelineBlock>
            ))}
          </section>

          <AnimatePresence>
            {modal && <ModalController type={modal.type} content={modal.content} onClose={() => setModal(null)} />}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}
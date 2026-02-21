import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

export default function Marquee() {
  const container = useRef<HTMLDivElement | null>(null);
  const textRef = useRef<HTMLDivElement | null>(null);

  const text = "RESIDÊNCIA DE GESTÃO INTEGRADA DE SERVIÇOS DE SAÚDE 2024-2026";

  useGSAP(
    () => {
      if (!textRef.current) return;
      gsap.to(textRef.current, {
        xPercent: -50,
        ease: "none",
        duration: 25,
        repeat: -1,
      });
    },
    { scope: container }
  );

  return (
    <div
      ref={container}
      className="w-full overflow-hidden bg-white py-6 flex whitespace-nowrap -rotate-2 scale-110 my-40 mix-blend-difference z-40"
    >
      <div ref={textRef} className="flex gap-16 font-display text-black text-3xl md:text-5xl font-bold uppercase tracking-widest">
        <span>{text}</span><span>—</span><span>{text}</span><span>—</span><span>{text}</span>
      </div>
    </div>
  );
}
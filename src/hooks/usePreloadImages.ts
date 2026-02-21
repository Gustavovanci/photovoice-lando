import { useEffect, useMemo, useState } from "react";

type PreloadState = {
  done: boolean;
  progress: number; // 0..1
  loaded: number;
  total: number;
  failed: string[];
};

export function usePreloadImages(urls: string[], enabled: boolean): PreloadState {
  const list = useMemo(
    () => Array.from(new Set(urls.filter(Boolean))).filter((u) => typeof u === "string"),
    [urls]
  );

  const [state, setState] = useState<PreloadState>({
    done: list.length === 0,
    progress: list.length === 0 ? 1 : 0,
    loaded: 0,
    total: list.length,
    failed: [],
  });

  useEffect(() => {
    if (!enabled) return;

    const total = list.length;
    if (total === 0) {
      queueMicrotask(() => setState({ done: true, progress: 1, loaded: 0, total: 0, failed: [] }));
      return;
    }

    let cancelled = false;
    let loaded = 0;
    const failed: string[] = [];

    const tick = () => {
      if (cancelled) return;
      const progress = Math.min(1, loaded / total);
      setState({
        done: loaded >= total,
        progress,
        loaded,
        total,
        failed: [...failed],
      });
    };

    queueMicrotask(tick);

    const imgs: HTMLImageElement[] = [];

    for (const url of list) {
      const img = new Image();
      imgs.push(img);

      img.onload = () => {
        loaded += 1;
        tick();
      };
      img.onerror = () => {
        failed.push(url);
        loaded += 1;
        tick();
      };

      // força request
      img.decoding = "async";
      img.referrerPolicy = "no-referrer";
      img.src = url;
    }

    return () => {
      cancelled = true;
      // solta refs
      imgs.length = 0;
    };
  }, [enabled, list]);

  return state;
}
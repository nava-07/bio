"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from "react";
import { X, Check } from "lucide-react";
import type { Portfolio } from "@/lib/portfolio";

export type Appearance = Portfolio["background"];
const levels = [
  "Full Experience",
  "Balanced",
  "Low Performance",
  "Static Background",
  "Animation Off",
];
const storageKey = "bio.cosmos.quality";
function preference() {
  try {
    const saved = localStorage.getItem(storageKey);
    return saved && levels.includes(saved) ? saved : "";
  } catch {
    return "";
  }
}
function subscribe(update: () => void) {
  window.addEventListener("storage", update);
  return () => window.removeEventListener("storage", update);
}
type Props = {
  settings: Appearance;
  preview?: boolean;
  mini?: boolean;
  dialog?: React.RefObject<HTMLDialogElement | null>;
};

export default function Background3D({
  settings,
  preview = false,
  mini = false,
  dialog,
}: Props) {
  const host = useRef<HTMLDivElement>(null);
  const config = useRef(settings);
  const stored = useSyncExternalStore(subscribe, preference, () => "");
  const [choice, choose] = useState<string>();
  const [reduced, setReduced] = useState(true);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const requested =
    preview || mini ? settings.quality : (choice ?? stored) || settings.quality;
  const off = !settings.enabled || requested === levels[4];
  const animate = !off && !reduced && requested !== levels[3];
  useEffect(() => {
    config.current = settings;
  }, [settings]);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    const element = host.current;
    if (!element || !animate) return;
    let cancelled = false,
      dispose: (() => void) | undefined;
    let cancelIdle: () => void;
    const afterPaint = (task: () => void) => {
      if (typeof window.requestIdleCallback === "function") {
        const id = window.requestIdleCallback(task, { timeout: 800 });
        cancelIdle = () => window.cancelIdleCallback(id);
      } else {
        const id = window.setTimeout(task, 32);
        cancelIdle = () => clearTimeout(id);
      }
    };
    const start = async () => {
      try {
        const { mountCosmos } = await import("./cosmos");
        if (cancelled) return;
        // Give input and painting a turn between parsing Three and starting the GPU.
        afterPaint(() => {
          if (cancelled) return;
          try {
            dispose = mountCosmos(
              element,
              () => config.current,
              requested,
              mini,
              (active) => {
                if (!cancelled) {
                  setReady(active);
                  setFailed(!active);
                }
              },
            );
          } catch {
            setFailed(true);
            setReady(false);
          }
        });
      } catch {
        if (!cancelled) {
          setFailed(true);
          setReady(false);
        }
      }
    };
    afterPaint(start);
    return () => {
      cancelled = true;
      cancelIdle();
      dispose?.();
      setReady(false);
    };
  }, [animate, requested, mini]);
  function select(value: string) {
    choose(value);
    try {
      if (value) localStorage.setItem(storageKey, value);
      else localStorage.removeItem(storageKey);
    } catch {}
  }
  const vars = {
    "--space": settings.primaryColor,
    "--starlight": settings.accentColor,
    "--mist": settings.nebulaOpacity / 100,
    "--shine": settings.starBrightness / 100,
    "--spacing": `${900 / Math.sqrt(settings.starDensity / 100)}px`,
  } as CSSProperties;
  return (
    <>
      {!off && (
        <div
          className={`cosmos${mini ? " compact" : ""}`}
          aria-hidden="true"
          ref={host}
          style={vars}
          data-live={ready && animate}
          data-sphere={settings.sphere}
        >
          <div className="mist" />
          <div className="starmap" />
          <div className="horizon" />
          {mini && settings.sphere && <div className="mini-orbit" />}
        </div>
      )}
      {dialog && !mini && !preview && settings.enabled && (
          <dialog
            ref={dialog}
            className="sky-menu"
            aria-label="Background settings"
          >
            <div className="dialoghead">
              <h3>Background</h3>
              <button
                aria-label="Close settings"
                onClick={() => dialog.current?.close()}
              >
                <X />
              </button>
            </div>
            {levels.map((level) => (
              <button
                className="sky-option"
                key={level}
                aria-pressed={requested === level}
                onClick={() => select(level)}
              >
                {level}
                {requested === level && <Check />}
              </button>
            ))}
            <p role="status">
              {reduced && !off
                ? "Reduced motion is on. The sky stays still."
                : failed && animate
                  ? "WebGL unavailable. Showing the static sky."
                  : "Saved on this device."}
            </p>
            <button className="textlink" onClick={() => select("")}>
              Use site default
            </button>
          </dialog>
      )}
    </>
  );
}

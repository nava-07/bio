"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Menu, X } from "lucide-react";

export default function ModuleNav({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const id = useId();
  const [compact, setCompact] = useState(true);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const box = root.current!;
    const nav = box.querySelector("nav")!;
    function measure() {
      // Measure the real links at their natural width, even while the menu is closed.
      box.dataset.measure = "";
      const fits = nav.scrollWidth <= box.clientWidth;
      delete box.dataset.measure;
      setCompact(!fits);
      if (fits) setOpen(false);
    }
    const resize = new ResizeObserver(measure);
    resize.observe(box.parentElement!);
    resize.observe(box);
    document.fonts.addEventListener("loadingdone", measure);
    return () => {
      resize.disconnect();
      document.fonts.removeEventListener("loadingdone", measure);
    };
  }, []);
  useEffect(() => {
    if (!open) return;
    function outside(e: PointerEvent) {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  return (
    <div
      ref={root}
      className="module-nav"
      data-compact={compact}
      data-open={open}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          setOpen(false);
          toggle.current?.focus();
        }
      }}
    >
      {compact && (
        <button
          ref={toggle}
          className="menu-trigger"
          aria-label={label + " menu"}
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      )}
      <nav
        id={id}
        aria-label={label}
        onClick={(e) => {
          if ((e.target as Element).closest("a,button")) setOpen(false);
        }}
      >
        {children}
      </nav>
    </div>
  );
}

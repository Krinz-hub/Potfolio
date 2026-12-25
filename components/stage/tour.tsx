"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import { X } from "lucide-react";
import { connectTimeline } from "./timeline";
import { ProfileOrbit, OrbitContext } from "./orbits";
import { Navigation } from "../navigation";

const stops = [
  ["top", "Intro"],
  ["log", "Log"],
  ["projects", "Projects"],
  ["videos", "Videos"],
  ["gallery", "Gallery"],
  ["play", "Play"],
  ["contact", "Contact"],
];

function Room() {
  return (
    <svg
      className="room"
      viewBox="0 0 1200 720"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <g fill="none" stroke="currentColor" strokeWidth="1">
        {Array.from({ length: 9 }, (_, i) => {
          const scale = 1 / (1 - i * 0.074);
          return (
            <rect
              key={i}
              x={600 - 272 * scale}
              y={360 - 211 * scale}
              width={544 * scale}
              height={422 * scale}
            />
          );
        })}
        {[-2, -1, 0, 1, 2].map((i) => (
          <g key={i}>
            <path
              d={`M${600 + i * 90.67} 149v422 M${600 + i * 90.67} 149L${600 + i * 272} -273 M${600 + i * 90.67} 571L${600 + i * 272} 993`}
            />
            <path
              d={`M328 ${360 + i * 84.4}h544 M328 ${360 + i * 84.4}L-216 ${360 + i * 253.2} M872 ${360 + i * 84.4}L1416 ${360 + i * 253.2}`}
            />
          </g>
        ))}
        <path d="M328 149L-216 -273M328 571L-216 993M872 149L1416 -273M872 571L1416 993" />
      </g>
    </svg>
  );
}

export function Collection({
  label,
  children,
  open,
  onClose,
}: {
  label: string;
  open?: boolean;
  onClose?: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (open) {
      ref.current?.showModal();
      ref.current?.scrollTo(0, 0);
    }
  }, [open]);
  return (
    <>
      <button className="action" onClick={() => ref.current?.showModal()}>
        {label} <span aria-hidden="true">↗</span>
      </button>
      <dialog
        ref={ref}
        onClose={onClose}
        className="collection"
        aria-label={label}
      >
        <button
          className="close"
          aria-label="Close"
          onClick={() => ref.current?.close()}
        >
          <X />
        </button>
        <div className="wrap">{children}</div>
      </dialog>
    </>
  );
}

export function Tour({
  children,
  hasGallery,
}: {
  children: ReactNode;
  hasGallery: boolean;
}) {
  const chapters = stops.filter(([id]) => hasGallery || id !== "gallery");
  const [active, setActive] = useState(0);
  const [layer, setLayer] = useState<HTMLDivElement | null>(null);
  const id = chapters[active][0];
  const rig = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const fallback = useRef<HTMLImageElement>(null);
  const timeline = useRef<HTMLInputElement>(null);
  const wave = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const stage = rig.current!,
      webgl = canvas.current!,
      photo = fallback.current!;
    const ids = stops
      .map(([id]) => id)
      .filter((id) => hasGallery || id !== "gallery");
    const sections = ids.map((id) => document.getElementById(id)!);
    const disconnect = connectTimeline(
      sections,
      timeline.current!,
      stage,
      wave.current!,
      setActive,
    );
    let dead = false,
      stop: (() => void) | undefined;
    Promise.all([import("./scene"), photo.decode()])
      .then(([{ createStage }]) => {
        if (!dead) stop = createStage(webgl, stage, photo, ids);
      })
      .catch(() => {
        stage.dataset.fallback = "true";
      });
    function lost() {
      stop?.();
      stop = undefined;
      stage.dataset.fallback = "true";
    }
    webgl.addEventListener("webglcontextlost", lost);
    return () => {
      dead = true;
      disconnect();
      stop?.();
      webgl.removeEventListener("webglcontextlost", lost);
    };
  }, [hasGallery]);
  return (
    <div className="tour" data-stop={chapters[active]?.[0]}>
      <Navigation hasGallery={hasGallery} />
      <div className="stage" aria-hidden="true">
        <Room />
        <canvas ref={canvas} />
        <div ref={rig} className="rig">
          <Image
            ref={fallback}
            alt=""
            src="/images/dev-kansakar.png"
            width={800}
            height={800}
            priority
          />
          <b>{active === 0 ? "DEV KANSAKAR" : chapters[active]?.[1]}</b>
        </div>
      </div>
      <div
        className="skill-orbit"
        ref={setLayer}
        role="group"
        aria-label={chapters[active][1] + " shortcuts"}
      />
      <OrbitContext.Provider value={{ id, layer }}>
        <ProfileOrbit />
        <main>{children}</main>
      </OrbitContext.Provider>
      {active === 0 && (
        <a href="#log" className="scroll-hint" aria-label="Scroll down to Log">
          <i aria-hidden="true" />
          Scroll down
        </a>
      )}
      <canvas ref={wave} className="dot-wave" hidden aria-hidden="true" />
      <nav className="timeline" aria-label="Portfolio timeline">
        <input
          ref={timeline}
          aria-label="Scrub through portfolio"
          type="range"
          min={0}
          max={chapters.length - 1}
          defaultValue={0}
          step="any"
          aria-valuetext={chapters[active]?.[1]}
        />
        <div>
          {chapters.map(([id, title], i) => (
            <a
              key={id}
              style={{ left: (100 * i) / (chapters.length - 1) + "%" }}
              href={"#" + id}
              aria-current={i === active ? "step" : undefined}
            >
              <span>
                {i === 0
                  ? "Hi"
                  : i === chapters.length - 1
                    ? "Now"
                    : String(i).padStart(2, "0")}
              </span>
              {title}
            </a>
          ))}
        </div>
      </nav>
    </div>
  );
}

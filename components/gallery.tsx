"use client";
import { Orbit } from "./stage/orbits";

import { useSwipe } from "./use-swipe";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  Maximize2,
  X,
  ImageIcon,
  Film,
  Download,
} from "lucide-react";
import {
  useRef,
  useState,
  type KeyboardEvent,
  type SyntheticEvent,
} from "react";
import type { Print } from "@/lib/gallery";

const number = (index: number) => String(index + 1).padStart(2, "0");

// Retry an interrupted transfer once, including a failed lazy load before hydration.
function retryImage(event: SyntheticEvent<HTMLImageElement>) {
  const image = event.currentTarget;
  if (image.dataset.retried) return;
  image.dataset.retried = "true";
  window.setTimeout(() => {
    if (image.isConnected && image.naturalWidth === 0) image.src = image.src;
  }, 300);
}

export function Gallery({ prints }: { prints: Print[] }) {
  const count = prints.length;
  const [index, setIndex] = useState(Math.min(2, Math.floor((count - 1) / 2)));
  const [viewing, setViewing] = useState(false);
  const viewer = useRef<HTMLDialogElement>(null);
  const active = useRef<HTMLButtonElement>(null);
  function enlarge() {
    setViewing(true);
    viewer.current?.showModal();
  }
  const previous = prints[(index + count - 1) % count];
  const current = prints[index];
  const shift = (step: number) => setIndex((i) => (i + step + count) % count);
  function key(e: KeyboardEvent) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    shift(e.key === "ArrowLeft" ? -1 : 1);
    if (e.target === active.current)
      requestAnimationFrame(() =>
        active.current?.focus({ preventScroll: true }),
      );
  }
  const { swipe, swiped } = useSwipe(shift);
  const controls = count > 1 && (
    <>
      <button aria-label="Previous image" onClick={() => shift(-1)}>
        <ArrowLeft />
      </button>
      <button aria-label="Next image" onClick={() => shift(1)}>
        <ArrowRight />
      </button>
    </>
  );
  return (
    <section
      className="section"
      id="prints"
      aria-label="Gallery"
      onKeyDown={key}
    >
      <Orbit
        id="gallery"
        items={[
          {
            text: current.caption,
            icon: ImageIcon,
            hint: "Enlarge photo",
            run: enlarge,
          },
          ...(count > 1
            ? [
                {
                  text: number(index) + " / " + number(count - 1),
                  icon: Film,
                  hint: "Next photo",
                  run: () => shift(1),
                },
              ]
            : []),
          {
            text: current.src.split(".").pop()?.toUpperCase() || "Photo",
            icon: Download,
            hint: "Download photo",
            href: current.src,
            download: true,
          },
          ...(count > 1
            ? [
                {
                  text: previous.caption,
                  icon: ImageIcon,
                  hint: "Previous photo",
                  run: () => shift(-1),
                },
              ]
            : []),
        ]}
      />
      <div className="heading">
        <h2>Gallery</h2>
        <div className="reel-nav">
          <span aria-live="polite">
            {number(index)} / {number(count - 1)}
          </span>
          {controls}
        </div>
      </div>
      <div className="fan" {...swipe}>
        {prints.map(({ src, caption }, i) => {
          let slot = (i - index + count) % count;
          if (slot > count / 2) slot -= count;
          if (Math.abs(slot) > 2) return null;
          const center = slot === 0;
          return (
            <button
              key={src}
              data-slot={slot}
              className="print"
              ref={center ? active : null}
              aria-label={(center ? "Enlarge " : "Select ") + caption}
              aria-haspopup={center ? "dialog" : undefined}
              tabIndex={center ? 0 : -1}
              onClick={(e) => {
                if (swiped.current && e.detail) return;
                if (!center) {
                  setIndex(i);
                  return;
                }
                enlarge();
              }}
            >
              <Image
                src={src}
                alt=""
                width={640}
                height={640}
                draggable={false}
                onError={retryImage}
                unoptimized
              />
              <span>{caption}</span>
              {center && <Maximize2 />}
            </button>
          );
        })}
      </div>
      <dialog
        className="viewer"
        ref={viewer}
        aria-label="Full size gallery"
        onClose={() => {
          setViewing(false);
          active.current?.focus({ preventScroll: true });
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) viewer.current?.close();
        }}
      >
        <div className="reel-nav">
          <span aria-live="polite">{current.caption}</span>
          {controls}
          <button
            aria-label="Close gallery"
            onClick={() => viewer.current?.close()}
          >
            <X />
          </button>
        </div>
        {viewing && (
          <Image
            key={current.src}
            src={current.src}
            alt={current.caption}
            width={1200}
            height={1200}
            loading="eager"
            unoptimized
            draggable={false}
            onError={retryImage}
            {...swipe}
          />
        )}
      </dialog>
    </section>
  );
}

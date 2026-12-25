"use client";

import { Orbit } from "./stage/orbits";
import { bestScore } from "./device/rocket";
import { Gamepad2, Rocket, Trophy, Zap, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { motionReduced, watchMotion } from "./motion";
import { Arcade } from "./device/arcade";
import type { createDevice } from "./device/model";

export function Console() {
  const [playing, setPlaying] = useState(false);
  const info = useRef<HTMLDialogElement>(null);
  const [tip, setTip] = useState({ title: "", body: "" });
  function explain(title: string, body: string) {
    setTip({ title, body });
    info.current?.showModal();
  }
  const playKey = useRef<HTMLButtonElement>(null);
  const buildTarget = useRef<HTMLSpanElement>(null);
  const playTarget = useRef<HTMLSpanElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const device = useRef<ReturnType<typeof createDevice> | null>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => {
    device.current?.setPlaying(playing);
  }, [playing]);
  useEffect(() => {
    const element = canvas.current!;
    let disposed = false;
    function stop() {
      device.current?.dispose();
      device.current = null;
      delete element.dataset.ready;
    }
    async function sync() {
      if (motionReduced()) {
        stop();
        return;
      }
      try {
        const { createDevice } = await import("./device/model");
        if (!disposed && !motionReduced() && !device.current)
          device.current = createDevice(
            element,
            buildTarget.current!,
            playTarget.current!,
          );
      } catch {
        stop();
      }
    }
    sync();
    element.addEventListener("webglcontextlost", stop);
    const unwatch = watchMotion(sync);
    return () => {
      disposed = true;
      window.clearTimeout(timer.current);
      element.removeEventListener("webglcontextlost", stop);
      unwatch();
      stop();
    };
  }, []);

  const clear = () => device.current?.select(null);
  function build(event: MouseEvent<HTMLAnchorElement>) {
    if (
      !device.current ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    event.preventDefault();
    device.current.activate("projects");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      clear();
      if (window.location.hash === "#projects")
        document.getElementById("projects")?.scrollIntoView();
      else window.location.hash = "projects";
    }, 345);
  }
  function play() {
    window.clearTimeout(timer.current);
    device.current?.activate("game");
    timer.current = window.setTimeout(
      () => setPlaying(true),
      device.current ? 215 : 0,
    );
  }
  return (
    <div
      className="hero"
      onPointerMove={(e) => {
        if (
          playing ||
          e.pointerType !== "mouse" ||
          !e.currentTarget.contains(e.target as Node)
        )
          return;
        const r = e.currentTarget.getBoundingClientRect();
        device.current?.point(
          ((e.clientX - r.left) / r.width) * 2 - 1,
          ((e.clientY - r.top) / r.height) * 2 - 1,
        );
      }}
      onPointerLeave={() => device.current?.point(0, 0)}
    >
      <Orbit
        id="play"
        items={[
          { text: "Launch", icon: Rocket, hint: "Play Rocket Rush", run: play },
          {
            text: "Controls",
            icon: Gamepad2,
            hint: "How to play",
            run: () =>
              explain(
                "Controls",
                "Steer with A and D or the arrow keys. Hold Space to fire. On a touchscreen, drag the ship to steer and shoot. Press P to pause.",
              ),
          },
          {
            text: "Best",
            icon: Trophy,
            hint: "Your high score",
            run: () =>
              explain(
                "Best score",
                bestScore() +
                  " points on this device. You have three lives each run.",
              ),
          },
          {
            text: "Points",
            icon: Zap,
            hint: "Scoring guide",
            run: () =>
              explain(
                "Scoring",
                "Destroy a blue rock for 10 points or dodge it for 1. Fireballs are indestructible. Dodge one for 5 points.",
              ),
          },
        ]}
      />
      <dialog
        className="orbit-card"
        ref={info}
        aria-label={tip.title}
        onClick={(e) => {
          if (e.target === e.currentTarget) info.current?.close();
        }}
      >
        <article>
          <button
            aria-label="Close guide"
            onClick={() => info.current?.close()}
          >
            <X />
          </button>
          <small>Rocket Rush</small>
          <h2>{tip.title}</h2>
          <p>{tip.body}</p>
          <button
            className="action"
            onClick={() => {
              info.current?.close();
              play();
            }}
          >
            Launch <Rocket />
          </button>
        </article>
      </dialog>
      <div className="console">
        <div className="shadow" />
        <canvas ref={canvas} aria-hidden="true" />
        <Image
          alt=""
          className="poster"
          width="1400"
          height="1400"
          src="/images/device.webp"
          decoding="sync"
          fetchPriority="high"
          loading="eager"
        />
        <a
          aria-label="Build — view projects"
          className="key build"
          href="#projects"
          onPointerEnter={() => device.current?.select("projects")}
          onPointerLeave={clear}
          onFocus={() => device.current?.select("projects")}
          onBlur={clear}
          onClick={build}
        >
          <span ref={buildTarget} className="hit" />
        </a>
        <button
          type="button"
          ref={playKey}
          aria-label="Play Rocket Rush"
          aria-haspopup="dialog"
          className="key play"
          onPointerEnter={() => device.current?.select("game")}
          onPointerLeave={clear}
          onFocus={() => device.current?.select("game")}
          onBlur={clear}
          onClick={play}
        >
          <span ref={playTarget} className="hit" />
        </button>
      </div>
      {playing && (
        <Arcade
          onExit={() => {
            setPlaying(false);
            playKey.current?.focus({ preventScroll: true });
          }}
        />
      )}
    </div>
  );
}

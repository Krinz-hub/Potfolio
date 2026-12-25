"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { ArrowLeft, ArrowRight, Pause, Play, X } from "lucide-react";
import { createGame, type Phase, type Control } from "./rocket";
import "./arcade.css";

const bindings: Record<string, Control> = {
  ArrowLeft: "left",
  KeyA: "left",
  ArrowRight: "right",
  KeyD: "right",
  Space: "fire",
};

export function Arcade({ onExit }: { onExit: () => void }) {
  const modal = useRef<HTMLDialogElement>(null);
  const display = useRef<HTMLCanvasElement>(null);
  const game = useRef<ReturnType<typeof createGame> | null>(null);
  const [phase, setPhase] = useState<Phase>("ready");
  const [score, setScore] = useState(0);
  const [held, setHeld] = useState<Control[]>([]);

  useEffect(() => {
    const dialog = modal.current!;
    const screen = display.current!;
    const instance = createGame(screen, (state, points) => {
      setPhase(state);
      setScore(points);
      setHeld([]);
    });
    game.current = instance;
    const consoleBounds = dialog.parentElement
      ?.querySelector(".console")
      ?.getBoundingClientRect();
    if (consoleBounds) {
      dialog.style.setProperty(
        "--launch-x",
        consoleBounds.left +
          consoleBounds.width / 2 -
          window.innerWidth / 2 +
          "px",
      );
      dialog.style.setProperty(
        "--launch-y",
        consoleBounds.top +
          consoleBounds.height / 2 -
          window.innerHeight / 2 +
          "px",
      );
    }
    dialog.showModal();
    screen.focus({ preventScroll: true });
    function down(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.code === "KeyP") {
        e.preventDefault();
        if (!e.repeat) instance.toggle();
        return;
      }
      const control = bindings[e.code];
      if (!control) return;
      if (
        e.code === "Space" &&
        e.target instanceof HTMLButtonElement &&
        e.target.matches(":focus-visible")
      )
        return;
      e.preventDefault();
      if (e.repeat) return;
      instance.press(control);
      setHeld((prev) => [...prev, control]);
    }
    function up(e: KeyboardEvent) {
      const control = bindings[e.code];
      if (!control) return;
      instance.release(control);
      setHeld((prev) => prev.filter((k) => k !== control));
    }
    function visibility() {
      if (document.hidden) instance.pause();
    }
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", instance.pause);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", instance.pause);
      document.removeEventListener("visibilitychange", visibility);
      instance.dispose();
      game.current = null;
      dialog.close();
    };
  }, []);

  function exit() {
    modal.current?.close();
    onExit();
  }

  function steer(e: PointerEvent<HTMLCanvasElement>) {
    const bounds = e.currentTarget.getBoundingClientRect();
    game.current?.steer((e.clientX - bounds.left) / bounds.width);
  }
  const controls = {
    onPointerDown(e: PointerEvent<HTMLButtonElement>) {
      const key = e.currentTarget.value as Control;
      if (e.button !== 0) return;
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      if (phase === "paused" && key === "fire") {
        game.current?.toggle();
        return;
      }
      game.current?.press(key);
    },
    onLostPointerCapture(e: PointerEvent<HTMLButtonElement>) {
      game.current?.release(e.currentTarget.value as Control);
    },
    onClick(e: React.MouseEvent<HTMLButtonElement>) {
      // Enter and assistive technology dispatch a click without a pointer.
      if (e.detail !== 0) return;
      const key = e.currentTarget.value as Control;
      if (phase === "paused" && key === "fire") {
        game.current?.toggle();
        return;
      }
      const instance = game.current;
      instance?.press(key);
      window.setTimeout(() => instance?.release(key), 120);
    },
  };

  return (
    <dialog
      ref={modal}
      className="arcade"
      aria-label="Rocket Rush"
      onCancel={(e) => {
        e.preventDefault();
        exit();
      }}
      onClick={(e) => {
        if (e.target === modal.current) exit();
      }}
    >
      <div className="cabinet">
        <div className="arcade-top">
          <span className="brand">DK</span>
          <span className="indicator" />
          <span className="mode">Rocket Rush</span>
          <button
            type="button"
            aria-label={phase === "paused" ? "Resume game" : "Pause game"}
            disabled={phase === "ready" || phase === "over"}
            onClick={() => {
              game.current?.toggle();
              display.current?.focus();
            }}
          >
            {phase === "paused" ? <Play /> : <Pause />}
          </button>
          <button type="button" aria-label="Exit game" onClick={exit}>
            <X />
          </button>
        </div>
        <div className="monitor">
          <canvas
            width="360"
            height="210"
            ref={display}
            tabIndex={0}
            aria-label="Rocket Rush. Shoot rocks and dodge fireballs. Use left and right arrows to steer, Space to fire, P to pause, Escape to exit. Or drag to steer and fire."
            onPointerDown={(e) => {
              if (e.button !== 0) return;
              if (phase === "paused") {
                game.current?.toggle();
                return;
              }
              e.currentTarget.setPointerCapture(e.pointerId);
              game.current?.press("fire");
              steer(e);
            }}
            onPointerMove={(e) => {
              if (e.currentTarget.hasPointerCapture(e.pointerId)) steer(e);
            }}
            onLostPointerCapture={() => {
              game.current?.release("fire");
              game.current?.steer(null);
            }}
          />
        </div>
        <div className="game-keys">
          <button
            aria-label="Move left"
            value="left"
            data-held={held.includes("left")}
            {...controls}
          >
            <ArrowLeft />
          </button>
          <button
            aria-label="Move right"
            value="right"
            data-held={held.includes("right")}
            {...controls}
          >
            <ArrowRight />
          </button>
          <div aria-hidden="true" className="vents">
            <i />
            <i />
            <i />
          </div>
          <button
            className="fire"
            value="fire"
            data-held={held.includes("fire")}
            {...controls}
          >
            {phase === "paused"
              ? "Resume"
              : phase === "over"
                ? "Retry"
                : "Fire"}
          </button>
        </div>
        <div className="instructions">
          <span>← → Move · Space Fire · P Pause · Esc Exit</span>
          <span>Drag on the screen to move and fire</span>
        </div>
        <span aria-live="polite" className="game-status">
          {phase === "over" ? "Game over. Score " + score : phase}
        </span>
      </div>
    </dialog>
  );
}

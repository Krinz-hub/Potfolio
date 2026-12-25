"use client";

import { useSyncExternalStore } from "react";
import { motionReduced, watchMotion } from "./motion";
import { Moon, Sun, Download, CirclePause, CirclePlay } from "lucide-react";
import { profile } from "@/data/profile";

function changeTheme() {
  const root = document.documentElement;
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  try {
    localStorage.setItem("dk-theme", next);
  } catch {}
}

function MotionButton() {
  const paused = useSyncExternalStore(watchMotion, motionReduced, () => false);
  const text = paused ? "Enable animations" : "Pause animations";
  return (
    <button
      type="button"
      className="motion"
      title={text}
      aria-label={text}
      onClick={() => {
        const next = paused ? "on" : "off";
        document.documentElement.dataset.motion = next;
        try {
          localStorage.setItem("dk-motion", next);
        } catch {}
        document.dispatchEvent(new Event("dk-motion"));
      }}
    >
      {paused ? <CirclePlay /> : <CirclePause />}
    </button>
  );
}

export function Navigation({ hasGallery }: { hasGallery: boolean }) {
  const { email, social } = profile;
  return (
    <header>
      <a className="mark" href="#top">
        {profile.name}
      </a>
      <nav aria-label="Links">
        {hasGallery && <a href="#gallery">Gallery</a>}
        <a className="desktop" href={"mailto:" + email}>
          Email
        </a>
        <a className="desktop" href={social.github}>
          GitHub
        </a>
        <a className="desktop" href={social.linkedin}>
          LinkedIn
        </a>
        <a
          className="download"
          href="/Dev-Kansakar-Resume.pdf"
          download="Dev-Kansakar-Resume.pdf"
          aria-label="Download résumé (PDF)"
        >
          Résumé <Download />
        </a>
        <MotionButton />
        <button
          className="theme"
          aria-label="Switch between light and dark themes"
          onClick={changeTheme}
        >
          <Sun />
          <Moon />
        </button>
      </nav>
    </header>
  );
}

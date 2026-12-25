"use client";
import { Orbit, videoTokens } from "./stage/orbits";

import { useState, type MouseEvent } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, ArrowUpRight, Play } from "lucide-react";
import type { Video } from "@/data/videos";
import { profile } from "@/data/profile";
import { useSwipe } from "./use-swipe";

function tilt(e: MouseEvent<HTMLAnchorElement>) {
  const a = e.currentTarget,
    r = a.getBoundingClientRect();
  const x = (e.clientX - r.x) / r.width,
    y = (e.clientY - r.y) / r.height;
  a.style.setProperty("--tilt-x", (0.5 - y) * 6 + "deg");
  a.style.setProperty("--tilt-y", (x - 0.5) * 8 + "deg");
}

export function Videos({ videos }: { videos: Video[] }) {
  const pages = Math.ceil(videos.length / 3);
  const [page, setPage] = useState(0);
  const shift = (step: number) => setPage((i) => (i + step + pages) % pages);
  const { swipe, swiped } = useSwipe(shift);
  const picks = videos.slice(page * 3, page * 3 + 3);

  const tall = picks.filter((item) => item.short).length;
  return (
    <section
      id="video-wall"
      className="section"
      onKeyDown={(e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        e.preventDefault();
        shift(e.key === "ArrowRight" ? 1 : -1);
        if (
          e.target instanceof HTMLAnchorElement &&
          e.target.closest(".tiles")
        ) {
          const section = e.currentTarget;
          requestAnimationFrame(() =>
            section
              .querySelector<HTMLAnchorElement>(".tiles a")
              ?.focus({ preventScroll: true }),
          );
        }
      }}
    >
      <Orbit
        id="videos"
        items={videoTokens(picks, page, pages, () => shift(1))}
      />
      <div className="heading">
        <h2>Videos</h2>
        <div className="reel-nav">
          <a
            href={profile.social.youtube}
            target="_blank"
            rel="noopener noreferrer"
          >
            YouTube <ArrowUpRight />
          </a>
          {pages > 1 && (
            <>
              <button aria-label="Previous videos" onClick={() => shift(-1)}>
                <ArrowLeft />
              </button>
              <button aria-label="Next videos" onClick={() => shift(1)}>
                <ArrowRight />
              </button>
            </>
          )}
        </div>
      </div>
      <div className="video-stage">
        <ul
          key={page}
          className="tiles"
          data-count={picks.length}
          data-tall={tall}
          aria-label="YouTube uploads"
          {...swipe}
        >
          {picks.map((video) => (
            <li key={video.id} className={video.short ? "vertical" : "wide"}>
              <a
                href={"https://www.youtube.com/watch?v=" + video.id}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={video.title + " — open on YouTube"}
                onMouseMove={tilt}
                onClick={(e) => {
                  if (swiped.current && e.detail) e.preventDefault();
                }}
              >
                <Image
                  width={1280}
                  height={720}
                  alt={video.title}
                  draggable={false}
                  src={
                    "https://i.ytimg.com/vi/" + video.id + "/maxresdefault.jpg"
                  }
                  onError={(e) => {
                    if (e.currentTarget.src.includes("maxresdefault"))
                      e.currentTarget.src =
                        "https://i.ytimg.com/vi/" + video.id + "/hqdefault.jpg";
                  }}
                />
                <span aria-hidden="true">
                  <Play fill="currentColor" />
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
      {pages > 1 && (
        <div className="channel-dots" aria-label="Video pages">
          {Array.from({ length: pages }, (_, i) => (
            <button
              key={i}
              aria-label={"Video page " + (i + 1)}
              aria-current={i === page ? "page" : undefined}
              onClick={() => setPage(i)}
            />
          ))}
        </div>
      )}
    </section>
  );
}

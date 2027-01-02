"use client";

import React, { useEffect, useRef, useState } from "react";
import { Cormorant_Garamond, Cormorant_Unicase } from "next/font/google";
import "./timeline.css";

const cormorantGaramond = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-cg",
  display: "swap",
});

const cormorantUnicase = Cormorant_Unicase({
  subsets: ["latin"],
  weight: ["700"],
  variable: "--font-cu",
  display: "swap",
});

type EventItem = [time: string, name: string, description: string, venue: string];

const EVENTS: Record<string, EventItem[]> = {
  "Day I": [
    ["09:00 AM", "Registration", "Collect your kit and meet your team.", "Main Foyer"],
    ["10:30 AM", "Opening Ceremony", "Lamp lighting and theme reveal.", "Auditorium"],
    ["12:00 PM", "Hacking Begins", "The clock starts. Build your idea.", "Computer Lab"],
    ["07:00 PM", "Cultural Night", "Yakshagana and music.", "Open Stage"],
  ],
  "Day II": [
    ["08:00 AM", "Morning Check-in", "Breakfast and progress updates.", "Food Court"],
    ["11:00 AM", "Mentor Rounds", "Get feedback from mentors.", "Computer Lab"],
    ["03:00 PM", "Design Workshop", "Make your project easy to use.", "Seminar Hall"],
    ["09:00 PM", "Midnight Challenge", "A short puzzle with a small prize.", "Main Foyer"],
  ],
  "Day III": [
    ["09:00 AM", "Code Freeze", "Submit your project.", "Computer Lab"],
    ["10:30 AM", "Demo Round", "Show your work to the judges.", "Seminar Hall"],
    ["02:00 PM", "Final Pitches", "Top teams present on stage.", "Auditorium"],
    ["04:30 PM", "Prize Ceremony", "Winners and closing words.", "Auditorium"],
  ],
};

const HIGHLIGHT_NAMES = ["Opening Ceremony", "Hacking Begins", "Prize Ceremony"];
const DAY_KEYS = Object.keys(EVENTS);

export default function TimelinePage() {
  const [opened, setOpened] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [activeDay, setActiveDay] = useState(0);

  const stageRef = useRef<HTMLDivElement>(null);
  const viewBtnRef = useRef<HTMLButtonElement>(null);
  const daysNavRef = useRef<HTMLDivElement>(null);

  const highlights = HIGHLIGHT_NAMES.map((name) => {
    for (const [day, list] of Object.entries(EVENTS)) {
      const found = list.find((item) => item[1] === name);
      if (found) {
        return { day, item: found };
      }
    }
    return null;
  }).filter((x): x is { day: string; item: EventItem } => x !== null);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const imgs = Array.from(stage.querySelectorAll("img"));
    let cancelled = false;
    let timerId: ReturnType<typeof setTimeout> | undefined;

    Promise.all(imgs.map((img) => img.decode().catch(() => {}))).then(() => {
      if (cancelled) return;
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      timerId = setTimeout(() => {
        if (!cancelled) setOpened(true);
      }, reducedMotion ? 0 : 2200);
    });

    return () => {
      cancelled = true;
      if (timerId) clearTimeout(timerId);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && showAll) {
        setShowAll(false);
        viewBtnRef.current?.focus({ preventScroll: true });
        viewBtnRef.current?.scrollIntoView({ block: "center" });
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showAll]);

  const handleOpen = () => {
    if (!opened) setOpened(true);
    viewBtnRef.current?.focus({ preventScroll: true });
  };

  const handleToggleAll = () => {
    const next = !showAll;
    if (next) setActiveDay(0);
    setShowAll(next);
    if (next) {
      setTimeout(() => {
        daysNavRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 250);
    }
  };

  const handleClose = () => {
    setShowAll(false);
    viewBtnRef.current?.focus({ preventScroll: true });
    viewBtnRef.current?.scrollIntoView({ block: "center" });
  };

  const handlePickDay = (index: number) => {
    setActiveDay(index);
    daysNavRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className={`${cormorantGaramond.variable} ${cormorantUnicase.variable}`}>
      <nav>
        <a href="#days">Schedule</a>
        <a href="#about">About</a>
      </nav>
      <main>
        <section
          id="days"
          className={`${opened ? "open" : ""} ${showAll ? "all" : ""}`.trim()}
        >
          <div className="screen">
            <div className="stage" ref={stageRef}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/timeline/asset-15.webp" alt="" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="wheel" src="/timeline/asset-16.svg" alt="" />
              <div className="paper">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/timeline/asset-17.webp" alt="" />
              </div>
              <div className="roller l">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/timeline/asset-18.webp" alt="" />
              </div>
              <div className="roller r">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/timeline/asset-19.webp" alt="" />
              </div>
              <div className="name">
                <h1>HACKTOSTAVA 2027</h1>
                <p>A technical festival in coastal Karnataka, where tradition meets code.</p>
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                className="vign"
                src="/timeline/asset-20.webp"
                alt="Lighthouse on the coast at sunset"
              />
              <h2 className="ttl">Event Timeline</h2>
              <div className="sheet">
                <ol id="highlights">
                  {highlights.map(({ day, item }) => (
                    <li key={item[1]}>
                      <time>
                        <small>{day}</small>
                        {item[0]}
                      </time>
                      <span className="what">{item[1]}</span>
                      <span className="venue">{item[3]}</span>
                    </li>
                  ))}
                </ol>
              </div>
              <button
                ref={viewBtnRef}
                className="view"
                aria-expanded={showAll}
                aria-controls="more"
                onClick={handleToggleAll}
              >
                <span>{showAll ? "Close Timings" : "View All Timings"}</span>{" "}
                <span aria-hidden="true">→</span>
              </button>
              <button className="opener" onClick={handleOpen}>
                Tap to open
              </button>
            </div>
            <div className="crest" aria-hidden="true" />
            <div className="wave" aria-hidden="true" />
            <div className="band" aria-hidden="true" />
          </div>

          <div className="rest">
            <div className="bg" />
            <div className="more" id="more">
              <div>
                <div
                  className="days"
                  role="group"
                  aria-label="Jump to a day"
                  ref={daysNavRef}
                >
                  {DAY_KEYS.map((day, idx) => (
                    <button
                      key={day}
                      aria-pressed={activeDay === idx}
                      onClick={() => handlePickDay(idx)}
                    >
                      {day}
                    </button>
                  ))}
                </div>
                <div id="schedule">
                  {DAY_KEYS.map((day, idx) => (
                    <div key={day} className="day" hidden={activeDay !== idx}>
                      <h2>{day}</h2>
                      <ol>
                        {EVENTS[day].map(([time, name, desc, venue]) => (
                          <li key={`${day}-${name}`}>
                            <time>{time}</time>
                            <div>
                              <h3>{name}</h3>
                              <p>{desc}</p>
                            </div>
                            <span>{venue}</span>
                          </li>
                        ))}
                      </ol>
                    </div>
                  ))}
                </div>
                <p className="note">Sample events. Real ones will be announced.</p>
                <button className="close" onClick={handleClose}>
                  Close Timings
                </button>
              </div>
            </div>

            <section id="about">
              <div className="folio">
                <i />
                <i />
                <i />
                <i />
                <h2>The Chronicles</h2>
                <ul className="facts">
                  <li>
                    <h3>Three days</h3>
                    <p>Build, solve and innovate.</p>
                  </li>
                  <li>
                    <h3>Teams of 2 to 4</h3>
                    <p>Work together on one idea.</p>
                  </li>
                  <li>
                    <h3>Coastal Karnataka</h3>
                    <p>Where tradition meets code.</p>
                  </li>
                </ul>
              </div>
              <div className="band" aria-hidden="true" />
            </section>
          </div>
        </section>
      </main>
    </div>
  );
}

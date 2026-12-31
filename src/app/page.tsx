import React from "react";
import { EVENT_CONFIG } from "@/lib/eventConfig";
import { HackotsavaApp } from "@/components/HackotsavaApp";

export default function Page() {
  return (
    <>
      {/* Accessible, indexable SSR summary for screen readers & search engines prior to unsealing the scroll */}
      <section className="sr-only" aria-label="About Hackotsava 2027">
        <h1>{EVENT_CONFIG.name} — {EVENT_CONFIG.kicker}</h1>
        <p>
          {EVENT_CONFIG.name} (also searched as Hackothsava 2027) is a national-level
          student hackathon hosted at {EVENT_CONFIG.venueFull}, Karnataka, India.{" "}
          {EVENT_CONFIG.tagline}. Official website coming soon — join the early-access
          notification list for updates, problem statements, and registrations.
        </p>
        <h2>Event Highlights</h2>
        <ul>
          <li>National-level problem challenges and real-world impact tracks</li>
          <li>Team innovation for undergraduate and postgraduate students across India</li>
          <li>Exciting prizes, mentorship, and showcase demos at SMVITM, Udupi</li>
          <li>Glimpses and memories from past editions of Hackotsava</li>
        </ul>
      </section>
      <HackotsavaApp />
    </>
  );
}

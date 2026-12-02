import type { Metadata } from "next";

import Observatory from "../components/observatory/Observatory";

import {
  getPublishedRecords,
} from "../../lib/observatory/records";


/* ==========================================================
   ARCHENOVA OBSERVATORY

   Independent Knowledge Environment.
========================================================== */

export const metadata: Metadata = {
  title: "Observatory | ArcheNova",

  description:
    "An independent environment for observing reality, discovering principles, creating knowledge, and preserving the intellectual foundations of civilization.",

  alternates: {
    canonical:
      "https://www.archenova.org/observatory/",
  },

  openGraph: {
    title: "ArcheNova Observatory",

    description:
      "Observe Reality. Discover Principles. Architect the Future.",

    url:
      "https://www.archenova.org/observatory/",

    siteName: "ArcheNova",

    type: "website",
  },
};


/* ==========================================================
   OBSERVATORY PAGE
========================================================== */

export default function ObservatoryPage() {
  const records = getPublishedRecords();

  return (
    <main
      id="observatory-top"
      className="an-observatory"
      aria-label="ArcheNova Observatory"
    >
      <Observatory records={records} />
    </main>
  );
}
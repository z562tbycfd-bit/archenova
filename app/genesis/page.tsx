import type { Metadata } from "next";

import Link from "next/link";

import GenesisSymbol from "../components/genesis/GenesisSymbol";

import GenesisWorkspace from "../components/genesis/GenesisWorkspace";

import {
  getPublishedGenesisRecords,
} from "../../lib/genesis/records";

/* ==========================================================
   ARCHENOVA / GENESIS

   INDEPENDENT ORIGINAL CREATION ENVIRONMENT
========================================================== */

export const metadata: Metadata = {
  title: "Genesis | ArcheNova",

  description:
    "The origin of new possibilities. An independent environment for original principles, scientific hypotheses, inventions, and civilizational creation.",

  alternates: {
    canonical:
      "https://www.archenova.org/genesis/",
  },
};

const CREATION_PRINCIPLES = [
  {
    number: "01",
    title: "Reality Retains Veto.",
    description:
      "No hypothesis, model, institution, or creator stands above physical reality.",
  },
  {
    number: "02",
    title: "Creation Remains Correctable.",
    description:
      "Every original creation must remain open to criticism, revision, falsification, and replacement.",
  },
  {
    number: "03",
    title: "Possibility Requires Evidence.",
    description:
      "Conceptual possibility must remain distinct from demonstrated capability.",
  },
  {
    number: "04",
    title: "Independence Preserves Creation.",
    description:
      "Knowledge must remain portable, intelligible, and recoverable beyond any single external system.",
  },
] as const;

export default function GenesisPage() {
  const records =
    getPublishedGenesisRecords();

  return (
    <main
      id="genesis-top"
      className="an-genesis-page"
    >

      <div
        className="an-genesis-page__environment"
        aria-hidden="true"
      />

      <div className="an-genesis-page__container">

        <nav
          className="an-genesis-page__navigation"
          aria-label="Genesis navigation"
        >
          <Link href="/home/#archenova-genesis">
            ← ArcheNova Space
          </Link>

          <span>GENESIS</span>
        </nav>

        <header className="an-genesis-page__hero">

          <GenesisSymbol />

          <p className="an-genesis__eyebrow">
            ARCHENOVA / ORIGINAL CREATION
          </p>

          <h1>Genesis.</h1>

          <p className="an-genesis__statement">
            The Origin of New Possibilities.
          </p>

          <div
            className="an-genesis__rule"
            aria-hidden="true"
          />

          <p className="an-genesis__lead">
            An independent intellectual environment
            for discovering fundamental principles,
            constructing original hypotheses,
            and exploring what civilization
            could become.
          </p>

        </header>

        <section
          className="an-genesis-page__principles"
          aria-labelledby="genesis-principles-title"
        >

          <p className="an-genesis__eyebrow">
            FOUNDATIONAL CONSTITUTION
          </p>

          <h2 id="genesis-principles-title">
            Principles of Creation.
          </h2>

          <div className="an-genesis-page__principle-grid">

            {CREATION_PRINCIPLES.map((principle) => (
              <article
                key={principle.number}
                className="an-genesis__capability"
              >

                <span className="an-genesis__number">
                  {principle.number}
                </span>

                <h3>{principle.title}</h3>

                <p>{principle.description}</p>

              </article>
            ))}

          </div>

        </section>

        <GenesisWorkspace />

        <section
          className="an-genesis-page__repository"
          aria-labelledby="genesis-repository-title"
        >

          <p className="an-genesis__eyebrow">
            ORIGINAL KNOWLEDGE REPOSITORY
          </p>

          <h2 id="genesis-repository-title">
            The Archive of Possibilities.
          </h2>

          <p>
            A persistent record of original intellectual
            creation, its evidence, limitations,
            and development.
          </p>

          <div className="an-genesis-page__repository-count">
            {records.length} PUBLISHED RECORDS
          </div>

          {records.length === 0 ? (

            <div className="an-genesis-page__empty">

              <span aria-hidden="true">◈</span>

              <h3>The Beginning.</h3>

              <p>
                Original creation begins with the unknown.
                No public Genesis records have been
                established yet.
              </p>

            </div>

          ) : (

            <div className="an-genesis-page__records">

              {records.map((record) => (
                <article
                  key={record.id}
                  className="an-genesis__capability"
                >

                  <span className="an-genesis__number">
                    {record.creationType}
                  </span>

                  <h3>{record.title}</h3>

                  <p>{record.content.originalCreation}</p>

                  <p>{record.stage}</p>

                  <small>
                    {record.author} · V{record.version}
                  </small>

                </article>
              ))}

            </div>

          )}

        </section>

        <footer className="an-genesis-page__footer">

          <span>ARCHENOVA</span>

          <h2>
            Create Beyond the Known.
          </h2>

          <p>
            Observe Reality.
            Discover Principles.
            Create New Possibilities.
          </p>

          <Link
            href="/home/#archenova-genesis"
            className="an-genesis__enter"
          >
            Return to ArcheNova Space
          </Link>

        </footer>

      </div>

    </main>
  );
}
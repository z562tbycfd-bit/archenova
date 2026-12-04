"use client";

import { useState } from "react";

import {
  GENESIS_DOMAINS,
  GENESIS_CREATION_TYPES,
  type GenesisContent,
  type GenesisRecord,
  type GenesisDomain,
  type GenesisCreationType,
} from "../../../lib/genesis/types";

import {
  createGenesisRecord,
  createGenesisPortableState,
  getGenesisCompleteness,
} from "../../../lib/genesis/records";

/* ==========================================================
   ARCHENOVA / GENESIS

   POSSIBILITY WORKSPACE

   Human-directed original creation.

   No automatic publication.
   No external storage dependency.
   No automatic scientific validation.
========================================================== */

type WorkspaceField = {
  key: keyof GenesisContent;
  number: string;
  title: string;
  description: string;
  placeholder: string;
};

const WORKSPACE_FIELDS:
  readonly WorkspaceField[] = [
    {
      key: "problem",
      number: "01",
      title: "Unresolved Problem",
      description:
        "Identify what remains unexplained, impossible, or unresolved.",
      placeholder:
        "What fundamental problem remains unsolved?",
    },
    {
      key: "existingKnowledge",
      number: "02",
      title: "Existing Knowledge",
      description:
        "Establish the boundary of currently supported knowledge.",
      placeholder:
        "What is already known, and what evidence supports it?",
    },
    {
      key: "fundamentalPrinciple",
      number: "03",
      title: "Fundamental Principle",
      description:
        "Identify the underlying physical, mathematical, or logical structure.",
      placeholder:
        "What principle could govern the phenomenon?",
    },
    {
      key: "originalCreation",
      number: "04",
      title: "Original Creation",
      description:
        "Develop a distinct hypothesis, invention, model, or architecture.",
      placeholder:
        "What new possibility are you proposing?",
    },
    {
      key: "mathematicalFormulation",
      number: "05",
      title: "Mathematical Formulation",
      description:
        "Express assumptions, variables, relationships, and constraints.",
      placeholder:
        "Define the mathematical or logical structure.",
    },
    {
      key: "alternativeHypotheses",
      number: "06",
      title: "Alternative Hypotheses",
      description:
        "Identify competing explanations and alternative approaches.",
      placeholder:
        "What other mechanisms could explain the same result?",
    },
    {
      key: "falsificationConditions",
      number: "07",
      title: "Falsification Conditions",
      description:
        "Define the observations that would contradict the proposed creation.",
      placeholder:
        "What evidence would demonstrate that the hypothesis is wrong?",
    },
    {
      key: "experimentalDesign",
      number: "08",
      title: "Experimental Design",
      description:
        "Define measurements, controls, methods, and reproducibility requirements.",
      placeholder:
        "How could the proposal be independently tested?",
    },
    {
      key: "expectedCapability",
      number: "09",
      title: "Expected Capability",
      description:
        "Identify the capability that could become achievable.",
      placeholder:
        "What could become possible if the proposal is validated?",
    },
    {
      key: "limitations",
      number: "10",
      title: "Limitations and Boundaries",
      description:
        "Identify uncertainty, physical limits, safety constraints, and failure modes.",
      placeholder:
        "Where could the proposed structure fail?",
    },
    {
      key: "civilizationImplications",
      number: "11",
      title: "Civilizational Possibility",
      description:
        "Explore potential technological, institutional, and civilizational value.",
      placeholder:
        "How could this creation contribute to civilization?",
    },
  ];

export default function GenesisWorkspace() {
  const [record, setRecord] =
    useState<GenesisRecord | null>(null);

  const [message, setMessage] =
    useState("");

  const completeness = record
    ? getGenesisCompleteness(record)
    : 0;

  function initializeWorkspace() {
    try {
      setRecord(createGenesisRecord());

      setMessage("");
    } catch {
      setMessage(
        "Unable to initialize a secure record identifier.",
      );
    }
  }

  function updateRecord(
    changes: Partial<GenesisRecord>,
  ) {
    setRecord((previous) => {
      if (!previous) return previous;

      return {
        ...previous,
        ...changes,
        updatedAt: new Date().toISOString(),
      };
    });

    setMessage("");
  }

  function updateContent(
    key: keyof GenesisContent,
    value: string,
  ) {
    setRecord((previous) => {
      if (!previous) return previous;

      return {
        ...previous,

        updatedAt: new Date().toISOString(),

        content: {
          ...previous.content,
          [key]: value,
        },
      };
    });

    setMessage("");
  }

  function exportRecord() {
    if (!record) return;

    if (
      !record.title.trim() ||
      !record.content.originalCreation.trim()
    ) {
      setMessage(
        "A title and original creation are required.",
      );

      return;
    }

    try {
      const state =
        createGenesisPortableState([record]);

      const blob = new Blob(
        [JSON.stringify(state, null, 2)],
        {
          type: "application/json",
        },
      );

      const url =
        URL.createObjectURL(blob);

      const anchor =
        document.createElement("a");

      anchor.href = url;

      anchor.download =
        `${record.id}.json`;

      document.body.appendChild(anchor);

      anchor.click();

      anchor.remove();

      window.setTimeout(() => {
        URL.revokeObjectURL(url);
      }, 1000);

      setMessage(
        "Export requested. Keep the JSON file in your own archive.",
      );
    } catch {
      setMessage(
        "Export failed. Your current workspace remains open.",
      );
    }
  }

  async function copyRecord() {
    if (!record) return;

    try {
      const state =
        createGenesisPortableState([record]);

      await navigator.clipboard.writeText(
        JSON.stringify(state, null, 2),
      );

      setMessage(
        "Genesis record copied.",
      );
    } catch {
      setMessage(
        "Clipboard unavailable. Use Export Record instead.",
      );
    }
  }

  function resetWorkspace() {
    const confirmed = window.confirm(
      "Discard this workspace? Export any work you want to keep before continuing.",
    );

    if (!confirmed) return;

    initializeWorkspace();
  }

  return (
    <section
      className="an-genesis-workspace"
      aria-labelledby="genesis-workspace-title"
    >

      <header className="an-genesis-workspace__header">

        <p className="an-genesis__eyebrow">
          ORIGINAL CREATION SYSTEM
        </p>

        <h2 id="genesis-workspace-title">
          Possibility Workspace.
        </h2>

        <p>
          Every possibility begins with a question.
          Every scientific claim remains accountable
          to reality.
        </p>

      </header>

      {!record ? (

        <div className="an-genesis-workspace__start">

          <span>◈</span>

          <h3>Begin with the Unknown.</h3>

          <p>
            Establish a new hypothesis, principle,
            invention, or civilizational possibility.
          </p>

          <button
            type="button"
            className="an-genesis__enter"
            onClick={initializeWorkspace}
          >
            Begin Original Creation
            <span aria-hidden="true">↗</span>
          </button>

          {message && (
            <p role="status">{message}</p>
          )}

        </div>

      ) : (

        <div className="an-genesis-workspace__body">

          <div className="an-genesis-workspace__identity">

            <span>CREATION RECORD</span>

            <code>{record.id}</code>

            <span>CONCEPTION / DRAFT</span>

          </div>

          <div className="an-genesis-workspace__metadata">

            <label>
              <span>Creation Title</span>

              <input
                type="text"
                value={record.title}
                onChange={(event) =>
                  updateRecord({
                    title: event.target.value,
                  })
                }
                placeholder="Name your original creation."
              />
            </label>

            <label>
              <span>Research Domain</span>

              <select
                value={record.domain}
                onChange={(event) =>
                  updateRecord({
                    domain:
                      event.target.value as GenesisDomain,
                  })
                }
              >
                {GENESIS_DOMAINS.map((domain) => (
                  <option
                    key={domain.id}
                    value={domain.id}
                  >
                    {domain.name}
                  </option>
                ))}
              </select>
            </label>

            <label>
              <span>Creation Type</span>

              <select
                value={record.creationType}
                onChange={(event) =>
                  updateRecord({
                    creationType:
                      event.target.value as GenesisCreationType,
                  })
                }
              >
                {GENESIS_CREATION_TYPES.map((type) => (
                  <option
                    key={type}
                    value={type}
                  >
                    {type}
                  </option>
                ))}
              </select>
            </label>

          </div>

          <div className="an-genesis-workspace__fields">

            {WORKSPACE_FIELDS.map((field) => (
              <label
                key={field.key}
                className="an-genesis-workspace__field"
              >
                <span className="an-genesis__number">
                  {field.number}
                </span>

                <strong>{field.title}</strong>

                <span className="an-genesis-workspace__description">
                  {field.description}
                </span>

                <textarea
                  rows={5}
                  value={record.content[field.key]}
                  placeholder={field.placeholder}
                  onChange={(event) =>
                    updateContent(
                      field.key,
                      event.target.value,
                    )
                  }
                />
              </label>
            ))}

          </div>

          <div className="an-genesis-workspace__metadata">

            <label>
              <span>Observatory References</span>

              <textarea
                rows={3}
                placeholder="Related Observatory record IDs, one per line."
                value={
                  record.observatoryReferences.join("\n")
                }
                onChange={(event) =>
                  updateRecord({
                    observatoryReferences:
                      event.target.value.split("\n"),
                  })
                }
              />
            </label>

            <label>
              <span>Evidence References</span>

              <textarea
                rows={3}
                placeholder="Research papers, DOI, datasets, or evidence references."
                value={
                  record.evidenceReferences.join("\n")
                }
                onChange={(event) =>
                  updateRecord({
                    evidenceReferences:
                      event.target.value.split("\n"),
                  })
                }
              />
            </label>

          </div>

          <div className="an-genesis-workspace__progress">

            <div>
              <span>DOCUMENTATION COVERAGE</span>

              <strong>{completeness}%</strong>
            </div>

            <progress
              value={completeness}
              max={100}
              aria-label="Documentation coverage"
            />

            <p>
              Documentation coverage does not establish
              originality, scientific validity,
              or technological feasibility.
            </p>

          </div>

          <div className="an-genesis-workspace__notice">
            This workspace is temporary. Export your
            record before refreshing or leaving this page.
            Nothing is automatically published.
          </div>

          <div className="an-genesis-workspace__actions">

            <button
              type="button"
              onClick={exportRecord}
              disabled={
                !record.title.trim() ||
                !record.content.originalCreation.trim()
              }
            >
              Export Record
            </button>

            <button
              type="button"
              onClick={copyRecord}
            >
              Copy JSON
            </button>

            <button
              type="button"
              onClick={resetWorkspace}
            >
              New Creation
            </button>

          </div>

          <p
            className="an-genesis-workspace__message"
            role="status"
          >
            {message}
          </p>

        </div>

      )}

      <footer className="an-genesis__signature">
        HUMAN AUTHORSHIP · PORTABLE STATE · REALITY CORRECTION
      </footer>

    </section>
  );
}
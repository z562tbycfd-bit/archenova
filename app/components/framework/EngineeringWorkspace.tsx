"use client";

import {
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
} from "react";

import {
  VERIFICATION_METHODS,
  type EngineeringCollection,
  type EngineeringProject,
  type EngineeringRecord,
} from "../../../lib/framework/types";

import {
  addEngineeringRecord,
  createEngineeringProject,
  createEngineeringState,
  getReferenceCount,
  getRequirementTrace,
  parseEngineeringState,
  removeEngineeringRecord,
  touchProject,
  updateEngineeringRecord,
  validateEngineeringProject,
} from "../../../lib/framework/engineering";

import MathematicalAnalysis from "./MathematicalAnalysis";

import SystemArchitecture from "./SystemArchitecture";



import type {

  ArchitectureInterface,

} from "../../../lib/framework/architecture/types";

/* ==========================================================
   ARCHENOVA / FRAMEWORK
   STAGE 02 — ENGINEERING WORKSPACE
========================================================== */

type WorkspaceTab =
  | EngineeringCollection
  | "traceability";

type FieldDefinition = {
  key: string;
  label: string;
  description: string;
  multiline?: boolean;
};

const TABS: {
  id: WorkspaceTab;
  number: string;
  title: string;
  description: string;
}[] = [
  {
    id: "requirements",
    number: "01",
    title: "Requirements",
    description: "Define what must be achieved.",
  },
  {
    id: "models",
    number: "02",
    title: "Mathematical Models",
    description: "Formalize the governing structure.",
  },
  {
    id: "components",
    number: "03",
    title: "System Architecture",
    description: "Construct realizable capability.",
  },
  {
    id: "verifications",
    number: "04",
    title: "Verification",
    description: "Define how claims will be tested.",
  },
  {
    id: "traceability",
    number: "05",
    title: "Traceability",
    description: "Inspect engineering relationships.",
  },
];

/* ==========================================================
   FIELD ARCHITECTURE
========================================================== */

const COMMON_FIELDS: FieldDefinition[] = [
  {
    key: "title",
    label: "Record title",
    description:
      "Assign a clear and unambiguous name.",
  },
  {
    key: "description",
    label: "Definition",
    description:
      "Describe the purpose and intended meaning.",
    multiline: true,
  },
];

const FIELDS: Record<
  EngineeringCollection,
  FieldDefinition[]
> = {
  requirements: [
    ...COMMON_FIELDS,
    {
      key: "rationale",
      label: "Engineering rationale",
      description:
        "Why is this requirement necessary?",
      multiline: true,
    },
    {
      key: "targetValue",
      label: "Target value",
      description:
        "Define the measurable target or required range.",
    },
    {
      key: "unit",
      label: "Unit",
      description:
        "Specify SI units or an applicable unit.",
    },
    {
      key: "operatingConditions",
      label: "Operating conditions",
      description:
        "Define the conditions under which the requirement applies.",
      multiline: true,
    },
    {
      key: "acceptanceCriteria",
      label: "Acceptance criteria",
      description:
        "What measurable result would satisfy the requirement?",
      multiline: true,
    },
    {
      key: "constraints",
      label: "Constraints",
      description:
        "Identify physical, technical, safety, and resource boundaries.",
      multiline: true,
    },
  ],

  models: [
    ...COMMON_FIELDS,
    {
      key: "formulation",
      label: "Mathematical formulation",
      description:
        "Record governing equations, relations, or algorithms. Unicode and plain-text notation are supported.",
      multiline: true,
    },
    {
      key: "variables",
      label: "Variables and parameters",
      description:
        "Define symbols, dimensions, units, and parameter ranges.",
      multiline: true,
    },
    {
      key: "assumptions",
      label: "Model assumptions",
      description:
        "Identify assumptions required by the formulation.",
      multiline: true,
    },
    {
      key: "boundaryConditions",
      label: "Boundary and initial conditions",
      description:
        "Specify the conditions necessary for the model.",
      multiline: true,
    },
    {
      key: "uncertainty",
      label: "Uncertainty",
      description:
        "Document parameter uncertainty and measurement limitations.",
      multiline: true,
    },
    {
      key: "limitations",
      label: "Domain of applicability",
      description:
        "Where might the model cease to describe reality?",
      multiline: true,
    },
    {
      key: "falsificationConditions",
      label: "Falsification conditions",
      description:
        "Which observations would challenge the model?",
      multiline: true,
    },
    {
      key: "references",
      label: "Scientific references",
      description:
        "Record publications, datasets, derivations, or evidence identifiers.",
      multiline: true,
    },
  ],

  components: [
    ...COMMON_FIELDS,
    {
      key: "function",
      label: "Required function",
      description:
        "Define the useful capability delivered by this component.",
      multiline: true,
    },
    {
      key: "inputs",
      label: "Inputs",
      description:
        "Energy, matter, information, signals, or control inputs.",
      multiline: true,
    },
    {
      key: "outputs",
      label: "Outputs",
      description:
        "Define measurable or observable outputs.",
      multiline: true,
    },
    {
      key: "interfaces",
      label: "Interfaces",
      description:
        "Document mechanical, electrical, informational, or other interfaces.",
      multiline: true,
    },
    {
      key: "resources",
      label: "Required resources",
      description:
        "Identify materials, energy, equipment, software, and expertise.",
      multiline: true,
    },
    {
      key: "operatingEnvelope",
      label: "Operating envelope",
      description:
        "Specify permissible environmental and operational conditions.",
      multiline: true,
    },
    {
      key: "failureModes",
      label: "Failure modes",
      description:
        "Identify potential failures and their consequences.",
      multiline: true,
    },
    {
      key: "safetyConstraints",
      label: "Safety constraints",
      description:
        "Define limits, protections, and unacceptable states.",
      multiline: true,
    },
    {
      key: "recoveryStrategy",
      label: "Correction and recovery",
      description:
        "Describe interruption, repair, replacement, and responsible exit.",
      multiline: true,
    },
  ],

  verifications: [
    ...COMMON_FIELDS,
    {
      key: "procedure",
      label: "Verification procedure",
      description:
        "Describe a repeatable test, analysis, or inspection.",
      multiline: true,
    },
    {
      key: "measurementVariables",
      label: "Measurement variables",
      description:
        "Identify instruments, measured quantities, units, and sampling conditions.",
      multiline: true,
    },
    {
      key: "controls",
      label: "Controls and comparisons",
      description:
        "Specify baselines, controls, and competing explanations.",
      multiline: true,
    },
    {
      key: "acceptanceCriteria",
      label: "Acceptance criteria",
      description:
        "Define the result required for acceptance before conducting the test.",
      multiline: true,
    },
    {
      key: "uncertainty",
      label: "Measurement uncertainty",
      description:
        "Identify error sources and decision uncertainty.",
      multiline: true,
    },
    {
      key: "requiredEvidence",
      label: "Required evidence",
      description:
        "Specify datasets, logs, measurements, and supporting documentation.",
      multiline: true,
    },
    {
      key: "stopConditions",
      label: "Stop conditions",
      description:
        "Define when testing must be interrupted or restricted.",
      multiline: true,
    },
    {
      key: "independentReview",
      label: "Independent review",
      description:
        "Describe who or what process will independently evaluate the evidence.",
      multiline: true,
    },
  ],
};

/* ==========================================================
   PROJECT METADATA
========================================================== */

const PROJECT_FIELDS = [
  {
    key: "title",
    label: "Project title",
    description:
      "Identify the engineering project.",
    multiline: false,
  },
  {
    key: "author",
    label: "Author / responsible designer",
    description:
      "Identify the author of this working record.",
    multiline: false,
  },
  {
    key: "objective",
    label: "Engineering objective",
    description:
      "Define the problem and intended capability.",
    multiline: true,
  },
  {
    key: "scope",
    label: "System scope",
    description:
      "Specify what belongs inside and outside the system boundary.",
    multiline: true,
  },
  {
    key: "governingConstraints",
    label: "Governing constraints",
    description:
      "Define the physical, operational, ethical, and safety boundaries.",
    multiline: true,
  },
] as const;

/* ==========================================================
   REFERENCE ARCHITECTURE
========================================================== */

type ReferenceDefinition = {
  field: string;
  label: string;
  collection: EngineeringCollection;
};

const REFERENCES: Record<
  EngineeringCollection,
  ReferenceDefinition[]
> = {
  requirements: [],

  models: [
    {
      field: "requirementIds",
      label: "Related requirements",
      collection: "requirements",
    },
  ],

  components: [
    {
      field: "requirementIds",
      label: "Requirements addressed",
      collection: "requirements",
    },
    {
      field: "modelIds",
      label: "Supporting mathematical models",
      collection: "models",
    },
    {
      field: "dependencyIds",
      label: "Component dependencies",
      collection: "components",
    },
  ],

  verifications: [
    {
      field: "requirementIds",
      label: "Requirements to verify",
      collection: "requirements",
    },
    {
      field: "modelIds",
      label: "Models to evaluate",
      collection: "models",
    },
    {
      field: "componentIds",
      label: "Components to verify",
      collection: "components",
    },
  ],
};

const RECORD_NAMES: Record<
  EngineeringCollection,
  string
> = {
  requirements: "Requirement",
  models: "Mathematical Model",
  components: "System Component",
  verifications: "Verification Plan",
};

function readField(
  record: EngineeringRecord,
  field: string
): unknown {
  return (
    record as unknown as Record<string, unknown>
  )[field];
}

function errorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "An unexpected operation error occurred.";
}

/* ==========================================================
   WORKSPACE
========================================================== */

export default function EngineeringWorkspace() {
  const [project, setProject] =
    useState<EngineeringProject | null>(null);

    /* ========================================================

   STAGE 04 — ARCHITECTURE STATE

======================================================== */



const [architectureInterfaces, setArchitectureInterfaces] =

  useState<ArchitectureInterface[]>([]);

  const [activeTab, setActiveTab] =
    useState<WorkspaceTab>("requirements");

  const [selectedId, setSelectedId] =
    useState<string | null>(null);

  const [message, setMessage] = useState("");

  const [showMetadata, setShowMetadata] =
    useState(true);

  const fileInputRef =
    useRef<HTMLInputElement>(null);

  const traces = useMemo(
    () =>
      project
        ? getRequirementTrace(project)
        : [],
    [project]
  );

  const completeCount = traces.filter(
    (trace) => trace.traceabilityComplete
  ).length;

  const collection =
    activeTab === "traceability"
      ? null
      : activeTab;

  const records =
    project && collection
      ? project[collection]
      : [];

  const selectedRecord =
    records.find(
      (record) => record.id === selectedId
    ) ?? records[0] ?? null;

  /* ========================================================
     PROJECT OPERATIONS
  ======================================================== */

  const startProject = () => {
    if (
      project &&
      !window.confirm(
        "Replace the current workspace? Export both your engineering project and architecture state first if needed."
      )
    ) {
      return;
    }

    try {
      setProject(createEngineeringProject());
      setArchitectureInterfaces([]);
      setActiveTab("requirements");
      setSelectedId(null);
      setShowMetadata(true);
      setMessage("Engineering project created.");
    } catch (error) {
      setMessage(errorMessage(error));
    }
  };

  const selectTab = (tab: WorkspaceTab) => {
    setActiveTab(tab);
    setSelectedId(null);
    setMessage("");
  };

  const updateMetadata = (
    field: (typeof PROJECT_FIELDS)[number]["key"],
    value: string
  ) => {
    setProject((current) =>
      current
        ? touchProject({
            ...current,
            [field]: value,
          })
        : current
    );
  };

  /* ========================================================
     RECORD OPERATIONS
  ======================================================== */

  const addRecord = () => {
    if (!project || !collection) return;

    try {
      const result = addEngineeringRecord(
        project,
        collection
      );

      setProject(result.project);
      setSelectedId(result.recordId);

      setMessage(
        `${RECORD_NAMES[collection]} created.`
      );
    } catch (error) {
      setMessage(errorMessage(error));
    }
  };

  const updateField = (
    field: string,
    value: string | string[]
  ) => {
    if (!collection || !selectedRecord) {
      return;
    }

    setProject((current) =>
      current
        ? updateEngineeringRecord(
            current,
            collection,
            selectedRecord.id,
            field,
            value
          )
        : current
    );
  };

  const removeRecord = () => {
    if (
      !project ||
      !collection ||
      !selectedRecord
    ) {
      return;
    }

    const count = getReferenceCount(
      project,
      selectedRecord.id
    );

    /* ========================================================

   ARCHITECTURE REFERENCE PROTECTION

======================================================== */



if (collection === "components") {

  const interfaceReferenceCount =

    architectureInterfaces.filter(

      (item) =>

        item.sourceId === selectedRecord.id ||

        item.targetId === selectedRecord.id

    ).length;



  if (interfaceReferenceCount > 0) {

    setMessage(

      `Deletion blocked. Component is referenced by ${interfaceReferenceCount} architecture interface(s). Remove or revise those interfaces first.`

    );



    return;

  }

}

    if (count > 0) {
      setMessage(
        `Deletion blocked. Referenced by ${count} engineering record(s).`
      );

      return;
    }

    if (
      !window.confirm(
        "Delete this engineering record?"
      )
    ) {
      return;
    }

    try {
      setProject(
        removeEngineeringRecord(
          project,
          collection,
          selectedRecord.id
        )
      );

      setSelectedId(null);
      setMessage("Engineering record deleted.");
    } catch (error) {
      setMessage(errorMessage(error));
    }
  };

  /* ========================================================
     PORTABLE STATE
  ======================================================== */

  const exportProject = () => {
    if (!project) return;

    try {
      validateEngineeringProject(project);

      const state =
        createEngineeringState(project);

      const blob = new Blob(
        [JSON.stringify(state, null, 2)],
        {
          type: "application/json;charset=utf-8",
        }
      );

      const url = URL.createObjectURL(blob);

      const anchor =
        document.createElement("a");

      anchor.href = url;
      anchor.download =
        `${project.id}-v${project.version}.json`;

      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();

      window.setTimeout(
        () => URL.revokeObjectURL(url),
        1000
      );

      setMessage(
        "Export requested. Preserve the JSON file in your own archive."
      );
    } catch (error) {
      setMessage(errorMessage(error));
    }
  };

  const importProject = async (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    event.target.value = "";

    if (!file) return;

    if (
      file.size > 10 * 1024 * 1024
    ) {
      setMessage(
        "Import rejected. Maximum file size is 10 MB."
      );

      return;
    }

    try {
      const source = await file.text();

      const restored =
        parseEngineeringState(source);

      if (
        project &&
        !window.confirm(
          "Replace the current workspace with the imported project? Existing architecture interfaces will be cleared. Export them first if needed."
        )
      ) {
        return;
      }

      setProject(restored);
      setArchitectureInterfaces([]);
      setSelectedId(null);
      setActiveTab("requirements");
      setShowMetadata(true);

      setMessage(
        "Engineering project restored. Structural checks passed; scientific validity has not been evaluated."
      );
    } catch (error) {
      setMessage(
        `Import rejected: ${errorMessage(error)}`
      );
    }
  };

  const copyProject = async () => {
    if (!project) return;

    try {
      validateEngineeringProject(project);

      await navigator.clipboard.writeText(
        JSON.stringify(
          createEngineeringState(project),
          null,
          2
        )
      );

      setMessage(
        "Portable engineering state copied."
      );
    } catch (error) {
      setMessage(
        `Copy failed: ${errorMessage(error)}`
      );
    }
  };

  const inspectProject = () => {
    if (!project) return;

    try {
      validateEngineeringProject(project);

      setMessage(
        "Structure and reference integrity checks passed. No scientific or engineering approval is implied."
      );
    } catch (error) {
      setMessage(errorMessage(error));
    }
  };

  /* ========================================================
     RENDER
  ======================================================== */

  return (
    <section
      id="framework-engineering-workspace"
      className="an-eng"
      aria-labelledby="an-eng-title"
    >
      <div className="an-eng__intro">
        <span className="an-eng__eyebrow">
          ARCHENOVA / ENGINEERING INFRASTRUCTURE
        </span>

        <h2 id="an-eng-title">
          Engineering Workspace.
        </h2>

        <p className="an-eng__statement">
          Design what reality permits.
        </p>

        <p className="an-eng__lead">
          An independent environment for
          requirements engineering, mathematical
          modeling, system architecture, and
          verification planning.
        </p>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        hidden
        onChange={importProject}
      />

      {!project ? (
        <div className="an-eng__glass an-eng__start">
          <span
            className="an-eng__symbol"
            aria-hidden="true"
          >
            ⧉
          </span>

          <h3>
            Begin with a realizable objective.
          </h3>

          <p>
            Create a new engineering project or
            restore an existing portable state.
            Your working data remains within this
            browser session until you export it.
          </p>

          <div className="an-eng__actions">
            <button
              type="button"
              onClick={startProject}
            >
              NEW ENGINEERING PROJECT ↗
            </button>

            <button
              type="button"
              onClick={() =>
                fileInputRef.current?.click()
              }
            >
              IMPORT PROJECT
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* PROJECT IDENTITY */}

          <div className="an-eng__glass an-eng__project">
            <div className="an-eng__project-header">
              <div>
                <span className="an-eng__eyebrow">
                  ACTIVE ENGINEERING PROJECT
                </span>

                <h3>
                  {project.title.trim() ||
                    "Untitled engineering project"}
                </h3>

                <code>{project.id}</code>
              </div>

              <div className="an-eng__version">
                <span>WORKING STATE</span>

                <strong>
                  V{project.version}
                </strong>
              </div>
            </div>

            <button
              type="button"
              className="an-eng__metadata-toggle"
              aria-expanded={showMetadata}
              aria-controls="an-eng-metadata"
              onClick={() =>
                setShowMetadata(
                  (current) => !current
                )
              }
            >
              {showMetadata
                ? "HIDE PROJECT DEFINITION −"
                : "EDIT PROJECT DEFINITION +"}
            </button>

            {showMetadata && (
              <div
                id="an-eng-metadata"
                className="an-eng__metadata"
              >
                {PROJECT_FIELDS.map((field) => (
                  <label
                    key={field.key}
                    className="an-eng__field"
                  >
                    <strong>{field.label}</strong>

                    <span>{field.description}</span>

                    {field.multiline ? (
                      <textarea
                        rows={4}
                        value={project[field.key]}
                        onChange={(event) =>
                          updateMetadata(
                            field.key,
                            event.target.value
                          )
                        }
                      />
                    ) : (
                      <input
                        value={project[field.key]}
                        onChange={(event) =>
                          updateMetadata(
                            field.key,
                            event.target.value
                          )
                        }
                      />
                    )}
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* ENGINEERING NAVIGATION */}

          <nav
            className="an-eng__tabs"
            aria-label="Engineering functions"
          >
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={
                  activeTab === tab.id
                    ? "is-active"
                    : ""
                }
                aria-pressed={
                  activeTab === tab.id
                }
                onClick={() => selectTab(tab.id)}
              >
                <span className="an-eng__tab-number">
                  {tab.number}
                </span>

                <strong>{tab.title}</strong>

                <small>{tab.description}</small>

                <span className="an-eng__tab-count">
                  {tab.id === "traceability"
                    ? `${completeCount} / ${traces.length}`
                    : project[tab.id].length}
                </span>
              </button>
            ))}
          </nav>

          {/* RECORD MANAGEMENT */}

          {collection && (
            <div className="an-eng__layout">
              <aside
                className="an-eng__glass an-eng__registry"
                aria-label="Engineering record registry"
              >
                <span className="an-eng__eyebrow">
                  ENGINEERING REGISTRY
                </span>

                <h3>
                  {RECORD_NAMES[collection]}
                </h3>

                <p>
                  {records.length} working record(s)
                </p>

                <button
                  type="button"
                  className="an-eng__add"
                  onClick={addRecord}
                >
                  + ADD RECORD
                </button>

                <div className="an-eng__record-list">
                  {records.map((record) => (
                    <button
                      key={record.id}
                      type="button"
                      className={
                        selectedRecord?.id ===
                        record.id
                          ? "is-active"
                          : ""
                      }
                      aria-pressed={
                        selectedRecord?.id ===
                        record.id
                      }
                      onClick={() =>
                        setSelectedId(record.id)
                      }
                    >
                      <small>
                        {record.id.split("-")[0]}
                      </small>

                      <strong>
                        {record.title.trim() ||
                          "Untitled record"}
                      </strong>

                      <code>{record.id}</code>
                    </button>
                  ))}
                </div>
              </aside>

              <div className="an-eng__glass an-eng__editor">
                {!selectedRecord ? (
                  <div className="an-eng__empty">
                    <span aria-hidden="true">
                      ◇
                    </span>

                    <h3>No records yet.</h3>

                    <p>
                      Create a record to begin
                      defining this part of the
                      engineering architecture.
                    </p>

                    <button
                      type="button"
                      onClick={addRecord}
                    >
                      CREATE FIRST RECORD
                    </button>
                  </div>
                ) : (
                  <>
                    <header className="an-eng__editor-header">
                      <span className="an-eng__eyebrow">
                        {RECORD_NAMES[
                          collection
                        ].toUpperCase()}
                      </span>

                      <h3>
                        {selectedRecord.title.trim() ||
                          "Untitled record"}
                      </h3>

                      <code>
                        {selectedRecord.id}
                      </code>
                    </header>

                    <div className="an-eng__fields">
                      {FIELDS[collection].map(
                        (field) => {
                          const rawValue =
                            readField(
                              selectedRecord,
                              field.key
                            );

                          const value =
                            typeof rawValue ===
                            "string"
                              ? rawValue
                              : "";

                          return (
                            <label
                              key={field.key}
                              className="an-eng__field"
                            >
                              <strong>
                                {field.label}
                              </strong>

                              <span>
                                {field.description}
                              </span>

                              {field.multiline ? (
                                <textarea
                                  rows={
                                    field.key ===
                                    "formulation"
                                      ? 8
                                      : 5
                                  }
                                  value={value}
                                  spellCheck={
                                    field.key !==
                                    "formulation"
                                  }
                                  onChange={(
                                    event
                                  ) =>
                                    updateField(
                                      field.key,
                                      event.target.value
                                    )
                                  }
                                />
                              ) : (
                                <input
                                  value={value}
                                  onChange={(
                                    event
                                  ) =>
                                    updateField(
                                      field.key,
                                      event.target.value
                                    )
                                  }
                                />
                              )}
                            </label>
                          );
                        }
                      )}

                      {collection ===
                        "verifications" && (
                        <label className="an-eng__field">
                          <strong>
                            Verification method
                          </strong>

                          <span>
                            Select the intended
                            method of evaluation.
                          </span>

                          <select
                            value={String(
                              readField(
                                selectedRecord,
                                "method"
                              )
                            )}
                            onChange={(event) =>
                              updateField(
                                "method",
                                event.target.value
                              )
                            }
                          >
                            {VERIFICATION_METHODS.map(
                              (method) => (
                                <option
                                  key={method}
                                  value={method}
                                >
                                  {method}
                                </option>
                              )
                            )}
                          </select>
                        </label>
                      )}
                    </div>

                    {/* RECORD REFERENCES */}

                    {REFERENCES[collection]
                      .length > 0 && (
                      <div className="an-eng__references">
                        <span className="an-eng__eyebrow">
                          ENGINEERING RELATIONSHIPS
                        </span>

                        <h3>
                          Connect the architecture.
                        </h3>

                        {REFERENCES[
                          collection
                        ].map((reference) => {
                          const raw =
                            readField(
                              selectedRecord,
                              reference.field
                            );

                          const selected =
                            Array.isArray(raw)
                              ? (raw as string[])
                              : [];

                          const candidates =
                            project[
                              reference.collection
                            ].filter(
                              (record) =>
                                record.id !==
                                selectedRecord.id
                            );

                          return (
                            <fieldset
                              key={reference.field}
                              className="an-eng__reference-group"
                            >
                              <legend>
                                {reference.label}
                              </legend>

                              {candidates.length ===
                                0 && (
                                <p>
                                  No available
                                  records.
                                </p>
                              )}

                              {candidates.map(
                                (candidate) => (
                                  <label
                                    key={
                                      candidate.id
                                    }
                                    className="an-eng__reference"
                                  >
                                    <input
                                      type="checkbox"
                                      checked={selected.includes(
                                        candidate.id
                                      )}
                                      onChange={(
                                        event
                                      ) => {
                                        const next =
                                          event.target
                                            .checked
                                            ? [
                                                ...selected,
                                                candidate.id,
                                              ]
                                            : selected.filter(
                                                (id) =>
                                                  id !==
                                                  candidate.id
                                              );

                                        updateField(
                                          reference.field,
                                          next
                                        );
                                      }}
                                    />

                                    <span>
                                      <strong>
                                        {candidate.title.trim() ||
                                          "Untitled record"}
                                      </strong>

                                      <code>
                                        {candidate.id}
                                      </code>
                                    </span>
                                  </label>
                                )
                              )}
                            </fieldset>
                          );
                        })}
                      </div>
                    )}

                    <div className="an-eng__editor-footer">
                      <p>
                        Changes update the current
                        working state. Export to
                        preserve them.
                      </p>

                      <button
                        type="button"
                        onClick={removeRecord}
                      >
                        DELETE RECORD
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {/* TRACEABILITY */}

          {activeTab === "traceability" && (
            <div className="an-eng__glass an-eng__trace">
              <span className="an-eng__eyebrow">
                REQUIREMENT TRACEABILITY MATRIX
              </span>

              <h3>
                Every requirement remains
                accountable.
              </h3>

              <div className="an-eng__metrics">
                <div>
                  <strong>
                    {project.requirements.length}
                  </strong>

                  <span>REQUIREMENTS</span>
                </div>

                <div>
                  <strong>
                    {project.models.length}
                  </strong>

                  <span>MODELS</span>
                </div>

                <div>
                  <strong>
                    {project.components.length}
                  </strong>

                  <span>COMPONENTS</span>
                </div>

                <div>
                  <strong>
                    {project.verifications.length}
                  </strong>

                  <span>VERIFICATION PLANS</span>
                </div>
              </div>

              <div className="an-eng__coverage">
                <strong>
                  {completeCount} / {traces.length}
                </strong>

                <span>
                  REQUIREMENTS WITH BASELINE
                  DOCUMENTATION AND DESIGN /
                  VERIFICATION LINKS
                </span>

                <progress
                  max={Math.max(traces.length, 1)}
                  value={completeCount}
                  aria-label="Requirement linkage coverage"
                />
              </div>

              {traces.length === 0 ? (
                <p>
                  Create requirements to establish
                  a traceability matrix.
                </p>
              ) : (
                <div className="an-eng__table-scroll">
                  <table>
                    <thead>
                      <tr>
                        <th scope="col">
                          Requirement
                        </th>
                        <th scope="col">
                          Specification
                        </th>
                        <th scope="col">
                          Models
                        </th>
                        <th scope="col">
                          Components
                        </th>
                        <th scope="col">
                          Verification
                        </th>
                        <th scope="col">
                          Linkage
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {traces.map((trace) => (
                        <tr
                          key={
                            trace.requirementId
                          }
                        >
                          <td>
                            <button
                              type="button"
                              onClick={() => {
                                setActiveTab(
                                  "requirements"
                                );

                                setSelectedId(
                                  trace.requirementId
                                );
                              }}
                            >
                              {trace.title}
                            </button>
                          </td>

                          <td>
                            {trace.specificationDocumented
                              ? "Documented"
                              : "Incomplete"}
                          </td>

                          <td>
                            {trace.modelCount}
                          </td>

                          <td>
                            {trace.componentCount}
                          </td>

                          <td>
                            {trace.verificationCount}
                          </td>

                          <td>
                            {trace.traceabilityComplete
                              ? "Linked"
                              : "Open"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <p className="an-eng__disclaimer">
                Documentation and reference
                coverage do not demonstrate
                mathematical correctness,
                engineering feasibility, safety,
                or successful verification.
              </p>
            </div>
          )}

          {/* PORTABLE STATE */}

          <div className="an-eng__glass an-eng__portable">
            <span className="an-eng__eyebrow">
              INDEPENDENT ENGINEERING STATE
            </span>

            <h3>
              Preserve the architecture.
            </h3>

            <p>
              Export, inspect, and restore your
              engineering project without requiring
              an external database or cloud service.
            </p>

            <div className="an-eng__actions">
              <button
                type="button"
                onClick={exportProject}
              >
                EXPORT JSON ↗
              </button>

              <button
                type="button"
                onClick={() =>
                  fileInputRef.current?.click()
                }
              >
                IMPORT JSON
              </button>

              <button
                type="button"
                onClick={copyProject}
              >
                COPY STATE
              </button>

              <button
                type="button"
                onClick={inspectProject}
              >
                CHECK STRUCTURE
              </button>

              <button
                type="button"
                onClick={startProject}
              >
                NEW PROJECT
              </button>
            </div>

            <p className="an-eng__disclaimer">
              No automatic saving or publishing.
              Export before leaving or refreshing
              this page.
            </p>
          </div>
        </>
      )}

      {message && (

        <p

          className="an-eng__message"

          role="status"

          aria-live="polite"

        >

          {message}

        </p>

      )}



      {/* ==================================================

    STAGE 03

    MATHEMATICAL & PHYSICAL ANALYSIS

================================================== */}



{project && (

  <MathematicalAnalysis

    key={project.id}

    project={project}

  />

)}



{/* ==================================================

    STAGE 04

    SYSTEM ARCHITECTURE INTELLIGENCE

================================================== */}



{project && (

  <SystemArchitecture

    key={project.id}

    project={project}

    interfaces={architectureInterfaces}

    onInterfacesChange={

      setArchitectureInterfaces

    }

  />

)}



<footer className="an-eng__signature">
        HUMAN AUTHORSHIP · ENGINEERING TRACEABILITY
        · REALITY RETAINS VETO
      </footer>
    </section>
  );
}
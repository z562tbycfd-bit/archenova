"use client";

import {
  useRef,
  useState,
  type ChangeEvent,
} from "react";

import type {
  EngineeringProject,
} from "../../../lib/framework/types";

import type {
  AnalysisDefinition,
  AnalysisResult,
  AnalysisVariable,
} from "../../../lib/framework/analysis/types";

import {
  PHYSICAL_UNITS,
  formatDimension,
} from "../../../lib/framework/analysis/units";

import {
  createAnalysisDefinition,
  createAnalysisVariable,
  createAnalysisState,
  parseAnalysisState,
  runPhysicalAnalysis,
} from "../../../lib/framework/analysis/engine";

/* ==========================================================
   ARCHENOVA / FRAMEWORK
   STAGE 03 — MATHEMATICAL & PHYSICAL ANALYSIS
========================================================== */

interface MathematicalAnalysisProps {
  project: EngineeringProject;
}

/* ==========================================================
   UTILITIES
========================================================== */

function formatNumber(
  value: number | null
): string {
  if (value === null) {
    return "Undefined";
  }

  if (value === 0) {
    return "0";
  }

  if (
    Math.abs(value) >= 1e6 ||
    Math.abs(value) < 1e-4
  ) {
    return value.toExponential(6);
  }

  return Number(
    value.toPrecision(8)
  ).toString();
}

function getErrorMessage(
  error: unknown
): string {
  return error instanceof Error
    ? error.message
    : "Analysis could not be completed.";
}

/* ==========================================================
   UNIT SELECTOR
========================================================== */

function UnitSelector({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <select
      value={value}
      onChange={(event) =>
        onChange(event.target.value)
      }
    >
      {PHYSICAL_UNITS.map((unit) => (
        <option
          key={unit.symbol}
          value={unit.symbol}
        >
          {unit.symbol}
        </option>
      ))}
    </select>
  );
}

/* ==========================================================
   PARAMETRIC GRAPH
========================================================== */

function AnalysisGraph({
  result,
}: {
  result: AnalysisResult;
}) {
  const points = result.sweep;

  const valid = points.filter(
    (
      point
    ): point is { x: number; y: number } =>
      point.y !== null
  );

  if (
    points.length < 2 ||
    valid.length === 0
  ) {
    return (
      <p>
        No evaluable parametric curve.
      </p>
    );
  }

  const width = 900;
  const height = 380;

  const left = 95;
  const right = 30;
  const top = 35;
  const bottom = 75;

  const xMin = points[0].x;
  const xMax =
    points[points.length - 1].x;

  const yMin = Math.min(
    ...valid.map((point) => point.y)
  );

  const yMax = Math.max(
    ...valid.map((point) => point.y)
  );

  // Scale before subtracting to reduce
  // overflow risk for extreme values.

  const xScale = Math.max(
    Math.abs(xMin),
    Math.abs(xMax),
    Number.MIN_VALUE
  );

  const yScale = Math.max(
    Math.abs(yMin),
    Math.abs(yMax),
    Number.MIN_VALUE
  );

  const xRange =
    xMax / xScale -
    xMin / xScale;

  const yRange =
    yMax / yScale -
    yMin / yScale;

  const mapX = (x: number) =>
    left +
    (
      xRange === 0
        ? 0.5
        : (
            x / xScale -
            xMin / xScale
          ) / xRange
    ) *
    (width - left - right);

  const mapY = (y: number) =>
    height - bottom -
    (
      yRange === 0
        ? 0.5
        : (
            y / yScale -
            yMin / yScale
          ) / yRange
    ) *
    (height - top - bottom);

  let drawing = false;

  const path = points.map((point) => {
    if (point.y === null) {
      drawing = false;
      return "";
    }

    const command = drawing
      ? "L"
      : "M";

    drawing = true;

    return `${command} ${mapX(
      point.x
    )} ${mapY(point.y)}`;
  }).join(" ");

  const ticks = Array.from(
    { length: 5 },
    (_, index) => index / 4
  );

  return (
    <div className="an-analysis__graph">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`Parametric analysis of ${result.sweepVariable}`}
      >
        <title>
          Parametric analysis curve
        </title>

        {ticks.map((fraction, index) => {
          const y =
            yMin * (1 - fraction) +
            yMax * fraction;

          const position =
            height - bottom -
            fraction *
            (height - top - bottom);

          return (
            <g key={`y-${index}`}>
              <line
                x1={left}
                y1={position}
                x2={width - right}
                y2={position}
                stroke="currentColor"
                opacity=".09"
              />

              <text
                x={left - 12}
                y={position + 4}
                textAnchor="end"
                fontSize="12"
                fill="currentColor"
                opacity=".65"
              >
                {formatNumber(y)}
              </text>
            </g>
          );
        })}

        {ticks.map((fraction, index) => {
          const x =
            xMin * (1 - fraction) +
            xMax * fraction;

          const position =
            left +
            fraction *
            (width - left - right);

          return (
            <g key={`x-${index}`}>
              <line
                x1={position}
                y1={top}
                x2={position}
                y2={height - bottom}
                stroke="currentColor"
                opacity=".06"
              />

              <text
                x={position}
                y={height - bottom + 24}
                textAnchor="middle"
                fontSize="12"
                fill="currentColor"
                opacity=".65"
              >
                {formatNumber(x)}
              </text>
            </g>
          );
        })}

        <path
          d={path}
          fill="none"
          stroke="#c6c6c6"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {valid.length === 1 && (
          <circle
            cx={mapX(valid[0].x)}
            cy={mapY(valid[0].y)}
            r="4"
            fill="#c6c6c6"
          />
        )}

        <text
          x={left}
          y="18"
          fontSize="13"
          fill="currentColor"
        >
          Output ({result.unit})
        </text>

        <text
          x={(left + width - right) / 2}
          y={height - 12}
          textAnchor="middle"
          fontSize="13"
          fill="currentColor"
        >
          {result.sweepVariable}
          {" "}
          ({result.sweepUnit})
        </text>
      </svg>
    </div>
  );
}

/* ==========================================================
   MAIN ANALYSIS WORKSPACE
========================================================== */

export default function MathematicalAnalysis({
  project,
}: MathematicalAnalysisProps) {
  const [definition, setDefinition] =
    useState<AnalysisDefinition | null>(null);

  const [result, setResult] =
    useState<AnalysisResult | null>(null);

  const [message, setMessage] =
    useState("");

  const fileInputRef =
    useRef<HTMLInputElement>(null);

  const sourceModel = project.models.find(
    (model) =>
      model.id === definition?.modelId
  );

  const sourceAvailable = Boolean(
    definition &&
    definition.projectId === project.id &&
    sourceModel
  );

  /* ========================================================
     MODEL CONNECTION
  ======================================================== */

  function selectModel(modelId: string) {
    const model = project.models.find(
      (item) => item.id === modelId
    );

    if (!model) return;

    if (
      definition &&
      !window.confirm(
        "Replace the current analysis? Export it first if needed."
      )
    ) {
      return;
    }

    try {
      const next = createAnalysisDefinition(
        project.id,
        model.id,
        model.title
      );

      setDefinition({
        ...next,
        assumptions: model.assumptions,
        limitations: model.limitations,
      });

      setResult(null);

      setMessage(
        "Analysis created from the selected mathematical model."
      );
    } catch (error) {
      setMessage(getErrorMessage(error));
    }
  }

  /* ========================================================
     STATE MUTATION

     Any changed input invalidates the
     previous numerical result.
  ======================================================== */

  function updateDefinition(
    patch: Partial<AnalysisDefinition>
  ) {
    setDefinition((current) =>
      current
        ? { ...current, ...patch }
        : current
    );

    setResult(null);
    setMessage("");
  }

  function updateVariable(
    id: string,
    patch: Partial<AnalysisVariable>
  ) {
    setDefinition((current) =>
      current
        ? {
            ...current,
            variables:
              current.variables.map(
                (variable) =>
                  variable.id === id
                    ? {
                        ...variable,
                        ...patch,
                      }
                    : variable
              ),
          }
        : current
    );

    setResult(null);
    setMessage("");
  }

  function addVariable() {
    if (!definition) return;

    if (
      definition.variables.length >= 32
    ) {
      setMessage(
        "Maximum 32 variables supported."
      );
      return;
    }

    try {
      updateDefinition({
        variables: [
          ...definition.variables,
          createAnalysisVariable(),
        ],
      });
    } catch (error) {
      setMessage(getErrorMessage(error));
    }
  }

  function removeVariable(id: string) {
    if (!definition) return;

    const removed =
      definition.variables.find(
        (variable) => variable.id === id
      );

    updateDefinition({
      variables:
        definition.variables.filter(
          (variable) =>
            variable.id !== id
        ),

      sweep:
        removed?.symbol.trim() ===
        definition.sweep.variable
          ? {
              ...definition.sweep,
              variable: "",
            }
          : definition.sweep,
    });
  }

  /* ========================================================
     ANALYSIS EXECUTION
  ======================================================== */

  function evaluate() {
    if (!definition) return;

    setResult(null);

    if (!sourceAvailable) {
      setMessage(
        "The linked mathematical model is unavailable."
      );

      return;
    }

    try {
      const next =
        runPhysicalAnalysis(definition);

      setResult(next);

      setMessage(
        "Numerical evaluation and supported dimensional checks completed."
      );
    } catch (error) {
      setMessage(
        `Analysis stopped: ${getErrorMessage(error)}`
      );
    }
  }

  /* ========================================================
     PORTABLE STATE
  ======================================================== */

  function exportAnalysis() {
    if (!definition) return;

    try {
      const state = createAnalysisState(
        definition,
        sourceAvailable ? result : null
      );

      const blob = new Blob(
        [JSON.stringify(state, null, 2)],
        {
          type:
            "application/json;charset=utf-8",
        }
      );

      const url =
        URL.createObjectURL(blob);

      const anchor =
        document.createElement("a");

      anchor.href = url;

      anchor.download =
        `${definition.id}.json`;

      document.body.appendChild(anchor);

      anchor.click();
      anchor.remove();

      window.setTimeout(
        () => URL.revokeObjectURL(url),
        1000
      );

      setMessage(
        "Analysis export requested."
      );
    } catch (error) {
      setMessage(getErrorMessage(error));
    }
  }

  async function importAnalysis(
    event: ChangeEvent<HTMLInputElement>
  ) {
    const file =
      event.target.files?.[0];

    event.target.value = "";

    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setMessage(
        "Analysis import exceeds 2 MB."
      );

      return;
    }

    try {
      const restored =
        parseAnalysisState(
          await file.text()
        );

      if (
        restored.projectId !== project.id ||
        !project.models.some(
          (model) =>
            model.id === restored.modelId
        )
      ) {
        throw new Error(
          "The analysis belongs to another project or an unavailable mathematical model."
        );
      }

      if (
        definition &&
        !window.confirm(
          "Replace the current analysis?"
        )
      ) {
        return;
      }

      setDefinition(restored);
      setResult(null);

      setMessage(
        "Analysis definition restored. Run the evaluation again to regenerate numerical results."
      );
    } catch (error) {
      setMessage(
        `Import rejected: ${getErrorMessage(error)}`
      );
    }
  }

  /* ========================================================
     RENDER
  ======================================================== */

  return (
    <section
      id="framework-mathematical-analysis"
      className="an-analysis"
      aria-labelledby="an-analysis-title"
    >
      <header className="an-analysis__intro">
        <span className="an-eng__eyebrow">
          ARCHENOVA / SCIENTIFIC COMPUTATION
        </span>

        <div
          className="an-analysis__symbol"
          aria-hidden="true"
        >
          <span>∑</span>
        </div>

        <h2 id="an-analysis-title">
          Mathematical &amp; Physical Analysis.
        </h2>

        <p className="an-analysis__statement">
          From mathematical structure
          to physical possibility.
        </p>

        <p>
          Evaluate governing equations,
          inspect dimensional consistency,
          explore parameter spaces, and
          derive model-dependent engineering
          constraints.
        </p>
      </header>

      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        hidden
        onChange={importAnalysis}
      />

      {/* MODEL CONNECTION */}

      <div className="an-eng__glass an-analysis__panel">
        <span className="an-eng__eyebrow">
          01 / MATHEMATICAL MODEL
        </span>

        <h3>
          Connect scientific knowledge.
        </h3>

        <label className="an-eng__field">
          <strong>
            Engineering mathematical model
          </strong>

          <span>
            Select a model from the current
            Engineering Project.
          </span>

          <select
            value={
              sourceAvailable
                ? definition!.modelId
                : ""
            }
            onChange={(event) =>
              selectModel(event.target.value)
            }
          >
            <option value="">
              Select mathematical model
            </option>

            {project.models.map((model) => (
              <option
                key={model.id}
                value={model.id}
              >
                {model.title ||
                  "Untitled model"}
              </option>
            ))}
          </select>
        </label>

        {project.models.length === 0 && (
          <p>
            Create a Mathematical Model
            in Engineering Workspace first.
          </p>
        )}

        {sourceModel && sourceAvailable && (
          <div className="an-analysis__source">
            <span className="an-eng__eyebrow">
              SOURCE FORMULATION
            </span>

            <code>{sourceModel.id}</code>

            <pre>
              {sourceModel.formulation ||
                "No formulation documented."}
            </pre>

            <button
              type="button"
              onClick={() =>
                updateDefinition({
                  expression:
                    sourceModel.formulation,
                })
              }
            >
              COPY FORMULATION TO EXPRESSION
            </button>
          </div>
        )}

        <div className="an-eng__actions">
          <button
            type="button"
            onClick={() =>
              fileInputRef.current?.click()
            }
          >
            IMPORT ANALYSIS
          </button>
        </div>
      </div>

      {definition && (
        <>
          {!sourceAvailable && (
            <p
              className="an-eng__message"
              role="alert"
            >
              The source model is unavailable.
              Evaluation is disabled until
              a valid model is selected.
            </p>
          )}

          {/* EXPRESSION */}

          <div className="an-eng__glass an-analysis__panel">
            <span className="an-eng__eyebrow">
              02 / GOVERNING EQUATION
            </span>

            <h3>
              Formalize the relationship.
            </h3>

            <label className="an-eng__field">
              <strong>Analysis title</strong>

              <input
                value={definition.title}
                onChange={(event) =>
                  updateDefinition({
                    title: event.target.value,
                  })
                }
              />
            </label>

            <label className="an-eng__field">
              <strong>
                Executable expression
              </strong>

              <span>
                Enter one real-valued
                expression, without an
                assignment or equality sign.
                Example: exp(-UA*t/Cth)
              </span>

              <textarea
                className="an-analysis__expression"
                rows={5}
                spellCheck={false}
                value={definition.expression}
                onChange={(event) =>
                  updateDefinition({
                    expression:
                      event.target.value,
                  })
                }
              />
            </label>

            <label className="an-eng__field">
              <strong>
                Expected output unit
              </strong>

              <UnitSelector
                value={definition.outputUnit}
                onChange={(value) =>
                  updateDefinition({
                    outputUnit: value,
                  })
                }
              />
            </label>

            <p className="an-analysis__hint">
              Supported operators:
              + − × ÷ ^.
              Functions: sqrt, abs, exp,
              log, log10, sin, cos, tan,
              asin, acos, atan, sinh,
              cosh, tanh.
              Constants: pi, e.
            </p>
          </div>

          {/* PHYSICAL VARIABLES */}

          <div className="an-eng__glass an-analysis__panel">
            <span className="an-eng__eyebrow">
              03 / PHYSICAL QUANTITIES
            </span>

            <h3>
              Define the physical state.
            </h3>

            <p>
              All input quantities are
              converted to coherent SI
              values before evaluation.
            </p>

            <div className="an-analysis__variables">
              {definition.variables.map(
                (variable, index) => (
                  <article
                    className="an-analysis__variable"
                    key={variable.id}
                  >
                    <header>
                      <span className="an-eng__eyebrow">
                        VARIABLE{" "}
                        {String(index + 1)
                          .padStart(2, "0")}
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          removeVariable(
                            variable.id
                          )
                        }
                      >
                        REMOVE
                      </button>
                    </header>

                    <div className="an-analysis__variable-grid">
                      <label className="an-eng__field">
                        <strong>Symbol</strong>

                        <input
                          value={variable.symbol}
                          placeholder="Cth"
                          spellCheck={false}
                          onChange={(event) =>
                            updateVariable(
                              variable.id,
                              {
                                symbol:
                                  event.target.value,
                              }
                            )
                          }
                        />
                      </label>

                      <label className="an-eng__field">
                        <strong>Value</strong>

                        <input
                          inputMode="decimal"
                          value={variable.value}
                          placeholder="1.0"
                          onChange={(event) =>
                            updateVariable(
                              variable.id,
                              {
                                value:
                                  event.target.value,
                              }
                            )
                          }
                        />
                      </label>

                      <label className="an-eng__field">
                        <strong>Unit</strong>

                        <UnitSelector
                          value={variable.unit}
                          onChange={(value) =>
                            updateVariable(
                              variable.id,
                              { unit: value }
                            )
                          }
                        />
                      </label>
                    </div>

                    <label className="an-eng__field">
                      <strong>
                        Physical meaning
                      </strong>

                      <input
                        value={
                          variable.description
                        }
                        onChange={(event) =>
                          updateVariable(
                            variable.id,
                            {
                              description:
                                event.target.value,
                            }
                          )
                        }
                      />
                    </label>
                  </article>
                )
              )}
            </div>

            <div className="an-eng__actions">
              <button
                type="button"
                onClick={addVariable}
              >
                + ADD PHYSICAL VARIABLE
              </button>
            </div>
          </div>

          {/* PARAMETRIC ANALYSIS */}

          <div className="an-eng__glass an-analysis__panel">
            <span className="an-eng__eyebrow">
              04 / PARAMETRIC ANALYSIS
            </span>

            <h3>
              Explore the possibility space.
            </h3>

            <label className="an-eng__field">
              <strong>
                Independent variable
              </strong>

              <select
                value={
                  definition.sweep.variable
                }
                onChange={(event) =>
                  updateDefinition({
                    sweep: {
                      ...definition.sweep,
                      variable:
                        event.target.value,
                    },
                  })
                }
              >
                <option value="">
                  No parameter sweep
                </option>

                {definition.variables
                  .filter(
                    (variable) =>
                      variable.symbol.trim()
                  )
                  .map((variable) => (
                    <option
                      key={variable.id}
                      value={
                        variable.symbol.trim()
                      }
                    >
                      {variable.symbol}
                      {" "}
                      ({variable.unit})
                    </option>
                  ))}
              </select>
            </label>

            <div className="an-analysis__variable-grid">
              <label className="an-eng__field">
                <strong>Minimum</strong>

                <input
                  inputMode="decimal"
                  value={
                    definition.sweep.minimum
                  }
                  onChange={(event) =>
                    updateDefinition({
                      sweep: {
                        ...definition.sweep,
                        minimum:
                          event.target.value,
                      },
                    })
                  }
                />
              </label>

              <label className="an-eng__field">
                <strong>Maximum</strong>

                <input
                  inputMode="decimal"
                  value={
                    definition.sweep.maximum
                  }
                  onChange={(event) =>
                    updateDefinition({
                      sweep: {
                        ...definition.sweep,
                        maximum:
                          event.target.value,
                      },
                    })
                  }
                />
              </label>

              <label className="an-eng__field">
                <strong>Samples</strong>

                <select
                  value={
                    definition.sweep.samples
                  }
                  onChange={(event) =>
                    updateDefinition({
                      sweep: {
                        ...definition.sweep,
                        samples: Number(
                          event.target.value
                        ),
                      },
                    })
                  }
                >
                  {[21, 51, 101, 201].map(
                    (samples) => (
                      <option
                        key={samples}
                        value={samples}
                      >
                        {samples}
                      </option>
                    )
                  )}
                </select>
              </label>
            </div>
          </div>

          {/* CONSTRAINTS */}

          <div className="an-eng__glass an-analysis__panel">
            <span className="an-eng__eyebrow">
              05 / PHYSICAL CONSTRAINTS
            </span>

            <h3>
              Define permissible outcomes.
            </h3>

            <p>
              Limits use the selected
              output unit. Empty limits
              are treated as unbounded.
            </p>

            <div className="an-analysis__constraint-grid">
              <label className="an-eng__field">
                <strong>
                  Minimum output
                </strong>

                <input
                  inputMode="decimal"
                  value={
                    definition.constraint.minimum
                  }
                  onChange={(event) =>
                    updateDefinition({
                      constraint: {
                        ...definition.constraint,
                        minimum:
                          event.target.value,
                      },
                    })
                  }
                />
              </label>

              <label className="an-eng__field">
                <strong>
                  Maximum output
                </strong>

                <input
                  inputMode="decimal"
                  value={
                    definition.constraint.maximum
                  }
                  onChange={(event) =>
                    updateDefinition({
                      constraint: {
                        ...definition.constraint,
                        maximum:
                          event.target.value,
                      },
                    })
                  }
                />
              </label>
            </div>

            <label className="an-eng__field">
              <strong>
                Governing assumptions
              </strong>

              <textarea
                rows={4}
                value={definition.assumptions}
                onChange={(event) =>
                  updateDefinition({
                    assumptions:
                      event.target.value,
                  })
                }
              />
            </label>

            <label className="an-eng__field">
              <strong>
                Limitations and boundaries
              </strong>

              <textarea
                rows={4}
                value={definition.limitations}
                onChange={(event) =>
                  updateDefinition({
                    limitations:
                      event.target.value,
                  })
                }
              />
            </label>

            <div className="an-eng__actions">
              <button
                type="button"
                disabled={!sourceAvailable}
                onClick={evaluate}
              >
                RUN PHYSICAL ANALYSIS ↗
              </button>
            </div>
          </div>

          {/* ANALYSIS RESULTS */}

          {result && sourceAvailable && (
            <div className="an-eng__glass an-analysis__panel">
              <span className="an-eng__eyebrow">
                06 / ANALYSIS RESULT
              </span>

              <h3>
                Inspect the mathematical
                consequences.
              </h3>

              <div className="an-analysis__result">
                <span className="an-eng__eyebrow">
                  CALCULATED OUTPUT
                </span>

                <strong>
                  {formatNumber(result.value)}
                </strong>

                <span>{result.unit}</span>
              </div>

              <div className="an-analysis__result-grid">
                <article>
                  <span>
                    DIMENSIONAL CONSISTENCY
                  </span>

                  <strong>
                    Consistent
                  </strong>

                  <p>
                    {formatDimension(
                      result.dimension
                    )}
                  </p>
                </article>

                <article>
                  <span>
                    MODEL CONSTRAINT
                  </span>

                  <strong>
                    {result.constraintStatus ===
                    "satisfied"
                      ? "Satisfied"
                      : result.constraintStatus ===
                        "violated"
                        ? "Violated"
                        : "Not defined"}
                  </strong>

                  <p>
                    Numerical comparison only.
                  </p>
                </article>
              </div>

              {result.sweep.length > 0 && (
                <div className="an-analysis__subsection">
                  <span className="an-eng__eyebrow">
                    PARAMETRIC RESPONSE
                  </span>

                  <AnalysisGraph
                    result={result}
                  />
                </div>
              )}

              <div className="an-analysis__subsection">
                <span className="an-eng__eyebrow">
                  LOCAL SENSITIVITY
                </span>

                <h3>
                  Identify influential
                  variables.
                </h3>

                <div className="an-eng__table-scroll">
                  <table>
                    <thead>
                      <tr>
                        <th scope="col">
                          Variable
                        </th>

                        <th scope="col">
                          ∂y/∂x
                        </th>

                        <th scope="col">
                          Derivative unit
                        </th>

                        <th scope="col">
                          Normalized sensitivity
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {result.sensitivity.map(
                        (item) => (
                          <tr key={item.symbol}>
                            <td>
                              {item.symbol}
                            </td>

                            <td>
                              {formatNumber(
                                item.derivative
                              )}
                            </td>

                            <td>
                              {result.unit}
                              {" / "}
                              {item.inputUnit}
                            </td>

                            <td>
                              {formatNumber(
                                item.normalized
                              )}
                            </td>
                          </tr>
                        )
                      )}
                    </tbody>
                  </table>
                </div>

                <p>
                  Normalized sensitivity
                  estimates the local
                  proportional change
                  in output relative to
                  a proportional change
                  in an input.
                </p>
              </div>

              <div className="an-analysis__warnings">
                <span className="an-eng__eyebrow">
                  EVIDENCE BOUNDARY
                </span>

                {result.warnings.map(
                  (warning) => (
                    <p key={warning}>
                      {warning}
                    </p>
                  )
                )}

                <p>
                  No experimental verification,
                  safety approval, or physical
                  realization is implied.
                </p>
              </div>
            </div>
          )}

          {/* PORTABLE ANALYSIS */}

          <div className="an-eng__glass an-analysis__panel">
            <span className="an-eng__eyebrow">
              07 / ANALYSIS EVIDENCE
            </span>

            <h3>
              Preserve the reasoning.
            </h3>

            <code>{definition.id}</code>

            <p>
              Preserve the expression,
              variables, units, assumptions,
              parameter sweep, constraints,
              and calculated results in
              a portable analysis record.
            </p>

            <div className="an-eng__actions">
              <button
                type="button"
                onClick={exportAnalysis}
              >
                EXPORT ANALYSIS JSON ↗
              </button>

              <button
                type="button"
                onClick={() =>
                  fileInputRef.current?.click()
                }
              >
                IMPORT ANALYSIS JSON
              </button>
            </div>

            <p className="an-eng__disclaimer">
              Analysis records are separate
              from the Engineering Project
              export. Preserve both files.
              No automatic saving or publishing.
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

      <footer className="an-eng__signature">
        MATHEMATICAL CONSISTENCY
        · PHYSICAL POSSIBILITY
        · REALITY RETAINS VETO
      </footer>
    </section>
  );
}
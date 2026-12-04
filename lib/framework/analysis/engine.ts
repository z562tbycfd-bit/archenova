/* ==========================================================
   ARCHENOVA / FRAMEWORK
   MATHEMATICAL & PHYSICAL ANALYSIS ENGINE
========================================================== */

import { parse } from "mathjs";

import {
  ANALYSIS_FORMAT,
  ANALYSIS_SCHEMA_VERSION,
  type AnalysisDefinition,
  type AnalysisPortableState,
  type AnalysisResult,
  type AnalysisVariable,
  type ConstraintStatus,
  type PhysicalQuantity,
  type SensitivityResult,
} from "./types";

import {
  DIMENSIONLESS,
  addDimensions,
  subtractDimensions,
  scaleDimension,
  sameDimension,
  isDimensionless,
  getUnit,
  formatDimension,
} from "./units";

/* ==========================================================
   EXECUTION BOUNDARIES
========================================================== */

const MAX_EXPRESSION_LENGTH = 4000;
const MAX_AST_NODES = 256;
const MAX_AST_DEPTH = 32;
const MAX_VARIABLES = 32;
const MAX_SWEEP_SAMPLES = 201;

const SYMBOL_PATTERN =
  /^[A-Za-z][A-Za-z0-9_]{0,31}$/;

const FUNCTIONS = new Set([
  "sqrt",
  "abs",
  "exp",
  "log",
  "log10",
  "sin",
  "cos",
  "tan",
  "asin",
  "acos",
  "atan",
  "sinh",
  "cosh",
  "tanh",
]);

const RESERVED_SYMBOLS = new Set([
  ...Array.from(FUNCTIONS),
  "pi",
  "e",
  "Infinity",
  "NaN",
  "constructor",
  "prototype",
  "__proto__",
]);

/* ==========================================================
   RESTRICTED SYNTAX TREE
========================================================== */

type SyntaxNode = {
  type: string;
  value?: unknown;
  name?: string;
  op?: string;
  fn?: SyntaxNode;
  args?: SyntaxNode[];
  content?: SyntaxNode;
};

/* ==========================================================
   NUMERIC VALIDATION
========================================================== */

function finite(
  value: number,
  context = "Calculation"
): number {
  if (!Number.isFinite(value)) {
    throw new Error(
      `${context} produced a non-finite value.`
    );
  }

  return value;
}

function readNumber(
  source: string,
  label: string
): number {
  if (!source.trim()) {
    throw new Error(`${label} is required.`);
  }

  const pattern =
    /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/;

  if (!pattern.test(source.trim())) {
    throw new Error(
      `${label} must be a real numeric value.`
    );
  }

  return finite(
    Number(source),
    label
  );
}

function quantity(
  value: number,
  dimension = DIMENSIONLESS
): PhysicalQuantity {
  return {
    value: finite(value),
    dimension,
  };
}

/* ==========================================================
   EXPRESSION NORMALIZATION
========================================================== */

export function normalizeExpression(
  expression: string
): string {
  return expression
    .replace(/[−–]/g, "-")
    .replace(/[×·]/g, "*")
    .replace(/÷/g, "/")
    .replace(/π/g, "pi")
    .replace(/²/g, "^2")
    .replace(/³/g, "^3")
    .trim();
}

/* ==========================================================
   AST VALIDATION

   No assignments.
   No property access.
   No arbitrary function calls.
   No arrays or executable scripts.
========================================================== */

function compileExpression(
  source: string
): SyntaxNode {
  const expression =
    normalizeExpression(source);

  if (
    !expression ||
    expression.length >
      MAX_EXPRESSION_LENGTH
  ) {
    throw new Error(
      "Expression is empty or exceeds the supported length."
    );
  }

  const root = parse(
    expression
  ) as unknown as SyntaxNode;

  let count = 0;

  function inspect(
    node: SyntaxNode,
    depth: number
  ): void {
    count += 1;

    if (
      count > MAX_AST_NODES ||
      depth > MAX_AST_DEPTH
    ) {
      throw new Error(
        "Expression complexity exceeds the supported limit."
      );
    }

    switch (node.type) {
      case "ConstantNode":
        if (
          typeof node.value !== "number" ||
          !Number.isFinite(node.value)
        ) {
          throw new Error(
            "Only finite real constants are supported."
          );
        }
        return;

      case "SymbolNode":
        if (
          !node.name ||
          !SYMBOL_PATTERN.test(node.name)
        ) {
          throw new Error(
            "Invalid mathematical symbol."
          );
        }
        return;

      case "ParenthesisNode":
        if (!node.content) {
          throw new Error(
            "Invalid parenthesized expression."
          );
        }

        inspect(node.content, depth + 1);
        return;

      case "OperatorNode": {
        const args = node.args ?? [];

        if (
          !node.op ||
          !["+", "-", "*", "/", "^"].includes(
            node.op
          )
        ) {
          throw new Error(
            "Unsupported mathematical operator."
          );
        }

        const validArity =
          args.length === 2 ||
          (
            args.length === 1 &&
            ["+", "-"].includes(node.op)
          );

        if (!validArity) {
          throw new Error(
            "Unsupported operator structure."
          );
        }

        args.forEach((arg) =>
          inspect(arg, depth + 1)
        );

        return;
      }

      case "FunctionNode":
        if (
          node.fn?.type !== "SymbolNode" ||
          !node.fn.name ||
          !FUNCTIONS.has(node.fn.name) ||
          node.args?.length !== 1
        ) {
          throw new Error(
            "Unsupported mathematical function."
          );
        }

        inspect(
          node.args[0],
          depth + 1
        );

        return;

      default:
        throw new Error(
          `Unsupported syntax: ${node.type}`
        );
    }
  }

  inspect(root, 0);

  return root;
}

/* ==========================================================
   PHYSICAL SCOPE
========================================================== */

type PhysicalScope =
  Map<string, PhysicalQuantity>;

function createScope(
  variables: AnalysisVariable[]
): PhysicalScope {
  if (variables.length > MAX_VARIABLES) {
    throw new Error(
      `Maximum ${MAX_VARIABLES} variables supported.`
    );
  }

  const scope: PhysicalScope = new Map([
    ["pi", quantity(Math.PI)],
    ["e", quantity(Math.E)],
  ]);

  for (const variable of variables) {
    const symbol = variable.symbol.trim();

    if (
      !SYMBOL_PATTERN.test(symbol) ||
      RESERVED_SYMBOLS.has(symbol)
    ) {
      throw new Error(
        `Invalid or reserved variable: ${symbol}`
      );
    }

    if (scope.has(symbol)) {
      throw new Error(
        `Duplicate variable: ${symbol}`
      );
    }

    const unit = getUnit(variable.unit);

    const value = readNumber(
      variable.value,
      symbol
    );

    scope.set(
      symbol,
      quantity(
        value * unit.factor,
        unit.dimension
      )
    );
  }

  return scope;
}

/* ==========================================================
   DIMENSION-AWARE EVALUATION
========================================================== */

function evaluateNode(
  node: SyntaxNode,
  scope: PhysicalScope
): PhysicalQuantity {
  switch (node.type) {
    case "ConstantNode":
      return quantity(
        node.value as number
      );

    case "SymbolNode": {
      const result = scope.get(
        node.name ?? ""
      );

      if (!result) {
        throw new Error(
          `Undefined variable: ${node.name}`
        );
      }

      return result;
    }

    case "ParenthesisNode":
      return evaluateNode(
        node.content!,
        scope
      );

    case "OperatorNode": {
      const args = node.args ?? [];

      const a = evaluateNode(
        args[0],
        scope
      );

      if (args.length === 1) {
        return quantity(
          node.op === "-"
            ? -a.value
            : a.value,
          a.dimension
        );
      }

      const b = evaluateNode(
        args[1],
        scope
      );

      switch (node.op) {
        case "+":
        case "-":
          if (
            !sameDimension(
              a.dimension,
              b.dimension
            )
          ) {
            throw new Error(
              "Addition or subtraction requires matching physical dimensions."
            );
          }

          return quantity(
            node.op === "+"
              ? a.value + b.value
              : a.value - b.value,
            a.dimension
          );

        case "*":
          return quantity(
            a.value * b.value,
            addDimensions(
              a.dimension,
              b.dimension
            )
          );

        case "/":
          if (b.value === 0) {
            throw new Error(
              "Division by zero."
            );
          }

          return quantity(
            a.value / b.value,
            subtractDimensions(
              a.dimension,
              b.dimension
            )
          );

        case "^":
          if (
            !isDimensionless(b.dimension)
          ) {
            throw new Error(
              "An exponent must be dimensionless."
            );
          }

          if (Math.abs(b.value) > 100) {
            throw new Error(
              "Exponent exceeds supported range."
            );
          }

          if (
            !isDimensionless(a.dimension) &&
            args[1].type !== "ConstantNode"
          ) {
            throw new Error(
              "A dimensional base requires a constant numeric exponent."
            );
          }

          return quantity(
            Math.pow(a.value, b.value),
            scaleDimension(
              a.dimension,
              b.value
            )
          );

        default:
          throw new Error(
            "Unsupported operator."
          );
      }
    }

    case "FunctionNode": {
      const name = node.fn!.name!;

      const a = evaluateNode(
        node.args![0],
        scope
      );

      if (name === "sqrt") {
        if (a.value < 0) {
          throw new Error(
            "Square root requires a non-negative real value."
          );
        }

        return quantity(
          Math.sqrt(a.value),
          scaleDimension(
            a.dimension,
            0.5
          )
        );
      }

      if (name === "abs") {
        return quantity(
          Math.abs(a.value),
          a.dimension
        );
      }

      if (
        !isDimensionless(a.dimension)
      ) {
        throw new Error(
          `${name} requires a dimensionless argument.`
        );
      }

      const functions:
        Record<string, (x: number) => number> =
      {
        exp: Math.exp,
        log: Math.log,
        log10: Math.log10,
        sin: Math.sin,
        cos: Math.cos,
        tan: Math.tan,
        asin: Math.asin,
        acos: Math.acos,
        atan: Math.atan,
        sinh: Math.sinh,
        cosh: Math.cosh,
        tanh: Math.tanh,
      };

      const fn = functions[name];

      if (!fn) {
        throw new Error(
          "Unsupported function."
        );
      }

      return quantity(
        fn(a.value)
      );
    }

    default:
      throw new Error(
        "Unsupported expression node."
      );
  }
}

/* ==========================================================
   OUTPUT UNIT VALIDATION
========================================================== */

function evaluateOutput(
  root: SyntaxNode,
  scope: PhysicalScope,
  outputUnit: string
): {
  quantity: PhysicalQuantity;
  value: number;
} {
  const result = evaluateNode(
    root,
    scope
  );

  const unit = getUnit(outputUnit);

  if (
    !sameDimension(
      result.dimension,
      unit.dimension
    )
  ) {
    throw new Error(
      `Output dimension mismatch. Calculated: ${formatDimension(
        result.dimension
      )}. Expected: ${formatDimension(
        unit.dimension
      )}.`
    );
  }

  return {
    quantity: result,
    value: finite(
      result.value / unit.factor
    ),
  };
}

/* ==========================================================
   CONSTRAINT EVALUATION
========================================================== */

function evaluateConstraint(
  value: number,
  minimum: string,
  maximum: string
): ConstraintStatus {
  const hasMin = Boolean(
    minimum.trim()
  );

  const hasMax = Boolean(
    maximum.trim()
  );

  if (!hasMin && !hasMax) {
    return "not-defined";
  }

  const min = hasMin
    ? readNumber(minimum, "Minimum constraint")
    : -Infinity;

  const max = hasMax
    ? readNumber(maximum, "Maximum constraint")
    : Infinity;

  if (min > max) {
    throw new Error(
      "Minimum constraint exceeds maximum constraint."
    );
  }

  return value >= min && value <= max
    ? "satisfied"
    : "violated";
}

/* ==========================================================
   SENSITIVITY ANALYSIS

   Central finite difference.
   Derivatives use declared input/output units.
========================================================== */

function evaluateSensitivity(
  root: SyntaxNode,
  scope: PhysicalScope,
  definition: AnalysisDefinition,
  baseline: number
): SensitivityResult[] {
  return definition.variables.map(
    (variable) => {
      const symbol = variable.symbol.trim();

      const original = scope.get(symbol)!;

      const input = readNumber(
        variable.value,
        symbol
      );

      const unit = getUnit(variable.unit);

      const h =
        Math.max(Math.abs(input), 1) *
        1e-5;

      const plus = new Map(scope);
      const minus = new Map(scope);

      plus.set(
        symbol,
        quantity(
          (input + h) * unit.factor,
          original.dimension
        )
      );

      minus.set(
        symbol,
        quantity(
          (input - h) * unit.factor,
          original.dimension
        )
      );

      try {
        const yp = evaluateOutput(
          root,
          plus,
          definition.outputUnit
        ).value;

        const ym = evaluateOutput(
          root,
          minus,
          definition.outputUnit
        ).value;

        const derivative = finite(
          (yp - ym) / (2 * h)
        );

        const normalized =
          baseline !== 0
            ? finite(
                derivative *
                input / baseline
              )
            : null;

        return {
          symbol,
          derivative,
          normalized,
          inputUnit: variable.unit,
        };
      } catch {
        return {
          symbol,
          derivative: null,
          normalized: null,
          inputUnit: variable.unit,
        };
      }
    }
  );
}

/* ==========================================================
   PARAMETRIC ANALYSIS
========================================================== */

function evaluateSweep(
  root: SyntaxNode,
  scope: PhysicalScope,
  definition: AnalysisDefinition
) {
  const sweep = definition.sweep;

  if (!sweep.variable) {
    return {
      points: [],
      unit: "",
      variable: "",
    };
  }

  const variable =
    definition.variables.find(
      (item) =>
        item.symbol.trim() ===
        sweep.variable
    );

  if (!variable) {
    throw new Error(
      "Sweep variable does not exist."
    );
  }

  const minimum = readNumber(
    sweep.minimum,
    "Sweep minimum"
  );

  const maximum = readNumber(
    sweep.maximum,
    "Sweep maximum"
  );

  if (maximum <= minimum) {
    throw new Error(
      "Sweep maximum must exceed minimum."
    );
  }

  if (
    !Number.isInteger(sweep.samples) ||
    sweep.samples < 2 ||
    sweep.samples > MAX_SWEEP_SAMPLES
  ) {
    throw new Error(
      `Sweep requires 2–${MAX_SWEEP_SAMPLES} samples.`
    );
  }

  const unit = getUnit(variable.unit);

  const points = Array.from(
    { length: sweep.samples },
    (_, index) => {
      const fraction =
        index / (sweep.samples - 1);

      const x = finite(
        minimum * (1 - fraction) +
        maximum * fraction
      );

      const local = new Map(scope);

      try {
        local.set(
          sweep.variable,
          quantity(
            x * unit.factor,
            unit.dimension
          )
        );

        const y = evaluateOutput(
          root,
          local,
          definition.outputUnit
        ).value;

        return { x, y };
      } catch {
        return { x, y: null };
      }
    }
  );

  return {
    points,
    unit: variable.unit,
    variable: sweep.variable,
  };
}

/* ==========================================================
   PUBLIC ANALYSIS ENGINE
========================================================== */

export function runPhysicalAnalysis(
  definition: AnalysisDefinition
): AnalysisResult {
  const root = compileExpression(
    definition.expression
  );

  const scope = createScope(
    definition.variables
  );

  const output = evaluateOutput(
    root,
    scope,
    definition.outputUnit
  );

  const constraintStatus =
    evaluateConstraint(
      output.value,
      definition.constraint.minimum,
      definition.constraint.maximum
    );

  const sensitivity =
    evaluateSensitivity(
      root,
      scope,
      definition,
      output.value
    );

  const sweep = evaluateSweep(
    root,
    scope,
    definition
  );

  const warnings: string[] = [
    "Dimensional consistency does not establish physical validity.",
    "Numerical calculations use finite-precision floating-point arithmetic.",
    "Sensitivity is a local finite-difference approximation.",
  ];

  if (
    sensitivity.some(
      (item) =>
        item.derivative === null
    )
  ) {
    warnings.push(
      "Some sensitivity estimates could not be evaluated."
    );
  }

  if (
    sweep.points.some(
      (point) => point.y === null
    )
  ) {
    warnings.push(
      "Some sweep points are undefined or outside the supported mathematical domain."
    );
  }

  return {
    value: output.value,
    valueSI: output.quantity.value,

    unit: definition.outputUnit,
    dimension: output.quantity.dimension,

    constraintStatus,
    sensitivity,

    sweep: sweep.points,
    sweepVariable: sweep.variable,
    sweepUnit: sweep.unit,

    evaluatedAt:
      new Date().toISOString(),

    warnings,
  };
}

/* ==========================================================
   ANALYSIS FACTORY
========================================================== */

export function createAnalysisVariable():
  AnalysisVariable {
  return {
    id: globalThis.crypto.randomUUID(),
    symbol: "",
    description: "",
    value: "",
    unit: "1",
  };
}

export function createAnalysisDefinition(
  projectId: string,
  modelId: string,
  title = "",
  expression = ""
): AnalysisDefinition {
  return {
    schemaVersion:
      ANALYSIS_SCHEMA_VERSION,

    id: `AN-ANA-${globalThis.crypto.randomUUID()}`,

    projectId,
    modelId,
    title,
    expression,
    outputUnit: "1",

    variables: [],

    sweep: {
      variable: "",
      minimum: "",
      maximum: "",
      samples: 101,
    },

    constraint: {
      minimum: "",
      maximum: "",
    },

    assumptions: "",
    limitations: "",
  };
}

/* ==========================================================
   PORTABLE STATE
========================================================== */

export function createAnalysisState(
  definition: AnalysisDefinition,
  result: AnalysisResult | null
): AnalysisPortableState {
  return {
    format: ANALYSIS_FORMAT,

    schemaVersion:
      ANALYSIS_SCHEMA_VERSION,

    exportedAt:
      new Date().toISOString(),

    definition,
    result,
  };
}

/* ==========================================================
   IMPORT VALIDATION

   Imported numerical results are not trusted.
   The definition is restored and evaluated again.
========================================================== */

function isObject(
  value: unknown
): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

function hasStrings(
  value: Record<string, unknown>,
  keys: string[]
): boolean {
  return keys.every(
    (key) =>
      typeof value[key] === "string"
  );
}

export function parseAnalysisState(
  source: string
): AnalysisDefinition {
  const value: unknown = JSON.parse(source);

  if (
    !isObject(value) ||
    value.format !== ANALYSIS_FORMAT ||
    value.schemaVersion !==
      ANALYSIS_SCHEMA_VERSION ||
    typeof value.exportedAt !== "string" ||
    !Number.isFinite(
      Date.parse(value.exportedAt)
    )
  ) {
    throw new Error(
      "Unsupported analysis portable state."
    );
  }

  const definition = value.definition;

  if (
    !isObject(definition) ||
    definition.schemaVersion !==
      ANALYSIS_SCHEMA_VERSION ||
    !hasStrings(definition, [
      "id",
      "projectId",
      "modelId",
      "title",
      "expression",
      "outputUnit",
      "assumptions",
      "limitations",
    ])
  ) {
    throw new Error(
      "Invalid analysis definition."
    );
  }

  if (
    !Array.isArray(definition.variables) ||
    definition.variables.length >
      MAX_VARIABLES ||
    !definition.variables.every(
      (item) =>
        isObject(item) &&
        hasStrings(item, [
          "id",
          "symbol",
          "description",
          "value",
          "unit",
        ])
    )
  ) {
    throw new Error(
      "Invalid analysis variables."
    );
  }

  const sweep = definition.sweep;
  const constraint = definition.constraint;

  if (
    !isObject(sweep) ||
    !hasStrings(sweep, [
      "variable",
      "minimum",
      "maximum",
    ]) ||
    typeof sweep.samples !== "number" ||
    !Number.isInteger(sweep.samples) ||
    sweep.samples < 2 ||
    sweep.samples > MAX_SWEEP_SAMPLES ||
    !isObject(constraint) ||
    !hasStrings(constraint, [
      "minimum",
      "maximum",
    ])
  ) {
    throw new Error(
      "Invalid analysis configuration."
    );
  }

  const restored =
    definition as unknown as AnalysisDefinition;

  if (
    new Set(
      restored.variables.map(
        (item) => item.id
      )
    ).size !== restored.variables.length
  ) {
    throw new Error(
      "Duplicate analysis variable identifiers."
    );
  }

  if (
    restored.expression.length >
      MAX_EXPRESSION_LENGTH
  ) {
    throw new Error(
      "Imported expression is too long."
    );
  }

  getUnit(restored.outputUnit);

  for (const variable of restored.variables) {
    getUnit(variable.unit);
  }

  return restored;
}
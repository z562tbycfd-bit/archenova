import "server-only";

import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";

/* ==========================================================
   ARCHENOVA / GENESIS

   SIGNAL EVIDENCE FOUNDATION

   Shared foundation for:

   01. Discover
   02. Invent
   03. Construct
   04. Simulate
   05. Synthesize
   06. Archive
========================================================== */

export const SIGNAL_CONFIG = {
  schemaVersion: 1,
  maximumSignals: 200,
  maximumFileBytes: 20 * 1024 * 1024,
  maximumTextLength: 20000,
  maximumQuantities: 40,
} as const;


/* ==========================================================
   SCIENTIFIC DOMAINS
========================================================== */

export type ScientificDomain =
  | "Physics"
  | "Space"
  | "Energy"
  | "Materials"
  | "Life Systems"
  | "Intelligence"
  | "Engineering"
  | "Unclassified";

export type ScientificPhenomenon =
  | "aerodynamics"
  | "orbital-dynamics"
  | "wave-propagation"
  | "mechanical-oscillation"
  | "thermal-transport"
  | "diffusion"
  | "electrical-circuit"
  | "crystal-structure"
  | "quantum-system"
  | "biological-system"
  | "network-system"
  | "energy-conversion"
  | "unresolved";

export type EvidenceLevel =
  | "source-linked-excerpt"
  | "source-linked-title"
  | "insufficient-source";

export type SourceField =
  | "title"
  | "summary"
  | "observation";


/* ==========================================================
   EVIDENCE TYPES
========================================================== */

export interface SignalQuantity {
  id: string;
  value: number;
  unit: string | null;
  context: string;
  raw: string;
  field: SourceField;
  status: "unverified-extraction";
}

export interface PhenomenonMatch {
  phenomenon: ScientificPhenomenon;
  domain: ScientificDomain;
  matchedTerms: string[];
  score: number;
}

export interface SignalEvidence {
  title: string;
  summary: string;
  observation: string;
  content: string;
  level: EvidenceLevel;
  fingerprint: string;
}

export interface SignalProvenance {
  publisher: string;
  originalUrl: string;
  publishedAt: string | null;
  updatedAt: string | null;
  sourceVerified: false;
}

export interface SignalInterpretation {
  category: string;
  implication: string;
  implications: string[];
  commentary: string;
  whyItMatters: string;
  uncertainty: string;
  confidence: number | null;
  state: string;
  strategicRelevance: string;
  capitalImplication: string;
  civilizationFunction: string;
  relatedTopics: string[];
  relatedOrgans: string[];
  civilizationDomains: string[];
  currentStage: string;
  expectedHorizon: string;
  horizonRationale: string;
  executionTiming: string;
  watchpoint: string;
  scores: Record<string, number>;
}

export interface GenesisSignal {
  id: string;
  originalId: string;

  title: string;

  provenance: SignalProvenance;

  evidence: SignalEvidence;

  interpretation: SignalInterpretation;

  domain: ScientificDomain;

  phenomenon: ScientificPhenomenon;

  phenomenonMatches: PhenomenonMatch[];

  concepts: string[];

  quantities: SignalQuantity[];

  eligibility: {
    discover: boolean;
    invent: boolean;
    construct: boolean;
    simulate: boolean;
    synthesize: boolean;
    archive: boolean;
  };

  limitations: string[];
}

export interface SignalCollection {
  schemaVersion: 1;

  updatedAt: string | null;

  fingerprint: string;

  signals: GenesisSignal[];

  statistics: {
    received: number;
    accepted: number;
    rejected: number;
    duplicates: number;
    truncated: number;
    sourceLinked: number;
    classified: number;
    modelCandidates: number;
  };

  error: string | null;
}


/* ==========================================================
   GENERAL UTILITIES
========================================================== */

function asRecord(
  value: unknown,
): Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  )
    ? value as Record<string, unknown>
    : {};
}

function cleanText(
  value: unknown,
): string {
  if (typeof value !== "string") {
    return "";
  }

  return value
    .slice(0, SIGNAL_CONFIG.maximumTextLength)
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function cleanArray(
  value: unknown,
): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return Array.from(
    new Set(
      value
        .slice(0, 100)
        .map(cleanText)
        .filter(Boolean),
    ),
  );
}

function finiteNumber(
  value: unknown,
): number | null {
  return (
    typeof value === "number" &&
    Number.isFinite(value)
  )
    ? value
    : null;
}

function validDate(
  value: unknown,
): string | null {
  if (
    typeof value !== "string" &&
    typeof value !== "number"
  ) {
    return null;
  }

  const date = new Date(value);

  return Number.isFinite(date.getTime())
    ? date.toISOString()
    : null;
}

function safeUrl(
  value: unknown,
): string {
  try {
    const url = new URL(cleanText(value));

    if (
      url.protocol !== "https:" &&
      url.protocol !== "http:"
    ) {
      return "";
    }

    if (url.username || url.password) {
      return "";
    }

    url.hash = "";

    return url.href;
  } catch {
    return "";
  }
}

function firstValidUrl(
  ...values: unknown[]
): string {
  for (const value of values) {
    const url = safeUrl(value);

    if (url) return url;
  }

  return "";
}

export function evidenceHash(
  value: string,
): string {
  return createHash("sha256")
    .update(value)
    .digest("hex");
}

function normalizeContent(
  value: string,
): string {
  return value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[‐‑‒–—]/g, "-")
    .replace(/\s+/g, " ")
    .trim();
}

function escapeRegExp(
  value: string,
): string {
  return value.replace(
    /[.*+?^${}()|[\]\\]/g,
    "\\$&",
  );
}

function containsTerm(
  content: string,
  term: string,
): boolean {
  const pattern = new RegExp(
    `(?:^|[^a-z0-9])${escapeRegExp(term)}(?:$|[^a-z0-9])`,
    "i",
  );

  return pattern.test(content);
}


/* ==========================================================
   SCIENTIFIC PHENOMENON RULES

   Classification uses source content only.

   ArcheNova-generated commentary, scores,
   implications and strategic categories
   are deliberately excluded.
========================================================== */

interface PhenomenonRule {
  phenomenon: ScientificPhenomenon;
  domain: ScientificDomain;
  terms: readonly string[];
  minimumMatches: number;
}

const PHENOMENON_RULES:
  readonly PhenomenonRule[] = [

  {
    phenomenon: "aerodynamics",
    domain: "Engineering",
    minimumMatches: 2,
    terms: [
      "aerodynamics",
      "aeronautics",
      "airfoil",
      "angle of attack",
      "velocity distribution",
      "pressure distribution",
      "canard",
      "wing",
      "computed flows",
      "drag coefficient",
      "lift coefficient",
      "boundary layer",
    ],
  },

  {
    phenomenon: "orbital-dynamics",
    domain: "Space",
    minimumMatches: 2,
    terms: [
      "orbital dynamics",
      "orbital mechanics",
      "orbital velocity",
      "orbit",
      "orbits",
      "gravitational",
      "gravity",
      "planetary motion",
      "celestial mechanics",
      "kepler",
      "satellite trajectory",
      "gravitational acceleration",
    ],
  },

  {
    phenomenon: "wave-propagation",
    domain: "Physics",
    minimumMatches: 2,
    terms: [
      "wave propagation",
      "wave equation",
      "interference",
      "diffraction",
      "wavelength",
      "wavefront",
      "optical wave",
      "acoustic wave",
      "photonic",
      "frequency",
      "amplitude",
    ],
  },

  {
    phenomenon: "mechanical-oscillation",
    domain: "Engineering",
    minimumMatches: 2,
    terms: [
      "mechanical oscillation",
      "oscillator",
      "oscillation",
      "oscillations",
      "vibration",
      "vibrations",
      "damping",
      "stiffness",
      "spring constant",
      "mechanical resonance",
      "natural frequency",
      "displacement",
    ],
  },

  {
    phenomenon: "thermal-transport",
    domain: "Energy",
    minimumMatches: 2,
    terms: [
      "heat transfer",
      "heat conduction",
      "thermal conductivity",
      "thermal transport",
      "thermal diffusion",
      "heat flux",
      "temperature gradient",
      "thermal diffusivity",
      "specific heat",
      "heat capacity",
    ],
  },

  {
    phenomenon: "diffusion",
    domain: "Physics",
    minimumMatches: 2,
    terms: [
      "diffusion",
      "diffusion coefficient",
      "concentration gradient",
      "molecular transport",
      "brownian motion",
      "fick",
      "particle diffusion",
      "mass transport",
      "diffusivity",
    ],
  },

  {
    phenomenon: "electrical-circuit",
    domain: "Engineering",
    minimumMatches: 2,
    terms: [
      "electrical circuit",
      "electric circuit",
      "voltage",
      "resistance",
      "capacitance",
      "inductance",
      "capacitor",
      "resistor",
      "kirchhoff",
      "electric current",
      "impedance",
    ],
  },

  {
    phenomenon: "crystal-structure",
    domain: "Materials",
    minimumMatches: 2,
    terms: [
      "crystal",
      "crystals",
      "crystalline",
      "crystal structure",
      "lattice",
      "unit cell",
      "superlattice",
      "moire",
      "moiré",
      "atomic structure",
      "crystallography",
      "bravais",
    ],
  },

  {
    phenomenon: "quantum-system",
    domain: "Physics",
    minimumMatches: 2,
    terms: [
      "quantum",
      "qubit",
      "qubits",
      "entanglement",
      "superposition",
      "quantum coherence",
      "quantum state",
      "hamiltonian",
      "quantum phase",
      "quantum tunneling",
      "quantum tunnelling",
    ],
  },

  {
    phenomenon: "biological-system",
    domain: "Life Systems",
    minimumMatches: 2,
    terms: [
      "protein",
      "proteins",
      "gene",
      "genes",
      "genome",
      "cellular",
      "cell membrane",
      "metabolism",
      "enzyme",
      "enzymes",
      "immune response",
      "neuron",
      "neurons",
      "tissue",
      "molecular biology",
    ],
  },

  {
    phenomenon: "network-system",
    domain: "Intelligence",
    minimumMatches: 2,
    terms: [
      "neural network",
      "graph neural network",
      "network topology",
      "information flow",
      "distributed system",
      "distributed computing",
      "communication network",
      "network propagation",
      "graph theory",
      "network nodes",
    ],
  },

  {
    phenomenon: "energy-conversion",
    domain: "Energy",
    minimumMatches: 2,
    terms: [
      "energy conversion",
      "energy storage",
      "conversion efficiency",
      "fuel cell",
      "electrolysis",
      "photovoltaic",
      "thermoelectric",
      "battery",
      "electrochemical",
      "energy density",
      "power density",
    ],
  },

];


/* ==========================================================
   PHENOMENON IDENTIFICATION

   Scores are lexical relevance scores.

   They are not probabilities, scientific
   confidence or experimental validation.
========================================================== */

export function identifyPhenomena(
  title: string,
  content: string,
): PhenomenonMatch[] {
  const normalizedTitle =
    normalizeContent(title);

  const normalizedContent =
    normalizeContent(content);

  const matches: PhenomenonMatch[] = [];

  for (const rule of PHENOMENON_RULES) {
    const matchedTerms =
      rule.terms.filter(
        (term) =>
          containsTerm(
            normalizedContent,
            term,
          ),
      );

    if (
      matchedTerms.length <
      rule.minimumMatches
    ) {
      continue;
    }

    const titleMatches =
      matchedTerms.filter(
        (term) =>
          containsTerm(
            normalizedTitle,
            term,
          ),
      ).length;

    matches.push({
      phenomenon: rule.phenomenon,
      domain: rule.domain,
      matchedTerms: [...matchedTerms],

      score:
        matchedTerms.length +
        titleMatches * 2,
    });
  }

  return matches.sort(
    (a, b) =>
      b.score - a.score ||
      a.phenomenon.localeCompare(
        b.phenomenon,
      ),
  );
}


/* ==========================================================
   SCIENTIFIC CONCEPT EXTRACTION
========================================================== */

const STOP_WORDS = new Set([
  "about",
  "after",
  "again",
  "against",
  "among",
  "article",
  "based",
  "because",
  "before",
  "being",
  "between",
  "could",
  "first",
  "found",
  "however",
  "including",
  "journal",
  "other",
  "published",
  "research",
  "researchers",
  "results",
  "science",
  "scientists",
  "should",
  "study",
  "studies",
  "their",
  "there",
  "these",
  "those",
  "through",
  "university",
  "using",
  "where",
  "which",
  "while",
  "would",
]);

export function extractConcepts(
  content: string,
  matches: PhenomenonMatch[],
): string[] {
  const scientificTerms = Array.from(
    new Set(
      matches.flatMap(
        (match) => match.matchedTerms,
      ),
    ),
  );

  const words =
    normalizeContent(content)
      .match(/[a-z][a-z0-9-]{3,}/g) ||
    [];

  const frequency =
    new Map<string, number>();

  for (const word of words) {
    if (STOP_WORDS.has(word)) {
      continue;
    }

    frequency.set(
      word,
      (frequency.get(word) || 0) + 1,
    );
  }

  const rankedWords = Array.from(
    frequency.entries(),
  )
    .sort(
      (a, b) =>
        b[1] - a[1] ||
        a[0].localeCompare(b[0]),
    )
    .map(([word]) => word);

  return Array.from(
    new Set([
      ...scientificTerms,
      ...rankedWords,
    ]),
  ).slice(0, 40);
}


/* ==========================================================
   QUANTITATIVE EVIDENCE EXTRACTION

   Preserve the original expression,
   source field and surrounding context.

   No automatic conversion to verified
   simulation parameters.
========================================================== */

const UNIT_PATTERN = [
  "km/s",
  "m/s²",
  "m/s2",
  "m/s",
  "cm/s",
  "mm/s",
  "m²/s",
  "m2/s",
  "W/m²",
  "W/m2",
  "W/mK",
  "N/m",
  "kg/m³",
  "kg/m3",
  "GHz",
  "MHz",
  "kHz",
  "Hz",
  "GPa",
  "MPa",
  "kPa",
  "Pa",
  "GeV",
  "MeV",
  "keV",
  "eV",
  "kWh",
  "MWh",
  "GWh",
  "GW",
  "MW",
  "kW",
  "W",
  "mJ",
  "kJ",
  "MJ",
  "J",
  "kg",
  "mg",
  "µg",
  "μg",
  "g",
  "km",
  "cm",
  "mm",
  "µm",
  "μm",
  "nm",
  "pm",
  "m",
  "ms",
  "µs",
  "μs",
  "ns",
  "ps",
  "s",
  "mV",
  "kV",
  "V",
  "mA",
  "A",
  "Ω",
  "°C",
  "°",
  "K",
  "%",
].sort(
  (a, b) => b.length - a.length,
).map(escapeRegExp).join("|");

export function extractQuantities(
  evidence: Pick<
    SignalEvidence,
    "title" | "summary" | "observation"
  >,
): SignalQuantity[] {
  const quantities: SignalQuantity[] = [];

  const seen = new Set<string>();

  const fields: SourceField[] = [
    "title",
    "summary",
    "observation",
  ];

  function addQuantity(
    field: SourceField,
    content: string,
    raw: string,
    numericValue: string,
    unit: string | null,
    index: number,
  ) {
    const value = Number(
      numericValue.replace("−", "-"),
    );

    if (!Number.isFinite(value)) {
      return;
    }

    const context = content.slice(
      Math.max(0, index - 90),
      Math.min(
        content.length,
        index + raw.length + 90,
      ),
    ).trim();

    const key = JSON.stringify([
      value,
      unit,
      context,
    ]);

    if (seen.has(key)) return;

    seen.add(key);

    quantities.push({
      id: evidenceHash(
        `${field}:${key}`,
      ).slice(0, 24),

      value,
      unit,
      context,
      raw,
      field,

      status: "unverified-extraction",
    });
  }

  for (const field of fields) {
    const content = evidence[field];

    const expression = new RegExp(
      `(?:^|[^a-zA-Z0-9.,])([+−-]?\\d+(?:\\.\\d+)?(?:[eE][+-]?\\d+)?)\\s*(${UNIT_PATTERN})(?![a-zA-Z0-9])`,
      "gu",
    );

    let match: RegExpExecArray | null;

    while (
      (match = expression.exec(content)) !== null
    ) {
      const raw =
        `${match[1]} ${match[2]}`;

      addQuantity(
        field,
        content,
        raw,
        match[1],
        match[2],
        match.index,
      );

      if (
        quantities.length >=
        SIGNAL_CONFIG.maximumQuantities
      ) {
        return quantities;
      }
    }

    /*
     * Explicit angle assignments.
     *
     * Example:
     * Computed Flows at Angle = 5
     *
     * Unit remains unknown when the
     * source excerpt does not specify it.
     */

    const assignments =
      /\b(?:angle|angle of attack)\s*=\s*([+−-]?\d+(?:\.\d+)?)(?:\s*(°|degrees?|deg))?/gi;

    while (
      (match = assignments.exec(content)) !== null
    ) {
      addQuantity(
        field,
        content,
        match[0],
        match[1],
        match[2] ? "°" : null,
        match.index,
      );

      if (
        quantities.length >=
        SIGNAL_CONFIG.maximumQuantities
      ) {
        return quantities;
      }
    }
  }

  return quantities;
}


/* ==========================================================
   SIGNAL INTERPRETATION

   Preserve existing ArcheNova assessments
   without promoting them to source evidence.
========================================================== */

function readInterpretation(
  record: Record<string, unknown>,
): SignalInterpretation {
  const rawScores =
    asRecord(record.score);

  const scores: Record<string, number> =
    {};

  for (
    const [key, value]
    of Object.entries(rawScores)
  ) {
    const numeric = finiteNumber(value);

    if (numeric !== null) {
      scores[key] = numeric;
    }
  }

  return {
    category: cleanText(record.category),

    implication:
      cleanText(record.implication),

    implications:
      cleanArray(record.implications),

    commentary:
      cleanText(record.commentary),

    whyItMatters:
      cleanText(record.whyItMatters),

    uncertainty:
      cleanText(record.uncertainty),

    confidence:
      finiteNumber(record.confidence),

    state:
      cleanText(record.state),

    strategicRelevance:
      cleanText(record.strategicRelevance),

    capitalImplication:
      cleanText(record.capitalImplication),

    civilizationFunction:
      cleanText(record.civilizationFunction),

    relatedTopics:
      cleanArray(record.relatedTopics),

    relatedOrgans:
      cleanArray(record.relatedOrgans),

    civilizationDomains:
      cleanArray(record.civilizationDomains),

    currentStage:
      cleanText(record.currentStage),

    expectedHorizon:
      cleanText(record.expectedHorizon),

    horizonRationale:
      cleanText(record.horizonRationale),

    executionTiming:
      cleanText(record.executionTiming),

    watchpoint:
      cleanText(record.watchpoint),

    scores,
  };
}


/* ==========================================================
   MODEL CANDIDATE ELIGIBILITY

   Eligibility means a candidate may enter
   the corresponding Genesis workflow.

   It does not establish physical validity.
========================================================== */

const MODEL_CANDIDATE_PHENOMENA =
  new Set<ScientificPhenomenon>([
    "aerodynamics",
    "orbital-dynamics",
    "wave-propagation",
    "mechanical-oscillation",
    "thermal-transport",
    "diffusion",
    "electrical-circuit",
    "crystal-structure",
    "network-system",
  ]);


/* ==========================================================
   SIGNAL NORMALIZATION
========================================================== */

export function normalizeSignal(
  input: unknown,
): GenesisSignal | null {
  const record = asRecord(input);

  const title = (
    cleanText(record.title) ||
    cleanText(record.headline) ||
    cleanText(record.name)
  ).slice(0, 500);

  if (!title) {
    return null;
  }

  const originalId =
    cleanText(record.id);

  const summary =
    cleanText(record.summary) ||
    cleanText(record.description) ||
    cleanText(record.abstract);

  const observation =
    cleanText(record.observation);

  const originalUrl = firstValidUrl(
    record.originalUrl,
    record.sourceUrl,
    record.url,
    record.link,
  );

  const publisher =
    cleanText(record.source) ||
    cleanText(record.publisher) ||
    "Unknown source";

  const content = Array.from(
    new Set([
      title,
      summary,
      observation,
    ].filter(Boolean)),
  ).join("\n");

  const publishedAt =
    validDate(record.publishedAt) ||
    validDate(record.ts);

  const updatedAt =
    validDate(record.updatedAt);

  const evidenceLevel: EvidenceLevel =
    !originalUrl
      ? "insufficient-source"
      : summary || observation
        ? "source-linked-excerpt"
        : "source-linked-title";

  const fingerprint = evidenceHash(
    JSON.stringify({
      title,
      summary,
      observation,
      originalUrl,
      publisher,
      publishedAt,
    }),
  );

  const evidence: SignalEvidence = {
    title,
    summary,
    observation,
    content,
    level: evidenceLevel,
    fingerprint,
  };

  const phenomenonMatches =
    identifyPhenomena(
      title,
      content,
    );

  const primary =
    phenomenonMatches[0];

  const domain: ScientificDomain =
    primary?.domain ||
    "Unclassified";

  const phenomenon:
    ScientificPhenomenon =
      primary?.phenomenon ||
      "unresolved";

  const concepts = extractConcepts(
    content,
    phenomenonMatches,
  );

  const quantities =
    extractQuantities(evidence);

  const sourceLinked =
    Boolean(originalUrl);

  const hasExcerpt =
    evidenceLevel ===
    "source-linked-excerpt";

  const classified =
    phenomenon !== "unresolved";

  const scientificCandidate =
    sourceLinked &&
    hasExcerpt &&
    classified;

  const limitations: string[] = [
    "Source content has not been independently verified.",
    "Classification is based on deterministic textual rules.",
    "Extracted quantities are not validated experimental parameters.",
  ];

  if (!sourceLinked) {
    limitations.push(
      "No valid original source URL.",
    );
  }

  if (!hasExcerpt) {
    limitations.push(
      "Insufficient source excerpt for scientific construction.",
    );
  }

  if (!classified) {
    limitations.push(
      "No supported scientific phenomenon identified.",
    );
  }

  if (quantities.length === 0) {
    limitations.push(
      "No explicit numerical quantities extracted.",
    );
  }

  if (
    quantities.some(
      (quantity) => quantity.unit === null,
    )
  ) {
    limitations.push(
      "One or more extracted quantities have unspecified units.",
    );
  }

  return {
    id: evidenceHash(
      originalUrl ||
      originalId ||
      title.toLowerCase(),
    ).slice(0, 24),

    originalId,

    title,

    provenance: {
      publisher,
      originalUrl,
      publishedAt,
      updatedAt,
      sourceVerified: false,
    },

    evidence,

    interpretation:
      readInterpretation(record),

    domain,

    phenomenon,

    phenomenonMatches,

    concepts,

    quantities,

    eligibility: {
      discover: sourceLinked,

      invent: scientificCandidate,

      construct: scientificCandidate,

      simulate:
        scientificCandidate &&
        MODEL_CANDIDATE_PHENOMENA.has(
          phenomenon,
        ),

      synthesize: scientificCandidate,

      archive: sourceLinked,
    },

    limitations,
  };
}


/* ==========================================================
   SIGNAL COLLECTION
========================================================== */

function emptyCollection(
  error: string | null,
): SignalCollection {
  return {
    schemaVersion: 1,

    updatedAt: null,

    fingerprint: "",

    signals: [],

    statistics: {
      received: 0,
      accepted: 0,
      rejected: 0,
      duplicates: 0,
      truncated: 0,
      sourceLinked: 0,
      classified: 0,
      modelCandidates: 0,
    },

    error,
  };
}

export function normalizeSignalCollection(
  input: unknown,
): SignalCollection {
  const root = asRecord(input);

  if (root.ok === false) {
    return emptyCollection(
      "Signal reports an unavailable state.",
    );
  }

  const items =
    Array.isArray(input)
      ? input
      : Array.isArray(root.items)
        ? root.items
        : Array.isArray(root.signals)
          ? root.signals
          : Array.isArray(root.data)
            ? root.data
            : null;

  if (!items) {
    return emptyCollection(
      "Unsupported Signal data format.",
    );
  }

  const signals: GenesisSignal[] = [];

  const seen = new Set<string>();

  let rejected = 0;
  let duplicates = 0;

  const limitedItems = items.slice(
    0,
    SIGNAL_CONFIG.maximumSignals,
  );

  for (const item of limitedItems) {
    const signal =
      normalizeSignal(item);

    if (!signal) {
      rejected++;
      continue;
    }

    if (seen.has(signal.id)) {
      duplicates++;
      continue;
    }

    seen.add(signal.id);

    signals.push(signal);
  }

  signals.sort(
    (a, b) =>
      (
        b.provenance.publishedAt
          ? Date.parse(
              b.provenance.publishedAt,
            )
          : 0
      ) -
      (
        a.provenance.publishedAt
          ? Date.parse(
              a.provenance.publishedAt,
            )
          : 0
      ) ||
      a.id.localeCompare(b.id),
  );

  const fingerprint = evidenceHash(
    JSON.stringify(
      signals.map((signal) => [
        signal.id,
        signal.evidence.fingerprint,
      ]),
    ),
  );

  return {
    schemaVersion: 1,

    updatedAt:
      validDate(root.updated) ||
      validDate(root.updatedAt),

    fingerprint,

    signals,

    statistics: {
      received: items.length,

      accepted: signals.length,

      rejected,

      duplicates,

      truncated:
        items.length -
        limitedItems.length,

      sourceLinked:
        signals.filter(
          (signal) =>
            Boolean(
              signal.provenance.originalUrl,
            ),
        ).length,

      classified:
        signals.filter(
          (signal) =>
            signal.phenomenon !==
            "unresolved",
        ).length,

      modelCandidates:
        signals.filter(
          (signal) =>
            signal.eligibility.simulate,
        ).length,
    },

    error: null,
  };
}


/* ==========================================================
   SERVER-SIDE SIGNAL LOADER

   No external database.
   No mandatory external AI.
   No browser-side Signal ingestion.
========================================================== */

export async function loadGenesisSignals():
  Promise<SignalCollection> {
  try {
    const filePath = path.join(
      process.cwd(),
      "public",
      "data",
      "signals.json",
    );

    const raw = await readFile(
      filePath,
    );

    if (
      raw.byteLength >
      SIGNAL_CONFIG.maximumFileBytes
    ) {
      return emptyCollection(
        "Signal data exceeds the supported size.",
      );
    }

    const parsed: unknown =
      JSON.parse(
        raw.toString("utf8"),
      );

    return normalizeSignalCollection(
      parsed,
    );
  } catch {
    return emptyCollection(
      "Signal data is unavailable.",
    );
  }
}


/* ==========================================================
   SHARED EVIDENCE ACCESS
========================================================== */

export function getSignalById(
  collection: SignalCollection,
  id: string,
): GenesisSignal | undefined {
  return collection.signals.find(
    (signal) => signal.id === id,
  );
}

export function getSignalsForOperation(
  collection: SignalCollection,
  operation:
    keyof GenesisSignal["eligibility"],
): GenesisSignal[] {
  return collection.signals.filter(
    (signal) =>
      signal.eligibility[operation],
  );
}

export function getSignalsByPhenomenon(
  collection: SignalCollection,
  phenomenon: ScientificPhenomenon,
): GenesisSignal[] {
  return collection.signals.filter(
    (signal) =>
      signal.phenomenon === phenomenon,
  );
}

export function getSignalsByDomain(
  collection: SignalCollection,
  domain: ScientificDomain,
): GenesisSignal[] {
  return collection.signals.filter(
    (signal) =>
      signal.domain === domain,
  );
}
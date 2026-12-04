/* ==========================================================
   ARCHENOVA / FRAMEWORK
   PHYSICAL UNIT & DIMENSION ENGINE
========================================================== */

import type {
  Dimension,
  PhysicalUnit,
} from "./types";

/* ==========================================================
   BASE DIMENSIONS
========================================================== */

export const DIMENSIONLESS: Dimension =
  [0, 0, 0, 0, 0, 0, 0];

const LENGTH: Dimension =
  [1, 0, 0, 0, 0, 0, 0];

const MASS: Dimension =
  [0, 1, 0, 0, 0, 0, 0];

const TIME: Dimension =
  [0, 0, 1, 0, 0, 0, 0];

const CURRENT: Dimension =
  [0, 0, 0, 1, 0, 0, 0];

const TEMPERATURE: Dimension =
  [0, 0, 0, 0, 1, 0, 0];

const AMOUNT: Dimension =
  [0, 0, 0, 0, 0, 1, 0];

const LUMINOUS: Dimension =
  [0, 0, 0, 0, 0, 0, 1];

/* ==========================================================
   UNIT REGISTRY
========================================================== */

function unit(
  symbol: string,
  factor: number,
  dimension: Dimension
): PhysicalUnit {
  return { symbol, factor, dimension };
}

export const PHYSICAL_UNITS: readonly PhysicalUnit[] = [
  unit("1", 1, DIMENSIONLESS),
  unit("%", 0.01, DIMENSIONLESS),
  unit("rad", 1, DIMENSIONLESS),
  unit("deg", Math.PI / 180, DIMENSIONLESS),

  // Length

  unit("m", 1, LENGTH),
  unit("km", 1000, LENGTH),
  unit("cm", 0.01, LENGTH),
  unit("mm", 0.001, LENGTH),
  unit("um", 1e-6, LENGTH),
  unit("nm", 1e-9, LENGTH),

  // Mass

  unit("kg", 1, MASS),
  unit("g", 0.001, MASS),
  unit("mg", 1e-6, MASS),

  // Time

  unit("s", 1, TIME),
  unit("ms", 0.001, TIME),
  unit("min", 60, TIME),
  unit("h", 3600, TIME),
  unit("day", 86400, TIME),

  // SI base quantities

  unit("A", 1, CURRENT),
  unit("mA", 0.001, CURRENT),
  unit("K", 1, TEMPERATURE),
  unit("mol", 1, AMOUNT),
  unit("cd", 1, LUMINOUS),

  // Geometry

  unit("m^2", 1, [2, 0, 0, 0, 0, 0, 0]),
  unit("m^3", 1, [3, 0, 0, 0, 0, 0, 0]),
  unit("L", 0.001, [3, 0, 0, 0, 0, 0, 0]),

  // Mechanics

  unit("m/s", 1, [1, 0, -1, 0, 0, 0, 0]),
  unit("km/h", 1000 / 3600,
    [1, 0, -1, 0, 0, 0, 0]),

  unit("m/s^2", 1,
    [1, 0, -2, 0, 0, 0, 0]),

  unit("kg/m^3", 1,
    [-3, 1, 0, 0, 0, 0, 0]),

  unit("N", 1, [1, 1, -2, 0, 0, 0, 0]),
  unit("kN", 1000, [1, 1, -2, 0, 0, 0, 0]),

  // Pressure

  unit("Pa", 1, [-1, 1, -2, 0, 0, 0, 0]),
  unit("kPa", 1000,
    [-1, 1, -2, 0, 0, 0, 0]),
  unit("MPa", 1e6,
    [-1, 1, -2, 0, 0, 0, 0]),
  unit("GPa", 1e9,
    [-1, 1, -2, 0, 0, 0, 0]),

  // Energy

  unit("J", 1, [2, 1, -2, 0, 0, 0, 0]),
  unit("kJ", 1000, [2, 1, -2, 0, 0, 0, 0]),
  unit("MJ", 1e6, [2, 1, -2, 0, 0, 0, 0]),
  unit("Wh", 3600, [2, 1, -2, 0, 0, 0, 0]),
  unit("kWh", 3.6e6,
    [2, 1, -2, 0, 0, 0, 0]),

  // Power

  unit("W", 1, [2, 1, -3, 0, 0, 0, 0]),
  unit("kW", 1000, [2, 1, -3, 0, 0, 0, 0]),
  unit("MW", 1e6, [2, 1, -3, 0, 0, 0, 0]),

  // Electrical engineering

  unit("V", 1, [2, 1, -3, -1, 0, 0, 0]),
  unit("mV", 0.001,
    [2, 1, -3, -1, 0, 0, 0]),

  unit("ohm", 1,
    [2, 1, -3, -2, 0, 0, 0]),

  unit("kohm", 1000,
    [2, 1, -3, -2, 0, 0, 0]),

  unit("F", 1,
    [-2, -1, 4, 2, 0, 0, 0]),

  unit("H", 1,
    [2, 1, -2, -2, 0, 0, 0]),

  unit("C", 1,
    [0, 0, 1, 1, 0, 0, 0]),

  unit("Hz", 1,
    [0, 0, -1, 0, 0, 0, 0]),

  unit("kHz", 1000,
    [0, 0, -1, 0, 0, 0, 0]),

  // Thermal engineering

  unit("J/K", 1,
    [2, 1, -2, 0, -1, 0, 0]),

  unit("kJ/K", 1000,
    [2, 1, -2, 0, -1, 0, 0]),

  unit("MJ/K", 1e6,
    [2, 1, -2, 0, -1, 0, 0]),

  unit("J/(kg*K)", 1,
    [2, 0, -2, 0, -1, 0, 0]),

  unit("W/K", 1,
    [2, 1, -3, 0, -1, 0, 0]),

  unit("W/(m*K)", 1,
    [1, 1, -3, 0, -1, 0, 0]),

  unit("W/(m^2*K)", 1,
    [0, 1, -3, 0, -1, 0, 0]),

  // Fluid and material quantities

  unit("Pa*s", 1,
    [-1, 1, -1, 0, 0, 0, 0]),

  unit("m^3/s", 1,
    [3, 0, -1, 0, 0, 0, 0]),

  unit("kg/s", 1,
    [0, 1, -1, 0, 0, 0, 0]),

  unit("mol/m^3", 1,
    [-3, 0, 0, 0, 0, 1, 0]),
];

/* ==========================================================
   UNIT LOOKUP
========================================================== */

export function getUnit(
  symbol: string
): PhysicalUnit {
  const result = PHYSICAL_UNITS.find(
    (item) => item.symbol === symbol
  );

  if (!result) {
    throw new Error(
      `Unsupported physical unit: ${symbol}`
    );
  }

  return result;
}

/* ==========================================================
   DIMENSION OPERATIONS
========================================================== */

export function sameDimension(
  a: Dimension,
  b: Dimension
): boolean {
  return a.every(
    (value, index) =>
      Math.abs(value - b[index]) < 1e-9
  );
}

export function addDimensions(
  a: Dimension,
  b: Dimension
): Dimension {
  return a.map(
    (value, index) => value + b[index]
  ) as unknown as Dimension;
}

export function subtractDimensions(
  a: Dimension,
  b: Dimension
): Dimension {
  return a.map(
    (value, index) => value - b[index]
  ) as unknown as Dimension;
}

export function scaleDimension(
  dimension: Dimension,
  exponent: number
): Dimension {
  const result = dimension.map(
    (value) => value * exponent
  );

  if (
    result.some(
      (value) =>
        !Number.isFinite(value) ||
        Math.abs(value) > 1000
    )
  ) {
    throw new Error(
      "Dimension exponent exceeds supported range."
    );
  }

  return result as unknown as Dimension;
}

export function isDimensionless(
  dimension: Dimension
): boolean {
  return sameDimension(
    dimension,
    DIMENSIONLESS
  );
}

/* ==========================================================
   DIMENSION REPRESENTATION
========================================================== */

export function formatDimension(
  dimension: Dimension
): string {
  const names = [
    "L", "M", "T", "I", "Θ", "N", "J"
  ];

  const parts = dimension.flatMap(
    (value, index) => {
      if (Math.abs(value) < 1e-9) {
        return [];
      }

      if (Math.abs(value - 1) < 1e-9) {
        return [names[index]];
      }

      return [
        `${names[index]}^${Number(
          value.toFixed(6)
        )}`,
      ];
    }
  );

  return parts.length
    ? parts.join(" · ")
    : "Dimensionless";
}

/* ==========================================================
   UNIT CONVERSION
========================================================== */

export function convertPhysicalValue(
  value: number,
  from: string,
  to: string
): number {
  const source = getUnit(from);
  const target = getUnit(to);

  if (
    !sameDimension(
      source.dimension,
      target.dimension
    )
  ) {
    throw new Error(
      `Incompatible units: ${from} and ${to}`
    );
  }

  const result =
    value * source.factor / target.factor;

  if (!Number.isFinite(result)) {
    throw new Error(
      "Unit conversion produced a non-finite value."
    );
  }

  return result;
}
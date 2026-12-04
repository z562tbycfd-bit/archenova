/* ==========================================================
   ARCHENOVA / FRAMEWORK
   ENGINEERING CORE
========================================================== */

import {
  ENGINEERING_FORMAT,
  ENGINEERING_SCHEMA_VERSION,
  VERIFICATION_METHODS,
  type EngineeringCollection,
  type EngineeringComponent,
  type EngineeringEntity,
  type EngineeringModel,
  type EngineeringPortableState,
  type EngineeringProject,
  type EngineeringRecord,
  type EngineeringRequirement,
  type EngineeringVerification,
  type RequirementTrace,
} from "./types";

/* ==========================================================
   IDENTITY
========================================================== */

const now = () => new Date().toISOString();

function createId(prefix: string): string {
  return `${prefix}-${globalThis.crypto.randomUUID()}`;
}

function createEntity(
  prefix: string
): EngineeringEntity {
  const timestamp = now();

  return {
    id: createId(prefix),
    title: "",
    description: "",
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

/* ==========================================================
   PROJECT FACTORY
========================================================== */

export function createEngineeringProject():
  EngineeringProject {
  const timestamp = now();

  return {
    schemaVersion: ENGINEERING_SCHEMA_VERSION,

    id: createId("AN-ENG"),
    title: "",
    author: "",
    objective: "",
    scope: "",
    governingConstraints: "",

    createdAt: timestamp,
    updatedAt: timestamp,
    version: 1,

    requirements: [],
    models: [],
    components: [],
    verifications: [],
  };
}

/* ==========================================================
   RECORD FACTORIES
========================================================== */

export function createRequirement():
  EngineeringRequirement {
  return {
    ...createEntity("REQ"),

    rationale: "",
    targetValue: "",
    unit: "",
    operatingConditions: "",
    acceptanceCriteria: "",
    constraints: "",
  };
}

export function createModel(): EngineeringModel {
  return {
    ...createEntity("MOD"),

    requirementIds: [],

    formulation: "",
    variables: "",
    assumptions: "",
    boundaryConditions: "",
    uncertainty: "",
    limitations: "",
    falsificationConditions: "",
    references: "",
  };
}

export function createComponent():
  EngineeringComponent {
  return {
    ...createEntity("SYS"),

    requirementIds: [],
    modelIds: [],
    dependencyIds: [],

    function: "",
    inputs: "",
    outputs: "",
    interfaces: "",
    resources: "",
    operatingEnvelope: "",
    failureModes: "",
    safetyConstraints: "",
    recoveryStrategy: "",
  };
}

export function createVerification():
  EngineeringVerification {
  return {
    ...createEntity("VER"),

    requirementIds: [],
    modelIds: [],
    componentIds: [],

    method: "Test",

    procedure: "",
    measurementVariables: "",
    controls: "",
    acceptanceCriteria: "",
    uncertainty: "",
    requiredEvidence: "",
    stopConditions: "",
    independentReview: "",
  };
}

/* ==========================================================
   PROJECT MUTATION
========================================================== */

export function touchProject(
  project: EngineeringProject
): EngineeringProject {
  return {
    ...project,
    updatedAt: now(),
    version: project.version + 1,
  };
}

export function addEngineeringRecord(
  project: EngineeringProject,
  collection: EngineeringCollection
): {
  project: EngineeringProject;
  recordId: string;
} {
  switch (collection) {
    case "requirements": {
      const record = createRequirement();

      return {
        project: touchProject({
          ...project,
          requirements: [
            ...project.requirements,
            record,
          ],
        }),
        recordId: record.id,
      };
    }

    case "models": {
      const record = createModel();

      return {
        project: touchProject({
          ...project,
          models: [...project.models, record],
        }),
        recordId: record.id,
      };
    }

    case "components": {
      const record = createComponent();

      return {
        project: touchProject({
          ...project,
          components: [
            ...project.components,
            record,
          ],
        }),
        recordId: record.id,
      };
    }

    case "verifications": {
      const record = createVerification();

      return {
        project: touchProject({
          ...project,
          verifications: [
            ...project.verifications,
            record,
          ],
        }),
        recordId: record.id,
      };
    }
  }
}

/* ==========================================================
   RECORD UPDATE
========================================================== */

const IMMUTABLE_FIELDS = new Set([
  "id",
  "createdAt",
  "updatedAt",
]);

function patchRecord<T extends EngineeringRecord>(
  record: T,
  field: string,
  value: string | string[]
): T {
  if (
    IMMUTABLE_FIELDS.has(field) ||
    !Object.prototype.hasOwnProperty.call(
      record,
      field
    )
  ) {
    return record;
  }

  return {
    ...record,
    [field]: value,
    updatedAt: now(),
  };
}

export function updateEngineeringRecord(
  project: EngineeringProject,
  collection: EngineeringCollection,
  recordId: string,
  field: string,
  value: string | string[]
): EngineeringProject {
  if (
    !project[collection].some(
      (record) => record.id === recordId
    )
  ) {
    return project;
  }

  const update = <T extends EngineeringRecord>(
    records: T[]
  ): T[] =>
    records.map((record) =>
      record.id === recordId
        ? patchRecord(record, field, value)
        : record
    );

  switch (collection) {
    case "requirements":
      return touchProject({
        ...project,
        requirements: update(
          project.requirements
        ),
      });

    case "models":
      return touchProject({
        ...project,
        models: update(project.models),
      });

    case "components":
      return touchProject({
        ...project,
        components: update(project.components),
      });

    case "verifications":
      return touchProject({
        ...project,
        verifications: update(
          project.verifications
        ),
      });
  }
}

/* ==========================================================
   REFERENCE PROTECTION
========================================================== */

export function getReferenceCount(
  project: EngineeringProject,
  id: string
): number {
  return (
    project.models.filter((record) =>
      record.requirementIds.includes(id)
    ).length +

    project.components.filter(
      (record) =>
        record.requirementIds.includes(id) ||
        record.modelIds.includes(id) ||
        record.dependencyIds.includes(id)
    ).length +

    project.verifications.filter(
      (record) =>
        record.requirementIds.includes(id) ||
        record.modelIds.includes(id) ||
        record.componentIds.includes(id)
    ).length
  );
}

export function removeEngineeringRecord(
  project: EngineeringProject,
  collection: EngineeringCollection,
  id: string
): EngineeringProject {
  if (getReferenceCount(project, id) > 0) {
    throw new Error(
      "This record is referenced by another engineering record. Remove its references first."
    );
  }

  switch (collection) {
    case "requirements":
      return touchProject({
        ...project,
        requirements:
          project.requirements.filter(
            (record) => record.id !== id
          ),
      });

    case "models":
      return touchProject({
        ...project,
        models: project.models.filter(
          (record) => record.id !== id
        ),
      });

    case "components":
      return touchProject({
        ...project,
        components: project.components.filter(
          (record) => record.id !== id
        ),
      });

    case "verifications":
      return touchProject({
        ...project,
        verifications:
          project.verifications.filter(
            (record) => record.id !== id
          ),
      });
  }
}

/* ==========================================================
   REQUIREMENT TRACEABILITY

   Documentation and linkage only.
   This is not scientific verification.
========================================================== */

export function getRequirementTrace(
  project: EngineeringProject
): RequirementTrace[] {
  return project.requirements.map(
    (requirement) => {
      const modelCount =
        project.models.filter((model) =>
          model.requirementIds.includes(
            requirement.id
          )
        ).length;

      const componentCount =
        project.components.filter((component) =>
          component.requirementIds.includes(
            requirement.id
          )
        ).length;

      const verificationCount =
        project.verifications.filter(
          (verification) =>
            verification.requirementIds.includes(
              requirement.id
            )
        ).length;

      const specificationDocumented = Boolean(
        requirement.title.trim() &&
        requirement.description.trim() &&
        requirement.operatingConditions.trim() &&
        requirement.acceptanceCriteria.trim()
      );

      const designLinked = componentCount > 0;

      const verificationLinked =
        verificationCount > 0;

      return {
        requirementId: requirement.id,

        title:
          requirement.title.trim() ||
          "Untitled requirement",

        modelCount,
        componentCount,
        verificationCount,

        specificationDocumented,
        designLinked,
        verificationLinked,

        traceabilityComplete:
          specificationDocumented &&
          designLinked &&
          verificationLinked,
      };
    }
  );
}

/* ==========================================================
   PORTABLE STATE
========================================================== */

export function createEngineeringState(
  project: EngineeringProject
): EngineeringPortableState {
  return {
    format: ENGINEERING_FORMAT,
    schemaVersion: ENGINEERING_SCHEMA_VERSION,
    exportedAt: now(),
    project,
  };
}

/* ==========================================================
   IMPORT VALIDATION
========================================================== */

type UnknownRecord = Record<string, unknown>;

function isObject(
  value: unknown
): value is UnknownRecord {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

function hasStrings(
  value: UnknownRecord,
  fields: readonly string[]
): boolean {
  return fields.every(
    (field) => typeof value[field] === "string"
  );
}

function isStringArray(
  value: unknown
): value is string[] {
  return (
    Array.isArray(value) &&
    value.every(
      (item) => typeof item === "string"
    )
  );
}

function isDate(value: unknown): boolean {
  return (
    typeof value === "string" &&
    Number.isFinite(Date.parse(value))
  );
}

const ENTITY_FIELDS = [
  "id",
  "title",
  "description",
  "createdAt",
  "updatedAt",
] as const;

const REQUIREMENT_FIELDS = [
  "rationale",
  "targetValue",
  "unit",
  "operatingConditions",
  "acceptanceCriteria",
  "constraints",
] as const;

const MODEL_FIELDS = [
  "formulation",
  "variables",
  "assumptions",
  "boundaryConditions",
  "uncertainty",
  "limitations",
  "falsificationConditions",
  "references",
] as const;

const COMPONENT_FIELDS = [
  "function",
  "inputs",
  "outputs",
  "interfaces",
  "resources",
  "operatingEnvelope",
  "failureModes",
  "safetyConstraints",
  "recoveryStrategy",
] as const;

const VERIFICATION_FIELDS = [
  "method",
  "procedure",
  "measurementVariables",
  "controls",
  "acceptanceCriteria",
  "uncertainty",
  "requiredEvidence",
  "stopConditions",
  "independentReview",
] as const;

function validateCollection(
  value: unknown,
  prefix: string,
  fields: readonly string[],
  references: readonly string[]
): boolean {
  return (
    Array.isArray(value) &&
    value.every((record) => {
      if (!isObject(record)) return false;

      return (
        hasStrings(record, ENTITY_FIELDS) &&
        hasStrings(record, fields) &&

        typeof record.id === "string" &&
        record.id.startsWith(`${prefix}-`) &&
        record.id.length > prefix.length + 1 &&

        isDate(record.createdAt) &&
        isDate(record.updatedAt) &&

        references.every((field) =>
          isStringArray(record[field])
        )
      );
    })
  );
}

export function validateEngineeringProject(
  value: unknown
): asserts value is EngineeringProject {
  if (!isObject(value)) {
    throw new Error("Invalid engineering project.");
  }

  if (
    value.schemaVersion !==
      ENGINEERING_SCHEMA_VERSION ||

    !hasStrings(value, [
      "id",
      "title",
      "author",
      "objective",
      "scope",
      "governingConstraints",
      "createdAt",
      "updatedAt",
    ]) ||

    typeof value.id !== "string" ||
    !value.id.startsWith("AN-ENG-") ||

    !isDate(value.createdAt) ||
    !isDate(value.updatedAt) ||

    typeof value.version !== "number" ||
    !Number.isSafeInteger(value.version) ||
    value.version < 1
  ) {
    throw new Error(
      "Invalid project identity or metadata."
    );
  }

  if (
    !validateCollection(
      value.requirements,
      "REQ",
      REQUIREMENT_FIELDS,
      []
    ) ||

    !validateCollection(
      value.models,
      "MOD",
      MODEL_FIELDS,
      ["requirementIds"]
    ) ||

    !validateCollection(
      value.components,
      "SYS",
      COMPONENT_FIELDS,
      [
        "requirementIds",
        "modelIds",
        "dependencyIds",
      ]
    ) ||

    !validateCollection(
      value.verifications,
      "VER",
      VERIFICATION_FIELDS,
      [
        "requirementIds",
        "modelIds",
        "componentIds",
      ]
    )
  ) {
    throw new Error(
      "Invalid engineering record structure."
    );
  }

  const project =
    value as unknown as EngineeringProject;

  const allRecords = [
    ...project.requirements,
    ...project.models,
    ...project.components,
    ...project.verifications,
  ];

  const allIds = allRecords.map(
    (record) => record.id
  );

  if (
    new Set(allIds).size !== allIds.length
  ) {
    throw new Error(
      "Duplicate engineering record identifiers."
    );
  }

  const requirementIds = new Set(
    project.requirements.map(
      (record) => record.id
    )
  );

  const modelIds = new Set(
    project.models.map((record) => record.id)
  );

  const componentIds = new Set(
    project.components.map(
      (record) => record.id
    )
  );

  const assertReferences = (
    references: string[],
    available: Set<string>
  ) => {
    if (
      new Set(references).size !==
        references.length ||

      references.some(
        (id) => !available.has(id)
      )
    ) {
      throw new Error(
        "Invalid or duplicate record references."
      );
    }
  };

  for (const model of project.models) {
    assertReferences(
      model.requirementIds,
      requirementIds
    );
  }

  for (const component of project.components) {
    assertReferences(
      component.requirementIds,
      requirementIds
    );

    assertReferences(
      component.modelIds,
      modelIds
    );

    assertReferences(
      component.dependencyIds,
      componentIds
    );

    if (
      component.dependencyIds.includes(
        component.id
      )
    ) {
      throw new Error(
        "A component cannot reference itself as a dependency."
      );
    }
  }

  for (
    const verification of project.verifications
  ) {
    if (
      !VERIFICATION_METHODS.includes(
        verification.method
      )
    ) {
      throw new Error(
        "Invalid verification method."
      );
    }

    assertReferences(
      verification.requirementIds,
      requirementIds
    );

    assertReferences(
      verification.modelIds,
      modelIds
    );

    assertReferences(
      verification.componentIds,
      componentIds
    );
  }
}

/* ==========================================================
   RESTORE PORTABLE STATE
========================================================== */

export function parseEngineeringState(
  source: string
): EngineeringProject {
  const value: unknown = JSON.parse(source);

  if (
    !isObject(value) ||

    value.format !== ENGINEERING_FORMAT ||

    value.schemaVersion !==
      ENGINEERING_SCHEMA_VERSION ||

    !isDate(value.exportedAt)
  ) {
    throw new Error(
      "Unsupported Framework portable state."
    );
  }

  const project = value.project;

  validateEngineeringProject(project);

  return project;
}
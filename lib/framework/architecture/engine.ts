/* ==========================================================

   ARCHENOVA / FRAMEWORK

   STAGE 04 — SYSTEM ARCHITECTURE INTELLIGENCE

========================================================== */



export interface ArchitectureNode {

  id: string;

  title: string;

}



export interface ArchitectureEdge {

  id: string;



  // Provider → Dependent

  sourceId: string;

  targetId: string;



  kind:

    | "dependency"

    | "energy"

    | "material"

    | "information"

    | "control"

    | "mechanical"

    | "safety";



  propagatesFailure: boolean;

}



export interface ArchitectureGraph {

  nodes: ArchitectureNode[];

  edges: ArchitectureEdge[];

}



export interface FailureImpact {

  componentId: string;

  distance: number;

  path: string[];

}



export interface FailureAnalysis {

  originId: string;

  affected: FailureImpact[];

  unaffectedIds: string[];

  exposureRatio: number;

}



export interface DependencyAnalysis {

  componentId: string;



  directUpstream: string[];

  directDownstream: string[];



  allUpstream: string[];

  allDownstream: string[];

}



/* ==========================================================

   GRAPH VALIDATION

========================================================== */



const MAX_NODES = 1000;

const MAX_EDGES = 10000;



export function validateGraph(

  graph: ArchitectureGraph

): void {

  if (graph.nodes.length > MAX_NODES) {

    throw new Error(

      "System exceeds the supported component limit."

    );

  }



  if (graph.edges.length > MAX_EDGES) {

    throw new Error(

      "System exceeds the supported connection limit."

    );

  }



  const nodeIds = new Set<string>();



  for (const node of graph.nodes) {

    if (!node.id.trim()) {

      throw new Error(

        "Component identifier is required."

      );

    }



    if (nodeIds.has(node.id)) {

      throw new Error(

        `Duplicate component: ${node.id}`

      );

    }



    nodeIds.add(node.id);

  }



  const edgeIds = new Set<string>();



  for (const edge of graph.edges) {

    if (!edge.id.trim()) {

      throw new Error(

        "Connection identifier is required."

      );

    }



    if (edgeIds.has(edge.id)) {

      throw new Error(

        `Duplicate connection: ${edge.id}`

      );

    }



    edgeIds.add(edge.id);



    if (

      !nodeIds.has(edge.sourceId) ||

      !nodeIds.has(edge.targetId)

    ) {

      throw new Error(

        `Unresolved connection: ${edge.id}`

      );

    }

  }

}



/* ==========================================================

   ADJACENCY ARCHITECTURE

========================================================== */



type Adjacency = Map<string, Set<string>>;



function createAdjacency(

  graph: ArchitectureGraph,

  reverse = false,

  failureOnly = false

): Adjacency {

  const adjacency: Adjacency = new Map();



  for (const node of graph.nodes) {

    adjacency.set(node.id, new Set());

  }



  for (const edge of graph.edges) {

    if (

      failureOnly &&

      !edge.propagatesFailure

    ) {

      continue;

    }



    const source = reverse

      ? edge.targetId

      : edge.sourceId;



    const target = reverse

      ? edge.sourceId

      : edge.targetId;



    adjacency.get(source)!.add(target);

  }



  return adjacency;

}



/* ==========================================================

   BREADTH-FIRST SEARCH

========================================================== */



function traverse(

  adjacency: Adjacency,

  originId: string

): FailureImpact[] {

  if (!adjacency.has(originId)) {

    throw new Error(

      `Unknown component: ${originId}`

    );

  }



  const visited = new Set<string>([

    originId,

  ]);



  const queue: FailureImpact[] = [

    {

      componentId: originId,

      distance: 0,

      path: [originId],

    },

  ];



  let cursor = 0;



  while (cursor < queue.length) {

    const current = queue[cursor++];



    const neighbors =

      adjacency.get(current.componentId);



    if (!neighbors) continue;



    for (const next of neighbors) {

      if (visited.has(next)) continue;



      visited.add(next);



      queue.push({

        componentId: next,

        distance: current.distance + 1,

        path: [...current.path, next],

      });

    }

  }



  return queue;

}



/* ==========================================================

   DEPENDENCY INTELLIGENCE

========================================================== */



export function analyzeDependencies(

  graph: ArchitectureGraph,

  componentId: string

): DependencyAnalysis {

  validateGraph(graph);



  const downstream =

    createAdjacency(graph);



  const upstream =

    createAdjacency(graph, true);



  if (!downstream.has(componentId)) {

    throw new Error(

      "Selected component does not exist."

    );

  }



  return {

    componentId,



    directUpstream: Array.from(

      upstream.get(componentId) ?? []

    ),



    directDownstream: Array.from(

      downstream.get(componentId) ?? []

    ),



    allUpstream: traverse(

      upstream,

      componentId

    )

      .slice(1)

      .map((item) => item.componentId),



    allDownstream: traverse(

      downstream,

      componentId

    )

      .slice(1)

      .map((item) => item.componentId),

  };

}



/* ==========================================================

   CIRCULAR DEPENDENCY DETECTION



   Tarjan strongly connected components.

========================================================== */



export function detectCircularDependencies(

  graph: ArchitectureGraph

): string[][] {

  validateGraph(graph);



  const adjacency =

    createAdjacency(graph);



  let index = 0;



  const indices =

    new Map<string, number>();



  const lowLinks =

    new Map<string, number>();



  const stack: string[] = [];



  const onStack =

    new Set<string>();



  const cycles: string[][] = [];



  function visit(id: string): void {

    indices.set(id, index);

    lowLinks.set(id, index);



    index += 1;



    stack.push(id);

    onStack.add(id);



    for (

      const next of adjacency.get(id) ?? []

    ) {

      if (!indices.has(next)) {

        visit(next);



        lowLinks.set(

          id,

          Math.min(

            lowLinks.get(id)!,

            lowLinks.get(next)!

          )

        );

      } else if (onStack.has(next)) {

        lowLinks.set(

          id,

          Math.min(

            lowLinks.get(id)!,

            indices.get(next)!

          )

        );

      }

    }



    if (

      lowLinks.get(id) !== indices.get(id)

    ) {

      return;

    }



    const group: string[] = [];



    while (stack.length > 0) {

      const member = stack.pop()!;



      onStack.delete(member);

      group.push(member);



      if (member === id) break;

    }



    const selfLoop =

      group.length === 1 &&

      Boolean(

        adjacency.get(id)?.has(id)

      );



    if (group.length > 1 || selfLoop) {

      cycles.push(group);

    }

  }



  for (const node of graph.nodes) {

    if (!indices.has(node.id)) {

      visit(node.id);

    }

  }



  return cycles;

}



/* ==========================================================

   FAILURE PROPAGATION

========================================================== */



export function analyzeFailurePropagation(

  graph: ArchitectureGraph,

  originId: string

): FailureAnalysis {

  validateGraph(graph);



  const adjacency =

    createAdjacency(

      graph,

      false,

      true

    );



  const affected =

    traverse(adjacency, originId);



  const affectedIds = new Set(

    affected.map(

      (item) => item.componentId

    )

  );



  const unaffectedIds = graph.nodes

    .filter(

      (node) => !affectedIds.has(node.id)

    )

    .map((node) => node.id);



  return {

    originId,

    affected,

    unaffectedIds,



    exposureRatio:

      graph.nodes.length > 0

        ? affected.length /

          graph.nodes.length

        : 0,

  };

}



/* ==========================================================

   SYSTEM-WIDE STRUCTURAL EXPOSURE

========================================================== */



export function rankStructuralExposure(

  graph: ArchitectureGraph

) {

  validateGraph(graph);



  const adjacency =

    createAdjacency(

      graph,

      false,

      true

    );



  return graph.nodes

    .map((node) => {

      const affected =

        traverse(adjacency, node.id);



      return {

        componentId: node.id,

        title: node.title,



        downstreamCount:

          affected.length - 1,



        exposureRatio:

          affected.length /

          graph.nodes.length,

      };

    })

    .sort(

      (a, b) =>

        b.downstreamCount -

        a.downstreamCount

    );

}
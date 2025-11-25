export type NodeType = 'instruction' | 'question' | 'group' | 'condition';

export interface Position {
  x: number;
  y: number;
}

export interface VisualNode {
  id: string;
  type: NodeType;
  title?: string;
  content?: string; // Text content or description
  position: Position;
  data?: {
    linkedQuestionIds?: string[]; // For question nodes
    [key: string]: any;
  };
}

export interface VisualEdge {
  id: string;
  source: string;
  target: string;
  label?: string;
  sourceHandle?: string;
  targetHandle?: string;
}

export interface VisualModel {
  nodes: VisualNode[];
  edges: VisualEdge[];
}

export interface Transition {
  condition?: string; // e.g., "positive", "negative", or a value
  targetNodeId: string;
}

export type MachineNodeKind = 'question' | 'instruction' | 'branch' | 'start' | 'end';

export interface MachineNode {
  id: string;
  kind: MachineNodeKind;
  question_id?: string;
  scoring?: {
    [key: string]: number; // e.g., { "correct": 10, "incorrect": 0 }
  };
  transitions: Transition[];
}

export interface MachineModel {
  nodes: { [id: string]: MachineNode };
  startNodeId: string;
}

// For the Generator
export interface Skill {
  id: string;
  name: string;
}

export interface DBQuestion {
  id: string;
  text: string;
  skills: string[]; // skill IDs
  difficulty: number;
  checkpoints?: string[]; // Possible answers/outcomes
}

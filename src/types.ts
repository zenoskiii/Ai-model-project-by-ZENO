export interface Vertex {
  x: number;
  y: number;
  z: number;
}

export interface Face {
  indices: number[];
  color: string;
  normal?: Vertex;
  opacity?: number;
}

export interface Mesh3D {
  name: string;
  vertices: Vertex[];
  faces: Face[];
}

export type WorkspaceMode = 'Layout' | 'Modeling' | 'Sculpting' | 'Shading' | 'CloudRender';

export type ShadingMode = 'Wireframe' | 'Solid' | 'Material' | 'Rendered' | 'Hologram';

export interface SceneObject {
  id: string;
  name: string;
  type: 'Mesh' | 'Light' | 'Camera' | 'Grid';
  visible: boolean;
  selected: boolean;
}

export interface MaterialConfig {
  baseColor: string;
  metallic: number;    // 0 - 1
  roughness: number;   // 0 - 1
  emission: string;    // CSS color or empty
  specular: number;    // 0 - 1
}

export interface ModifierConfig {
  subdivisionLevel: number; // 0, 1, 2
  solidifyThickness: number; // 0 to 1 (0 = off)
  mirrorX: boolean;
}

export interface CloudRenderConfig {
  resolution: 'FullHD (1080p)' | 'UltraHD (4K)' | 'Cinematic (8K)';
  engine: 'Cycles Cloud (Path Tracing)' | 'Eevee Cloud (Rasterized)';
  samples: number;
  priority: 'Default Queued' | 'Express Compute (+1.5x)' | 'Super Priority GPU (+3.0x)';
  renderProgress: number; // 0 - 100
  isRendering: boolean;
  finalRenderUrl: string | null;
}

export interface CompanionBotState {
  expression: 'idle' | 'sleeping' | 'rendering' | 'cheering' | 'confused' | 'dancing';
  message: string;
  isDancing: boolean;
}

export interface GenerationState {
  prompt: string;
  category: 'interior' | 'character' | 'sculpt' | 'architecture';
  isGenerating: boolean;
  progress: number; // 0 to 100
  statusMessage: string;
  seed: number;
}

export interface GenerationNode {
  id: string;
  type: 'InputPrompt' | 'MeshGen' | 'Subdivide' | 'MaterialNode' | 'RenderOutput';
  title: string;
  x: number;
  y: number;
  inputs: { id: string; label: string; connectedTo?: { nodeAt: string, socketId: string } }[];
  outputs: { id: string; label: string }[];
  properties?: Record<string, any>;
}

export interface RenderLogLine {
  timestamp: string;
  level: 'info' | 'warn' | 'success' | 'system';
  message: string;
}

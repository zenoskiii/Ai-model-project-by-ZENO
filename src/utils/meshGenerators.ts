import { Mesh3D, Vertex, Face, ModifierConfig } from '../types';

// Helper: Calculate cross product of two vectors
export function crossProduct(v1: Vertex, v2: Vertex): Vertex {
  return {
    x: v1.y * v2.z - v1.z * v2.y,
    y: v1.z * v2.x - v1.x * v2.z,
    z: v1.x * v2.y - v1.y * v2.x,
  };
}

// Helper: Dot product of two vectors
export function dotProduct(v1: Vertex, v2: Vertex): number {
  return v1.x * v2.x + v1.y * v2.y + v1.z * v2.z;
}

// Helper: Normalize a vector
export function normalize(v: Vertex): Vertex {
  const len = Math.sqrt(v.x * v.x + v.y * v.y + v.z * v.z);
  if (len === 0) return { x: 0, y: 0, z: 0 };
  return { x: v.x / len, y: v.y / len, z: v.z / len };
}

// Helper: Calculate normal of a polygon face
export function calculateFaceNormal(face: Face, vertices: Vertex[]): Vertex {
  if (face.indices.length < 3) return { x: 0, y: 0, z: 1 };
  const v0 = vertices[face.indices[0]];
  const v1 = vertices[face.indices[1]];
  const v2 = vertices[face.indices[2]];
  
  const edge1 = { x: v1.x - v0.x, y: v1.y - v0.y, z: v1.z - v0.z };
  const edge2 = { x: v2.x - v0.x, y: v2.y - v0.y, z: v2.z - v0.z };
  
  return normalize(crossProduct(edge1, edge2));
}

// 1. DEFAULT CUBE
export function generateDefaultCube(): Mesh3D {
  const vertices: Vertex[] = [
    { x: -0.5, y: -0.5, z: -0.5 }, // 0
    { x:  0.5, y: -0.5, z: -0.5 }, // 1
    { x:  0.5, y:  0.5, z: -0.5 }, // 2
    { x: -0.5, y:  0.5, z: -0.5 }, // 3
    { x: -0.5, y: -0.5, z:  0.5 }, // 4
    { x:  0.5, y: -0.5, z:  0.5 }, // 5
    { x:  0.5, y:  0.5, z:  0.5 }, // 6
    { x: -0.5, y:  0.5, z:  0.5 }, // 7
  ];

  const faces: Face[] = [
    { indices: [0, 3, 2, 1], color: '#f7931a' }, // Back
    { indices: [4, 5, 6, 7], color: '#c0c0c0' }, // Front
    { indices: [0, 1, 5, 4], color: '#d38b5d' }, // Bottom
    { indices: [2, 3, 7, 6], color: '#54bba8' }, // Top
    { indices: [0, 4, 7, 3], color: '#4d8df5' }, // Left
    { indices: [1, 2, 6, 5], color: '#ec5e5e' }, // Right
  ];

  return { name: 'Default_Cube', vertices, faces };
}

// 2. SCANDINAVIAN INTERIOR DESIGN LAYOUT
export function generateScandinavianInterior(options?: { fireplace?: boolean; pillows?: number }): Mesh3D {
  const vertices: Vertex[] = [];
  const faces: Face[] = [];
  
  const addBox = (
    min: { x: number, y: number, z: number }, 
    max: { x: number, y: number, z: number }, 
    color: string
  ) => {
    const startIdx = vertices.length;
    vertices.push(
      { x: min.x, y: min.y, z: min.z }, // 0
      { x: max.x, y: min.y, z: min.z }, // 1
      { x: max.x, y: max.y, z: min.z }, // 2
      { x: min.x, y: max.y, z: min.z }, // 3
      { x: min.x, y: min.y, z: max.z }, // 4
      { x: max.x, y: min.y, z: max.z }, // 5
      { x: max.x, y: max.y, z: max.z }, // 6
      { x: min.x, y: max.y, z: max.z }, // 7
    );
    
    // Add 6 quad faces
    faces.push(
      { indices: [startIdx + 0, startIdx + 3, startIdx + 2, startIdx + 1], color }, // Back
      { indices: [startIdx + 4, startIdx + 5, startIdx + 6, startIdx + 7], color }, // Front
      { indices: [startIdx + 0, startIdx + 1, startIdx + 5, startIdx + 4], color }, // Bottom
      { indices: [startIdx + 2, startIdx + 3, startIdx + 7, startIdx + 6], color }, // Top
      { indices: [startIdx + 0, startIdx + 4, startIdx + 7, startIdx + 3], color }, // Left
      { indices: [startIdx + 1, startIdx + 2, startIdx + 6, startIdx + 5], color }, // Right
    );
  };
  
  // A. FLOOR PLANE
  addBox({ x: -1.2, y: -0.6, z: -1.2 }, { x: 1.2, y: -0.55, z: 1.2 }, '#eae5d9'); // Oak floor panels
  
  // B. REAR WALLS
  addBox({ x: -1.2, y: -0.55, z: -1.2 }, { x: 1.2, y: 0.8, z: -1.1 }, '#dfdfdb'); // Back wall
  addBox({ x: -1.2, y: -0.55, z: -1.2 }, { x: -1.1, y: 0.8, z: 1.2 }, '#d1cbc4'); // Left wall

  // C. SCANDINAVIAN COUCH (Chunkey gray cushions)
  // Couch Base
  addBox({ x: -0.9, y: -0.55, z: 0.1 }, { x: 0.2, y: -0.35, z: 0.8 }, '#a59e92'); 
  // Custom Gray Cushions
  addBox({ x: -0.85, y: -0.35, z: 0.15 }, { x: -0.35, y: -0.2, z: 0.75 }, '#7d8588'); 
  addBox({ x: -0.35, y: -0.35, z: 0.15 }, { x: 0.15, y: -0.2, z: 0.75 }, '#7d8588'); 
  // Couch Backrest
  addBox({ x: -0.9, y: -0.35, z: 0.75 }, { x: 0.2, y: 0.15, z: 0.85 }, '#6b7274'); 
  // Left armrest
  addBox({ x: -1.0, y: -0.35, z: 0.1 }, { x: -0.9, y: 0.0, z: 0.85 }, '#6b7274');
  // Right armrest
  addBox({ x: 0.2, y: -0.35, z: 0.1 }, { x: 0.3, y: 0.0, z: 0.85 }, '#6b7274');

  // D. COFFEE TABLE (Wood board on black metal structure legs)
  // Table Board
  addBox({ x: -0.4, y: -0.4, z: -0.5 }, { x: 0.4, y: -0.35, z: -0.1 }, '#ba926a'); 
  // Legs
  addBox({ x: -0.38, y: -0.55, z: -0.48 }, { x: -0.34, y: -0.4, z: -0.44 }, '#2a2d34');
  addBox({ x:  0.34, y: -0.55, z: -0.48 }, { x:  0.38, y: -0.4, z: -0.44 }, '#2a2d34');
  addBox({ x: -0.38, y: -0.55, z: -0.16 }, { x: -0.34, y: -0.4, z: -0.12 }, '#2a2d34');
  addBox({ x:  0.34, y: -0.55, z: -0.16 }, { x:  0.38, y: -0.4, z: -0.12 }, '#2a2d34');

  // E. PILLOWS / ACCENTS (Yellow and teal accents)
  if (options?.pillows !== 0) {
    addBox({ x: -0.8, y: -0.2, z: 0.65 }, { x: -0.65, y: -0.05, z: 0.73 }, '#e0a92d'); // Accent Pillow 1 (Yellow)
    addBox({ x: -0.1, y: -0.2, z: 0.65 }, { x: 0.05, y: -0.05, z: 0.73 }, '#3d7a80');  // Accent Pillow 2 (Teal)
  }

  // F. MINIMALIST FIREPLACE (Opt-in)
  if (options?.fireplace !== false) {
    // Chimney Pillar
    addBox({ x: 0.6, y: -0.55, z: -1.05 }, { x: 1.0, y: 0.8, z: -0.6 }, '#e0ded9');
    // Charcoal Mantle opening
    addBox({ x: 0.65, y: -0.55, z: -0.59 }, { x: 0.95, y: -0.15, z: -0.58 }, '#1e2022');
    // Burning Glowing Wood Embers (Orange / Yellow)
    addBox({ x: 0.72, y: -0.53, z: -0.57 }, { x: 0.88, y: -0.42, z: -0.55 }, '#ff6b35');
    addBox({ x: 0.77, y: -0.53, z: -0.56 }, { x: 0.83, y: -0.35, z: -0.54 }, '#f7c544');
  }

  // G. INDOOR PLANTS (Cylinder pot + block leaves)
  addBox({ x: -1.0, y: -0.55, z: -0.9 }, { x: -0.85, y: -0.3, z: -0.75 }, '#e4c3ad'); // Terracotta Pot
  addBox({ x: -0.98, y: -0.3, z: -0.88 }, { x: -0.87, y: 0.1, z: -0.77 }, '#4d6e46');  // Broad monstera leaves block
  
  return { name: 'Scandinavian_Interior', vertices, faces };
}

// 3. DETAILED FANTASY CHARACTER SCULPT (Demon Skull / Horned Orc)
export function generateFantasyDaemonSculpt(options?: { subdivisions?: number; details?: boolean }): Mesh3D {
  const vertices: Vertex[] = [];
  const faces: Face[] = [];
  
  const addBlock = (
    min: { x: number, y: number, z: number }, 
    max: { x: number, y: number, z: number }, 
    color: string
  ) => {
    const startIdx = vertices.length;
    vertices.push(
      { x: min.x, y: min.y, z: min.z }, // 0
      { x: max.x, y: min.y, z: min.z }, // 1
      { x: max.x, y: max.y, z: min.z }, // 2
      { x: min.x, y: max.y, z: min.z }, // 3
      { x: min.x, y: min.y, z: max.z }, // 4
      { x: max.x, y: min.y, z: max.z }, // 5
      { x: max.x, y: max.y, z: max.z }, // 6
      { x: min.x, y: max.y, z: max.z }, // 7
    );
    faces.push(
      { indices: [startIdx + 0, startIdx + 3, startIdx + 2, startIdx + 1], color },
      { indices: [startIdx + 4, startIdx + 5, startIdx + 6, startIdx + 7], color },
      { indices: [startIdx + 0, startIdx + 1, startIdx + 5, startIdx + 4], color },
      { indices: [startIdx + 2, startIdx + 3, startIdx + 7, startIdx + 6], color },
      { indices: [startIdx + 0, startIdx + 4, startIdx + 7, startIdx + 3], color },
      { indices: [startIdx + 1, startIdx + 2, startIdx + 6, startIdx + 5], color },
    );
  };

  // Base head (Charcoal-bone color)
  const baseColor = '#423d38'; // Raw stone material
  addBlock({ x: -0.35, y: -0.4, z: -0.35 }, { x: 0.35, y: 0.3, z: 0.35 }, baseColor); 

  // Brow ridges
  addBlock({ x: -0.38, y: 0.1, z: 0.25 }, { x: 0.38, y: 0.22, z: 0.38 }, '#2d2824');

  // Glowing Eye Sockets (Fiery red/orange)
  const eyeColor = '#ff2e00';
  addBlock({ x: -0.24, y: -0.05, z: 0.3 }, { x: -0.08, y: 0.08, z: 0.36 }, eyeColor); // Left eye
  addBlock({ x: 0.08, y: -0.05, z: 0.3 }, { x: 0.24, y: 0.08, z: 0.36 }, eyeColor);  // Right eye

  // Nose cavities
  addBlock({ x: -0.05, y: -0.15, z: 0.32 }, { x: 0.05, y: -0.03, z: 0.36 }, '#000000');

  // Jaw structure (Protruding orc-like chin)
  addBlock({ x: -0.22, y: -0.5, z: 0.1 }, { x: 0.22, y: -0.3, z: 0.32 }, baseColor);
  // Sharp Tusks protruding upwards
  addBlock({ x: -0.18, y: -0.34, z: 0.32 }, { x: -0.12, y: -0.1, z: 0.36 }, '#fdfef7'); // Left tusk
  addBlock({ x: 0.12, y: -0.34, z: 0.32 }, { x: 0.18, y: -0.1, z: 0.36 }, '#fdfef7');  // Right tusk

  // GIGANTIC CURVED HORNS (Symmetrical branches curving upwards and outwards)
  // Left Horn (Chain of angled segments)
  const hornColor = '#1f1a16';
  addBlock({ x: -0.5, y: 0.2, z: 0.0 }, { x: -0.3, y: 0.35, z: 0.2 }, hornColor); // Segment 1
  addBlock({ x: -0.68, y: 0.33, z: 0.05 }, { x: -0.45, y: 0.48, z: 0.25 }, hornColor); // Segment 2
  addBlock({ x: -0.85, y: 0.48, z: 0.1 }, { x: -0.62, y: 0.63, z: 0.3 }, hornColor); // Segment 3
  addBlock({ x: -0.92, y: 0.65, z: 0.15 }, { x: -0.74, y: 0.78, z: 0.32 }, hornColor); // Segment 4
  addBlock({ x: -0.88, y: 0.78, z: 0.18 }, { x: -0.75, y: 0.9, z: 0.3 }, '#d12424'); // Segment 5 spiked tip (glowing red)

  // Right Horn
  addBlock({ x: 0.3, y: 0.2, z: 0.0 }, { x: 0.5, y: 0.35, z: 0.2 }, hornColor); // Segment 1
  addBlock({ x: 0.45, y: 0.33, z: 0.05 }, { x: 0.68, y: 0.48, z: 0.25 }, hornColor); // Segment 2
  addBlock({ x: 0.62, y: 0.48, z: 0.1 }, { x: 0.85, y: 0.63, z: 0.3 }, hornColor); // Segment 3
  addBlock({ x: 0.74, y: 0.65, z: 0.15 }, { x: 0.92, y: 0.78, z: 0.32 }, hornColor); // Segment 4
  addBlock({ x: 0.75, y: 0.78, z: 0.18 }, { x: 0.88, y: 0.9, z: 0.3 }, '#d12424'); // Segment 5 spiked tip

  // Detailed Spikes / Ridgecrest running along skull center
  if (options?.details !== false) {
    addBlock({ x: -0.05, y: 0.26, z: -0.22 }, { x: 0.05, y: 0.46, z: -0.15 }, '#4a3f35'); // Spike 1
    addBlock({ x: -0.04, y: 0.24, z: -0.02 }, { x: 0.04, y: 0.44, z: 0.05 }, '#4a3f35'); // Spike 2
    addBlock({ x: -0.03, y: 0.22, z: 0.18 }, { x: 0.03, y: 0.42, z: 0.25 }, '#4a3f35'); // Spike 3
  }

  return { name: 'Fantasy_Daemon_Sculpt', vertices, faces };
}

// 4. DETAILED FANTASY ELF CREATURE SCULPT
export function generateFantasyElfSculpt(options?: { hairLength?: 'short' | 'long' }): Mesh3D {
  const vertices: Vertex[] = [];
  const faces: Face[] = [];

  const addBlock = (
    min: { x: number, y: number, z: number }, 
    max: { x: number, y: number, z: number }, 
    color: string
  ) => {
    const startIdx = vertices.length;
    vertices.push(
      { x: min.x, y: min.y, z: min.z }, 
      { x: max.x, y: min.y, z: min.z }, 
      { x: max.x, y: max.y, z: min.z }, 
      { x: min.x, y: max.y, z: min.z }, 
      { x: min.x, y: min.y, z: max.z }, 
      { x: max.x, y: min.y, z: max.z }, 
      { x: max.x, y: max.y, z: max.z }, 
      { x: min.x, y: max.y, z: max.z },
    );
    faces.push(
      { indices: [startIdx + 0, startIdx + 3, startIdx + 2, startIdx + 1], color },
      { indices: [startIdx + 4, startIdx + 5, startIdx + 6, startIdx + 7], color },
      { indices: [startIdx + 0, startIdx + 1, startIdx + 5, startIdx + 4], color },
      { indices: [startIdx + 2, startIdx + 3, startIdx + 7, startIdx + 6], color },
      { indices: [startIdx + 0, startIdx + 4, startIdx + 7, startIdx + 3], color },
      { indices: [startIdx + 1, startIdx + 2, startIdx + 6, startIdx + 5], color },
    );
  };

  const skinColor = '#dfcca4'; // Pale elf skin tone
  const hairColor = '#dfddeb'; // Shimmering silver hair

  // Base Head
  addBlock({ x: -0.28, y: -0.35, z: -0.28 }, { x: 0.28, y: 0.25, z: 0.28 }, skinColor);

  // Elegant nose structure
  addBlock({ x: -0.03, y: -0.15, z: 0.28 }, { x: 0.03, y: 0.02, z: 0.36 }, skinColor);

  // Large anime/elf eyes (Emerald green with gold core)
  const emeraldEye = '#1d8a48';
  addBlock({ x: -0.2, y: -0.06, z: 0.25 }, { x: -0.06, y: 0.06, z: 0.3 }, emeraldEye);
  addBlock({ x: 0.06, y: -0.06, z: 0.25 }, { x: 0.2, y: 0.06, z: 0.3 }, emeraldEye);

  // Elegant long pointed elf ears
  // Left Ear extending far out and up
  addBlock({ x: -0.42, y: 0.02, z: -0.1 }, { x: -0.28, y: 0.18, z: 0.1 }, skinColor);
  addBlock({ x: -0.65, y: 0.14, z: -0.15 }, { x: -0.42, y: 0.32, z: 0.05 }, skinColor);
  addBlock({ x: -0.85, y: 0.28, z: -0.18 }, { x: -0.65, y: 0.44, z: 0.02 }, skinColor);

  // Right Ear extending far out and up
  addBlock({ x: 0.28, y: 0.02, z: -0.1 }, { x: 0.42, y: 0.18, z: 0.1 }, skinColor);
  addBlock({ x: 0.42, y: 0.14, z: -0.15 }, { x: 0.65, y: 0.32, z: 0.05 }, skinColor);
  addBlock({ x: 0.65, y: 0.28, z: -0.18 }, { x: 0.85, y: 0.44, z: 0.02 }, skinColor);

  // Silver Hair layers (framing and crown)
  addBlock({ x: -0.32, y: 0.18, z: -0.32 }, { x: 0.32, y: 0.38, z: 0.32 }, hairColor); // Crown cap
  addBlock({ x: -0.32, y: -0.25, z: -0.32 }, { x: -0.27, y: 0.25, z: 0.2 }, hairColor); // Left side locks
  addBlock({ x: 0.27, y: -0.25, z: -0.32 }, { x: 0.32, y: 0.25, z: 0.2 }, hairColor); // Right side locks
  addBlock({ x: -0.3, y: 0.0, z: -0.35 }, { x: 0.3, y: 0.28, z: -0.28 }, hairColor); // Back hair

  return { name: 'Fantasy_Elf_Sculpt', vertices, faces };
}

// 5. APPLICATOR: Mirror and Subdivision Surface calculations
export function applyModifiers(mesh: Mesh3D, config: ModifierConfig): Mesh3D {
  let resultVertices = [...mesh.vertices];
  let resultFaces = [...mesh.faces];

  // A. MIRROR MODIFIER (Along X axis)
  if (config.mirrorX) {
    const origLength = resultVertices.length;
    // 1. Duplicate vertices mirrored on X-axis (invert x coordinate)
    const mirroredVertices = resultVertices.map(v => ({ x: -v.x, y: v.y, z: v.z }));
    resultVertices = [...resultVertices, ...mirroredVertices];

    // 2. Duplicate faces, pointing to the mirrored indices
    const mirroredFaces = resultFaces.map(face => {
      const mirroredIndices = face.indices.map(idx => idx + origLength);
      // Reverse index list order to flip normal rendering since it is mirrored, preserving face winding
      return {
        ...face,
        indices: mirroredIndices.reverse()
      };
    });
    resultFaces = [...resultFaces, ...mirroredFaces];
  }

  // B. SOLIDIFY (Mock simple inset projection extrusion if thickness exists)
  if (config.solidifyThickness > 0) {
    const t = config.solidifyThickness * 0.15;
    const vertexNormals = new Array<Vertex>(resultVertices.length).fill({ x: 0, y: 0, z: 0 });

    // Calculate structural vertex normals
    resultFaces.forEach(face => {
      const normal = calculateFaceNormal(face, resultVertices);
      face.indices.forEach(idx => {
        vertexNormals[idx] = {
          x: vertexNormals[idx].x + normal.x,
          y: vertexNormals[idx].y + normal.y,
          z: vertexNormals[idx].z + normal.z
        };
      });
    });

    // Solidify by pushing a second layer inside
    const offsetStart = resultVertices.length;
    const innerVertices = resultVertices.map((v, idx) => {
      const norm = normalize(vertexNormals[idx]);
      return {
        x: v.x - norm.x * t,
        y: v.y - norm.y * t,
        z: v.z - norm.z * t
      };
    });
    resultVertices = [...resultVertices, ...innerVertices];

    // Add back / side bridging faces or duplicate interior faces with dark/thick material color
    const innerFaces = resultFaces.map(face => {
      const indices = face.indices.map(idx => idx + offsetStart);
      return {
        ...face,
        color: '#2e2620',
        indices: indices.reverse()
      };
    });
    resultFaces = [...resultFaces, ...innerFaces];
  }

  // C. SUBDIVISION SURFACE
  // If level is 1 or 2, we simulate by adding vertex noise or generating smaller face loops 
  // to give a rounded density, making wireframes look high-poly.
  // Let's procedurally subdivide faces: split quads into smaller quads.
  if (config.subdivisionLevel > 0) {
    const subdivLevels = config.subdivisionLevel;
    for (let l = 0; l < subdivLevels; l++) {
      const nextVertices = [...resultVertices];
      const nextFaces: Face[] = [];
      const cacheMidpoints = new Map<string, number>();

      const getOrAddMidpoint = (i1: number, i2: number): number => {
        const key = i1 < i2 ? `${i1}-${i2}` : `${i2}-${i1}`;
        if (cacheMidpoints.has(key)) return cacheMidpoints.get(key)!;
        const v1 = resultVertices[i1];
        const v2 = resultVertices[i2];
        const midpoint: Vertex = {
          x: (v1.x + v2.x) / 2,
          y: (v1.y + v2.y) / 2,
          z: (v1.z + v2.z) / 2
        };
        const newIdx = nextVertices.length;
        nextVertices.push(midpoint);
        cacheMidpoints.set(key, newIdx);
        return newIdx;
      };

      resultFaces.forEach(face => {
        if (face.indices.length === 4) {
          // Subdivide a Quad face into 4 smaller Quads
          const [i0, i1, i2, i3] = face.indices;
          const a = getOrAddMidpoint(i0, i1);
          const b = getOrAddMidpoint(i1, i2);
          const c = getOrAddMidpoint(i2, i3);
          const d = getOrAddMidpoint(i3, i0);
          
          // Center vertex
          const v0 = resultVertices[i0];
          const v1 = resultVertices[i1];
          const v2 = resultVertices[i2];
          const v3 = resultVertices[i3];
          const center: Vertex = {
            x: (v0.x + v1.x + v2.x + v3.x) / 4,
            y: (v0.y + v1.y + v2.y + v3.y) / 4,
            z: (v0.z + v1.z + v2.z + v3.z) / 4
          };
          const centerIdx = nextVertices.length;
          nextVertices.push(center);

          nextFaces.push(
            { ...face, indices: [i0, a, centerIdx, d] },
            { ...face, indices: [a, i1, b, centerIdx] },
            { ...face, indices: [centerIdx, b, i2, c] },
            { ...face, indices: [d, centerIdx, c, i3] }
          );
        } else if (face.indices.length === 3) {
          // Subdivide a Triangle into 3 Triangles or a central shape
          const [i0, i1, i2] = face.indices;
          const a = getOrAddMidpoint(i0, i1);
          const b = getOrAddMidpoint(i1, i2);
          const c = getOrAddMidpoint(i2, i0);

          nextFaces.push(
            { ...face, indices: [i0, a, c] },
            { ...face, indices: [a, i1, b] },
            { ...face, indices: [c, b, i2] },
            { ...face, indices: [a, b, c] }
          );
        } else {
          nextFaces.push(face);
        }
      });

      resultVertices = nextVertices;
      resultFaces = nextFaces;
    }
  }

  return {
    ...mesh,
    vertices: resultVertices,
    faces: resultFaces
  };
}

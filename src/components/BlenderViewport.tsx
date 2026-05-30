import React, { useRef, useEffect, useState } from 'react';
import { 
  Mesh3D, 
  ShadingMode, 
  Vertex, 
  Face, 
  MaterialConfig 
} from '../types';
import { 
  calculateFaceNormal, 
  dotProduct, 
  normalize 
} from '../utils/meshGenerators';
import { 
  Maximize2, 
  Minimize2, 
  Grid, 
  Zap, 
  Sun, 
  Eye, 
  Video, 
  Move, 
  RotateCw, 
  Scaling, 
  MousePointer, 
  Circle, 
  Sparkles, 
  Compass
} from 'lucide-react';

interface BlenderViewportProps {
  mesh: Mesh3D;
  shadingMode: ShadingMode;
  setShadingMode: (mode: ShadingMode) => void;
  material: MaterialConfig;
  activeTool: string;
  setActiveTool: (tool: string) => void;
  onStatsChange?: (stats: { vertices: number; faces: number }) => void;
}

export default function BlenderViewport({
  mesh,
  shadingMode,
  setShadingMode,
  material,
  activeTool,
  setActiveTool,
  onStatsChange
}: BlenderViewportProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Orbit rotations
  const [rotX, setRotX] = useState<number>(25); // Pitch
  const [rotY, setRotY] = useState<number>(-45); // Yaw
  const [zoom, setZoom] = useState<number>(1.2);
  const [panX, setPanX] = useState<number>(0);
  const [panY, setPanY] = useState<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragMode, setDragMode] = useState<'orbit' | 'pan'>('orbit');
  
  const lastMousePos = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const [dimensions, setDimensions] = useState({ width: 600, height: 400 });

  // Continuous animation repaint for Hologram sweep line
  const [holoTick, setHoloTick] = useState<number>(0);
  useEffect(() => {
    if (shadingMode !== 'Hologram') return;
    let animId: number;
    const render = () => {
      setHoloTick(t => (t + 1) % 10000);
      animId = requestAnimationFrame(render);
    };
    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [shadingMode]);

  // Update statistics
  const onStatsChangeRef = useRef(onStatsChange);
  useEffect(() => {
    onStatsChangeRef.current = onStatsChange;
  }, [onStatsChange]);

  useEffect(() => {
    if (onStatsChangeRef.current) {
      onStatsChangeRef.current({
        vertices: mesh.vertices.length,
        faces: mesh.faces.length
      });
    }
  }, [mesh]);

  // Handle Container Resize
  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (let entry of entries) {
        const { width, height } = entry.contentRect;
        setDimensions({ width, height });
      }
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // Set canvas pixels
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = dimensions.width;
    canvas.height = dimensions.height;
  }, [dimensions]);

  // Orbit dragging handle
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    // Pan mode if middle-click (button === 1) or Shift-left key is active
    if (e.button === 1 || e.shiftKey) {
      setDragMode('pan');
    } else {
      setDragMode('orbit');
    }
    lastMousePos.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const deltaX = e.clientX - lastMousePos.current.x;
    const deltaY = e.clientY - lastMousePos.current.y;
    
    if (dragMode === 'orbit') {
      setRotY(prev => prev + deltaX * 0.7);
      setRotX(prev => Math.max(-85, Math.min(85, prev + deltaY * 0.7)));
    } else {
      setPanX(prev => prev + deltaX * 0.005 / zoom);
      setPanY(prev => prev - deltaY * 0.005 / zoom);
    }
    
    lastMousePos.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    setZoom(prev => Math.max(0.2, Math.min(5, prev - e.deltaY * 0.001)));
  };

  // Canvas drawing routine
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    ctx.clearRect(0, 0, width, height);

    const centerX = width / 2 + panX * width;
    const centerY = height / 2 - panY * height; // invert Y for canvas
    const scale = Math.min(width, height) * 0.45 * zoom;

    // View rotation angles
    const radX = (rotX * Math.PI) / 180;
    const radY = (rotY * Math.PI) / 180;

    const cosX = Math.cos(radX);
    const sinX = Math.sin(radX);
    const cosY = Math.cos(radY);
    const sinY = Math.sin(radY);

    // Light source vector (Blender-like Sun direction)
    const sunDirection = normalize({ x: 1, y: 3, z: 2 });

    // Transform coordinate handler (local to screen projected)
    const project = (v: Vertex): { x: number; y: number; z: number; px: number; py: number } => {
      // 1. Rotate around Y (yaw)
      let rx1 = v.x * cosY - v.z * sinY;
      let rz1 = v.x * sinY + v.z * cosY;

      // 2. Rotate around X (pitch)
      let ry2 = v.y * cosX - rz1 * sinX;
      let rz2 = v.y * sinX + rz1 * cosX;

      // Projection factor
      const distance = 4;
      const fov = distance / (distance + rz2);

      return {
        x: rx1,
        y: ry2,
        z: rz2,
        px: centerX + rx1 * scale * fov,
        py: centerY - ry2 * scale * fov // inverting Y
      };
    };

    // DRAW GRID FLOOR (Blender typical gray grid)
    ctx.lineWidth = 1;
    const gridRows = 10;
    const gridStep = 0.25;

    // Draw grid intersections on floor plane (y = -0.55)
    outer_loop: for (let i = -gridRows; i <= gridRows; i++) {
      // Coordinate along Z lines
      const p1 = project({ x: -gridRows * gridStep, y: -0.55, z: i * gridStep });
      const p2 = project({ x: gridRows * gridStep, y: -0.55, z: i * gridStep });
      
      // Coordinate along X lines
      const p3 = project({ x: i * gridStep, y: -0.55, z: -gridRows * gridStep });
      const p4 = project({ x: i * gridStep, y: -0.55, z: gridRows * gridStep });

      // Base grid color
      ctx.strokeStyle = i === 0 ? '#424c5e' : '#333842';
      
      // X Axis Highlight (Red line)
      if (i === 0) {
        ctx.strokeStyle = 'rgba(235, 78, 78, 0.6)'; // Red X-axis
        ctx.beginPath();
        ctx.moveTo(p1.px, p1.py);
        ctx.lineTo(p2.px, p2.py);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(78, 235, 78, 0.6)'; // Green Y-axis (actually Blender's depth is Y, up is Z)
        // Here we draw grid center axis
        ctx.beginPath();
        ctx.moveTo(p3.px, p3.py);
        ctx.lineTo(p4.px, p4.py);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(p1.px, p1.py);
        ctx.lineTo(p2.px, p2.py);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(p3.px, p3.py);
        ctx.lineTo(p4.px, p4.py);
        ctx.stroke();
      }
    }

    // PROJECT ALL MESH VERTICES
    const projectedVertices = mesh.vertices.map(v => project(v));

    // CALCULATE FACES SHADING AND SORT BY DEPTH (Painter's algorithm for proper sorting)
    const facesWithDepth = mesh.faces.map((face, index) => {
      // Find average depth Z of the face for painter's algorithm sorting
      let avgZ = 0;
      face.indices.forEach(idx => {
        avgZ += projectedVertices[idx]?.z || 0;
      });
      avgZ /= face.indices.length;

      return {
        face,
        index,
        depth: avgZ
      };
    });

    // Sort descending (renders back-most faces first)
    facesWithDepth.sort((a, b) => b.depth - a.depth);

    // DRAW FACES
    facesWithDepth.forEach(({ face }) => {
      ctx.beginPath();
      const firstIdx = face.indices[0];
      const firstP = projectedVertices[firstIdx];
      if (!firstP) return;

      ctx.moveTo(firstP.px, firstP.py);
      for (let k = 1; k < face.indices.length; k++) {
        const pt = projectedVertices[face.indices[k]];
        if (pt) ctx.lineTo(pt.px, pt.py);
      }
      ctx.closePath();

      // Shading computations based on ShadingMode
      if (shadingMode === 'Wireframe') {
        // Wireframe Mode: Just draw borders with slight light gray background
        ctx.fillStyle = 'rgba(30, 32, 38, 0.1)';
        ctx.fill();
        ctx.strokeStyle = '#cccccc';
        ctx.lineWidth = 1;
        ctx.stroke();
      } 
      else if (shadingMode === 'Solid') {
        // Flat Solid shading: standard Blender gray default sculpt style
        const normal = calculateFaceNormal(face, mesh.vertices);
        const lIntensity = Math.max(0.15, dotProduct(normal, sunDirection));
        
        // Face lighting gradient
        const colVal = Math.floor(110 + lIntensity * 100);
        ctx.fillStyle = `rgb(${colVal}, ${colVal + 5}, ${colVal + 15})`;
        ctx.fill();

        // Draw mesh wire overlay slightly darker
        ctx.strokeStyle = 'rgba(28, 29, 33, 0.45)';
        ctx.lineWidth = 0.8;
         ctx.stroke();
      } 
      else if (shadingMode === 'Material') {
        // Display custom user-configured material colors, metallic, roughness reflections
        const normal = calculateFaceNormal(face, mesh.vertices);
        const lIntensity = Math.max(0.15, dotProduct(normal, sunDirection));

        // Hex parsing to RGB
        let baseHex = face.color.startsWith('#') ? face.color : material.baseColor;
        let r = 120, g = 120, b = 120;
        if (baseHex.startsWith('#')) {
          const hex = baseHex.substring(1);
          if (hex.length === 6) {
            r = parseInt(hex.substring(0, 2), 16);
            g = parseInt(hex.substring(2, 4), 16);
            b = parseInt(hex.substring(4, 6), 16);
          }
        }

        // Apply metallic specular light points and roughness attenuation
        const specularFactor = material.metallic * (1 - material.roughness) * 0.45;
        const finalR = Math.min(255, Math.floor(r * lIntensity + specularFactor * 255));
        const finalG = Math.min(255, Math.floor(g * lIntensity + specularFactor * 255));
        const finalB = Math.min(255, Math.floor(b * lIntensity + specularFactor * 255));

        ctx.fillStyle = `rgb(${finalR}, ${finalG}, ${finalB})`;
        ctx.fill();

        ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
        ctx.lineWidth = 0.8;
        ctx.stroke();
      } 
      else if (shadingMode === 'Rendered') {
        // Ultimate Cycles simulated render preview
        const normal = calculateFaceNormal(face, mesh.vertices);
        const lIntensity = Math.max(0.08, dotProduct(normal, sunDirection));

        // Soft ambient occlusion simulation
        const centerDistanceMultiplier = Math.max(0.4, 1 - (face.indices.reduce((sum, idx) => {
          const v = mesh.vertices[idx];
          return sum + Math.sqrt(v.x*v.x + v.y*v.y + v.z*v.z);
        }, 0) / face.indices.length / 3));

        let baseHex = face.color.startsWith('#') ? face.color : material.baseColor;
        let r = 130, g = 130, b = 130;
        if (baseHex.startsWith('#')) {
          const hex = baseHex.substring(1);
          if (hex.length === 6) {
            r = parseInt(hex.substring(0, 2), 16);
            g = parseInt(hex.substring(2, 4), 16);
            b = parseInt(hex.substring(4, 6), 16);
          }
        }

        // Apply glossy and soft ambient shadows
        const shadow = lIntensity * centerDistanceMultiplier;
        const glossy = Math.pow(dotProduct(normal, sunDirection), 4) * material.metallic * 120;
        
        // Emitter glowing layer check
        let finalR, finalG, finalB;
        if (material.emission && face.color === '#ff6b35' || face.color === '#f7c544' || face.color === '#ff2e00') {
          // Self-emissions glow high intensity
          finalR = Math.min(255, r + 40);
          finalG = Math.min(255, g + 30);
          finalB = Math.min(255, b + 10);
        } else {
          finalR = Math.min(255, Math.floor(r * shadow + glossy));
          finalG = Math.min(255, Math.floor(g * shadow + glossy));
          finalB = Math.min(255, Math.floor(b * shadow + glossy * 1.1));
        }

        ctx.fillStyle = `rgb(${finalR}, ${finalG}, ${finalB})`;
        ctx.fill();

        // No harsh lines in actual render mode - elegant photorealistic smooth boundaries!
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.08)';
        ctx.lineWidth = 0.4;
        ctx.stroke();
      }
      else if (shadingMode === 'Hologram') {
        const normal = calculateFaceNormal(face, mesh.vertices);
        // Compute Fresnel facing ratio relative to standard viewport camera facing
        const lIntensity = Math.abs(dotProduct(normal, { x: 0, y: 0, z: 1 }));
        const fresnel = Math.max(0, 1 - lIntensity);

        // Holographic face color: glowing, semi-transparent electric-cyber cyan
        ctx.fillStyle = `rgba(6, 182, 212, ${0.1 + fresnel * 0.28})`;
        ctx.fill();

        // High intensity glowing border
        ctx.strokeStyle = `rgba(34, 211, 238, ${0.6 + fresnel * 0.4})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Technical matrix geometric lines inside faces
        ctx.strokeStyle = 'rgba(6, 182, 212, 0.2)';
        ctx.lineWidth = 0.5;
        ctx.setLineDash([1, 4]);
        ctx.beginPath();
        const pStart = projectedVertices[face.indices[0]];
        const pEnd = projectedVertices[face.indices[Math.floor(face.indices.length / 2)]];
        if (pStart && pEnd) {
          ctx.moveTo(pStart.px, pStart.py);
          ctx.lineTo(pEnd.px, pEnd.py);
          ctx.stroke();
        }
        ctx.setLineDash([]);
      }
    });

    // Hologram ambient viewport scanlines and vertical sweep card-laser line
    if (shadingMode === 'Hologram') {
      ctx.save();
      ctx.strokeStyle = 'rgba(6, 182, 212, 0.06)';
      ctx.lineWidth = 1;
      
      // Horizontal digital scanlines overlay
      for (let y = 0; y < height; y += 4) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Moving cyber pulse sweep line
      const sweepY = (holoTick * 1.5) % (height + 60) - 30;
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.3)';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = 'rgba(34, 211, 238, 0.9)';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(0, sweepY);
      ctx.lineTo(width, sweepY);
      ctx.stroke();

      // Additional glow flare
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.08)';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(0, sweepY);
      ctx.lineTo(width, sweepY);
      ctx.stroke();

      ctx.restore();
    }

    // DRAW HUD CAMERA & ACTIVE ITEM OVERLAYS
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#ffffff';
    ctx.setFont = '11px monospace';
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    
    // Draw viewport stats in top-left
    ctx.fillText(`(1) ${mesh.name} | Verts: ${mesh.vertices.length} | Faces: ${mesh.faces.length}`, 12, 22);
    ctx.fillText(`Active Tool: ${activeTool.toUpperCase()}`, 12, 38);

    // DRAW AXIS TRIPOD GIZMO IN GRAPHICS CORNER
    const gizmoX = width - 65;
    const gizmoY = 65;
    const gizmoScale = 30;

    const drawAxis = (axisVec: Vertex, label: string, color: string) => {
      // Rotate axis vector as normal vertex
      let rx = axisVec.x * cosY - axisVec.z * sinY;
      let rz = axisVec.x * sinY + axisVec.z * cosY;
      let ry = axisVec.y * cosX - rz * sinX;

      const px = gizmoX + rx * gizmoScale;
      const py = gizmoY - ry * gizmoScale;

      ctx.beginPath();
      ctx.moveTo(gizmoX, gizmoY);
      ctx.lineTo(px, py);
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(px, py, 4, 0, 2 * Math.PI);
      ctx.fillStyle = color;
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.font = '9px monospace';
      ctx.fillText(label, px + 4, py + 3);
    };

    // Blender Layout Axes: Z is UP (blue), X is RIGHT (red), Y is DEPTH (green)
    drawAxis({ x: 1, y: 0, z: 0 }, 'X', '#ff4545'); // X-axis
    drawAxis({ x: 0, y: 1, z: 0 }, 'Z', '#3ca6ff'); // Z-axis (up axis on Blender)
    drawAxis({ x: 0, y: 0, z: 1 }, 'Y', '#56e356'); // Y-axis depth

  }, [mesh, rotX, rotY, zoom, panX, panY, shadingMode, material, activeTool, holoTick]);

  const snapToAngle = (pitch: number, yaw: number) => {
    setRotX(pitch);
    setRotY(yaw);
  };

  return (
    <div 
      className="relative w-full h-full bg-[#1c1d22] border-r border-[#2d2e34] select-none flex flex-col"
      id="blender-active-viewport"
      ref={containerRef}
    >
      {/* Viewport Header/Toolbar */}
      <div className="flex justify-between items-center bg-[#28292e] px-3 py-1 text-xs text-[#b8b8b8] border-b border-[#1c1d22]">
        <div className="flex items-center gap-3">
          <span className="font-semibold text-white flex items-center gap-1">
            <Compass size={14} className="text-[#f7931a]" />
            3D Viewport
          </span>
          <span className="text-[#646464]">|</span>
          <button className="hover:text-white transition duration-150">View</button>
          <button className="hover:text-white transition duration-150">Select</button>
          <button className="hover:text-white transition duration-150">Add</button>
          <button className="hover:text-white transition duration-150 text-[#f7931a] font-medium flex items-center gap-1">
            <Sparkles size={11} /> Generate
          </button>
        </div>

        {/* Shading Selectors (Blender layout top-right spheres) */}
        <div className="flex items-center gap-1 bg-[#1e2025] px-2 py-0.5 rounded-md border border-[#3e4249]">
          <span className="mr-1 text-[10px] text-[#808080]">Viewport Shading:</span>
          
          <button 
            id="shading-wireframe"
            className={`p-1 rounded cursor-pointer ${shadingMode === 'Wireframe' ? 'bg-[#404552] text-white' : 'text-[#8c8c8c] hover:text-white'}`}
            title="Wireframe View"
            onClick={() => setShadingMode('Wireframe')}
          >
            <Grid size={13} />
          </button>
          
          <button 
            id="shading-solid"
            className={`p-1 rounded cursor-pointer ${shadingMode === 'Solid' ? 'bg-[#404552] text-white' : 'text-[#8c8c8c] hover:text-white'}`}
            title="Solid Shading"
            onClick={() => setShadingMode('Solid')}
          >
            <Circle size={13} className="fill-current" />
          </button>
          
          <button 
            id="shading-material"
            className={`p-1 rounded cursor-pointer ${shadingMode === 'Material' ? 'bg-[#404552] text-white' : 'text-[#8c8c8c] hover:text-white'}`}
            title="Material Preview"
            onClick={() => setShadingMode('Material')}
          >
            <Zap size={13} className="fill-current" />
          </button>
          
          <button 
            id="shading-rendered"
            className={`p-1 rounded cursor-pointer ${shadingMode === 'Rendered' ? 'bg-[#404552] text-[#f7931a]' : 'text-[#8c8c8c] hover:text-white'}`}
            title="Cycles Rendered"
            onClick={() => setShadingMode('Rendered')}
          >
            <Sun size={13} className="fill-current" />
          </button>

          <button 
            id="shading-hologram"
            className={`p-1 rounded cursor-pointer transition-all ${shadingMode === 'Hologram' ? 'bg-[#163b4a] border border-cyan-500/40 text-cyan-400 font-bold' : 'text-[#8c8c8c] hover:text-cyan-400'}`}
            title="Holographic Preview (Holo)"
            onClick={() => setShadingMode('Hologram')}
          >
            <Sparkles size={13} className={shadingMode === 'Hologram' ? 'animate-pulse' : ''} />
          </button>
        </div>
      </div>

      {/* Main interactive canvas area */}
      <div className="relative flex-1 w-full bg-[#1e2025] cursor-grab active:cursor-grabbing overflow-hidden">
        
        {/* Left Vertical Tools Toolbar (Iconic Blender left bracket) */}
        <div className="absolute left-2 top-4 bottom-4 w-10 bg-[#2b2d35]/90 border border-[#3f434f]/50 rounded-lg flex flex-col py-3 px-1.5 gap-2.5 items-center z-10 backdrop-blur-sm shadow-xl">
          <button 
            id="tool-select"
            className={`p-1.5 rounded-md cursor-pointer transition ${activeTool === 'select' ? 'bg-[#f7931a] text-white' : 'text-[#adb4c4] hover:bg-[#3d4254]'}`}
            onClick={() => setActiveTool('select')}
            title="Box Select (W)"
          >
            <MousePointer size={16} />
          </button>

          <button 
            id="tool-move"
            className={`p-1.5 rounded-md cursor-pointer transition ${activeTool === 'move' ? 'bg-[#f7931a] text-white' : 'text-[#adb4c4] hover:bg-[#3d4254]'}`}
            onClick={() => setActiveTool('move')}
            title="Move / Translate (G)"
          >
            <Move size={16} />
          </button>

          <button 
            id="tool-rotate"
            className={`p-1.5 rounded-md cursor-pointer transition ${activeTool === 'rotate' ? 'bg-[#f7931a] text-white' : 'text-[#adb4c4] hover:bg-[#3d4254]'}`}
            onClick={() => setActiveTool('rotate')}
            title="Rotate (R)"
          >
            <RotateCw size={16} />
          </button>

          <button 
            id="tool-scale"
            className={`p-1.5 rounded-md cursor-pointer transition ${activeTool === 'scale' ? 'bg-[#f7931a] text-white' : 'text-[#adb4c4] hover:bg-[#3d4254]'}`}
            onClick={() => setActiveTool('scale')}
            title="Scale Vertex (S)"
          >
            <Scaling size={16} />
          </button>

          <div className="w-full border-b border-[#3f434f]/60 my-1"></div>

          {/* Quick Sculpt additions */}
          <button 
            id="tool-clay"
            className={`p-1.5 rounded-md cursor-pointer transition ${activeTool === 'clay' ? 'bg-[#f7931a] text-white' : 'text-[#adb4c4] hover:bg-[#3d4254]'}`}
            onClick={() => setActiveTool('clay')}
            title="Sculpt Clay Brush (Radius)"
          >
            <Circle size={15} className="text-[#3ca6ff]" />
          </button>
          
          <button 
            id="tool-smooth"
            className={`p-1.5 rounded-md cursor-pointer transition ${activeTool === 'smooth' ? 'bg-[#f7931a] text-white' : 'text-[#adb4c4] hover:bg-[#3d4254]'}`}
            onClick={() => setActiveTool('smooth')}
            title="Sculpt Smooth (Shift+F)"
          >
            <Sparkles size={15} className="text-[#56e356]" />
          </button>
        </div>

        {/* Render Grid & Mesh Canvas */}
        <canvas 
          ref={canvasRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onWheel={handleWheel}
          className="absolute inset-0 w-full h-full block focus:outline-none"
        />

        {/* Shortcut Quick Controls floating panel bottom left */}
        <div className="absolute bottom-3 left-14 bg-[#23252d]/90 border border-[#3b3f46] px-3 py-2 rounded-lg text-[10px] text-[#acacac] backdrop-blur-sm max-w-[200px] shadow-lg pointer-events-none">
          <p className="font-semibold text-[#f7931a] mb-1">Blender Navigation:</p>
          <ul className="space-y-1">
            <li>• <span className="text-white">Left Drag:</span> Orbit Orbitals</li>
            <li>• <span className="text-white">Shift + Drag:</span> Pan Camera</li>
            <li>• <span className="text-white">Scroll Wheel:</span> Zoom Camera</li>
          </ul>
        </div>

        {/* Snapping views quick widgets */}
        <div className="absolute top-4 right-4 flex flex-col items-center gap-1.5 bg-[#2a2c34]/70 p-2 border border-[#40444f]/40 rounded-lg pointer-events-auto">
          <span className="text-[9px] text-[#a0a0a0] mb-0.5 font-sans">Snap Views</span>
          <div className="grid grid-cols-2 gap-1">
            <button 
              className="px-1.5 py-0.5 bg-[#3a3c46] hover:bg-[#4b4e5a] text-white rounded font-mono text-[9px] cursor-pointer"
              onClick={() => snapToAngle(0, 0)}
              title="Front View"
            >
              Front
            </button>
            <button 
              className="px-1.5 py-0.5 bg-[#3a3c46] hover:bg-[#4b4e5a] text-white rounded font-mono text-[9px] cursor-pointer"
              onClick={() => snapToAngle(90, 0)}
              title="Top View"
            >
              Top
            </button>
            <button 
              className="px-1.5 py-0.5 bg-[#3a3c46] hover:bg-[#4b4e5a] text-white rounded font-mono text-[9px] cursor-pointer"
              onClick={() => snapToAngle(0, -90)}
              title="Right View"
            >
              Right
            </button>
            <button 
              className="px-1.5 py-0.5 bg-[#3a3c46] hover:bg-[#4b4e5a] text-[#f7931a] rounded font-mono text-[9px] cursor-pointer flex items-center gap-0.5"
              onClick={() => { setRotX(25); setRotY(-45); setZoom(1.2); setPanX(0); setPanY(0); }}
              title="Reset View"
            >
              Reset
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

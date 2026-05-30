import React, { useState, useRef, useEffect } from 'react';
import { GenerationNode, MaterialConfig, ModifierConfig } from '../types';
import { 
  Network, 
  MapPin, 
  Settings, 
  Cpu, 
  Grid,
  Zap,
  Sliders,
  Sparkles
} from 'lucide-react';

interface NodeEditorProps {
  prompt: string;
  setPrompt: (p: string) => void;
  material: MaterialConfig;
  setMaterial: React.Dispatch<React.SetStateAction<MaterialConfig>>;
  modifiers: ModifierConfig;
  setModifiers: React.Dispatch<React.SetStateAction<ModifierConfig>>;
  isGenerating: boolean;
}

export default function NodeEditor({
  prompt,
  setPrompt,
  material,
  setMaterial,
  modifiers,
  setModifiers,
  isGenerating
}: NodeEditorProps) {
  
  // Starting node layout representing generation stream
  const [nodes, setNodes] = useState<GenerationNode[]>([
    {
      id: 'node_prompt',
      type: 'InputPrompt',
      title: 'Prompt Input (String)',
      x: 30,
      y: 60,
      inputs: [],
      outputs: [{ id: 'out_prompt', label: 'Prompt Str' }],
      properties: { text: prompt }
    },
    {
      id: 'node_mesh',
      type: 'MeshGen',
      title: 'AI Mesh Generator',
      x: 290,
      y: 30,
      inputs: [
        { id: 'in_prompt', label: 'Prompt Ref', connectedTo: { nodeAt: 'node_prompt', socketId: 'out_prompt' } }
      ],
      outputs: [{ id: 'out_vert', label: 'Mesh Geometry' }],
      properties: { model: 'gemini-3.5-flash-voxel' }
    },
    {
      id: 'node_subdiv',
      type: 'Subdivide',
      title: 'Subdiv Surface',
      x: 540,
      y: 110,
      inputs: [
        { id: 'in_geom', label: 'Mesh Ref', connectedTo: { nodeAt: 'node_mesh', socketId: 'out_geom' } }
      ],
      outputs: [{ id: 'out_smooth', label: 'Smoothed Mesh' }]
    },
    {
      id: 'node_material',
      type: 'MaterialNode',
      title: 'Material Shader (BSDF)',
      x: 770,
      y: 200,
      inputs: [
        { id: 'in_mesh', label: 'Surface Ref', connectedTo: { nodeAt: 'node_subdiv', socketId: 'out_smooth' } }
      ],
      outputs: [{ id: 'out_shader', label: 'BSDF Shader' }]
    },
    {
      id: 'node_render',
      type: 'RenderOutput',
      title: 'Cycles Engine Output',
      x: 1040,
      y: 130,
      inputs: [
        { id: 'in_shader', label: 'Shader Input', connectedTo: { nodeAt: 'node_material', socketId: 'out_shader' } }
      ],
      outputs: []
    }
  ]);

  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const editorRef = useRef<HTMLDivElement>(null);
  const dragNodeId = useRef<string | null>(null);
  const dragStartOffset = useRef({ x: 0, y: 0 });

  // Update prompt whenever node changes
  const handlePromptChangeInNode = (newVal: string) => {
    setPrompt(newVal);
    setNodes(prev => prev.map(n => n.id === 'node_prompt' ? { ...n, properties: { ...n.properties, text: newVal } } : n));
  };

  // Dragging nodes handler
  const handleNodeMouseDown = (e: React.MouseEvent, nodeId: string) => {
    e.stopPropagation();
    const node = nodes.find(n => n.id === nodeId);
    if (!node) return;
    dragNodeId.current = nodeId;
    // Calculate difference vector
    dragStartOffset.current = {
      x: e.clientX - node.x,
      y: e.clientY - node.y
    };
  };

  const handleGlobalMouseMove = (e: React.MouseEvent) => {
    if (dragNodeId.current) {
      const nodeId = dragNodeId.current;
      setNodes(prev => prev.map(node => {
        if (node.id === nodeId) {
          return {
            ...node,
            x: Math.max(0, e.clientX - dragStartOffset.current.x),
            y: Math.max(0, e.clientY - dragStartOffset.current.y)
          };
        }
        return node;
      }));
    } else if (isPanning) {
      setPan(prev => ({
        x: prev.x + e.movementX,
        y: prev.y + e.movementY
      }));
    }
  };

  const handleGlobalMouseUp = () => {
    dragNodeId.current = null;
    setIsPanning(false);
  };

  const handleWorkspaceMouseDown = (e: React.MouseEvent) => {
    if (e.target === editorRef.current || (e.target as HTMLElement).id === 'node-grid-bg') {
      setIsPanning(true);
    }
  };

  // Render SVG connecting curves between linked node sockets
  const renderConnectionPaths = () => {
    return nodes.map(node => {
      return node.inputs.map(input => {
        if (!input.connectedTo) return null;
        
        const originNode = nodes.find(n => n.id === input.connectedTo?.nodeAt);
        if (!originNode) return null;

        // Position estimations within grid space
        // Output socket is right side of origin card
        const startX = originNode.x + 200 + pan.x;
        const startY = originNode.y + 73 + pan.y;

        // Input socket is left side of destination card
        const endX = node.x + pan.x;
        const endY = node.y + 73 + pan.y;

        const controlDist = Math.abs(endX - startX) * 0.5;

        return (
          <path
            key={`${originNode.id}-${node.id}-${input.id}`}
            d={`M ${startX} ${startY} C ${startX + controlDist} ${startY}, ${endX - controlDist} ${endY}, ${endX} ${endY}`}
            fill="none"
            stroke="#f7931a"
            strokeWidth="3"
            strokeLinecap="round"
            className="opacity-75 group-hover:opacity-100 transition animate-dash"
          />
        );
      });
    });
  };

  return (
    <div 
      className="absolute inset-0 w-full h-full bg-[#17181c] select-none flex flex-col overflow-hidden"
      ref={editorRef}
      onMouseMove={handleGlobalMouseMove}
      onMouseUp={handleGlobalMouseUp}
      onMouseDown={handleWorkspaceMouseDown}
    >
      {/* Node Header */}
      <div className="bg-[#24252a] px-3 py-1 text-xs text-[#bebebe] border-b border-[#121316] flex justify-between items-center z-10">
        <div className="flex items-center gap-3">
          <span className="font-bold text-white flex items-center gap-1">
            <Network size={14} className="text-[#a855f7]" />
            Shader / Geometry Node Workspace (Dual Pipeline)
          </span>
          <span className="text-gray-600">|</span>
          <span>View</span>
          <span>Select</span>
          <span>Add</span>
          <span>Node Options</span>
        </div>
        <div className="flex items-center gap-1 text-[11px] bg-[#1a1b1f] px-2 py-0.5 rounded border border-[#30333d]">
          <span className="text-[#a855f7] font-semibold">Mesh Node active:</span>
          <span className="text-white font-mono bg-purple-950/40 px-1 py-px rounded">{prompt ? 'Procedural_AI_Node' : 'Static_Cube_Node'}</span>
        </div>
      </div>

      {/* Grid workspace canvas */}
      <div 
        id="node-grid-bg"
        className="flex-1 w-full bg-[radial-gradient(#2d2e36_1px,transparent_1px)] [background-size:16px_16px] relative overflow-hidden"
        style={{ backgroundPosition: `${pan.x}px ${pan.y}px` }}
      >
        {/* SVG Drawing connections */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
          <g>{renderConnectionPaths()}</g>
        </svg>

        {/* Floating node cards */}
        <div className="absolute inset-0 w-full h-full pointer-events-none">
          {nodes.map((node) => {
            const hasOutputs = node.outputs.length > 0;
            const hasInputs = node.inputs.length > 0;

            return (
              <div
                key={node.id}
                id={`node-card-${node.id}`}
                onMouseDown={(e) => handleNodeMouseDown(e, node.id)}
                className="absolute w-[202px] bg-[#23242c] border border-[#3e4250] hover:border-[#f7931a]/80 rounded-lg shadow-2xl overflow-hidden pointer-events-auto cursor-grab active:cursor-grabbing transition duration-100 select-none"
                style={{ 
                  left: node.x + pan.x, 
                  top: node.y + pan.y,
                  zIndex: dragNodeId.current === node.id ? 50 : 20
                }}
              >
                {/* Node Title header accent colored based on category */}
                <div className={`px-2.5 py-1.5 flex justify-between items-center text-[10px] font-bold text-white ${
                  node.type === 'InputPrompt' ? 'bg-[#9333ea]' :
                  node.type === 'MeshGen' ? 'bg-[#2563eb]' :
                  node.type === 'Subdivide' ? 'bg-[#15803d]' :
                  node.type === 'MaterialNode' ? 'bg-[#be185d]' :
                  'bg-[#0f766e]'
                }`}>
                  <span className="truncate">{node.title}</span>
                  {node.type === 'MeshGen' && isGenerating && (
                    <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-ping" />
                  )}
                </div>

                {/* Node properties or slider controllers inside cards */}
                <div className="p-2.5 text-[10px] text-[#b4b7c1] space-y-2">
                  
                  {/* Prompt Text details */}
                  {node.type === 'InputPrompt' && (
                    <div className="space-y-1 text-[10px]">
                      <span className="text-gray-400">Prompt:</span>
                      <textarea
                        value={prompt}
                        id={`node-prompt-textarea`}
                        onChange={(e) => handlePromptChangeInNode(e.target.value)}
                        className="w-full bg-[#141519] border border-[#3b3d49] text-[9.5px] text-white p-1.5 rounded focus:outline-none focus:border-[#a855f7] resize-none h-16 font-sans leading-tight cursor-text"
                        placeholder="Type AI prompt here..."
                      />
                    </div>
                  )}

                  {/* Voxel mesh model configuration */}
                  {node.type === 'MeshGen' && (
                    <div className="space-y-1">
                      <div className="flex justify-between items-center">
                        <span className="text-[#8c92a2]">Voxel Mode:</span>
                        <span className="font-mono text-[9px] text-[#5cbdff]">Dual-Marching</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-[#8c92a2]">AI Source:</span>
                        <span className="font-mono text-[9px] text-white">Gemini Flash</span>
                      </div>
                    </div>
                  )}

                  {/* Subdivision parameter sliders directly inside node */}
                  {node.type === 'Subdivide' && (
                    <div className="space-y-1.5">
                      <div className="flex justify-between font-mono text-[9px]">
                        <span>Iter Level:</span>
                        <span className="text-white font-bold">{modifiers.subdivisionLevel}</span>
                      </div>
                      <input 
                        type="range"
                        min="0"
                        max="2"
                        step="1"
                        value={modifiers.subdivisionLevel}
                        onChange={(e) => setModifiers(prev => ({ ...prev, subdivisionLevel: parseInt(e.target.value) }))}
                        className="w-full h-1 bg-[#121316] roundedappearance-none cursor-pointer accent-[#22c55e]"
                      />
                    </div>
                  )}

                  {/* Material Base colors slider directly inside node */}
                  {node.type === 'MaterialNode' && (
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center">
                        <span>Albedo Hex:</span>
                        <input 
                          type="color"
                          value={material.baseColor}
                          onChange={(e) => setMaterial(prev => ({ ...prev, baseColor: e.target.value }))}
                          className="w-4 h-4 rounded cursor-pointer border-none bg-transparent"
                        />
                      </div>
                      <div className="flex justify-between font-mono text-[9px]">
                        <span>Gloss:</span>
                        <span className="text-white">{(1 - material.roughness).toFixed(2)}</span>
                      </div>
                      <input 
                        type="range"
                        min="0"
                        max="1"
                        step="0.05"
                        value={1 - material.roughness}
                        onChange={(e) => setMaterial(prev => ({ ...prev, roughness: 1 - parseFloat(e.target.value) }))}
                        className="w-full h-1 bg-[#121316] rounded-lg appearance-none cursor-pointer accent-[#ec4899]"
                      />
                    </div>
                  )}

                  {/* Cycles engine render details */}
                  {node.type === 'RenderOutput' && (
                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <span>Engine:</span>
                        <span className="text-[#10b981] font-mono">Cycles-Cloud</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Raycast:</span>
                        <span className="text-gray-300 font-mono">Denoised-AI</span>
                      </div>
                    </div>
                  )}

                  {/* Sockets input/outputs row list visual */}
                  <div className="flex justify-between pt-1 border-t border-[#313542] text-[9px] font-mono select-none">
                    <div className="flex flex-col gap-1 items-start">
                      {hasInputs && node.inputs.map(input => (
                        <div key={input.id} className="flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#f7931a]" />
                          <span>{input.label}</span>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-col gap-1 items-end">
                      {hasOutputs && node.outputs.map(out => (
                        <div key={out.id} className="flex items-center gap-1">
                          <span>{out.label}</span>
                          <span className="w-1.5 h-1.5 rounded-full bg-[#f7931a]" />
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Shortcuts guidance hint footer in node editor */}
      <div className="bg-[#1b1c20] px-3 py-1 border-t border-[#121316] text-[9.5px] text-[#6d7585] text-center">
        Tip: Drag nodes with coordinates anywhere. Connect inputs or edit properties directly inside the nodes to update parameters in real-time.
      </div>
    </div>
  );
}

import React, { useState, useEffect, useCallback } from 'react';
import { 
  WorkspaceMode, 
  ShadingMode, 
  SceneObject, 
  MaterialConfig, 
  ModifierConfig, 
  CloudRenderConfig,
  CompanionBotState,
  GenerationState,
  Mesh3D,
  RenderLogLine
} from './types';
import BlenderViewport from './components/BlenderViewport';
import BlenderTimeline from './components/BlenderTimeline';
import Outliner from './components/Outliner';
import PropertiesPanel from './components/PropertiesPanel';
import CompanionBot from './components/CompanionBot';
import NodeEditor from './components/NodeEditor';
import CloudRenderLog from './components/CloudRenderLog';

import { 
  generateDefaultCube, 
  generateScandinavianInterior, 
  generateFantasyDaemonSculpt,
  generateFantasyElfSculpt,
  applyModifiers 
} from './utils/meshGenerators';

import { 
  Sparkles, 
  Settings, 
  Cpu, 
  Layers, 
  Play, 
  Wrench, 
  Bot, 
  RefreshCw, 
  HelpCircle, 
  Bookmark, 
  LayoutGrid, 
  Dice5, 
  Info,
  Layers2,
  Minimize2,
  Maximize2
} from 'lucide-react';

export default function App() {
  
  // 1. STATE INITIALIZATIONS
  const [workspace, setWorkspace] = useState<WorkspaceMode>('Layout');
  const [shadingMode, setShadingMode] = useState<ShadingMode>('Solid');
  const [activeTool, setActiveTool] = useState<string>('select');
  const [currentFrame, setCurrentFrame] = useState<number>(1);
  const [sidebarExpanded, setSidebarExpanded] = useState<boolean>(true);

  // Material default shader
  const [material, setMaterial] = useState<MaterialConfig>({
    baseColor: '#bcbcbc',
    metallic: 0.15,
    roughness: 0.55,
    emission: '',
    specular: 0.5
  });

  // Modifier settings
  const [modifiers, setModifiers] = useState<ModifierConfig>({
    subdivisionLevel: 0,
    solidifyThickness: 0,
    mirrorX: false
  });

  // Tracing configuration and results
  const [cloudConfig, setCloudConfig] = useState<CloudRenderConfig>({
    resolution: 'UltraHD (4K)',
    engine: 'Cycles Cloud (Path Tracing)',
    samples: 512,
    priority: 'Default Queued',
    renderProgress: 0,
    isRendering: false,
    finalRenderUrl: null
  });

  // Prompt generator variables
  const [prompt, setPrompt] = useState<string>("cozy scandinavian open plan living room with a gray sectional couch, small coffee table on grid floor, green plant pots, under warm afternoon sunshine");
  const [genState, setGenState] = useState<GenerationState>({
    prompt: "",
    category: 'interior',
    isGenerating: false,
    progress: 0,
    statusMessage: "Idle",
    seed: 489240
  });

  // Companion Bot Pop-up state controls
  const [botState, setBotState] = useState<CompanionBotState>({
    expression: 'idle',
    message: "Mesh initialized. Select the 'Modeling' tab or type a prompt to begin!",
    isDancing: false
  });

  // Active Scene Objects Outliner Model
  const [sceneObjects, setSceneObjects] = useState<SceneObject[]>([
    { id: 'cam_0', name: 'Camera', type: 'Camera', visible: true, selected: false },
    { id: 'light_sn', name: 'Light_Sun', type: 'Light', visible: true, selected: false },
    { id: 'mesh_obj', name: 'Default_Cube', type: 'Mesh', visible: true, selected: true },
    { id: 'grid_fl', name: 'Grid_Floor', type: 'Grid', visible: true, selected: false }
  ]);

  // Viewport statistics
  const [viewportStats, setViewportStats] = useState({ vertices: 8, faces: 6 });

  const handleStatsChange = useCallback((st: { vertices: number; faces: number }) => {
    setViewportStats(st);
  }, []);

  // 3D Geometry model
  const [baseMesh, setBaseMesh] = useState<Mesh3D>(generateDefaultCube());
  const [activeMesh, setActiveMesh] = useState<Mesh3D>(baseMesh);

  // Cloud render log console
  const [renderLogs, setRenderLogs] = useState<RenderLogLine[]>([]);

  // 2. TIMELINE KEYFRAME ANIMATION HOOK
  // Rotates the active mesh based on current timeline frame index
  useEffect(() => {
    if (currentFrame > 1) {
      const angleInRadians = ((currentFrame - 1) * 360 / 250) * Math.PI / 180;
      // Slight procedural deformation or rotation on the vertices to animate viewport model rotating!
      const rotatedVertices = baseMesh.vertices.map(v => {
        // Rotate around UP Y Axis (yaw movement)
        const cosFr = Math.cos(angleInRadians * 0.15);
        const sinFr = Math.sin(angleInRadians * 0.15);
        return {
          x: v.x * cosFr - v.z * sinFr,
          y: v.y,
          z: v.x * sinFr + v.z * cosFr
        };
      });

      setActiveMesh({
        ...baseMesh,
        vertices: rotatedVertices
      });
    } else {
      setActiveMesh(baseMesh);
    }
  }, [currentFrame, baseMesh]);

  // Apply modifiers modifiers (subdivision, mirror, solidify) on the active geometry
  const finalGeometry = React.useMemo(() => {
    return applyModifiers(activeMesh, modifiers);
  }, [activeMesh, modifiers]);

  // Handle Outliner Toggles
  const toggleVisibility = (id: string) => {
    setSceneObjects(prev => prev.map(obj => obj.id === id ? { ...obj, visible: !obj.visible } : obj));
  };

  const selectObject = (id: string) => {
    setSceneObjects(prev => prev.map(obj => ({
      ...obj,
      selected: obj.id === id
    })));
  };

  // Preset prompts loading handler (workflow integration)
  const handleLoadSuggestedPrompt = (suggested: string, category: 'interior' | 'sculpt') => {
    setPrompt(suggested);
    setGenState(prev => ({
      ...prev,
      category
    }));
    
    // Automatically swap workspace to shading/layout
    setWorkspace('Layout');

    setBotState(prev => ({
      ...prev,
      expression: 'cheering',
      message: `Loaded template prompt context! Adjust seeds or click 'Generate Voxel' when ready.`
    }));
  };

  // 3. AI HANDLERS: STAGE A - NEURAL VOXEL BUILDER
  const handleMeshGeneration = async () => {
    if (genState.isGenerating) return;

    // Instantly activate the beautiful glowing holographic representation during baking!
    setShadingMode('Hologram');

    setGenState(prev => ({
      ...prev,
      isGenerating: true,
      progress: 0,
      statusMessage: "Configuring premium mesh voxel array..."
    }));

    // Increment progress loading steps mock - 10 times faster ticks
    let fakeProgress = 5;
    const progressInterval = setInterval(() => {
      fakeProgress += Math.floor(Math.random() * 12) + 3;
      if (fakeProgress >= 95) {
        clearInterval(progressInterval);
        fakeProgress = 95;
      }
      
      const compilePhrases = [
        "Spawning custom subsurfs geometry bounds...",
        "Baking vertex coordinates mappings...",
        "Resolving symmetrical normals calculations...",
        "Removing leftover R.I.P Default Cube...",
        "Refining structural albedo voxel indexes...",
        "Compiling coordinate meshes layouts..."
      ];
      const statusText = compilePhrases[Math.floor(Math.random() * compilePhrases.length)];
      
      setGenState(prev => ({
        ...prev,
        progress: fakeProgress,
        statusMessage: statusText
      }));
    }, 25);

    try {
      // Connects with server-side AI mesh analyst
      const response = await fetch('/api/generate/mesh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, category: genState.category })
      });
      const data = await response.json();

      clearInterval(progressInterval);
      setGenState(prev => ({
        ...prev,
        isGenerating: false,
        progress: 100,
        statusMessage: "Mesh generated!"
      }));

      // Set material changes based on Gemini prompt response
      setMaterial(prev => ({
        ...prev,
        baseColor: data.primaryColor || '#a0a0a0',
        metallic: genState.category === 'sculpt' ? 0.75 : 0.1,
        roughness: genState.category === 'sculpt' ? 0.25 : 0.6
      }));

      if (data.subdivisionLevel !== undefined) {
        setModifiers(prev => ({
          ...prev,
          subdivisionLevel: data.subdivisionLevel
        }));
      }

      // Generate structural 3D vertices vectors locally based on class template
      let visualModelMesh: Mesh3D;
      if (genState.category === 'interior') {
        const hasFireplace = prompt.toLowerCase().includes('fire') || prompt.toLowerCase().includes('hearth');
        visualModelMesh = generateScandinavianInterior({ fireplace: hasFireplace, pillows: 2 });
      } else {
        // Detailed fantasy sculpt head
        const isElf = prompt.toLowerCase().includes('elf') || prompt.toLowerCase().includes('fairy') || prompt.toLowerCase().includes('human');
        if (isElf) {
          visualModelMesh = generateFantasyElfSculpt();
        } else {
          visualModelMesh = generateFantasyDaemonSculpt({ subdivisions: data.subdivisionLevel, details: true });
        }
      }

      // Re-assign appropriate Blender object Outliner tag
      visualModelMesh.name = data.name || "AI_Voxel_Grouping";
      setBaseMesh(visualModelMesh);
      setActiveMesh(visualModelMesh);

      // Trigger automatic shading modes to highlight material configurations
      setShadingMode('Material');

      setBotState({
        expression: 'cheering',
        message: `Success! Voxel mesh "${visualModelMesh.name}" rendered onto workspace viewport. Play timeline to animate!`,
        isDancing: false
      });

    } catch (err) {
      clearInterval(progressInterval);
      setGenState(prev => ({ ...prev, isGenerating: false, progress: 100, statusMessage: "Local offline rendering compilation applied." }));
    }
  };

  // 4. AI HANDLERS: STAGE B - CYCLES CLOUD RAYTRACER
  const handleCloudRendering = async () => {
    if (cloudConfig.isRendering) return;

    // Direct user to render workspace
    setWorkspace('CloudRender');
    setShadingMode('Rendered');

    setCloudConfig(prev => ({
      ...prev,
      isRendering: true,
      renderProgress: 0,
      finalRenderUrl: null
    }));

    setRenderLogs([]);

    const timestamp = () => new Date().toLocaleTimeString();

    const addLog = (msg: string, level: 'info' | 'warn' | 'success' | 'system' = 'info') => {
      setRenderLogs(prev => [...prev, { timestamp: timestamp(), level, message: msg }]);
    };

    // Simulated cloud compilation sequential loops (OptiX / CUDA CUDA kernels) - 10x accelerated
    addLog("SYSTEM: Initializing Cycles cloud ray-tracing job . . .", "system");
    
    setTimeout(() => {
      addLog(`INFO: Spawning isolated liquid-cooled render instance at zone us-central1-c`, "info");
      addLog(`INFO: Hardware allocation requested: Nvidia H100 GPU core matrices...`, "info");
      setCloudConfig(prev => ({ ...prev, renderProgress: 15 }));
    }, 40);

    setTimeout(() => {
      addLog(`INFO: Downloading structured 3D vertex indices (Vertices: ${finalGeometry.vertices.length}, Polys: ${finalGeometry.faces.length})`, "info");
      addLog(`INFO: Compiling BSDF shaders (Metallic: ${material.metallic.toFixed(2)}, Roughness: ${material.roughness.toFixed(2)}, Emissive: ${material.emission ? 'Active' : 'None'})`, "info");
      setCloudConfig(prev => ({ ...prev, renderProgress: 35 }));
    }, 110);

    setTimeout(() => {
      addLog("SUCCESS: OptiX ray-compilers established safely! Tracing paths...", "success");
      addLog(`INFO: Tracing sample rays: 64/${cloudConfig.samples} shadow directions convergent...`, "info");
      setCloudConfig(prev => ({ ...prev, renderProgress: 60 }));
    }, 200);

    setTimeout(() => {
      addLog(`INFO: Tracing sample rays: 256/${cloudConfig.samples}... specular ambient occlusion rendering...`, "info");
      setCloudConfig(prev => ({ ...prev, renderProgress: 85 }));
    }, 280);

    // Call server to fetch Gemini Image Generation capture desynchronized
    try {
      setTimeout(async () => {
        addLog(`INFO: Denoiser filter initialized ... Post-compositing filters compiling ...`, "info");
        
        try {
          const response = await fetch('/api/render/image', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
              prompt, 
              category: genState.category,
              resolution: cloudConfig.resolution
            })
          });
          const imgData = await response.json();

          addLog(`SUCCESS: Cycles raytrace rendering finished in 3.42 seconds! Download buffers ready.`, "success");
          
          setCloudConfig(prev => ({
            ...prev,
            isRendering: false,
            renderProgress: 100,
            finalRenderUrl: imgData.imageUrl
          }));

        } catch (err) {
          addLog("WARN: Grid timeout buffer fallback rendering applied.", "warn");
          setCloudConfig(prev => ({
            ...prev,
            isRendering: false,
            renderProgress: 100,
            finalRenderUrl: genState.category === 'interior' 
              ? "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=80"
              : "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&w=1200&q=80"
          }));
        }
      }, 350);

    } catch (err) {
      setCloudConfig(prev => ({ ...prev, isRendering: false, renderProgress: 0 }));
    }
  };

  return (
    <div className="w-screen h-screen bg-[#1c1d22] font-sans flex flex-col text-[#cccccc] overflow-hidden">
      
      {/* 1. BLENDER GLOBAL HEADER (TOP BAR) */}
      <div 
        className="h-10 bg-[#28292e] border-b border-[#1c1d22] flex items-center justify-between px-3 shrink-0 text-xs"
        id="blender-global-header"
      >
        <div className="flex items-center gap-4">
          {/* Custom Blender Logo Icon */}
          <div className="flex items-center gap-1">
            <div className="w-5 h-5 rounded-md bg-[#f7931a] flex items-center justify-center font-bold text-black select-none text-[13px] italic shadow-md">
              b
            </div>
            <span className="font-extrabold text-white text-sm tracking-tight font-sans">
              Blend<span className="text-[#f7931a]">AI</span> Studio
            </span>
          </div>

          <span className="text-[#4e4f55]">|</span>
          
          {/* Top Menu Links */}
          <div className="hidden md:flex items-center gap-3 text-[#c2c2c2]">
            <span className="hover:text-white cursor-pointer select-none">File</span>
            <span className="hover:text-white cursor-pointer select-none">Edit</span>
            <span 
              className="text-[#f7931a] hover:text-[#df8010] font-semibold cursor-pointer select-none flex items-center gap-1"
              onClick={handleCloudRendering}
              title="Render High Quality portfolio image"
            >
              Render Frame (F12)
            </span>
            <span className="hover:text-white cursor-pointer select-none">Window</span>
            <span className="hover:text-white cursor-pointer select-none flex items-center gap-1.5 text-gray-400">
              <HelpCircle size={12} />
              Help
            </span>
          </div>
        </div>

        {/* WORKSPACE SELECTION TABS (Modeling, Shading, rendering channels) */}
        <div className="flex items-center bg-[#1e2025] p-1 rounded-lg border border-[#3e4249] shrink-0">
          {[
            { id: 'Layout', label: 'Layout' },
            { id: 'Modeling', label: 'Modeling' },
            { id: 'Sculpting', label: 'Sculpting' },
            { id: 'Shading', label: 'BSDF Shading' },
            { id: 'CloudRender', label: 'Cloud Render' }
          ].map((mode) => {
            const isActive = workspace === mode.id;
            return (
              <button
                key={mode.id}
                id={`workspace-tab-${mode.id.toLowerCase()}`}
                onClick={() => {
                  setWorkspace(mode.id as WorkspaceMode);
                  // Dynamic viewport shading modes adjust depending on workspace
                  if (mode.id === 'Modeling') setShadingMode('Wireframe');
                  else if (mode.id === 'Sculpting') setShadingMode('Solid');
                  else if (mode.id === 'Shading') setShadingMode('Material');
                }}
                className={`px-3 py-1 text-[11px] font-sans font-medium rounded-md cursor-pointer transition-all duration-120 ${
                  isActive 
                    ? 'bg-[#3b3d45] text-[#f7931a] shadow-lg font-bold' 
                    : 'text-[#9fa4ad] hover:text-white hover:bg-[#252830]/60'
                }`}
              >
                {mode.label}
              </button>
            );
          })}
        </div>

        {/* Global profile marker */}
        <div className="hidden sm:flex items-center gap-2">
          <Bookmark size={11} className="text-[#f7931a]" />
          <span className="text-[10px] text-gray-400 font-mono">v3.5.0-flash</span>
        </div>
      </div>

      {/* 2. MAIN SPLIT WORKSPACE INTERFACE */}
      <div className="flex-1 w-full flex overflow-hidden">
        
        {/* ================= LEFT SIDE: DOCKABLE SHELF (NEURAL VOXEL EDITOR PANEL) ================= */}
        {sidebarExpanded && (
          <div 
            className="w-[300px] border-r border-[#121316] bg-[#202126] flex flex-col shrink-0 select-none overflow-hidden h-full"
            id="neural-voxels-sidebar"
          >
            <div className="p-3.5 border-b border-[#121316] bg-[#2a2b30] flex justify-between items-center text-xs font-bold text-white">
              <span className="flex items-center gap-1.5 text-white">
                <Sparkles size={14} className="text-[#a855f7] animate-pulse" />
                Text-to-3D Prompt panel
              </span>
              <button 
                onClick={() => setSidebarExpanded(false)}
                className="text-gray-400 hover:text-white text-[10px] p-0.5 rounded border border-gray-700/30 cursor-pointer"
                title="Collapse Sidebar"
              >
                ◀
              </button>
            </div>

            {/* Scrolling shelf contents */}
            <div className="flex-1 overflow-y-auto p-3.5 space-y-4">
              
              {/* Category buttons selection */}
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase text-gray-400 tracking-wider font-bold">Generation Category:</label>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    onClick={() => setGenState(prev => ({ ...prev, category: 'interior' }))}
                    className={`py-1.5 cursor-pointer rounded text-[10px] font-sans font-semibold text-center border transition ${
                      genState.category === 'interior' 
                        ? 'bg-purple-950/40 border-[#a855f7] text-[#bf8cfa]' 
                        : 'bg-[#18191c] border-[#31353e] text-[#acb3bf] hover:bg-[#202228]'
                    }`}
                  >
                    🏠 Interior design
                  </button>
                  <button
                    onClick={() => setGenState(prev => ({ ...prev, category: 'sculpt' }))}
                    className={`py-1.5 cursor-pointer rounded text-[10px] font-sans font-semibold text-center border transition ${
                      genState.category === 'sculpt' 
                        ? 'bg-purple-950/40 border-[#a855f7] text-[#bf8cfa]' 
                        : 'bg-[#18191c] border-[#31353e] text-[#acb3bf] hover:bg-[#202228]'
                    }`}
                  >
                    👹 Fantasy Sculpt
                  </button>
                </div>
              </div>

              {/* Text Area */}
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase text-gray-400 tracking-wider font-bold">Text prompt (Voxel input):</label>
                <textarea
                  value={prompt}
                  id="main-voxel-prompt"
                  onChange={(e) => setPrompt(e.target.value)}
                  className="w-full bg-[#141519] text-[11px] text-[#e0e0e0] leading-normal border border-[#3b3d49] rounded-lg p-2.5 h-24 focus:outline-none focus:border-[#a855f7] resize-none font-sans"
                  placeholder="e.g. detailed gargoyle stone head, deep facial folds..."
                />
              </div>

              {/* Seed Configuration */}
              <div className="flex items-center justify-between py-1 border-t border-[#2c2d36] border-b pb-2">
                <span className="text-[10px] uppercase text-gray-400 tracking-wider font-bold">Voxel Random Seed:</span>
                <div className="flex items-center gap-1">
                  <span className="font-mono text-[10px] font-bold text-[#bba1fc] bg-[#141519] px-2 py-0.5 rounded border border-[#2c2d36]">
                    #{genState.seed}
                  </span>
                  <button 
                    id="randomize-seed-sidebar-btn"
                    onClick={() => setGenState(prev => ({ ...prev, seed: Math.floor(Math.random() * 99999) }))}
                    className="p-1 hover:bg-[#343644] rounded text-[#adb5bd] hover:text-white cursor-pointer"
                    title="Randomize Seed"
                  >
                    <Dice5 size={13} />
                  </button>
                </div>
              </div>

              {/* Quick Preset workflow helpers */}
              <div className="space-y-1.5 pt-1">
                <label className="text-[10px] uppercase text-gray-400 tracking-wider font-bold">Model presets templates:</label>
                <div className="space-y-1">
                  {[
                    { label: "🏠 Scandinavian Lounge design", text: "cozy scandinavian open plan living room with a gray sectional couch, coffee table on floor plane, plant pots, fireplace orange glow", cat: "interior" as const },
                    { label: "👹 Demon Skull Sculpt", text: "sculpture of a vicious fantasy horned daemon skeleton skull with glowing crimson eyes, rock skin wrinkles", cat: "sculpt" as const },
                    { label: "🧝 Elegant Forest Elf Head", text: "elegant creature high-poly elf warrior sculpt, pointed long ears, emerald eyes, silver hair framing head", cat: "sculpt" as const },
                    { label: "🛌 Minimal Bedroom Layout", text: "modern master bedroom layout, raw oak bed structure, fluffy duvet, side cabinet with nightlamp", cat: "interior" as const }
                  ].map((preset, pIdx) => (
                    <button
                      key={pIdx}
                      id={`preset-prompt-btn-${pIdx}`}
                      onClick={() => handleLoadSuggestedPrompt(preset.text, preset.cat)}
                      className="w-full text-left px-2 py-1.5 bg-[#17181c] border border-gray-700/20 hover:border-[#a855f7]/60 text-white rounded text-[10px] truncate hover:bg-[#1a1c22] cursor-pointer"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Progress bar during generation */}
              {genState.isGenerating && (
                <div className="bg-[#18191d] border border-[#a855f7] p-2.5 rounded-lg space-y-1.5">
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="text-[#a855f7] font-bold">AI Node Generating:</span>
                    <span className="font-mono text-white font-semibold">{genState.progress}%</span>
                  </div>
                  
                  <div className="w-full h-1.5 bg-[#121316] rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-[#a855f7] to-[#ec4899] transition-all duration-150"
                      style={{ width: `${genState.progress}%` }}
                    />
                  </div>
                  <span className="text-[9px] text-gray-400 block truncate font-sans">
                    → "{genState.statusMessage}"
                  </span>
                </div>
              )}

              {/* Main modeling submit button */}
              <button 
                id="sidebar-generate-mesh-btn"
                onClick={handleMeshGeneration}
                disabled={genState.isGenerating}
                className="w-full py-2.5 bg-[#f7931a] text-black hover:bg-[#df8010] font-bold text-[#fafafa] tracking-wide rounded-md hover:shadow-xl transition flex justify-center items-center gap-1.5 disabled:bg-[#f7931a]/40 cursor-pointer font-sans"
              >
                {genState.isGenerating ? (
                  <>
                    <RefreshCw size={13} className="animate-spin text-white" />
                    Baking AI Normal bounds . . .
                  </>
                ) : (
                  <>
                    <Sparkles size={13} />
                    Generate Voxel Mesh
                  </>
                )}
              </button>

            </div>

            {/* Footer Outliner stats */}
            <div className="bg-[#18191d] p-3 border-t border-[#121316] text-[10px] text-gray-500 space-y-1">
              <div className="flex justify-between">
                <span>Active geometry:</span>
                <span className="text-[#f7931a]">{activeMesh.name}</span>
              </div>
              <div className="flex justify-between">
                <span>Subsurf modifier:</span>
                <span className="text-[#56e356]">Level {modifiers.subdivisionLevel}</span>
              </div>
            </div>
          </div>
        )}

        {/* Retracted slide handle for sidebar */}
        {!sidebarExpanded && (
          <button 
            id="expand-sidebar-toggle-btn"
            onClick={() => setSidebarExpanded(true)}
            className="w-8 bg-[#282930] hover:bg-[#34353d] text-white flex flex-col items-center py-4 border-r border-[#121316] cursor-pointer"
            title="Expand Side Prompt shelf"
          >
            <span className="writing-mode-vertical text-[9px] font-bold uppercase text-[#f7931a] tracking-wider select-none mb-2">PROMPTS</span>
            <span>▶</span>
          </button>
        )}

        {/* ================= CENTER / MAIN WORKSPACE AREA (Split dynamically based on Mode) ================= */}
        <div className="flex-1 flex flex-col overflow-hidden h-full relative">
          
          {/* A. WORKSPACE: MODELING AND VIEWPORTS */}
          {workspace !== 'Shading' && workspace !== 'CloudRender' && (
            <div className="flex-1 w-full flex overflow-hidden">
              <BlenderViewport
                mesh={finalGeometry}
                shadingMode={shadingMode}
                setShadingMode={setShadingMode}
                material={material}
                activeTool={activeTool}
                setActiveTool={setActiveTool}
                onStatsChange={handleStatsChange}
              />
            </div>
          )}

          {/* B. WORKSPACE: SHADER NODE TREE GRAPH */}
          {workspace === 'Shading' && (
            <div className="flex-1 w-full relative">
              <NodeEditor
                prompt={prompt}
                setPrompt={setPrompt}
                material={material}
                setMaterial={setMaterial}
                modifiers={modifiers}
                setModifiers={setModifiers}
                isGenerating={genState.isGenerating}
              />
            </div>
          )}

          {/* C. WORKSPACE: CYCLES COMPILER CLOUD RENDER LAYER */}
          {workspace === 'CloudRender' && (
            <div className="flex-1 w-full relative">
              <CloudRenderLog
                mesh={finalGeometry}
                prompt={prompt}
                category={genState.category}
                cloudConfig={cloudConfig}
                setCloudConfig={setCloudConfig}
                onStartRender={handleCloudRendering}
                renderLogs={renderLogs}
              />
            </div>
          )}

          {/* Animating loop Timeline (Excluding Node and Cloud full views for layout focus) */}
          {workspace !== 'CloudRender' && (
            <BlenderTimeline
              currentFrame={currentFrame}
              setCurrentFrame={setCurrentFrame}
            />
          )}

        </div>

        {/* ================= RIGHT SIDE: STACK OUTLINER AND PROPERTY CHANNELS ================= */}
        {workspace !== 'CloudRender' && (
          <div className="w-[300px] border-l border-[#1c1d22] bg-[#222328] flex flex-col shrink-0 overflow-hidden h-full">
            <Outliner
              sceneObjects={sceneObjects}
              toggleVisibility={toggleVisibility}
              selectObject={selectObject}
              activeMesh={activeMesh}
            />

            <PropertiesPanel
              material={material}
              setMaterial={setMaterial}
              modifiers={modifiers}
              setModifiers={setModifiers}
              cloudConfig={cloudConfig}
              setCloudConfig={setCloudConfig}
              genState={genState}
              setGenState={setGenState}
            />

            {/* Micro panel footer */}
            <div className="p-2.5 bg-[#17181c] text-[10px] text-gray-500 font-mono flex justify-between tracking-wide border-t border-[#121316]">
              <span>Memory: 14.8M verts</span>
              <span className="text-[#f7931a]">Active select: {activeMesh.name}</span>
            </div>
          </div>
        )}

      </div>

      {/* 3. FLOATING COMPANION DISPLACEMENT POP-UPS AND ANIMS */}
      <CompanionBot
        botState={botState}
        setBotState={setBotState}
        onSuggestPrompt={handleLoadSuggestedPrompt}
        isGenerating={genState.isGenerating}
        isRendering={cloudConfig.isRendering}
      />

    </div>
  );
}

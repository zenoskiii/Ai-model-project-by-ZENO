import React, { useState } from 'react';
import { 
  MaterialConfig, 
  ModifierConfig, 
  CloudRenderConfig,
  GenerationState
} from '../types';
import { 
  Wrench, 
  Palette, 
  Settings2, 
  Globe, 
  Cpu,
  Sliders,
  Dices,
  RefreshCw,
  SlidersHorizontal,
  CloudLightning
} from 'lucide-react';

interface PropertiesPanelProps {
  material: MaterialConfig;
  setMaterial: React.Dispatch<React.SetStateAction<MaterialConfig>>;
  modifiers: ModifierConfig;
  setModifiers: React.Dispatch<React.SetStateAction<ModifierConfig>>;
  cloudConfig: CloudRenderConfig;
  setCloudConfig: React.Dispatch<React.SetStateAction<CloudRenderConfig>>;
  genState: GenerationState;
  setGenState: React.Dispatch<React.SetStateAction<GenerationState>>;
}

type TabType = 'Render' | 'Modifiers' | 'Material' | 'World' | 'Object';

export default function PropertiesPanel({
  material,
  setMaterial,
  modifiers,
  setModifiers,
  cloudConfig,
  setCloudConfig,
  genState,
  setGenState
}: PropertiesPanelProps) {
  const [activeTab, setActiveTab] = useState<TabType>('Modifiers');

  // Trigger seed randomized
  const randomizeSeed = () => {
    setGenState(prev => ({
      ...prev,
      seed: Math.floor(Math.random() * 999999)
    }));
  };

  return (
    <div className="w-full flex-1 bg-[#202126] flex overflow-hidden">
      
      {/* 1. Iconic Blender properties vertical strip (left of properties) */}
      <div className="w-11 bg-[#18191d] border-r border-[#151619] py-3 flex flex-col gap-3 items-center">
        {[
          { key: 'Render' as TabType, Icon: Settings2, label: 'Render Properties', color: '#10b981' },
          { key: 'World' as TabType, Icon: Globe, label: 'World Horizon', color: '#3b82f6' },
          { key: 'Modifiers' as TabType, Icon: Wrench, label: 'Modifier Properties', color: '#f59e0b' },
          { key: 'Material' as TabType, Icon: Palette, label: 'Material Properties', color: '#ec4899' },
          { key: 'Object' as TabType, Icon: Sliders, label: 'Object / Prompt Parameters', color: '#a855f7' }
        ].map((tab) => {
          const isActive = activeTab === tab.key;
          const IconComponent = tab.Icon;
          return (
            <button
              key={tab.key}
              id={`properties-tab-${tab.key.toLowerCase()}`}
              className={`p-2 rounded-lg cursor-pointer transition relative group ${
                isActive 
                  ? 'bg-[#33353f] text-[#f7931a] border-l-2 border-[#f7931a]' 
                  : 'text-[#858b9c] hover:text-white hover:bg-[#25272e]'
              }`}
              onClick={() => setActiveTab(tab.key)}
              title={tab.label}
            >
              <IconComponent size={15} />
              
              {/* Floating Tooltips */}
              <div className="absolute left-14 top-1.5 hidden group-hover:block bg-[#121316] text-[10px] text-white px-2 py-1 rounded border border-[#3b3f46] whitespace-nowrap z-50 shadow-xl pointer-events-none">
                {tab.label}
              </div>
            </button>
          );
        })}
      </div>

      {/* 2. TAB ACTIVE CONTENTS */}
      <div className="flex-1 overflow-y-auto px-4 py-3 select-none text-[#cccccc] text-xs">
        
        {/* ================= MODIFIERS CONFIG ================= */}
        {activeTab === 'Modifiers' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center text-[#ff9c2c] border-b border-[#2d2e36] pb-1 font-bold">
              <span>Modifier Stack</span>
              <Wrench size={14} />
            </div>

            {/* A. Subdivision Surface modifier panel */}
            <div className="bg-[#2a2c34] p-2.5 rounded-lg border border-[#3c414e]">
              <div className="flex justify-between items-center mb-2">
                <span className="font-semibold text-white">Subdivision Surface</span>
                <span className="bg-[#f7931a]/20 text-[#f7931a] px-1.5 py-0.5 rounded text-[10px] font-mono leading-none">Subsurf</span>
              </div>
              <p className="text-[10px] text-[#97a0ae] mb-3">Catmull-Clark subdivision algorithm smoothing.</p>
              
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span>Viewport Levels:</span>
                  <div className="flex items-center gap-1 bg-[#18191d] rounded px-1.5 py-0.5 border border-[#32363f]">
                    {[0, 1, 2].map(lvl => (
                      <button
                        key={lvl}
                        id={`subdivision-lvl-${lvl}`}
                        className={`px-2 py-0.5 rounded text-[10px] font-mono cursor-pointer transition ${
                          modifiers.subdivisionLevel === lvl 
                            ? 'bg-[#f7931a] text-white font-bold' 
                            : 'text-[#9c9c9c] hover:text-white hover:bg-[#33353e]'
                        }`}
                        onClick={() => setModifiers(prev => ({ ...prev, subdivisionLevel: lvl }))}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* B. Mirror X modifier panel */}
            <div className="bg-[#2a2c34] p-2.5 rounded-lg border border-[#3c414e]">
              <div className="flex justify-between items-center mb-2">
                <span className="font-semibold text-white">Mirror Axis</span>
                <span className="bg-[#3ca6ff]/20 text-[#3ca6ff] px-1.5 py-0.5 rounded text-[10px] font-mono leading-none">Symmetry</span>
              </div>
              <p className="text-[10px] text-[#97a0ae] mb-3">Reflect vertex indices dynamically across the global axis plane.</p>
              
              <label 
                id="label-mirror-x"
                className="flex items-center justify-between cursor-pointer"
              >
                <span>Mirror X-Axis:</span>
                <input 
                  type="checkbox" 
                  checked={modifiers.mirrorX}
                  onChange={(e) => setModifiers(prev => ({ ...prev, mirrorX: e.target.checked }))}
                  className="w-4 h-4 rounded border-[#3c414e] bg-[#18191d] accent-[#f7931a] cursor-pointer"
                />
              </label>
            </div>

            {/* C. Solidify thickness modifier panel */}
            <div className="bg-[#2a2c34] p-2.5 rounded-lg border border-[#3c414e]">
              <div className="flex justify-between items-center mb-2">
                <span className="font-semibold text-white">Solidify Thickness</span>
                <span className="bg-[#56e356]/20 text-[#56e356] px-1.5 py-0.5 rounded text-[10px] font-mono leading-none">Extrude</span>
              </div>
              <p className="text-[10px] text-[#97a0ae] mb-3">Extrudes mesh geometry along faces normal vector to yield double walls.</p>
              
              <div className="space-y-1.5">
                <div className="flex justify-between text-[10px] font-mono">
                  <span>Thickness Offset:</span>
                  <span className="text-white font-bold">{modifiers.solidifyThickness.toFixed(2)} mm</span>
                </div>
                <input 
                  type="range" 
                  min="0" 
                  max="1" 
                  step="0.05"
                  value={modifiers.solidifyThickness}
                  onChange={(e) => setModifiers(prev => ({ ...prev, solidifyThickness: parseFloat(e.target.value) }))}
                  className="w-full h-1 bg-[#18191d] rounded-lg appearance-none cursor-pointer accent-[#f7931a]"
                />
              </div>
            </div>
          </div>
        )}

        {/* ================= MATERIALS CONFIG ================= */}
        {activeTab === 'Material' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center text-[#ff3c84] border-b border-[#2d2e36] pb-1 font-bold">
              <span>Material Shaders</span>
              <Palette size={14} />
            </div>

            <div className="bg-[#2a2c34] p-3 rounded-lg border border-[#3c414e] space-y-3">
              {/* Base Color Picker */}
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white font-semibold">Base Albedo Color</p>
                  <p className="text-[9px] text-[#9da3af]">Normal lighting diffuse texture.</p>
                </div>
                <input 
                  type="color" 
                  id="material-base-color"
                  value={material.baseColor} 
                  onChange={(e) => setMaterial(prev => ({ ...prev, baseColor: e.target.value }))}
                  className="w-7 h-7 rounded-md cursor-pointer border border-[#3c414e] bg-[#1e2025]"
                />
              </div>

              {/* Metallic Slider */}
              <div className="space-y-1 bg-[#1e2025] p-2 rounded-md border border-[#2b2d35]">
                <div className="flex justify-between text-[11px]">
                  <span className="text-white font-medium">Metallic Factor</span>
                  <span className="font-mono text-[#a1a1a1]">{material.metallic.toFixed(2)}</span>
                </div>
                <input 
                  type="range" 
                  min="0" 
                  max="1" 
                  step="0.01"
                  value={material.metallic}
                  onChange={(e) => setMaterial(prev => ({ ...prev, metallic: parseFloat(e.target.value) }))}
                  className="w-full h-1 bg-[#121316] rounded-lg appearance-none cursor-pointer accent-[#ff3c84]"
                />
              </div>

              {/* Roughness Slider */}
              <div className="space-y-1 bg-[#1e2025] p-2 rounded-md border border-[#2b2d35]">
                <div className="flex justify-between text-[11px]">
                  <span className="text-white font-medium">Roughness Scatter</span>
                  <span className="font-mono text-[#a1a1a1]">{material.roughness.toFixed(2)}</span>
                </div>
                <input 
                  type="range" 
                  min="0" 
                  max="1" 
                  step="0.01"
                  value={material.roughness}
                  onChange={(e) => setMaterial(prev => ({ ...prev, roughness: parseFloat(e.target.value) }))}
                  className="w-full h-1 bg-[#121316] rounded-lg appearance-none cursor-pointer accent-[#ff3c84]"
                />
              </div>

              {/* Glowing Emission Toggle */}
              <div className="flex items-center justify-between pt-1">
                <div>
                  <p className="text-white font-semibold">Self-Illumination</p>
                  <p className="text-[9px] text-[#9da3af]">Turn mesh warm fires or eyes into glowing nodes.</p>
                </div>
                <input 
                  type="checkbox" 
                  id="material-emission-check"
                  checked={!!material.emission}
                  onChange={(e) => setMaterial(prev => ({ ...prev, emission: e.target.checked ? '#ff843a' : '' }))}
                  className="w-4 h-4 text-[#ff3c84] rounded border-[#3c414e] bg-[#121316] accent-[#ff3c84] cursor-pointer"
                />
              </div>
            </div>
            
            <div className="text-[10px] text-gray-500 bg-[#1e2025] p-2 rounded border border-[#31353f]">
              Tip: Switch Shading Mode to <span className="text-white font-medium">Material Preview</span> or <span className="text-white font-medium">Rendered</span> using top viewport spheres to preview material metallic configurations instantly.
            </div>
          </div>
        )}

        {/* ================= CLOUD RENDER PROPERTIES ================= */}
        {activeTab === 'Render' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center text-[#10b981] border-b border-[#2d2e36] pb-1 font-bold">
              <span>Cloud Raytracing settings</span>
              <Cpu size={14} />
            </div>

            <div className="bg-[#2a2c34] p-3 rounded-lg border border-[#3c414e] space-y-3">
              {/* Cloud Engine Select */}
              <div className="space-y-1">
                <span className="text-white font-semibold">Render Engine</span>
                <select 
                  className="w-full px-2 py-1 bg-[#1e2025] border border-[#3c414e] rounded-md text-xs text-[#d1d1d1] cursor-pointer focus:outline-none"
                  value={cloudConfig.engine}
                  onChange={(e) => setCloudConfig(prev => ({ ...prev, engine: e.target.value as any }))}
                >
                  <option value="Cycles Cloud (Path Tracing)">Cycles Cloud (Full Path Tracing)</option>
                  <option value="Eevee Cloud (Rasterized)">Eevee Cloud (High Speed Ambient)</option>
                </select>
                <p className="text-[9px] text-gray-400">Cycles resolves shadows, specular paths and self-emissions globally.</p>
              </div>

              {/* Render Resolution Select */}
              <div className="space-y-1">
                <span className="text-white font-semibold">Output Resolution</span>
                <select 
                  className="w-full px-2 py-1 bg-[#1e2025] border border-[#3c414e] rounded-md text-xs text-[#d1d1d1] cursor-pointer focus:outline-none"
                  value={cloudConfig.resolution}
                  onChange={(e) => setCloudConfig(prev => ({ ...prev, resolution: e.target.value as any }))}
                >
                  <option value="FullHD (1080p)">FullHD (1920 x 1080) at 16:9</option>
                  <option value="UltraHD (4K)">UltraHD 4K (3840 x 2160) at 16:9</option>
                  <option value="Cinematic (8K)">Cinematic 8K (7680 x 4320) Super Sample</option>
                </select>
              </div>

              {/* Render Samples */}
              <div className="space-y-1 bg-[#1e2025] p-2 rounded-md border border-[#2b2d35]">
                <div className="flex justify-between text-[11px]">
                  <span className="text-white font-medium">Path-Tracing Samples</span>
                  <span className="font-mono text-[#a1a1a1]">{cloudConfig.samples}</span>
                </div>
                <input 
                  type="range" 
                  min="64" 
                  max="1024" 
                  step="64"
                  value={cloudConfig.samples}
                  onChange={(e) => setCloudConfig(prev => ({ ...prev, samples: parseInt(e.target.value) }))}
                  className="w-full h-1 bg-[#121316] rounded-lg appearance-none cursor-pointer accent-[#10b981]"
                />
              </div>

              {/* Server Queue Priorities */}
              <div className="space-y-1">
                <span className="text-white font-semibold">Node Instance Priority</span>
                <select 
                  className="w-full px-2 py-1 bg-[#1e2025] border border-[#3c414e] rounded-md text-xs text-[#d1d1d1] cursor-pointer focus:outline-none"
                  value={cloudConfig.priority}
                  onChange={(e) => setCloudConfig(prev => ({ ...prev, priority: e.target.value as any }))}
                >
                  <option value="Default Queued">Standard Queue (CPU Core Nodes)</option>
                  <option value="Express Compute (+1.5x)">Express Priority (2x Cluster GPU)</option>
                  <option value="Super Priority GPU (+3.0x)">Liquid-Cooled H100 GPU Matrix Nodes</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* ================= OBJECT AND SEED SLIDERS ================= */}
        {activeTab === 'Object' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center text-[#a855f7] border-b border-[#2d2e36] pb-1 font-bold">
              <span>Object Parameters</span>
              <SlidersHorizontal size={14} />
            </div>

            <div className="bg-[#2a2c34] p-3 rounded-lg border border-[#3c414e] space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white font-semibold">Procedural Seed</p>
                  <p className="text-[9px] text-[#9da3af]">The mesh voxel generator random hash.</p>
                </div>
                <span className="font-mono text-[#a855f7] bg-[#18191d] px-2 py-0.5 rounded border border-[#32363f]">
                  #{genState.seed}
                </span>
              </div>

              <div className="flex gap-2">
                <button 
                  id="random-seed-btn"
                  onClick={randomizeSeed}
                  className="flex-1 py-1.5 bg-[#404552] text-white hover:bg-[#52596b] rounded-md flex justify-center items-center gap-1 cursor-pointer transition font-medium"
                >
                  <Dices size={14} /> 
                  Roll Random
                </button>
              </div>

              <div className="w-full border-b border-[#1c1d22] my-2"></div>

              <p className="font-semibold text-white">Project Category target:</p>
              <div className="grid grid-cols-2 gap-1.5 pt-1">
                {[
                  { id: 'interior', label: 'Interior Design' },
                  { id: 'sculpt', label: 'Detailed Sculpt' }
                ].map(cat => (
                  <button
                    key={cat.id}
                    id={`obj-category-${cat.id}`}
                    onClick={() => setGenState(prev => ({ ...prev, category: cat.id as any }))}
                    className={`py-1 rounded text-[10px] cursor-pointer text-center font-medium border transition ${
                      genState.category === cat.id 
                        ? 'bg-[#a855f7] border-[#bf8cfa] text-white' 
                        : 'bg-[#1e2025] border-[#31353f] text-[#acb3bf] hover:bg-[#2e313a]'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ================= WORLD SETTING ================= */}
        {activeTab === 'World' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center text-[#3b82f6] border-b border-[#2d2e36] pb-1 font-bold">
              <span>World Sky Dome</span>
              <Globe size={14} />
            </div>

            <div className="bg-[#2a2c34] p-3 rounded-lg border border-[#3c414e] space-y-3">
              <div className="space-y-1">
                <span className="text-white font-medium">Sky Dome Color (HDRI Ambient)</span>
                <div className="flex gap-2 items-center">
                  <div className="w-5 h-5 rounded-full bg-[#1e2025] border border-[#3c414e] flex-shrink-0" />
                  <span className="text-[11px] text-gray-300 font-mono">Dark Studio Neutral (HDRI Ambient 0.25)</span>
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-white font-medium">Ambient Light Power</span>
                <input 
                  type="range" 
                  min="0" 
                  max="2" 
                  step="0.05"
                  defaultValue="1.0"
                  className="w-full h-1 bg-[#121316] rounded-lg appearance-none cursor-pointer accent-[#3b82f6]"
                />
              </div>
            </div>
            
            <span className="text-[10px] text-gray-500">World ambient lights reflect on reflective metallic surfaces.</span>
          </div>
        )}
      </div>
    </div>
  );
}

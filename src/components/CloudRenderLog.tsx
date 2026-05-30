import React, { useEffect, useState, useRef } from 'react';
import { CloudRenderConfig, RenderLogLine, Mesh3D } from '../types';
import { 
  Play, 
  Settings, 
  Download, 
  Cpu, 
  Loader2, 
  CheckCircle2, 
  AlertTriangle, 
  Terminal, 
  Sparkles,
  Server,
  Image as ImageIcon
} from 'lucide-react';

interface CloudRenderLogProps {
  mesh: Mesh3D;
  prompt: string;
  category: 'interior' | 'sculpt' | 'architecture' | 'character';
  cloudConfig: CloudRenderConfig;
  setCloudConfig: React.Dispatch<React.SetStateAction<CloudRenderConfig>>;
  onStartRender: () => Promise<void>;
  renderLogs: RenderLogLine[];
}

export default function CloudRenderLog({
  mesh,
  prompt,
  category,
  cloudConfig,
  setCloudConfig,
  onStartRender,
  renderLogs
}: CloudRenderLogProps) {
  const terminalEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll logs
  useEffect(() => {
    if (terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [renderLogs]);

  // Download mock mesh files helper
  const triggerModelDownload = (format: 'gltf' | 'obj') => {
    const filename = `${mesh.name}_mesh.${format}`;
    const mockContent = `# BlendAI Studio Exported Model\n# Vertices count: ${mesh.vertices.length}\n# Faces count: ${mesh.faces.length}\n# Prompt: ${prompt}\n\no ${mesh.name}\n` +
      mesh.vertices.map((v, i) => `v ${v.x.toFixed(4)} ${v.y.toFixed(4)} ${v.z.toFixed(4)}`).join('\n') + '\n' +
      mesh.faces.map(f => `f ${f.indices.map(i => i + 1).join(' ')}`).join('\n');
    
    const blob = new Blob([mockContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="absolute inset-0 w-full h-full bg-[#1b1c20] select-none flex flex-col overflow-hidden">
      
      {/* Top Render Header */}
      <div className="bg-[#26272e] px-4 py-2 border-b border-[#121316] flex justify-between items-center text-xs text-[#bebebe] z-10">
        <div className="flex items-center gap-2">
          <Server size={14} className="text-[#10b981]" />
          <span className="font-bold text-white font-sans">Cycles Cloud Ray-Tracing Engine</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="text-[10px] text-gray-400">Node Cluster:</span>
          <span className="bg-[#1c2a22] text-[#10b981] font-mono text-[9.5px] px-2 py-0.5 rounded border border-[#164228]">Active GPU Farm</span>
        </div>
      </div>

      {/* Main Grid: Left Logs / Console, Right rendering output */}
      <div className="flex-1 w-full flex overflow-hidden">
        
        {/* LEFT SIDE: Pipeline Controls and Live GPU Terminal Logs */}
        <div className="w-[45%] border-r border-[#121316] bg-[#141519] flex flex-col overflow-hidden h-full">
          
          {/* Settings summary */}
          <div className="p-3 bg-[#202127] border-b border-[#121316] flex flex-col gap-2">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Active Compute Parameters</span>
            <div className="grid grid-cols-2 gap-2 text-[11px] text-[#cfcfcf]">
              <div className="bg-[#17181c] p-2 rounded border border-[#2b2d35]">
                <p className="text-[9px] text-[#80889c]">Target Frame Resolution:</p>
                <p className="font-semibold text-white truncate">{cloudConfig.resolution}</p>
              </div>
              <div className="bg-[#17181c] p-2 rounded border border-[#2b2d35]">
                <p className="text-[9px] text-[#80889c]">Tracing Calculations:</p>
                <p className="font-semibold text-white">{cloudConfig.samples} Samples</p>
              </div>
              <div className="bg-[#17181c] p-2 rounded border border-[#2b2d35]">
                <p className="text-[9px] text-[#80889c]">Engine Router:</p>
                <p className="font-semibold text-white truncate">{cloudConfig.engine}</p>
              </div>
              <div className="bg-[#17181c] p-2 rounded border border-[#2b2d35]">
                <p className="text-[9px] text-[#80889c]">Grid priority:</p>
                <p className="font-semibold text-[#10b981] truncate">{cloudConfig.priority}</p>
              </div>
            </div>

            <div className="flex gap-2 pt-1">
              <button
                id="cloud-start-render-btn"
                disabled={cloudConfig.isRendering}
                onClick={onStartRender}
                className={`flex-1 py-2 bg-[#10b981] hover:bg-[#119e6f] disabled:bg-[#10b981]/40 text-black font-bold rounded-md flex justify-center items-center gap-1.5 transition cursor-pointer text-xs`}
              >
                {cloudConfig.isRendering ? (
                  <>
                    <Loader2 size={13} className="animate-spin" />
                    Rendering Frame . . .
                  </>
                ) : (
                  <>
                    <Play size={13} className="fill-current" />
                    Trigger Cycles Cloud Render (F12)
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Render Logs terminal header */}
          <div className="px-3 py-1.5 bg-[#17181d] border-b border-[#2b2c34] flex items-center justify-between text-xs font-semibold text-gray-400">
            <span className="flex items-center gap-1.5 font-mono">
              <Terminal size={12} />
              OptiX / CUDA Standard Output logs
            </span>
            <span className="text-[9px] text-[#a0a0a0] font-mono">STDOUT</span>
          </div>

          {/* Terminal Console */}
          <div className="flex-1 overflow-y-auto p-3.5 bg-[#111215] font-mono text-[10px] space-y-1.5 text-[#dee2e6] h-full cursor-text leading-relaxed">
            {renderLogs.length === 0 ? (
              <div className="text-gray-500 italic flex flex-col justify-center items-center h-48 text-center px-4 font-sans gap-2">
                <Terminal size={24} className="text-gray-700" />
                <span>Render farm cluster is idle. Click 'Trigger Cycles Cloud Render' to boot GCP cluster nodes and generate static high-resolution frame.</span>
              </div>
            ) : (
              renderLogs.map((log, index) => {
                let textCol = 'text-gray-400';
                if (log.level === 'warn') textCol = 'text-yellow-400';
                if (log.level === 'success') textCol = 'text-green-400 font-bold';
                if (log.level === 'system') textCol = 'text-[#adb5bd] font-bold';

                return (
                  <div key={index} className="flex gap-2">
                    <span className="text-[#868e96] select-none">[{log.timestamp}]</span>
                    <span className={textCol}>{log.message}</span>
                  </div>
                );
              })
            )}
            <div ref={terminalEndRef} />
          </div>
        </div>

        {/* RIGHT SIDE: Interactive Final Render viewport */}
        <div className="flex-1 bg-[#1c1d22] p-4 flex flex-col overflow-hidden h-full justify-between select-none">
          
          <div className="border border-[#383a45] rounded-xl flex-1 bg-[#14151a] overflow-hidden flex flex-col shadow-2xl relative">
            {/* Aspect frame bar */}
            <div className="bg-[#24252c] px-3.5 py-2 border-b border-[#383a45] flex justify-between items-center text-[10px] text-gray-400">
              <span className="flex items-center gap-1.5">
                <ImageIcon size={12} className="text-[#f7931a]" />
                Composite Render Layer [0001]
              </span>
              <span className="font-mono bg-[#14151a] px-2 py-0.5 rounded border border-[#2b2c34] text-white">4096 Samples Denoised</span>
            </div>

            {/* Simulated Render viewport frame */}
            <div className="flex-1 relative flex items-center justify-center p-6 bg-[radial-gradient(#2d2e36_1px,transparent_1px)] [background-size:16px_16px] overflow-hidden">
              
              {!cloudConfig.finalRenderUrl && !cloudConfig.isRendering && (
                <div className="text-center text-gray-500 max-w-sm space-y-2">
                  <Cpu size={36} className="mx-auto text-gray-700 animate-pulse" />
                  <p className="font-bold text-xs text-white">No active Render frame compile</p>
                  <p className="text-[10px] text-gray-400 leading-normal">
                    This viewport compiles the simulated raymarching curves using premium Gemini albedo projections to yield photography-grade portfolio captures. Click F12 to start.
                  </p>
                </div>
              )}

              {/* Rendering progress loader spinner */}
              {cloudConfig.isRendering && (
                <div className="text-center text-gray-400 absolute inset-0 bg-[#121317]/85 backdrop-blur-xs flex flex-col justify-center items-center z-20 space-y-3">
                  <div className="relative flex justify-center items-center">
                    <Loader2 size={48} className="animate-spin text-[#10b981]" />
                    <Sparkles size={16} className="absolute text-[#f7931a] animate-pulse" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-xs">Computing Ray Paths . . .</h4>
                    <p className="text-[10px] text-[#aeb4c4] font-mono mt-1">Convergence progress: {cloudConfig.renderProgress}%</p>
                  </div>
                  
                  {/* Miniature progress bar */}
                  <div className="w-56 h-1.5 bg-gray-800 rounded-full overflow-hidden border border-gray-700/40">
                    <div 
                      className="h-full bg-gradient-to-r from-[#10b981] to-[#3ca6ff] rounded-full transition-all duration-150"
                      style={{ width: `${cloudConfig.renderProgress}%` }}
                    />
                  </div>
                  <span className="text-[9px] font-mono text-[#a1a1a1] bg-[#1a1b22] px-2 py-0.5 border border-[#3b3f4c]">GPU temp: 72°C | Cluster load: 99.4%</span>
                </div>
              )}

              {/* Final Rendered Portfolio image display */}
              {cloudConfig.finalRenderUrl && (
                <div className="w-full h-full flex flex-col items-center justify-center">
                  <img 
                    src={cloudConfig.finalRenderUrl}
                    alt="Cycles Composite Render"
                    referrerPolicy="no-referrer"
                    className="max-w-full max-h-[85%] object-contain rounded-lg shadow-2xl border border-[#3b3f4c] animate-fade-in"
                  />
                  <div className="mt-3 flex gap-2 w-full max-w-sm justify-center">
                    <button 
                      id="export-png-btn"
                      onClick={() => {
                        const a = document.createElement('a');
                        a.href = cloudConfig.finalRenderUrl!;
                        a.download = `blendai_cycles_render_${category}.png`;
                        document.body.appendChild(a);
                        a.click();
                        document.body.removeChild(a);
                      }}
                      className="px-3 py-1 bg-[#282a32] hover:bg-[#393b45] text-white border border-[#3c414e] rounded text-[10px] flex items-center gap-1 cursor-pointer transition"
                    >
                      <Download size={11} />
                      Download 4K PNG
                    </button>
                    <button 
                      id="export-obj-btn"
                      onClick={() => triggerModelDownload('obj')}
                      className="px-3 py-1 bg-[#282a32] hover:bg-[#393b45] text-white border border-[#3c414e] rounded text-[10px] flex items-center gap-1 cursor-pointer transition"
                    >
                      <Download size={11} />
                      Export OBJ file
                    </button>
                  </div>
                </div>
              )}

            </div>
          </div>

          <div className="text-[10px] text-gray-500 bg-[#202127] border border-[#2d2e36] p-2.5 rounded-lg text-center leading-normal mt-3">
            Note: Cycles Cloud utilizes server-side neural rendering technology. OBJ/GLTF files compile standard vector wireframe indices. PNG compile is high-fidelity.
          </div>
        </div>

      </div>
    </div>
  );
}

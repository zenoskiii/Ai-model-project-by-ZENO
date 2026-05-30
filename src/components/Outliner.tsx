import React from 'react';
import { SceneObject, Mesh3D } from '../types';
import { 
  FolderOpen, 
  Eye, 
  EyeOff, 
  Camera, 
  Sun, 
  Grid, 
  Cpu, 
  Layers 
} from 'lucide-react';

interface OutlinerProps {
  sceneObjects: SceneObject[];
  toggleVisibility: (id: string) => void;
  selectObject: (id: string) => void;
  activeMesh: Mesh3D;
}

export default function Outliner({
  sceneObjects,
  toggleVisibility,
  selectObject,
  activeMesh
}: OutlinerProps) {
  return (
    <div className="w-full flex-1 bg-[#202126] border-b border-[#1c1d22] flex flex-col h-[220px] overflow-hidden">
      {/* Title Bar */}
      <div className="bg-[#2a2b30] px-3 py-1.5 border-b border-[#1c1d22] flex justify-between items-center text-xs font-semibold text-white">
        <span className="flex items-center gap-1.5">
          <Layers size={13} className="text-[#a1a1a1]" />
          Outliner
        </span>
        <span className="text-[10px] text-[#808080] font-mono">Scene Collection</span>
      </div>

      {/* Tree list */}
      <div className="flex-1 overflow-y-auto p-2 font-mono text-xs text-[#d1d1d1] space-y-1 select-none">
        {/* Main Folder Collection */}
        <div className="flex items-center gap-1.5 text-white/95 font-sans font-medium mb-1">
          <FolderOpen size={13} className="text-[#f7931a]" />
          <span>Scene Collection</span>
        </div>

        {/* Child level (indented) */}
        <div className="pl-4 space-y-0.5">
          {/* Collection folder inside scene */}
          <div className="flex items-center gap-1.5 text-[#e1b158]">
            <FolderOpen size={12} />
            <span>Collection</span>
          </div>

          <div className="pl-4 space-y-1 border-l border-[#3a3b45] ml-1.5">
            {sceneObjects.map((obj) => {
              const matchesActive = obj.type === 'Mesh';
              const nameToShow = matchesActive ? activeMesh.name : obj.name;

              // Choose correct icon
              let Icon = Cpu;
              if (obj.type === 'Camera') Icon = Camera;
              if (obj.type === 'Light') Icon = Sun;
              if (obj.type === 'Grid') Icon = Grid;

              return (
                <div 
                  key={obj.id}
                  className={`group flex items-center justify-between px-2 py-1 rounded cursor-pointer transition ${
                    obj.selected 
                      ? 'bg-[#404552] text-white font-medium border-l border-[#f7931a]' 
                      : 'hover:bg-[#2b2c34] text-[#aeb4c4]'
                  }`}
                  onClick={() => selectObject(obj.id)}
                >
                  <div className="flex items-center gap-2 truncate">
                    <Icon size={12} className={obj.selected ? 'text-[#f7931a]' : 'text-[#8b8e99]'} />
                    <span className="truncate">{nameToShow}</span>
                  </div>

                  <div className="flex items-center gap-1.5 opacity-80 group-hover:opacity-100">
                    <button 
                      id={`visibility-toggle-${obj.id}`}
                      className="text-[#8c91a0] hover:text-white p-0.5 rounded cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleVisibility(obj.id);
                      }}
                      title="Hide/Show in Viewport"
                    >
                      {obj.visible ? <Eye size={12} /> : <EyeOff size={12} className="text-[#ec5e5e]" />}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import { 
  Play, 
  Pause, 
  SkipBack, 
  SkipForward, 
  ChevronRight, 
  ChevronLeft,
  Clock,
  Video
} from 'lucide-react';

interface BlenderTimelineProps {
  currentFrame: number;
  setCurrentFrame: (frame: number | ((f: number) => number)) => void;
}

export default function BlenderTimeline({
  currentFrame,
  setCurrentFrame
}: BlenderTimelineProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [startFrame] = useState(1);
  const [endFrame] = useState(250);
  
  // Animation play interval loop
  useEffect(() => {
    let intervalId: any = null;
    if (isPlaying) {
      intervalId = setInterval(() => {
        setCurrentFrame((prev) => {
          if (prev >= endFrame) return startFrame;
          return prev + 1;
        });
      }, 40); // ~24 FPS playback speed emulated
    }
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [isPlaying, startFrame, endFrame, setCurrentFrame]);

  const togglePlay = () => setIsPlaying(!isPlaying);
  const goToStart = () => { setIsPlaying(false); setCurrentFrame(startFrame); };
  const goToEnd = () => { setIsPlaying(false); setCurrentFrame(endFrame); };
  const stepPrev = () => { setIsPlaying(false); setCurrentFrame(prev => Math.max(startFrame, prev - 1)); };
  const stepNext = () => { setIsPlaying(false); setCurrentFrame(prev => Math.min(endFrame, prev + 1)); };

  return (
    <div className="w-full bg-[#202126] border-t border-[#121316] py-1.5 px-3 flex items-center justify-between select-none text-[10px] text-[#b8b8b8]">
      
      {/* 1. Left controls */}
      <div className="flex items-center gap-1.5 bg-[#17181c] px-2 py-0.5 rounded border border-[#2d2e36]">
        <button
          id="timeline-start-btn"
          onClick={goToStart}
          className="hover:text-white p-1 cursor-pointer"
          title="Jump to Start (Shift+Left)"
        >
          <SkipBack size={11} className="fill-current" />
        </button>
        <button
          id="timeline-prev-btn"
          onClick={stepPrev}
          className="hover:text-white p-1 cursor-pointer"
          title="Previous Frame (Left Arrow)"
        >
          <ChevronLeft size={11} />
        </button>
        <button
          id="timeline-play-btn"
          onClick={togglePlay}
          className={`p-1.5 rounded cursor-pointer ${isPlaying ? 'bg-[#f7931a] text-black hover:bg-[#df8010]' : 'hover:text-white'}`}
          title="Play / Pause Spacebar"
        >
          {isPlaying ? <Pause size={12} className="fill-current" /> : <Play size={12} className="fill-current" />}
        </button>
        <button
          id="timeline-next-btn"
          onClick={stepNext}
          className="hover:text-white p-1 cursor-pointer"
          title="Next Frame (Right Arrow)"
        >
          <ChevronRight size={11} />
        </button>
        <button
          id="timeline-end-btn"
          onClick={goToEnd}
          className="hover:text-white p-1 cursor-pointer"
          title="Jump to End (Shift+Right)"
        >
          <SkipForward size={11} className="fill-current" />
        </button>
      </div>

      {/* 2. Middle slider range */}
      <div className="flex-1 mx-6 flex items-center gap-2">
        <span className="font-mono text-[9px] text-[#808080]">Frame Slider:</span>
        <input
          type="range"
          min={startFrame}
          max={endFrame}
          value={currentFrame}
          id="timeline-frame-slider"
          onChange={(e) => { setIsPlaying(false); setCurrentFrame(parseInt(e.target.value)); }}
          className="flex-1 h-3 bg-[#131418] rounded-md outline-none appearance-none cursor-ew-resize accent-[#f7931a]"
        />
      </div>

      {/* 3. Right statistics */}
      <div className="flex items-center gap-3 font-mono text-[9px] text-gray-400 bg-[#16171a] px-2.5 py-0.5 rounded border border-[#2d2e36]">
        <div className="flex items-center gap-1.5 text-white">
          <Clock size={11} className="text-[#f7931a]" />
          <span>Active Frame:</span>
          <span className="text-[#f7931a] font-bold">{currentFrame}</span>
        </div>
        <div className="text-[#8c8c8c] flex items-center gap-1">
          <span>Range:</span>
          <span>{startFrame} - {endFrame}</span>
        </div>
        <div className="text-[#8c8c8c] flex items-center gap-1">
          <Video size={10} />
          <span>Fps:</span>
          <span className="text-white">24 fps</span>
        </div>
      </div>
    </div>
  );
}

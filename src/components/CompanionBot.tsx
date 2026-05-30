import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  MessageSquare, 
  X, 
  Sparkles, 
  Lightbulb, 
  Laugh, 
  Bot, 
  Send,
  Loader2,
  ChevronUp,
  ChevronDown
} from 'lucide-react';
import { CompanionBotState } from '../types';

interface CompanionBotProps {
  botState: CompanionBotState;
  setBotState: React.Dispatch<React.SetStateAction<CompanionBotState>>;
  onSuggestPrompt: (prompt: string, category: 'interior' | 'sculpt') => void;
  isGenerating: boolean;
  isRendering: boolean;
}

const MEMES = [
  "Did you delete the Default Cube again? Don't worry, I won't tell anyone.",
  "I'm keeping the GPU fans spinning! They go whoosh, warm enough to bake a real donut!",
  "Always check your face normals. Backfacing walls make Cycles renders look very ghosts!",
  "Help, I added a Subdivision Surface Level 6 and my memory buffers became a black hole!",
  "Adding a bevel modifier is my secret to look round and polished.",
  "If the node tree gets too messy, you can always pretend it is abstract modern art.",
  "Remember to save before clicking render! Auto-save is cool but trust issues are real."
];

const TUTORIAL_TIPS = [
  "For high-quality character sculpts, always ask Gemini for 'high density secondary skin folds and carved horns alpha map texturing'.",
  "To make cozy modern interiors, combine 'Scandinavian sleek wood elements, volumetric morning sunshine rays, and raw linen sofa fabrics'.",
  "To give character ears that organic shape, select our Sculpt brush smooth tool with symmetry (Mirror-X) checked in Properties.",
  "Cloud rendering path counts can be boosted up to 1024 samples under Render tab for ultimate noise denoising!"
];

export default function CompanionBot({
  botState,
  setBotState,
  onSuggestPrompt,
  isGenerating,
  isRendering
}: CompanionBotProps) {
  const [chatOpen, setChatOpen] = useState(false);
  const [userMsg, setUserMsg] = useState("");
  const [chatHistory, setChatHistory] = useState<Array<{ sender: 'user' | 'bot', text: string }>>([
    { sender: 'bot', text: "Hello! I am Pixel Gizmo, the cute virtual assistant designed & custom-crafted by ZENO! Ask me for pro 3D prompts, Blender memes, or we can chat while your cloud cards render!" }
  ]);
  const [aiReplying, setAiReplying] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat window
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatHistory]);

  // Adjust bot expression dynamically based on generation and rendering progress
  useEffect(() => {
    if (isGenerating) {
      setBotState({
        expression: 'rendering',
        message: "Injecting voxels... Applying neural subdivisions. Hold tight!",
        isDancing: false
      });
    } else if (isRendering) {
      setBotState({
        expression: 'dancing',
        message: "Cycles Engine is firing! Ray-marching 1024 raycast samples!",
        isDancing: true
      });
    } else {
      setBotState({
        expression: 'idle',
        message: "Mesh initialized. Let's build something epic!",
        isDancing: false
      });
    }
  }, [isGenerating, isRendering, setBotState]);

  // Handle bot chat questions
  const handleBotChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userMsg.trim()) return;

    const message = userMsg;
    setUserMsg("");
    setChatHistory(prev => [...prev, { sender: 'user', text: message }]);
    setAiReplying(true);

    try {
      // Connects with Gemini endpoint on server
      const response = await fetch('/api/bot/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message })
      });
      const data = await response.json();
      
      setChatHistory(prev => [...prev, { sender: 'bot', text: data.reply || "I am calculating normals! Ask me for a structured prompt." }]);
      setBotState(prev => ({
        ...prev,
        expression: 'cheering',
        message: "Got it! Applying Blender insights!"
      }));
    } catch (err) {
      setChatHistory(prev => [...prev, { sender: 'bot', text: "GPU buffer timeout! Let's generate character sculpt prompts. Check out my Lightbulb ideas below!" }]);
    } finally {
      setAiReplying(false);
    }
  };

  const getMeme = () => {
    const rIdx = Math.floor(Math.random() * MEMES.length);
    setChatHistory(prev => [...prev, { sender: 'bot', text: MEMES[rIdx] }]);
    setBotState(prev => ({
      ...prev,
      expression: 'cheering',
      message: "Here is a classic Blender joke!"
    }));
  };

  const getTip = () => {
    const rIdx = Math.floor(Math.random() * TUTORIAL_TIPS.length);
    setChatHistory(prev => [...prev, { sender: 'bot', text: TUTORIAL_TIPS[rIdx] }]);
    setBotState(prev => ({
      ...prev,
      expression: 'sleeping',
      message: "Checking modeling manuals . . ."
    }));
  };

  // Expression styling classes mapping
  const renderBotFace = () => {
    switch (botState.expression) {
      case 'rendering':
        return (
          <div className="flex gap-2">
            <div className="w-2.5 h-3.5 bg-[#f7931a] rounded-sm animate-pulse" />
            <div className="w-2.5 h-3.5 bg-[#f7931a] rounded-sm animate-pulse" />
          </div>
        );
      case 'dancing':
        return (
          <div className="flex flex-col gap-1 items-center">
            <div className="flex gap-4">
              <span className="text-sm font-bold text-[#56e356]">^</span>
              <span className="text-sm font-bold text-[#56e356]">^</span>
            </div>
            <div className="w-5 h-1 bg-[#56e356] rounded-full animate-bounce" />
          </div>
        );
      case 'cheering':
        return (
          <div className="flex flex-col gap-1 items-center">
            <div className="flex gap-3">
              <span className="text-[10px] font-bold text-white">★</span>
              <span className="text-[10px] font-bold text-white">★</span>
            </div>
            <div className="w-4 h-2 bg-[#ff5aa5] rounded-t-full" />
          </div>
        );
      case 'sleeping':
        return (
          <div className="flex gap-2 items-center">
            <span className="text-[9px] font-mono text-gray-500">z</span>
            <span className="text-[11px] font-mono text-gray-400 animate-bounce">z</span>
            <span className="text-xs font-mono text-white">Z</span>
          </div>
        );
      default: // Idle / Default face
        return (
          <div className="flex flex-col items-center gap-1.5">
            <div className="flex gap-3">
              <div className="w-2.5 h-2.5 bg-[#3ca6ff] rounded-full animate-ping absolute opacity-45" />
              <div className="w-2.5 h-2.5 bg-[#3ca6ff] rounded-full" />
              <div className="w-2.5 h-2.5 bg-[#3ca6ff] rounded-full" />
            </div>
            <div className="w-6 h-0.5 bg-[#3ca6ff] rounded-full" />
          </div>
        );
    }
  };

  return (
    <div className="fixed bottom-14 right-5 z-40 select-none max-w-sm flex flex-col items-end pointer-events-none">
      
      {/* Bot Chat Window Toggle pop-up */}
      <AnimatePresence>
        {chatOpen && (
          <motion.div 
            initial={{ opacity: 0, y: 35, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: 'spring', damping: 20 }}
            className="w-[340px] bg-[#1a1b20] border border-[#3e424e] rounded-xl shadow-2xl mb-3 overflow-hidden flex flex-col pointer-events-auto h-[450px]"
            id="chat-bot-window"
          >
            {/* Header */}
            <div className="bg-[#282930] px-3.5 py-3 border-b border-[#2b2d35] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="relative">
                  <div className="w-8 h-8 rounded-lg bg-[#2e3440] border border-[#f7931a] flex items-center justify-center">
                    <Bot size={18} className="text-[#f7931a]" />
                  </div>
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-[#1a1b20]" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">Pixel Gizmo AI Bot</h4>
                  <p className="text-[10px] text-[#a855f7] font-semibold">Cycles Companion • Dev: ZENO</p>
                </div>
              </div>
              
              <button 
                id="close-chat-btn"
                onClick={() => setChatOpen(false)}
                className="text-[#adb5bd] hover:text-white cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>

            {/* Chat Messages */}
            <div 
              className="flex-1 overflow-y-auto p-3 space-y-2 text-[11px] bg-[#14151a]"
              ref={scrollRef}
            >
              {chatHistory.map((ch, idx) => (
                <div 
                  key={idx}
                  className={`flex ${ch.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[85%] px-3 py-2 rounded-lg leading-relaxed ${
                    ch.sender === 'user' 
                      ? 'bg-[#f7931a] text-white rounded-tr-none' 
                      : 'bg-[#262831] border border-[#373a46] text-[#dee2e6] rounded-tl-none'
                  }`}>
                    {ch.text}
                  </div>
                </div>
              ))}

              {aiReplying && (
                <div className="flex justify-start">
                  <div className="bg-[#262831] border border-[#373a46] px-3 py-2 rounded-lg text-gray-400 rounded-tl-none flex items-center gap-1.5">
                    <Loader2 size={11} className="animate-spin text-[#f7931a]" />
                    <span>Resolving nodes ...</span>
                  </div>
                </div>
              )}
            </div>

            {/* Micro Quick actions for workflow integration */}
            <div className="px-3.5 py-2.5 bg-[#1b1c22] border-t border-[#262931] flex flex-wrap gap-1.5">
              <button 
                id="meme-trigger-btn"
                onClick={getMeme}
                className="px-2 py-1 bg-[#282a33] text-gray-300 hover:text-white rounded text-[10px] flex items-center gap-1 border border-[#373a46] cursor-pointer"
              >
                <Laugh size={11} className="text-yellow-500" />
                Blender Meme
              </button>

              <button 
                id="tip-trigger-btn"
                onClick={getTip}
                className="px-2 py-1 bg-[#282a33] text-gray-300 hover:text-white rounded text-[10px] flex items-center gap-1 border border-[#373a46] cursor-pointer"
              >
                <Lightbulb size={11} className="text-teal-400" />
                Sculpt Pro Tip
              </button>

              <div className="w-full h-px bg-[#262931] my-1"></div>
              <span className="text-[8px] text-gray-500 font-bold tracking-wider upper">Preset prompts inside Blender context:</span>
              <div className="grid grid-cols-2 gap-1 w-full">
                <button
                  onClick={() => {
                    setChatOpen(false);
                    onSuggestPrompt("Coszy scandinavian glass layout lounge with velvet orange pillows and morning volumetric skylight", "interior");
                  }}
                  className="px-1.5 py-1 text-left bg-[#1d1e24] hover:bg-[#2b2d35] text-white border border-[#2b2c35] font-sans truncate rounded text-[9px] pointer-events-auto"
                >
                  🏠 Scandinavian Lounge
                </button>
                <button
                  onClick={() => {
                    setChatOpen(false);
                    onSuggestPrompt("Vicious fantasy horned dragon demon skull, stone high-density wrinkles, crimson eyes glow", "sculpt");
                  }}
                  className="px-1.5 py-1 text-left bg-[#1d1e24] hover:bg-[#2b2d35] text-white border border-[#2b2c35] font-sans truncate rounded text-[9px] pointer-events-auto"
                >
                  👹 Demon Dragon Skull
                </button>
              </div>
            </div>

            {/* Input Form */}
            <form onSubmit={handleBotChat} className="p-2 bg-[#21232c] border-t border-[#2d303b] flex gap-1.5">
              <input 
                type="text"
                id="companion-chat-input"
                placeholder="Ask me anything..."
                value={userMsg}
                onChange={(e) => setUserMsg(e.target.value)}
                disabled={aiReplying}
                className="flex-1 bg-[#14151a] border border-[#323644] text-[11px] text-white rounded-md px-2.5 py-1.5 focus:outline-none focus:border-[#f7931a]"
              />
              <button 
                type="submit"
                id="companion-chat-submit"
                disabled={aiReplying}
                className="bg-[#f7931a] hover:bg-[#df8010] p-1.5 rounded-md text-white cursor-pointer disabled:bg-[#f7931a]/40 transition duration-150"
              >
                <Send size={13} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Bot Widget Body layout (Floating pop up) */}
      <div className="flex flex-col items-end gap-1.5 pointer-events-auto">
        <AnimatePresence>
          {!collapsed && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="bg-[#242631]/95 border border-[#404456] rounded-xl px-3.5 py-3 shadow-2xl flex items-center gap-3 backdrop-blur-md max-w-sm"
              id="bot-status-popup"
            >
              {/* Cute 3D Cube representation (Render Bot Body!) */}
              <motion.div 
                animate={botState.isDancing ? { rotate: [0, 10, -10, 0], y: [0, -6, 0] } : { y: [0, -3, 0] }}
                transition={botState.isDancing ? { repeat: Infinity, duration: 0.8 } : { repeat: Infinity, duration: 2 }}
                className="w-12 h-12 bg-gradient-to-br from-[#2a2d3c] to-[#161720] border-2 border-[#f7931a] rounded-xl flex items-center justify-center shadow-lg relative cursor-pointer group"
                onClick={() => setChatOpen(prev => !prev)}
                title="Click to talk to me!"
              >
                {/* Faces / Eyes */}
                {renderBotFace()}
                
                {/* Bevel markers corners */}
                <span className="absolute top-1.5 left-1.5 w-1 h-1 bg-[#f7931a] rounded-full scale-50" />
                <span className="absolute top-1.5 right-1.5 w-1 h-1 bg-[#f7931a] rounded-full scale-50" />
                <span className="absolute bottom-1.5 left-1.5 w-1 h-1 bg-[#f7931a] rounded-full scale-50" />
                <span className="absolute bottom-1.5 right-1.5 w-1 h-1 bg-[#f7931a] rounded-full scale-50" />
              </motion.div>

              <div className="flex-1 max-w-[200px]">
                <h5 className="font-bold text-[11px] text-[#f7931a] flex items-center gap-1">
                  Pixel Gizmo (by ZENO)
                  {(isGenerating || isRendering) && <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-ping" />}
                </h5>
                <p className="text-[10px] text-gray-300 leading-normal mt-0.5 mt-1 font-sans italic">
                  "{botState.message}"
                </p>
                <button 
                  onClick={() => setChatOpen(prev => !prev)}
                  className="text-[9px] text-[#3ca6ff] hover:underline mt-1 font-semibold flex items-center gap-0.5 cursor-pointer"
                >
                  <MessageSquare size={9} />
                  Open Live Chat
                </button>
              </div>

              {/* Close / Collapse button */}
              <button 
                id="collapse-bot-bubble-btn"
                onClick={() => setCollapsed(true)}
                className="text-[#8c91a0] hover:text-white h-5 w-5 bg-[#17181f] flex items-center justify-center rounded-full border border-gray-700/40 cursor-pointer self-start"
              >
                <ChevronDown size={11} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {collapsed && (
          <button 
            id="expand-bot-bubble-btn"
            onClick={() => setCollapsed(false)}
            className="bg-[#242631]/90 hover:bg-[#34374b] border border-[#f7931a] px-3 py-1.5 rounded-full text-[10px] text-white flex items-center gap-1.5 shadow-2xl backdrop-blur-sm cursor-pointer"
          >
            <Bot size={12} className="text-[#f7931a]" />
            Show Pixel Gizmo (by ZENO)
            <ChevronUp size={11} />
          </button>
        )}
      </div>
    </div>
  );
}

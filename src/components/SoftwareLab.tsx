import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Power, CheckCircle, Award, MousePointer, AppWindow, RefreshCw } from 'lucide-react';
import { StudentState } from '../types';

interface SoftwareLabProps {
  studentState: StudentState;
  osType: 'windows' | 'macos';
  onUpdateState: (newState: Partial<StudentState>) => void;
  onActionTrigger: (actionName: string) => void;
  onAddScore: (amount: number) => void;
}

export const SoftwareLab: React.FC<SoftwareLabProps> = ({
  studentState,
  osType,
  onUpdateState,
  onActionTrigger,
  onAddScore,
}) => {
  const { powerOn, osStatus } = studentState;
  const [bubbles, setBubbles] = useState<{ id: number; x: number; y: number; color: string; size: number }[]>([]);
  const [poppedCount, setPoppedCount] = useState(0);
  const [showStartMenu, setShowStartMenu] = useState(false);
  const [showMacMenu, setShowMacMenu] = useState(false);

  // Tạo bong bóng dễ thương cho trẻ rê chuột nổ (Cursor Training)
  const generateBubble = () => {
    const id = Date.now() + Math.random();
    const x = Math.random() * 80 + 10; // %
    const y = Math.random() * 50 + 20; // %
    const colors = ['bg-rose-400', 'bg-sky-400', 'bg-amber-400', 'bg-emerald-400', 'bg-violet-400'];
    const color = colors[Math.floor(Math.random() * colors.length)];
    const size = Math.floor(Math.random() * 20) + 30; // px
    
    setBubbles(prev => [...prev.slice(-9), { id, x, y, color, size }]);
  };

  useEffect(() => {
    if (osStatus === 'on' && bubbles.length < 5) {
      const interval = setInterval(() => {
        generateBubble();
      }, 2500);
      return () => clearInterval(interval);
    }
  }, [osStatus, bubbles.length]);

  // Trẻ rê chuột và nhấn nổ bong bóng
  const handlePopBubble = (id: number) => {
    setBubbles(prev => prev.filter(b => b.id !== id));
    setPoppedCount(prev => {
      const next = prev + 1;
      if (next === 5) {
        onActionTrigger('interact_os');
        onAddScore(20);
      }
      return next;
    });
  };

  // Kích hoạt nút tắt máy an toàn qua OS
  const handleSoftwareShutdown = () => {
    setShowStartMenu(false);
    setShowMacMenu(false);
    onUpdateState({ osStatus: 'shutting_down' });
    onActionTrigger('shutdown_safe');
    
    // Đợi 2.5s rồi tắt máy hoàn toàn
    setTimeout(() => {
      onUpdateState({ powerOn: false, osStatus: 'off' });
      onAddScore(30);
    }, 2500);
  };

  if (osStatus === 'off') {
    return (
      <div id="software-lab-off" className="flex flex-col bg-slate-800 border-2 border-slate-700 rounded-2xl p-6 shadow-md h-full justify-center items-center text-center text-slate-300">
        <div className="w-16 h-16 rounded-full bg-slate-700/50 flex items-center justify-center text-slate-500 mb-4 animate-pulse">
          <Power className="w-8 h-8" />
        </div>
        <h3 className="text-lg font-extrabold text-slate-200">Màn hình đang tối om</h3>
        <p className="text-xs text-slate-400 mt-2 max-w-xs leading-relaxed">
          Hãy giúp bạn nhỏ hoàn thành <strong className="text-sky-400">Bước 1</strong> ở bàn máy bên cạnh: kiểm tra tay khô, cắm điện và nhấn nút nguồn vật lý nhé!
        </p>
      </div>
    );
  }

  if (osStatus === 'sick') {
    return (
      <div id="software-lab-sick" className="flex flex-col bg-amber-50 border-2 border-amber-200 rounded-2xl p-6 shadow-md h-full justify-center items-center text-center">
        <span className="text-6xl animate-bounce">🤒</span>
        <h3 className="text-xl font-black text-amber-800 mt-4">Ngôi nhà Máy Tính bị đau bụng rồi!</h3>
        <p className="text-sm text-amber-700 mt-2 max-w-xs leading-relaxed">
          Bé đã tắt máy bằng cách bấm giữ nút nguồn hoặc rút phích cắm đột ngột, làm mất đi các ký ức của máy tính!
        </p>
        <div className="mt-6 flex flex-col gap-2 w-full max-w-xs">
          <button
            id="cure-pc-btn"
            onClick={() => {
              onUpdateState({ osStatus: 'on', powerOn: true });
              onActionTrigger('power_press');
            }}
            className="py-2.5 px-4 text-xs font-black text-white bg-amber-500 hover:bg-amber-600 rounded-xl transition-all shadow-md transform active:scale-95 flex items-center justify-center gap-2"
          >
            <RefreshCw className="w-4 h-4 animate-spin" />
            Bác sĩ Clicky ơi, chữa bệnh cho máy!
          </button>
        </div>
      </div>
    );
  }

  return (
    <div id="software-lab-container" className="flex flex-col bg-slate-900 border-2 border-slate-800 rounded-2xl p-4 shadow-md h-full justify-between relative overflow-hidden">
      {/* Khung Màn Hình Hệ Điều Hành */}
      <div className="flex-1 relative bg-gradient-to-tr from-indigo-900 via-slate-900 to-emerald-950 rounded-xl border border-slate-800 overflow-hidden flex flex-col justify-between">
        
        {/* SHUTTING DOWN EFFECT */}
        {osStatus === 'shutting_down' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 bg-slate-950/95 z-50 flex flex-col items-center justify-center text-center"
          >
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }}
              className="w-12 h-12 border-4 border-sky-500 border-t-transparent rounded-full mb-4"
            />
            <h4 className="text-lg font-extrabold text-white">Ngôi nhà máy tính đang đi ngủ...</h4>
            <p className="text-xs text-slate-400 mt-1">Clicky đang hát ru cho máy ngủ ngon nhé!</p>
          </motion.div>
        )}

        {/* TOP BAR (for macOS style or Windows system info) */}
        {osType === 'macos' ? (
          <div className="bg-white/15 backdrop-blur-md px-4 py-1.5 text-xs text-white font-medium flex justify-between items-center z-10 border-b border-white/5">
            <div className="flex items-center gap-4 relative">
              <span 
                className="font-bold cursor-pointer hover:opacity-80" 
                onClick={() => setShowMacMenu(!showMacMenu)}
              >
                 Apple
              </span>
              <span className="opacity-70">Lớp học 1A</span>
              <span className="opacity-70">Trò chơi</span>

              {/* macOS Apple Dropdown */}
              <AnimatePresence>
                {showMacMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 5 }}
                    className="absolute top-6 left-0 w-44 bg-slate-800/95 backdrop-blur-lg border border-slate-700 rounded-lg shadow-xl p-1 z-30 text-slate-200"
                  >
                    <div className="px-3 py-1.5 text-[10px] text-slate-400 border-b border-slate-700 font-bold uppercase tracking-wider">Hiệp sĩ clicky</div>
                    <button 
                      onClick={handleSoftwareShutdown}
                      className="w-full text-left px-3 py-2 text-xs font-extrabold text-rose-300 hover:bg-rose-500/20 rounded-md transition-colors flex items-center gap-2"
                    >
                      <Power className="w-3.5 h-3.5 text-rose-400" />
                      Tắt máy (Shut Down)
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <div className="flex items-center gap-3">
              <span>📶 100%</span>
              <span className="font-mono">08:00 AM</span>
            </div>
          </div>
        ) : (
          <div className="px-4 py-1.5 text-[10px] bg-slate-950/40 text-slate-400 flex justify-between items-center z-10">
            <span className="font-extrabold text-sky-400 flex items-center gap-1">
              <AppWindow className="w-3 h-3" />
              WINDOW CỦA BÉ
            </span>
            <span className="font-mono">Tập sự dũng sĩ: Lớp 1</span>
          </div>
        )}

        {/* MIDDLE STAGE - BUBBLE POPPING TRAINING GAME */}
        <div className="flex-1 relative p-4 flex flex-col justify-between">
          
          {/* Hướng dẫn trò chơi bong bóng */}
          <div className="bg-white/10 backdrop-blur-sm self-start rounded-xl px-3 py-2 text-white border border-white/10 max-w-xs shadow-md">
            <span className="text-xs font-bold text-amber-300 flex items-center gap-1">
              <MousePointer className="w-3.5 h-3.5" />
              Luyện Chuột Nhỏ ({poppedCount}/5)
            </span>
            <p className="text-[10px] text-slate-200 mt-1">
              Bé hãy click nổ các bong bóng bay để rèn kỹ năng di chuyển con trỏ chuột nhé!
            </p>
          </div>

          {/* Render các Bong Bóng Lơ Lửng */}
          <AnimatePresence>
            {bubbles.map(bubble => (
              <motion.button
                key={bubble.id}
                id={`bubble-${bubble.id}`}
                onClick={() => handlePopBubble(bubble.id)}
                initial={{ scale: 0, opacity: 0, y: 100 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 1.5, opacity: 0, filter: 'blur(4px)' }}
                whileHover={{ scale: 1.15 }}
                className={`absolute rounded-full flex items-center justify-center shadow-lg border border-white/40 cursor-pointer ${bubble.color}`}
                style={{
                  left: `${bubble.x}%`,
                  top: `${bubble.y}%`,
                  width: `${bubble.size}px`,
                  height: `${bubble.size}px`,
                }}
              >
                <div className="absolute top-1 left-2 w-1.5 h-1.5 bg-white/50 rounded-full" />
              </motion.button>
            ))}
          </AnimatePresence>

          {poppedCount >= 5 && (
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-emerald-500/90 text-white px-4 py-3 rounded-xl border border-emerald-400 text-center shadow-xl z-20"
            >
              <CheckCircle className="w-6 h-6 mx-auto mb-1 text-white" />
              <h5 className="text-xs font-black uppercase tracking-wider">Đạt Đọc Chuột!</h5>
              <p className="text-[10px] text-emerald-100 mt-0.5">Bé di chuột siêu đẳng!</p>
            </motion.div>
          )}
        </div>

        {/* BOTTOM TASKBAR (for Windows OS style) */}
        {osType === 'windows' && (
          <div className="bg-slate-950/80 backdrop-blur-lg px-4 py-1.5 flex justify-between items-center border-t border-white/5 relative z-20">
            <div className="w-1/3 text-xs text-white opacity-0 md:opacity-70 font-mono">08:00 AM</div>
            
            {/* Start & App Icons ở giữa */}
            <div className="flex-1 flex justify-center gap-2 relative">
              
              {/* Nút Start màu sắc đặc trưng */}
              <motion.button
                id="windows-start-btn"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowStartMenu(!showStartMenu)}
                className="w-8 h-8 rounded-lg bg-sky-500 hover:bg-sky-400 flex items-center justify-center text-white shadow-md cursor-pointer border border-sky-400/50"
              >
                <span className="text-sm">🪟</span>
              </motion.button>

              <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-lg cursor-pointer hover:bg-white/15">📁</div>
              <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-lg cursor-pointer hover:bg-white/15">🎮</div>
              <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-lg cursor-pointer hover:bg-white/15">🎨</div>

              {/* Windows 11 Start Menu Dropdown */}
              <AnimatePresence>
                {showStartMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 15 }}
                    className="absolute bottom-11 w-64 bg-slate-900/95 border border-slate-700/80 rounded-2xl shadow-2xl p-4 z-30 text-slate-200"
                  >
                    <h5 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Phòng máy dũng sĩ</h5>
                    <div className="grid grid-cols-3 gap-2.5 mb-4">
                      <div className="flex flex-col items-center justify-center p-2 rounded-xl bg-white/5 hover:bg-white/10 cursor-pointer">
                        <span className="text-xl">🐱</span>
                        <span className="text-[9px] mt-1 text-slate-300">Scratch</span>
                      </div>
                      <div className="flex flex-col items-center justify-center p-2 rounded-xl bg-white/5 hover:bg-white/10 cursor-pointer">
                        <span className="text-xl">✍️</span>
                        <span className="text-[9px] mt-1 text-slate-300">Gõ Phím</span>
                      </div>
                      <div className="flex flex-col items-center justify-center p-2 rounded-xl bg-white/5 hover:bg-white/10 cursor-pointer">
                        <span className="text-xl">🤖</span>
                        <span className="text-[9px] mt-1 text-slate-300">Clicky AI</span>
                      </div>
                    </div>

                    <div className="border-t border-slate-800 pt-3 flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-sky-500 flex items-center justify-center text-xs font-bold text-white">B</div>
                        <span className="text-xs font-bold">Dũng sĩ Nhí</span>
                      </div>

                      {/* Nút tắt nguồn Windows */}
                      <button
                        id="windows-power-off-btn"
                        onClick={handleSoftwareShutdown}
                        className="p-2 rounded-full bg-red-950/40 text-red-400 hover:bg-red-900/60 transition-colors cursor-pointer border border-red-900/30"
                        title="Tắt máy (Shut Down)"
                      >
                        <Power className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="w-1/3 flex justify-end gap-2 text-white/80">
              <span className="text-xs">🔊</span>
              <span className="text-xs">🔋</span>
            </div>
          </div>
        )}

        {/* BOTTOM DOCK (for macOS style) */}
        {osType === 'macos' && (
          <div className="flex justify-center pb-2.5 z-20 pointer-events-none">
            <div className="bg-white/10 backdrop-blur-md px-4 py-2 rounded-2xl flex gap-3 shadow-lg border border-white/15 pointer-events-auto">
              <div className="w-9 h-9 rounded-xl bg-sky-500/30 border border-sky-400/20 flex items-center justify-center text-xl cursor-pointer hover:scale-110 transition-transform">🧭</div>
              <div className="w-9 h-9 rounded-xl bg-sky-500/30 border border-sky-400/20 flex items-center justify-center text-xl cursor-pointer hover:scale-110 transition-transform">🍎</div>
              <div className="w-9 h-9 rounded-xl bg-sky-500/30 border border-sky-400/20 flex items-center justify-center text-xl cursor-pointer hover:scale-110 transition-transform">📚</div>
              <div className="w-9 h-9 rounded-xl bg-sky-500/30 border border-sky-400/20 flex items-center justify-center text-xl cursor-pointer hover:scale-110 transition-transform">🧩</div>
            </div>
          </div>
        )}

      </div>

      {/* Chú thích nhắc nhở quy trình */}
      <div className="mt-3 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 flex items-center justify-between text-xs text-slate-400 font-mono">
        <span className="text-emerald-400 font-extrabold flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
          HỆ THỐNG HOẠT ĐỘNG
        </span>
        <span>
          Gợi ý: Nhấn <strong className="text-sky-400">{osType === 'windows' ? 'Nút Start (🪟)' : ' Apple'}</strong> và chọn <strong className="text-red-400">Tắt máy (Shut Down)</strong> để bảo vệ dữ liệu!
        </span>
      </div>
    </div>
  );
};

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Award, ShieldAlert, Monitor, Gamepad, HelpCircle, GraduationCap, Volume2, BellRing } from 'lucide-react';
import { StudentState, VirtualStudent, Achievement, ExpressionType } from './types';
import { MascotClicky } from './components/MascotClicky';
import { PhysicalLab } from './components/PhysicalLab';
import { PostureLab } from './components/PostureLab';
import { SoftwareLab } from './components/SoftwareLab';
import { TeacherControl } from './components/TeacherControl';
import { ChatClicky } from './components/ChatClicky';

const INITIAL_STUDENT_STATE: StudentState = {
  handsDry: false,
  waterNearby: true,
  waterSpilled: false,
  pluggedIn: false,
  powerOn: false,
  osStatus: 'off',
  posture: 'slouched',
  eyeDistance: 38, // cm (hơi gần, bé cần chỉnh lại)
  backAngle: 72,   // độ (gù lưng, bé cần chỉnh lại)
};

const INITIAL_ACHIEVEMENTS: Achievement[] = [
  { id: 'dry_hands', title: 'Tay Sạch Dũng Sĩ', description: 'Giữ bàn tay khô ráo trước khi chạm vào máy tính.', icon: '🧼', unlocked: false },
  { id: 'electrical_safety', title: 'An Toàn Điện', description: 'Cất dọn cốc nước ra xa dây điện.', icon: '⚡', unlocked: false },
  { id: 'power_master', title: 'Khởi Động Đúng Cách', description: 'Cắm nguồn và bật máy tính thành công.', icon: '🚀', unlocked: false },
  { id: 'perfect_posture', title: 'Thẳng Lưng Dũng Sĩ', description: 'Ngồi đúng khoảng cách và lưng thẳng đứng.', icon: '🛡️', unlocked: false },
  { id: 'shutdown_master', title: 'Tắt Máy Thông Thái', description: 'Tắt máy bằng phần mềm hệ điều hành an toàn.', icon: '💤', unlocked: false }
];

const INITIAL_VIRTUAL_STUDENTS: VirtualStudent[] = [
  { id: 's1', name: 'Bé Minh Triết', avatar: '👦', progress: 80, score: 85, status: 'safe', lastAction: 'Luyện chuột nổ bong bóng' },
  { id: 's2', name: 'Bé Khánh Vy', avatar: '👧', progress: 40, score: 60, status: 'warning', lastAction: 'Ngồi hơi cong lưng' },
  { id: 's3', name: 'Bé Tuấn Kiệt', avatar: '👦', progress: 100, score: 100, status: 'safe', lastAction: 'Đã tắt máy an toàn' },
  { id: 's4', name: 'Bé Gia Hân', avatar: '👧', progress: 20, score: 30, status: 'sick', lastAction: 'Vô tình làm đổ nước' },
];

export default function App() {
  const [studentState, setStudentState] = useState<StudentState>(INITIAL_STUDENT_STATE);
  const [osType, setOsType] = useState<'windows' | 'macos'>('windows');
  const [achievements, setAchievements] = useState<Achievement[]>(INITIAL_ACHIEVEMENTS);
  const [virtualStudents, setVirtualStudents] = useState<VirtualStudent[]>(INITIAL_VIRTUAL_STUDENTS);
  
  const [clickyExpression, setClickyExpression] = useState<ExpressionType>('happy');
  const [clickyVoice, setClickyVoice] = useState<string>('Chào hiệp sĩ tập sự! Clicky rất vui được gặp bé! Hãy bắt đầu bằng cách lau tay thật sạch và khô ráo nhé!');
  const [latestVisualAction, setLatestVisualAction] = useState<string>('[Hiệp sĩ Clicky vẫy tay chào bé]');
  const [activeTab, setActiveTab] = useState<'learning' | 'teacher'>('learning');
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [bellTriggered, setBellTriggered] = useState(false);
  const [score, setScore] = useState<number>(0);

  // Hiệu ứng nhạc chuông lớp học dũng sĩ bằng Synthesizer
  const playBellChime = () => {
    if (typeof window !== 'undefined' && (window.AudioContext || (window as any).webkitAudioContext)) {
      try {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        const ctx = new AudioContextClass();
        const now = ctx.currentTime;
        
        // Nốt Đing
        const osc1 = ctx.createOscillator();
        const gain1 = ctx.createGain();
        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(587.33, now); // D5
        gain1.gain.setValueAtTime(0.25, now);
        gain1.gain.exponentialRampToValueAtTime(0.001, now + 1);
        osc1.connect(gain1);
        gain1.connect(ctx.destination);
        osc1.start(now);
        osc1.stop(now + 1);

        // Nốt Đoong
        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(440.00, now + 0.3); // A4
        gain2.gain.setValueAtTime(0.25, now + 0.3);
        gain2.gain.exponentialRampToValueAtTime(0.001, now + 1.3);
        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        osc2.start(now + 0.3);
        osc2.stop(now + 1.3);
      } catch (e) {
        console.log('Audio Context not started or not supported', e);
      }
    }
  };

  const handleTriggerBell = () => {
    setBellTriggered(true);
    playBellChime();
    setClickyExpression('excited');
    setClickyVoice('Bính boong! Đến giờ tập trung rồi! Bạn nhỏ ơi, chúng mình cùng chú ý lắng nghe nhé!');
    setTimeout(() => setBellTriggered(false), 3000);
  };

  // Cập nhật điểm số chung của bé
  const handleAddScore = (amount: number) => {
    setScore(prev => prev + amount);
  };

  // Hàm kích hoạt các tương tác hành động gửi lên Gemini AI
  const handleActionTrigger = async (actionName: string) => {
    try {
      const response = await fetch('/api/clicky/respond', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: actionName,
          osType,
          studentProgress: {
            step: currentStep,
            unlockedAchievements: achievements.filter(a => a.unlocked).map(a => a.id)
          }
        })
      });

      if (!response.ok) {
        throw new Error('Lỗi gọi API');
      }

      const data = await response.json();
      setClickyVoice(data.voicePrompt);
      setClickyExpression(data.expression || 'happy');
      if (data.visualAction) {
        setLatestVisualAction(data.visualAction);
      }

      // Xử lý mở khóa huy chương dũng sĩ
      if (data.achievement) {
        unlockAchievementByName(data.achievement);
      }

      // Tự động nhảy bước tương ứng để tăng tính hấp dẫn
      if (actionName === 'dry_hands_check') {
        unlockAchievement('dry_hands');
      } else if (actionName === 'clear_water_wires') {
        unlockAchievement('electrical_safety');
      } else if (actionName === 'power_press') {
        unlockAchievement('power_master');
        setCurrentStep(2); // Qua bước rèn tư thế
      } else if (actionName === 'posture_good') {
        unlockAchievement('perfect_posture');
        setCurrentStep(3); // Qua bước luyện chuột
      } else if (actionName === 'shutdown_safe') {
        unlockAchievement('shutdown_master');
      }

    } catch (error) {
      console.error('Lỗi khi gọi Clicky AI:', error);
    }
  };

  // Hỗ trợ mở khóa huy chương theo tên chuỗi nhận về từ Gemini AI
  const unlockAchievementByName = (title: string) => {
    setAchievements(prev => prev.map(ach => {
      if (ach.title.toLowerCase().trim() === title.toLowerCase().trim() && !ach.unlocked) {
        handleAddScore(20);
        return { ...ach, unlocked: true, unlockedAt: new Date().toLocaleTimeString() };
      }
      return ach;
    }));
  };

  const unlockAchievement = (id: string) => {
    setAchievements(prev => prev.map(ach => {
      if (ach.id === id && !ach.unlocked) {
        handleAddScore(20);
        return { ...ach, unlocked: true, unlockedAt: new Date().toLocaleTimeString() };
      }
      return ach;
    }));
  };

  // Đồng bộ trạng thái của "Bé dũng sĩ tập sự" (chính người chơi) vào bảng quản lý của giáo viên
  useEffect(() => {
    const progressPercent = Math.round((achievements.filter(a => a.unlocked).length / achievements.length) * 100);
    const selfStatus = studentState.waterSpilled ? 'sick' : studentState.posture !== 'good' ? 'warning' : 'safe';
    
    setVirtualStudents(prev => {
      const idx = prev.findIndex(s => s.id === 'user_student');
      const updatedUser: VirtualStudent = {
        id: 'user_student',
        name: 'Bé (Hiệp sĩ tập sự)',
        avatar: '👑',
        progress: progressPercent,
        score: score,
        status: selfStatus,
        lastAction: latestVisualAction
      };

      if (idx >= 0) {
        const next = [...prev];
        next[idx] = updatedUser;
        return next;
      } else {
        return [...prev, updatedUser];
      }
    });
  }, [achievements, studentState, score, latestVisualAction]);

  return (
    <div id="app-root-container" className="min-h-screen bg-slate-100 font-sans text-slate-800 flex flex-col justify-between">
      
      {/* HEADER BANNER */}
      <header className="bg-white border-b border-slate-200/80 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-500 flex items-center justify-center text-white text-2xl shadow-md">
              🖥️
            </div>
            <div>
              <h1 className="text-lg font-black text-slate-800 flex items-center gap-1.5 leading-tight">
                Phòng Máy Tính Ảo Clicky
                <span className="text-xs bg-sky-100 text-sky-700 px-2 py-0.5 rounded-full font-bold">Lớp 1</span>
              </h1>
              <p className="text-[11px] text-slate-500 font-bold uppercase tracking-wider">Mô phỏng an toàn & tư thế ngồi chuẩn dũng sĩ</p>
            </div>
          </div>

          {/* CHỈ SỐ HUÂN CHƯƠNG & ĐIỂM SỐ GÂY HỨNG THÚ CHO BÉ */}
          <div className="flex items-center gap-4">
            {/* Điểm của bé */}
            <div className="bg-indigo-50 border border-indigo-100 rounded-full py-1.5 px-4 flex items-center gap-2">
              <span className="text-indigo-600 font-black text-sm">✨ {score} điểm</span>
            </div>

            {/* Số huân chương đạt được */}
            <div className="bg-amber-50 border border-amber-100 rounded-full py-1.5 px-4 flex items-center gap-2">
              <span className="text-amber-600 font-black text-sm">
                🏅 {achievements.filter(a => a.unlocked).length}/{achievements.length} Huân chương
              </span>
            </div>

            {/* Tab chuyển đổi vai trò (Học sinh / Giáo viên) */}
            <div className="bg-slate-100 p-1 rounded-full flex border border-slate-200">
              <button
                id="tab-learning"
                onClick={() => setActiveTab('learning')}
                className={`px-4 py-1.5 rounded-full text-xs font-black transition-all cursor-pointer ${
                  activeTab === 'learning' 
                    ? 'bg-white text-sky-700 shadow-sm' 
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                Học tập
              </button>
              <button
                id="tab-teacher"
                onClick={() => setActiveTab('teacher')}
                className={`px-4 py-1.5 rounded-full text-xs font-black transition-all cursor-pointer ${
                  activeTab === 'teacher' 
                    ? 'bg-white text-sky-700 shadow-sm' 
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                Giáo viên
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* RUNG CHUÔNG BÁO TẬP TRUNG TOÀN LỚP */}
      <AnimatePresence>
        {bellTriggered && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-amber-500 text-white font-black px-6 py-3 rounded-full shadow-2xl flex items-center gap-2 border-2 border-white animate-bounce"
          >
            <BellRing className="w-5 h-5 animate-pulse" />
            Bính Boong! Hiệp sĩ Clicky nhắc cả lớp tập trung học nào!
          </motion.div>
        )}
      </AnimatePresence>

      {/* MAIN CONTAINER */}
      <main className="max-w-7xl mx-auto px-4 py-6 flex-1 w-full flex flex-col gap-6">
        
        {/* MASCOT CHỈ ĐƯỜNG CLICKY - LUÔN XUẤT HIỆN Ở TRÊN CÙNG ĐỂ TƯƠNG TÁC GIỌNG NÓI */}
        <MascotClicky
          expression={clickyExpression}
          voicePrompt={clickyVoice}
          onOpenChat={() => setIsChatOpen(true)}
        />

        {/* BẢNG TRẠNG THÁI HIỂN THỊ HÀNH ĐỘNG HỆ THỐNG */}
        <div className="bg-slate-800 text-slate-300 rounded-xl px-4 py-2.5 flex items-center justify-between text-xs font-mono shadow-inner border border-slate-700">
          <span className="text-amber-400 font-extrabold">HÀNH ĐỘNG CỦA BÉ:</span>
          <span className="text-white font-medium">{latestVisualAction}</span>
        </div>

        {/* HIỂN THỊ NỘI DUNG THEO TAB CHỌN */}
        {activeTab === 'learning' ? (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
            
            {/* MENU BƯỚC HỌC TẬP TUẦN TỰ (Trái) */}
            <div className="xl:col-span-3 flex flex-col gap-2 bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm h-full justify-between">
              <div>
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Trình tự bài học</h3>
                
                {/* Step 1: Chuẩn bị an toàn vật lý */}
                <button
                  id="step-1-btn"
                  onClick={() => setCurrentStep(1)}
                  className={`w-full p-3.5 rounded-xl text-left border transition-all cursor-pointer flex items-center gap-3 relative mb-2 ${
                    currentStep === 1
                      ? 'bg-sky-50 border-sky-300 text-sky-950 font-black'
                      : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-600'
                  }`}
                >
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                    currentStep === 1 ? 'bg-sky-500 text-white' : 'bg-slate-100 text-slate-500'
                  }`}>
                    1
                  </span>
                  <div>
                    <div className="text-xs font-bold">Bước 1: Chuẩn bị vật lý</div>
                    <div className="text-[10px] text-slate-400 font-normal">Tay khô, phích cắm, nút nguồn</div>
                  </div>
                  {studentState.powerOn && (
                    <span className="absolute right-3 text-emerald-500 font-bold">✓ Done</span>
                  )}
                </button>

                {/* Step 2: Rèn tư thế ngồi */}
                <button
                  id="step-2-btn"
                  onClick={() => setCurrentStep(2)}
                  className={`w-full p-3.5 rounded-xl text-left border transition-all cursor-pointer flex items-center gap-3 relative mb-2 ${
                    currentStep === 2
                      ? 'bg-sky-50 border-sky-300 text-sky-950 font-black'
                      : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-600'
                  }`}
                >
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                    currentStep === 2 ? 'bg-sky-500 text-white' : 'bg-slate-100 text-slate-500'
                  }`}>
                    2
                  </span>
                  <div>
                    <div className="text-xs font-bold">Bước 2: Tư thế ngồi AI</div>
                    <div className="text-[10px] text-slate-400 font-normal">Thẳng lưng, chuẩn khoảng cách</div>
                  </div>
                  {studentState.posture === 'good' && (
                    <span className="absolute right-3 text-emerald-500 font-bold">✓ Done</span>
                  )}
                </button>

                {/* Step 3: Thao tác phần mềm và tắt máy */}
                <button
                  id="step-3-btn"
                  onClick={() => setCurrentStep(3)}
                  className={`w-full p-3.5 rounded-xl text-left border transition-all cursor-pointer flex items-center gap-3 relative ${
                    currentStep === 3
                      ? 'bg-sky-50 border-sky-300 text-sky-950 font-black'
                      : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-600'
                  }`}
                >
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                    currentStep === 3 ? 'bg-sky-500 text-white' : 'bg-slate-100 text-slate-500'
                  }`}>
                    3
                  </span>
                  <div>
                    <div className="text-xs font-bold">Bước 3: Điều khiển & Tắt máy</div>
                    <div className="text-[10px] text-slate-400 font-normal">Luyện chuột và Shutdown an toàn</div>
                  </div>
                  {studentState.osStatus === 'off' && studentState.handsDry && achievements.find(a => a.id === 'shutdown_master')?.unlocked && (
                    <span className="absolute right-3 text-emerald-500 font-bold">✓ Done</span>
                  )}
                </button>
              </div>

              {/* Hướng dẫn từ Clicky */}
              <div className="p-3 bg-indigo-50/50 rounded-xl border border-indigo-100/60 mt-4">
                <span className="text-[10px] bg-indigo-100 text-indigo-700 font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider">Mẹo dũng sĩ</span>
                <p className="text-[11px] text-indigo-950/80 mt-1.5 leading-relaxed">
                  Lần lượt hoàn thành cả 3 bước để nhận huy chương vàng danh dự từ Hiệp sĩ Clicky và tốt nghiệp phòng máy ảo nhé!
                </p>
              </div>
            </div>

            {/* MÔ PHỎNG CHI TIẾT PHÒNG MÁY (Phải) */}
            <div className="xl:col-span-9">
              {currentStep === 1 && (
                <PhysicalLab
                  studentState={studentState}
                  onUpdateState={(next) => setStudentState(prev => ({ ...prev, ...next }))}
                  onActionTrigger={handleActionTrigger}
                />
              )}

              {currentStep === 2 && (
                <PostureLab
                  studentState={studentState}
                  onUpdateState={(next) => setStudentState(prev => ({ ...prev, ...next }))}
                  onActionTrigger={handleActionTrigger}
                  onAddScore={handleAddScore}
                />
              )}

              {currentStep === 3 && (
                <SoftwareLab
                  studentState={studentState}
                  osType={osType}
                  onUpdateState={(next) => setStudentState(prev => ({ ...prev, ...next }))}
                  onActionTrigger={handleActionTrigger}
                  onAddScore={handleAddScore}
                />
              )}
            </div>

          </div>
        ) : (
          /* BẢNG ĐIỀU KHIỂN CỦA GIÁO VIÊN */
          <TeacherControl
            osType={osType}
            onUpdateOs={(newOs) => {
              setOsType(newOs);
              setClickyExpression('excited');
              setClickyVoice(`Đã đồng bộ giao diện phòng máy sang hệ điều hành ${newOs === 'windows' ? 'Windows' : 'macOS'} thành công!`);
            }}
            virtualStudents={virtualStudents}
            achievements={achievements}
            onTriggerBell={handleTriggerBell}
          />
        )}

      </main>

      {/* CHAT CHƠI CÙNG CLICKY AI */}
      <ChatClicky
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        onReceiveClickyResponse={(text, expr) => {
          setClickyVoice(text);
          setClickyExpression(expr);
        }}
      />

      {/* FOOTER */}
      <footer className="bg-slate-900 text-slate-400 text-xs py-4 border-t border-slate-800 text-center">
        <div className="max-w-7xl mx-auto px-4">
          <p>© 2026 Phòng Máy Tính Ảo Clicky - Giáo Dục Công Nghệ Chuẩn An Toàn & Sức Khỏe Lớp 1.</p>
          <p className="text-[10px] text-slate-500 mt-1">Được hỗ trợ bởi mô hình trí tuệ nhân tạo Gemini 3.5 Flash server-side.</p>
        </div>
      </footer>

    </div>
  );
}


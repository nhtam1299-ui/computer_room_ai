import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Volume2, MessageSquare, Sparkles, Smile, AlertCircle, HelpCircle } from 'lucide-react';
import { ExpressionType } from '../types';

interface MascotClickyProps {
  expression: ExpressionType;
  voicePrompt: string;
  onOpenChat: () => void;
}

export const MascotClicky: React.FC<MascotClickyProps> = ({
  expression,
  voicePrompt,
  onOpenChat,
}) => {
  const [isPlayingSound, setIsPlayingSound] = useState(false);

  // Giả lập Text-To-Speech bằng Web Speech API nếu được hỗ trợ để nâng cao trải nghiệm học tập
  const speakText = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      // Lọc bỏ bớt ký hiệu hoặc ngoặc vuông nếu có
      const cleanText = voicePrompt.replace(/\[.*?\]/g, '').trim();
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = 'vi-VN';
      utterance.rate = 0.95; // Giọng đọc chậm rãi và dễ thương cho trẻ lớp 1
      utterance.pitch = 1.15; // Giọng hơi cao một chút đáng yêu cho linh vật

      // Tìm kiếm giọng đọc tiếng Việt miền Nam (ví dụ Linh trên macOS/iOS, Chi trên Windows/Edge, hoặc chứa Southern)
      const voices = window.speechSynthesis.getVoices();
      const viVoices = voices.filter(v => v.lang.startsWith('vi'));
      
      if (viVoices.length > 0) {
        const southernVoice = viVoices.find(v => {
          const name = v.name.toLowerCase();
          return name.includes('linh') || name.includes('chi') || name.includes('southern') || name.includes('miền nam') || name.includes('south');
        });
        
        if (southernVoice) {
          utterance.voice = southernVoice;
        } else {
          utterance.voice = viVoices[0];
        }
      }

      utterance.onstart = () => setIsPlayingSound(true);
      utterance.onend = () => setIsPlayingSound(false);
      utterance.onerror = () => setIsPlayingSound(false);

      window.speechSynthesis.speak(utterance);
    } else {
      // Fallback giả lập âm thanh bíp bíp hoạt hình
      setIsPlayingSound(true);
      setTimeout(() => setIsPlayingSound(false), 1500);
    }
  };

  // Tự động phát âm thanh khi có câu nói mới (rất quan trọng với trẻ lớp 1)
  useEffect(() => {
    if (voicePrompt) {
      speakText();
    }
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [voicePrompt]);

  // Trả về màu sắc áo choàng & hiệu ứng hào quang tương ứng với biểu cảm
  const getExpressionTheme = () => {
    switch (expression) {
      case 'excited':
        return {
          glowColor: 'rgba(251, 191, 36, 0.6)', // vàng rực rỡ
          capeColor: 'bg-amber-500',
          borderColor: 'border-amber-400',
          bgBubble: 'bg-amber-50 text-amber-950 border-amber-200',
        };
      case 'sad':
        return {
          glowColor: 'rgba(59, 130, 246, 0.4)', // xanh lam trầm
          capeColor: 'bg-blue-500',
          borderColor: 'border-blue-400',
          bgBubble: 'bg-blue-50 text-blue-950 border-blue-200',
        };
      case 'scared':
        return {
          glowColor: 'rgba(239, 68, 68, 0.5)', // đỏ cảnh báo
          capeColor: 'bg-red-500',
          borderColor: 'border-red-400',
          bgBubble: 'bg-red-50 text-red-950 border-red-200',
        };
      case 'warning':
        return {
          glowColor: 'rgba(245, 158, 11, 0.5)', // cam cảnh báo
          capeColor: 'bg-orange-500',
          borderColor: 'border-orange-400',
          bgBubble: 'bg-orange-50 text-orange-950 border-orange-200',
        };
      case 'happy':
      default:
        return {
          glowColor: 'rgba(34, 197, 94, 0.5)', // xanh lá vui vẻ
          capeColor: 'bg-emerald-500',
          borderColor: 'border-emerald-400',
          bgBubble: 'bg-emerald-50 text-emerald-950 border-emerald-200',
        };
    }
  };

  const theme = getExpressionTheme();

  return (
    <div id="mascot-clicky-container" className="flex flex-col md:flex-row items-center justify-center p-6 gap-6 bg-white/80 backdrop-blur-md rounded-2xl border-2 border-slate-100 shadow-xl relative overflow-hidden">
      {/* Hào quang nền phía sau Clicky */}
      <div 
        className="absolute w-40 h-40 rounded-full blur-3xl transition-all duration-700 -z-10"
        style={{ 
          background: theme.glowColor,
          top: '20%',
          left: '10%'
        }}
      />

      {/* Nhân vật Mascot Clicky SVG động */}
      <div className="relative w-40 h-44 flex-shrink-0">
        {/* Nền phản chiếu chân đế */}
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-28 h-4 bg-slate-300/40 blur-sm rounded-full" />

        <motion.div
          animate={{
            y: isPlayingSound ? [0, -10, 0] : [0, -6, 0],
          }}
          transition={{
            repeat: Infinity,
            duration: isPlayingSound ? 0.6 : 3,
            ease: 'easeInOut',
          }}
          className="w-full h-full relative flex items-center justify-center"
        >
          {/* Áo choàng hiệp sĩ Clicky */}
          <motion.div 
            animate={{
              rotate: isPlayingSound ? [-2, 2, -2] : [-1, 1, -1],
              scaleX: isPlayingSound ? [0.98, 1.02, 0.98] : [1, 1, 1]
            }}
            transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
            className={`absolute top-12 w-32 h-24 rounded-b-[40px] rounded-t-lg ${theme.capeColor} opacity-90 shadow-md transform origin-top -z-10`}
          />

          {/* Biểu tượng Khiên Hiệp sĩ lấp lánh đằng sau */}
          <div className="absolute top-4 w-12 h-14 bg-yellow-400 opacity-25 rounded-b-xl transform rotate-45 blur-[1px] -z-20" />

          {/* Thân robot (hình dạng giống con chuột máy tính tròn mập đáng yêu) */}
          <div className="w-28 h-32 bg-gradient-to-b from-sky-400 to-sky-600 rounded-[50px] relative border-4 border-white shadow-lg flex flex-col items-center pt-4">
            
            {/* Vân phản quang chuột máy tính */}
            <div className="absolute top-1 left-4 w-6 h-3 bg-white/30 rounded-full blur-[1px] rotate-[-15deg]" />

            {/* Đôi mắt LED hiển thị biểu cảm */}
            <div className="flex gap-4 mt-3">
              {/* Mắt trái */}
              <motion.div 
                className="w-6 h-6 bg-white rounded-full flex items-center justify-center relative overflow-hidden"
                animate={expression === 'excited' ? { scale: [1, 1.15, 1] } : {}}
                transition={{ repeat: Infinity, duration: 1 }}
              >
                {expression === 'happy' && (
                  <div className="w-4 h-3 border-t-4 border-sky-600 rounded-t-full mt-2" />
                )}
                {expression === 'excited' && (
                  <Sparkles className="w-4 h-4 text-amber-500 fill-amber-400 animate-pulse" />
                )}
                {expression === 'sad' && (
                  <div className="w-4 h-3 border-b-4 border-sky-600 rounded-b-full mb-2" />
                )}
                {expression === 'scared' && (
                  <div className="w-3.5 h-3.5 bg-slate-900 rounded-full animate-ping absolute" />
                )}
                {expression === 'scared' && (
                  <div className="w-3 h-3 bg-slate-900 rounded-full" />
                )}
                {expression === 'warning' && (
                  <div className="w-4 h-1.5 bg-slate-900 rounded-full" />
                )}
              </motion.div>

              {/* Mắt phải */}
              <motion.div 
                className="w-6 h-6 bg-white rounded-full flex items-center justify-center relative overflow-hidden"
                animate={expression === 'excited' ? { scale: [1, 1.15, 1] } : {}}
                transition={{ repeat: Infinity, duration: 1 }}
              >
                {expression === 'happy' && (
                  <div className="w-4 h-3 border-t-4 border-sky-600 rounded-t-full mt-2" />
                )}
                {expression === 'excited' && (
                  <Sparkles className="w-4 h-4 text-amber-500 fill-amber-400 animate-pulse" />
                )}
                {expression === 'sad' && (
                  <div className="w-4 h-3 border-b-4 border-sky-600 rounded-b-full mb-2" />
                )}
                {expression === 'scared' && (
                  <div className="w-3.5 h-3.5 bg-slate-900 rounded-full animate-ping absolute" />
                )}
                {expression === 'scared' && (
                  <div className="w-3 h-3 bg-slate-900 rounded-full" />
                )}
                {expression === 'warning' && (
                  <div className="w-4 h-1.5 bg-slate-900 rounded-full" />
                )}
              </motion.div>
            </div>

            {/* Má hồng dễ thương */}
            <div className="flex justify-between w-20 px-1.5 mt-1">
              <div className="w-3 h-1.5 bg-rose-400/60 rounded-full blur-[1px]" />
              <div className="w-3 h-1.5 bg-rose-400/60 rounded-full blur-[1px]" />
            </div>

            {/* Miệng nhỏ đáng yêu */}
            <motion.div 
              className="mt-1"
              animate={isPlayingSound ? { scaleY: [1, 1.8, 1], y: [0, -1, 0] } : {}}
              transition={{ repeat: Infinity, duration: 0.2 }}
            >
              {expression === 'happy' && (
                <div className="w-4 h-3 border-b-4 border-white rounded-b-full" />
              )}
              {expression === 'excited' && (
                <div className="w-5 h-4 bg-white rounded-b-full" />
              )}
              {expression === 'sad' && (
                <div className="w-3 h-2 border-t-2 border-white rounded-t-full" />
              )}
              {expression === 'scared' && (
                <div className="w-4 h-4 bg-white rounded-full border-2 border-slate-900" />
              )}
              {expression === 'warning' && (
                <div className="w-4 h-1 bg-white rounded-full" />
              )}
            </motion.div>

            {/* Chiếc mũ dũng sĩ (có sừng ăng-ten ngộ nghĩnh) */}
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 flex flex-col items-center">
              <div className="w-1.5 h-4 bg-yellow-400 rounded-full" />
              <div className="w-4 h-4 bg-amber-500 rounded-full border-2 border-white -mt-1 flex items-center justify-center">
                <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
              </div>
            </div>

            {/* Đuôi chuột máy tính (dây cáp hiệp sĩ) uốn lượn phía dưới */}
            <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-2 h-6 bg-slate-400 rounded-b-full -z-10" />
          </div>

          {/* Đôi tay robot vẫy chào ngộ nghĩnh */}
          <motion.div
            animate={expression === 'happy' || expression === 'excited' ? {
              rotate: [0, -20, 0, -20, 0]
            } : {
              rotate: [0, -5, 0]
            }}
            transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
            className="absolute left-1 top-20 w-4 h-10 bg-sky-500 border-2 border-white rounded-full transform origin-top"
          />
          <motion.div
            animate={expression === 'excited' ? {
              rotate: [0, 45, 0, 45, 0]
            } : {
              rotate: [0, 5, 0]
            }}
            transition={{ repeat: Infinity, duration: 1.2, ease: 'easeInOut' }}
            className="absolute right-1 top-20 w-4 h-10 bg-sky-500 border-2 border-white rounded-full transform origin-top"
          />
        </motion.div>
      </div>

      {/* Bong bóng thoại (Speech Bubble) hiển thị lời nói */}
      <div className="flex-1 flex flex-col justify-center min-w-0">
        <div className="flex items-center gap-2 mb-2">
          <span className="px-3 py-1 text-xs font-bold text-sky-700 bg-sky-100 rounded-full flex items-center gap-1.5">
            <Smile className="w-3.5 h-3.5" />
            Hiệp sĩ Clicky
          </span>
          {expression === 'warning' && (
            <span className="px-3 py-1 text-xs font-bold text-amber-700 bg-amber-100 rounded-full flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5" />
              Cảnh báo an toàn
            </span>
          )}
          {isPlayingSound && (
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
          )}
        </div>

        <div className={`relative px-5 py-4 rounded-2xl border-2 shadow-sm font-sans text-base leading-relaxed ${theme.bgBubble} transition-all duration-300`}>
          {/* Mũi tên bong bóng thoại */}
          <div className="absolute left-1/2 -top-2.5 md:-left-2.5 md:top-6 -translate-x-1/2 md:translate-x-0 w-4 h-4 bg-inherit border-l-2 border-t-2 border-inherit rotate-45 md:-rotate-45" />
          
          <p className="font-medium">{voicePrompt || "Ủa xin chào hiệp sĩ tập sự nha! Hãy cùng Clicky học cách vận hành máy tính thiệt là an toàn nè!"}</p>
        </div>

        {/* Nút tương tác nhanh */}
        <div className="flex flex-wrap items-center gap-3 mt-4">
          <button
            id="speak-clicky-btn"
            onClick={speakText}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-bold text-white rounded-full transition-all shadow-md transform hover:scale-105 active:scale-95 ${
              isPlayingSound ? 'bg-amber-500 animate-pulse' : 'bg-sky-500 hover:bg-sky-600'
            }`}
          >
            <Volume2 className="w-4 h-4" />
            {isPlayingSound ? "Clicky đang nói..." : "Nghe Clicky đọc"}
          </button>

          <button
            id="chat-clicky-btn"
            onClick={onOpenChat}
            className="flex items-center gap-2 px-4 py-2 text-sm font-bold text-slate-700 bg-slate-100 border border-slate-200 rounded-full hover:bg-slate-200 transition-all shadow-sm transform hover:scale-105 active:scale-95"
          >
            <MessageSquare className="w-4 h-4 text-sky-500" />
            Hỏi chuyện Clicky
          </button>
        </div>
      </div>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Shield, Eye, Heart, CheckCircle2, AlertTriangle, Monitor } from 'lucide-react';
import { StudentState } from '../types';

interface PostureLabProps {
  studentState: StudentState;
  onUpdateState: (newState: Partial<StudentState>) => void;
  onActionTrigger: (actionName: string) => void;
  onAddScore: (amount: number) => void;
}

export const PostureLab: React.FC<PostureLabProps> = ({
  studentState,
  onUpdateState,
  onActionTrigger,
  onAddScore,
}) => {
  const { posture, eyeDistance, backAngle } = studentState;
  const [successAwarded, setSuccessAwarded] = useState(false);

  // Xác định chất lượng tư thế dựa trên các chỉ số
  useEffect(() => {
    let nextPosture: 'good' | 'slouched' | 'too_close' = 'good';
    
    if (eyeDistance < 45) {
      nextPosture = 'too_close';
    } else if (backAngle < 80) {
      nextPosture = 'slouched';
    }

    if (nextPosture !== posture) {
      onUpdateState({ posture: nextPosture });
      
      if (nextPosture === 'too_close') {
        onActionTrigger('posture_too_close');
      } else if (nextPosture === 'slouched') {
        onActionTrigger('posture_slouched');
      } else if (nextPosture === 'good') {
        onActionTrigger('posture_good');
        if (!successAwarded) {
          onAddScore(25);
          setSuccessAwarded(true);
        }
      }
    }
  }, [eyeDistance, backAngle]);

  return (
    <div id="posture-lab-container" className="flex flex-col bg-slate-50 border-2 border-slate-100 rounded-2xl p-6 shadow-md h-full justify-between">
      {/* Tiêu đề & Giới thiệu */}
      <div className="mb-4">
        <h2 className="text-xl font-extrabold text-slate-800 flex items-center gap-2">
          <span className="p-1.5 bg-violet-100 text-violet-600 rounded-lg">Step 3</span>
          Giám Sát Tư Thế Ngồi (AI Posture)
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Dạy trẻ cách bảo vệ mắt và cột sống bằng camera AI đo khoảng cách và góc ngồi.
        </p>
      </div>

      {/* Mô phỏng hình ảnh ngồi vẽ 2D bằng CSS hoạt hình rất dễ thương */}
      <div className="relative bg-white border border-slate-200 rounded-xl p-4 h-64 flex flex-col justify-center items-center shadow-inner overflow-hidden">
        
        {/* Đường nối camera AI */}
        <div className="absolute top-2 w-full text-center flex flex-col items-center">
          <span className="text-[10px] bg-sky-500 text-white font-extrabold px-2.5 py-0.5 rounded-full animate-pulse flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
            AI CAMERA GIÁM SÁT ACTIVE
          </span>
        </div>

        {/* Trình diễn tư thế người dùng */}
        <div className="flex items-center gap-16 mt-6">
          
          {/* Mô phỏng Bé ngồi học */}
          <div className="relative w-28 h-36 flex items-center justify-center">
            
            {/* Lưng & Ghế */}
            <div className="absolute bottom-0 w-16 h-12 bg-slate-200 border-2 border-slate-300 rounded-t-lg" />
            
            {/* Cột sống & Đầu */}
            <div className="absolute flex flex-col items-center bottom-4">
              {/* Đầu bé */}
              <motion.div 
                animate={{ 
                  x: eyeDistance < 45 ? 18 : 0,
                  rotate: backAngle < 80 ? 12 : 0 
                }}
                transition={{ type: 'spring', stiffness: 100 }}
                className="w-12 h-12 bg-amber-200 border-2 border-amber-300 rounded-full relative flex items-center justify-center shadow-sm"
              >
                {/* Tóc */}
                <div className="absolute top-0 w-12 h-4 bg-slate-800 rounded-t-full" />
                
                {/* Đôi mắt */}
                <div className="flex gap-2.5 mt-2">
                  <div className="w-1.5 h-1.5 bg-slate-800 rounded-full" />
                  <div className="w-1.5 h-1.5 bg-slate-800 rounded-full" />
                </div>
                
                {/* Miệng cười hoặc buồn */}
                <div className={`absolute bottom-2.5 w-3 h-1.5 border-b-2 rounded-b-full ${posture === 'good' ? 'border-emerald-600' : 'border-rose-600'}`} />

                {/* Kính bảo vệ mắt nếu ngồi tốt */}
                {posture === 'good' && (
                  <div className="absolute inset-0 flex items-center justify-center opacity-40">
                    <span className="text-sky-500 font-bold text-xs">👓</span>
                  </div>
                )}
              </motion.div>

              {/* Cổ */}
              <div className="w-2.5 h-3 bg-amber-200 border-x border-slate-300" />

              {/* Thân mình (Lưng dũng sĩ) */}
              <motion.div 
                animate={{ 
                  rotate: backAngle < 80 ? 15 : 0 
                }}
                className={`w-10 h-16 rounded-b-2xl border-t-2 relative ${
                  posture === 'good' 
                    ? 'bg-emerald-500 border-emerald-400' 
                    : posture === 'slouched'
                    ? 'bg-amber-400 border-amber-300'
                    : 'bg-rose-400 border-rose-300'
                }`}
              >
                {/* Huy hiệu ngực */}
                <div className="absolute top-2 left-1/2 -translate-x-1/2 text-[9px] text-white">⭐</div>
              </motion.div>
            </div>
          </div>

          {/* Tia kiểm tra AI từ màn hình đến mắt bé */}
          <div className="relative flex flex-col items-center">
            {/* Tia laser */}
            <svg className="w-32 h-12 overflow-visible">
              <motion.line
                x1="0"
                y1="24"
                x2="120"
                y2="24"
                stroke={posture === 'good' ? '#10b981' : posture === 'slouched' ? '#f59e0b' : '#ef4444'}
                strokeWidth="2.5"
                strokeDasharray="4 3"
                animate={{ strokeDashoffset: [0, -10] }}
                transition={{ repeat: Infinity, ease: 'linear', duration: 1 }}
              />
              {/* Text đo khoảng cách */}
              <text x="50" y="15" fill="#475569" fontSize="11" fontWeight="bold" textAnchor="middle">
                {eyeDistance} cm
              </text>
            </svg>

            {/* Icon hiển thị an toàn */}
            <div className="absolute -top-6 flex items-center gap-1 bg-slate-50 border px-2 py-0.5 rounded-full shadow-sm">
              {posture === 'good' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />}
              {posture === 'slouched' && <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />}
              {posture === 'too_close' && <AlertTriangle className="w-3.5 h-3.5 text-rose-500 animate-bounce" />}
              <span className="text-[9px] font-black uppercase text-slate-600">
                {posture === 'good' ? 'An toàn' : posture === 'slouched' ? 'Cong lưng' : 'Quá sát'}
              </span>
            </div>
          </div>

          {/* Mô phỏng Màn Hình Máy Tính */}
          <div className="flex flex-col items-center">
            <div className="w-14 h-20 bg-slate-800 border-2 border-slate-700 rounded-t-lg relative flex items-center justify-center">
              <Monitor className="w-6 h-6 text-sky-400" />
              <div className="absolute top-1 w-1.5 h-1.5 bg-sky-500 rounded-full animate-ping" />
            </div>
            <div className="w-5 h-4 bg-slate-700" />
            <div className="w-10 h-1 bg-slate-600 rounded-t-sm" />
          </div>

        </div>

      </div>

      {/* Bộ điều khiển thanh trượt giả lập camera cảm biến */}
      <div className="flex flex-col gap-4 mt-4">
        
        {/* Slider 1: Khoảng cách */}
        <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-sm">
          <div className="flex justify-between items-center mb-1.5">
            <label className="text-xs font-black text-slate-700 flex items-center gap-1.5">
              <Eye className="w-4 h-4 text-sky-500" />
              Khoảng cách từ mắt đến máy tính:
            </label>
            <span className={`text-xs font-black px-2 py-0.5 rounded-full ${
              eyeDistance >= 50 ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
            }`}>
              {eyeDistance} cm {eyeDistance < 50 ? '(Quá sát!)' : '(Chuẩn 50-70cm)'}
            </span>
          </div>
          <input
            id="eye-distance-slider"
            type="range"
            min="20"
            max="100"
            value={eyeDistance}
            onChange={(e) => onUpdateState({ eyeDistance: parseInt(e.target.value) })}
            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-sky-500"
          />
          <div className="flex justify-between text-[10px] text-slate-400 mt-1 font-bold">
            <span>20cm (Nguy hiểm)</span>
            <span className="text-emerald-600">Khuyên dùng (50cm - 70cm)</span>
            <span>100cm (Quá xa)</span>
          </div>
        </div>

        {/* Slider 2: Góc nghiêng lưng */}
        <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-sm">
          <div className="flex justify-between items-center mb-1.5">
            <label className="text-xs font-black text-slate-700 flex items-center gap-1.5">
              <Heart className="w-4 h-4 text-rose-500" />
              Góc nghiêng lưng của bé:
            </label>
            <span className={`text-xs font-black px-2 py-0.5 rounded-full ${
              backAngle >= 80 ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
            }`}>
              {backAngle}° {backAngle < 80 ? '(Gù lưng!)' : '(Thẳng đứng 90°)'}
            </span>
          </div>
          <input
            id="back-angle-slider"
            type="range"
            min="50"
            max="110"
            value={backAngle}
            onChange={(e) => onUpdateState({ backAngle: parseInt(e.target.value) })}
            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-violet-500"
          />
          <div className="flex justify-between text-[10px] text-slate-400 mt-1 font-bold">
            <span>50° (Cong vẹo)</span>
            <span className="text-violet-600">Chuẩn dũng sĩ (90° - 100°)</span>
            <span>110° (Ngả sau)</span>
          </div>
        </div>

      </div>
    </div>
  );
};

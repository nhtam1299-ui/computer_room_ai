import React from 'react';
import { Settings, Users, Monitor, ShieldCheck, Award, Bell, Sparkles } from 'lucide-react';
import { VirtualStudent, Achievement } from '../types';

interface TeacherControlProps {
  osType: 'windows' | 'macos';
  onUpdateOs: (newOs: 'windows' | 'macos') => void;
  virtualStudents: VirtualStudent[];
  achievements: Achievement[];
  onTriggerBell: () => void;
}

export const TeacherControl: React.FC<TeacherControlProps> = ({
  osType,
  onUpdateOs,
  virtualStudents,
  achievements,
  onTriggerBell,
}) => {
  // Tính toán chỉ số lớp học
  const avgScore = Math.round(virtualStudents.reduce((sum, s) => sum + s.score, 0) / virtualStudents.length);
  const safeCount = virtualStudents.filter(s => s.status === 'safe').length;

  return (
    <div id="teacher-control-container" className="bg-white rounded-2xl border-2 border-slate-100 shadow-xl p-6">
      
      {/* Tiêu đề & Giới thiệu */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-100 pb-4 mb-5 gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-800 flex items-center gap-2">
            <Settings className="w-5.5 h-5.5 text-sky-500" />
            Bảng Điều Khiển Giáo Viên (Teacher Control)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Cấu hình thiết bị đồng bộ toàn lớp và quản lý an toàn của học sinh nhí.
          </p>
        </div>

        {/* Nút rung chuông báo tập trung lớp */}
        <button
          id="teacher-bell-btn"
          onClick={onTriggerBell}
          className="flex items-center gap-2 px-4 py-2 text-xs font-black text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-full transition-all shadow-sm transform hover:scale-105 active:scale-95 self-start md:self-auto"
        >
          <Bell className="w-4 h-4 text-amber-600 animate-bounce" />
          Rung Chuông Tập Trung Lớp!
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Cột 1: Cấu hình hệ điều hành */}
        <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
          <h3 className="text-sm font-black text-slate-700 uppercase tracking-widest flex items-center gap-2 mb-3">
            <Monitor className="w-4 h-4 text-sky-500" />
            Cài Đặt Hệ Điều Hành
          </h3>
          <p className="text-xs text-slate-500 mb-4 leading-relaxed">
            Chọn Hệ điều hành phù hợp với dòng máy thực tế tại phòng máy tính của trường bé để Clicky đồng bộ hướng dẫn.
          </p>

          <div className="flex flex-col gap-2.5">
            {/* Lựa chọn Windows */}
            <button
              id="set-windows-btn"
              onClick={() => onUpdateOs('windows')}
              className={`p-3.5 rounded-xl border-2 text-left transition-all cursor-pointer flex items-center justify-between ${
                osType === 'windows'
                  ? 'border-sky-500 bg-sky-50/50 text-sky-950 font-black'
                  : 'border-slate-200 bg-white hover:border-slate-300 text-slate-600'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span className="text-2xl">🪟</span>
                <div>
                  <div className="text-xs">Windows OS</div>
                  <div className="text-[10px] text-slate-400 font-normal">Giao diện phổ thông cho máy để bàn</div>
                </div>
              </div>
              {osType === 'windows' && <span className="text-sky-500">✓ Đang Chọn</span>}
            </button>

            {/* Lựa chọn macOS */}
            <button
              id="set-macos-btn"
              onClick={() => onUpdateOs('macos')}
              className={`p-3.5 rounded-xl border-2 text-left transition-all cursor-pointer flex items-center justify-between ${
                osType === 'macos'
                  ? 'border-sky-500 bg-sky-50/50 text-sky-950 font-black'
                  : 'border-slate-200 bg-white hover:border-slate-300 text-slate-600'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span className="text-2xl"></span>
                <div>
                  <div className="text-xs">Apple macOS</div>
                  <div className="text-[10px] text-slate-400 font-normal">Giao diện iMac / MacBook</div>
                </div>
              </div>
              {osType === 'macos' && <span className="text-sky-500">✓ Đang Chọn</span>}
            </button>
          </div>
        </div>

        {/* Cột 2: Danh sách học sinh mô phỏng (Virtual Students) */}
        <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 lg:col-span-2 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-sm font-black text-slate-700 uppercase tracking-widest flex items-center gap-2">
                <Users className="w-4 h-4 text-indigo-500" />
                Giám Sát Toàn Lớp (Học Sinh Thực Tế Ảo)
              </h3>
              <span className="text-[10px] bg-indigo-100 text-indigo-700 font-black px-2.5 py-0.5 rounded-full">
                Sĩ số: {virtualStudents.length} bé
              </span>
            </div>

            {/* Thống kê nhanh lớp học */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4">
              <div className="bg-white p-2.5 rounded-xl border border-slate-200/60 text-center">
                <div className="text-lg font-black text-indigo-600">{avgScore} pts</div>
                <div className="text-[9px] text-slate-400 font-bold uppercase mt-0.5">Điểm An Toàn Trung Bình</div>
              </div>
              <div className="bg-white p-2.5 rounded-xl border border-slate-200/60 text-center">
                <div className="text-lg font-black text-emerald-600">{safeCount}/{virtualStudents.length}</div>
                <div className="text-[9px] text-slate-400 font-bold uppercase mt-0.5">Học Sinh An Toàn</div>
              </div>
              <div className="bg-white p-2.5 rounded-xl border border-slate-200/60 text-center col-span-2 sm:col-span-1">
                <div className="text-lg font-black text-sky-600">Clicky AI</div>
                <div className="text-[9px] text-slate-400 font-bold uppercase mt-0.5">Mascot Người Dẫn Đường</div>
              </div>
            </div>

            {/* Danh sách học sinh */}
            <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
              {virtualStudents.map(student => (
                <div key={student.id} className="bg-white p-2.5 rounded-xl border border-slate-200/80 flex items-center justify-between gap-3 text-xs shadow-sm hover:border-indigo-200 transition-colors">
                  <div className="flex items-center gap-2.5">
                    <span className="text-lg">{student.avatar}</span>
                    <div>
                      <div className="font-extrabold text-slate-700">{student.name}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5">Hành động cuối: {student.lastAction || 'Chưa thực hiện'}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <div className="font-bold text-indigo-600">{student.score} pts</div>
                      <div className="text-[9px] text-slate-400 font-bold">Tiến trình {student.progress}%</div>
                    </div>
                    
                    {/* Badge trạng thái */}
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${
                      student.status === 'safe'
                        ? 'bg-emerald-100 text-emerald-700'
                        : student.status === 'warning'
                        ? 'bg-amber-100 text-amber-700'
                        : 'bg-rose-100 text-rose-700'
                    }`}>
                      {student.status === 'safe' ? 'An toàn' : student.status === 'warning' ? 'Nhắc nhở' : 'Cảnh báo'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

      {/* Danh sách huy chương học tập của bé hiện tại */}
      <div className="mt-6 border-t border-slate-100 pt-5">
        <h3 className="text-sm font-black text-slate-700 uppercase tracking-widest flex items-center gap-2 mb-3">
          <Award className="w-4 h-4 text-amber-500" />
          Hệ Thống Huy Chương Dũng Sĩ Đã Nhận (Gamification)
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {achievements.map(ach => (
            <div 
              key={ach.id} 
              className={`p-3 rounded-xl border text-center transition-all flex flex-col items-center justify-center relative ${
                ach.unlocked 
                  ? 'bg-amber-50/50 border-amber-200 text-slate-800' 
                  : 'bg-slate-50 border-slate-100 text-slate-400 opacity-60'
              }`}
            >
              <span className={`text-2xl mb-1.5 ${ach.unlocked ? 'scale-110 animate-pulse' : 'filter grayscale'}`}>{ach.icon}</span>
              <div className="text-[10.5px] font-black leading-tight">{ach.title}</div>
              <div className="text-[8.5px] text-slate-400 mt-0.5">{ach.description}</div>
              {ach.unlocked && (
                <span className="absolute -top-1.5 -right-1.5 bg-amber-500 text-white rounded-full p-0.5 text-[8px] font-black">
                  ⭐
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

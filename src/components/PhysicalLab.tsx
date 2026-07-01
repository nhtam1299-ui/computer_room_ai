import React from 'react';
import { motion } from 'motion/react';
import { Droplet, HelpCircle, Check, ShieldAlert, Power, Wifi, HelpCircle as HelpIcon, ArrowRight, RefreshCw } from 'lucide-react';
import { StudentState } from '../types';

interface PhysicalLabProps {
  studentState: StudentState;
  onUpdateState: (newState: Partial<StudentState>) => void;
  onActionTrigger: (actionName: string) => void;
}

export const PhysicalLab: React.FC<PhysicalLabProps> = ({
  studentState,
  onUpdateState,
  onActionTrigger,
}) => {
  const { handsDry, waterNearby, waterSpilled, pluggedIn, powerOn, osStatus } = studentState;

  // Xử lý khi trẻ nhấn nút Lau khô tay
  const handleDryHands = () => {
    onUpdateState({ handsDry: true });
    onActionTrigger('dry_hands_check');
  };

  // Xử lý khi dọn cốc nước
  const handleClearWater = () => {
    onUpdateState({ waterNearby: false, waterSpilled: false });
    onActionTrigger('clear_water_wires');
  };

  // Xử lý khi đổ cốc nước (Tình huống giả lập khẩn cấp)
  const handleSpillWater = () => {
    onUpdateState({ waterSpilled: true, powerOn: false, osStatus: 'off' });
    onActionTrigger('water_spill');
  };

  // Xử lý cắm nguồn
  const handlePlugIn = () => {
    if (!handsDry) {
      // Tay ướt mà chạm vào điện -> Clicky cảnh báo nguy hiểm!
      onActionTrigger('water_spill'); // Gây ra phản ứng nguy hiểm điện giật
      return;
    }
    onUpdateState({ pluggedIn: !pluggedIn });
    if (pluggedIn && powerOn) {
      // Đang bật mà rút phích cắm -> sập đột ngột (unsafe)
      onUpdateState({ powerOn: false, osStatus: 'sick' });
      onActionTrigger('shutdown_unsafe');
    } else {
      onActionTrigger('plug_in');
    }
  };

  // Xử lý bấm nút nguồn trên Case máy tính
  const handlePowerButton = () => {
    if (!handsDry) {
      onActionTrigger('water_spill');
      return;
    }
    if (!pluggedIn) {
      // Chưa cắm điện mà bấm nguồn -> không lên, Clicky nhắc nhở
      // Hãy tạm thời coi đây là một nhắc nhở
      return;
    }

    if (powerOn) {
      // Đang bật mà bấm giữ nguồn -> tắt nóng (unsafe)
      onUpdateState({ powerOn: false, osStatus: 'sick' });
      onActionTrigger('shutdown_unsafe');
    } else {
      onUpdateState({ powerOn: true, osStatus: 'on' });
      onActionTrigger('power_press');
    }
  };

  return (
    <div id="physical-lab-container" className="flex flex-col bg-slate-50 border-2 border-slate-100 rounded-2xl p-6 shadow-md h-full justify-between">
      {/* Tiêu đề & Hướng dẫn cơ bản */}
      <div className="mb-4">
        <h2 className="text-xl font-extrabold text-slate-800 flex items-center gap-2">
          <span className="p-1.5 bg-sky-100 text-sky-600 rounded-lg">Step 1</span>
          Chuẩn Bị Vật Lý & Bật Máy Tính
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Giúp bạn nhỏ hoàn thành các bước an toàn trước khi bấm nút khởi động máy nhé!
        </p>
      </div>

      {/* Trình mô phỏng Bàn máy tính phẳng 2D cực xinh */}
      <div className="relative bg-gradient-to-b from-sky-50 to-amber-50 border-2 border-slate-200/80 rounded-xl p-4 h-72 flex items-center justify-center overflow-hidden shadow-inner">
        {/* Đèn báo động khẩn cấp nếu bị đổ nước */}
        {waterSpilled && (
          <motion.div 
            animate={{ opacity: [0.1, 0.6, 0.1] }}
            transition={{ repeat: Infinity, duration: 1 }}
            className="absolute inset-0 bg-red-600 pointer-events-none z-10"
          />
        )}

        {/* Ổ điện gắn tường */}
        <div className="absolute left-4 top-24 flex flex-col items-center">
          <div className="w-10 h-14 bg-white border border-slate-300 rounded-md shadow-sm flex flex-col justify-around items-center py-2 relative">
            <div className="w-4 h-4 bg-slate-200 rounded-full border border-slate-300 flex items-center justify-center">
              <div className="w-1.5 h-1.5 bg-slate-700 rounded-full" />
            </div>
            <div className="w-4 h-4 bg-slate-200 rounded-full border border-slate-300 flex items-center justify-center">
              <div className="w-1.5 h-1.5 bg-slate-700 rounded-full" />
            </div>
            
            {/* Phích cắm uốn lượn */}
            {pluggedIn && (
              <motion.div 
                layoutId="plug"
                className="absolute w-8 h-6 bg-slate-800 border border-slate-900 rounded-sm shadow-md flex justify-center items-center z-20 cursor-pointer"
                onClick={handlePlugIn}
              >
                <div className="w-1 h-3 bg-slate-400 rounded-full" />
              </motion.div>
            )}
          </div>
          <span className="text-[10px] text-slate-400 mt-1 font-bold">Ổ ĐIỆN 220V</span>
        </div>

        {/* Cây máy tính (Case) & Màn hình nằm trên mặt bàn */}
        <div className="relative flex items-end gap-6 z-0">
          
          {/* Cây Máy Tính (Computer Case) */}
          <div className="flex flex-col items-center">
            <div className="w-16 h-40 bg-slate-800 border-4 border-slate-700 rounded-xl shadow-lg relative flex flex-col justify-between items-center py-4">
              {/* Khe đĩa CD và khe thông gió */}
              <div className="w-10 h-1.5 bg-slate-600 rounded-full" />
              <div className="flex flex-col gap-1 w-10">
                <div className="w-full h-0.5 bg-slate-700" />
                <div className="w-full h-0.5 bg-slate-700" />
                <div className="w-full h-0.5 bg-slate-700" />
              </div>

              {/* Nút nguồn lấp lánh */}
              <motion.button
                id="physical-power-btn"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                animate={!powerOn && pluggedIn && handsDry && !waterSpilled ? {
                  scale: [1, 1.1, 1],
                  borderColor: ['rgba(56, 189, 248, 0.5)', 'rgba(56, 189, 248, 1)', 'rgba(56, 189, 248, 0.5)']
                } : {}}
                transition={{ repeat: Infinity, duration: 1.5 }}
                onClick={handlePowerButton}
                className={`w-10 h-10 rounded-full border-4 flex items-center justify-center shadow-md transition-colors cursor-pointer ${
                  powerOn 
                    ? 'bg-emerald-500 border-emerald-400 text-white' 
                    : 'bg-slate-700 border-slate-600 text-slate-400 hover:bg-slate-600'
                }`}
              >
                <Power className="w-5 h-5" />
              </motion.button>

              <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Hiệp sĩ nguồn</span>
            </div>
            <span className="text-[11px] text-slate-500 font-bold mt-1">Thùng máy</span>
          </div>

          {/* Màn hình máy tính */}
          <div className="flex flex-col items-center">
            <div className="w-48 h-32 bg-slate-900 border-8 border-slate-800 rounded-t-2xl shadow-xl relative overflow-hidden flex flex-col justify-center items-center">
              {/* Màn hình hiển thị trạng thái */}
              <div className={`absolute inset-0 flex flex-col justify-center items-center transition-all duration-500 ${
                osStatus === 'on' 
                  ? 'bg-sky-400' 
                  : osStatus === 'sick' 
                  ? 'bg-amber-100' 
                  : 'bg-slate-950'
              }`}>
                {osStatus === 'on' && (
                  <motion.div 
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="flex flex-col items-center"
                  >
                    <div className="w-8 h-8 rounded-full bg-white/30 border border-white flex items-center justify-center text-white font-bold animate-bounce mb-1">OS</div>
                    <span className="text-[10px] text-white font-bold tracking-wider animate-pulse">ĐANG CHẠY...</span>
                  </motion.div>
                )}
                {osStatus === 'sick' && (
                  <motion.div 
                    initial={{ y: 5 }}
                    animate={{ y: 0 }}
                    className="flex flex-col items-center text-center p-2"
                  >
                    <span className="text-3xl">🤒</span>
                    <span className="text-[9px] text-red-600 font-bold uppercase mt-1">Máy tính bị ốm rồi!</span>
                  </motion.div>
                )}
                {osStatus === 'off' && (
                  <span className="text-[11px] text-slate-700 font-mono tracking-widest uppercase">TẮT NGUỒN</span>
                )}
              </div>
            </div>
            {/* Chân đế màn hình */}
            <div className="w-12 h-6 bg-slate-800 border-x border-slate-700" />
            <div className="w-24 h-2 bg-slate-700 rounded-t-lg" />
            <span className="text-[11px] text-slate-500 font-bold mt-1">Màn hình</span>
          </div>

        </div>

        {/* Dây điện nối uốn lượn giả lập */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none -z-10">
          <path
            d={`M 75 140 C 100 ${pluggedIn ? '180' : '280'}, 110 ${pluggedIn ? '180' : '280'}, 140 210`}
            fill="none"
            stroke="#1e293b"
            strokeWidth="3.5"
            strokeDasharray={pluggedIn ? "" : "6 4"}
            className="transition-all duration-300"
          />
        </svg>

        {/* Cốc nước ngộ nghĩnh đặt trên bàn */}
        {waterNearby && (
          <motion.div 
            animate={waterSpilled ? { rotate: 90, x: 20, y: 15 } : {}}
            transition={{ type: 'spring', stiffness: 200, damping: 10 }}
            className="absolute right-6 bottom-4 flex flex-col items-center cursor-pointer z-20"
            onClick={waterSpilled ? undefined : handleSpillWater}
            title="Nhấp để vô tình làm đổ nước!"
          >
            {/* Cốc nước */}
            <div className="w-8 h-10 bg-sky-200/50 border-2 border-sky-400 rounded-b-md relative flex items-end">
              <div className="w-full h-6 bg-sky-400/70" />
              <div className="absolute -left-1 top-2 w-2 h-4 border-2 border-sky-400 rounded-l-md" />
            </div>
            <span className="text-[9px] text-slate-500 font-bold mt-1">Cốc nước</span>
          </motion.div>
        )}

        {/* Nước tràn lan nếu đổ nước */}
        {waterSpilled && (
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: 120 }}
            className="absolute right-12 bottom-0 h-2.5 bg-sky-400 rounded-l-full blur-[1px] opacity-80"
          />
        )}
      </div>

      {/* Trạng thái Bàn tay học sinh */}
      <div className="flex flex-col gap-4 mt-4">
        <div className="flex items-center justify-between bg-white border border-slate-200 rounded-xl p-3 shadow-sm">
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-full ${handsDry ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-500 animate-pulse'}`}>
              <Droplet className="w-5 h-5 fill-current" />
            </div>
            <div>
              <div className="text-xs text-slate-400 font-bold">TRẠNG THÁI TAY BÉ</div>
              <div className={`text-sm font-extrabold ${handsDry ? 'text-emerald-600' : 'text-red-500'}`}>
                {handsDry ? 'Tay Khô Ráo & Sạch Sẽ' : 'Tay Còn Ướt (Nguy hiểm!)'}
              </div>
            </div>
          </div>

          {!handsDry && (
            <button
              id="dry-hands-btn"
              onClick={handleDryHands}
              className="px-4 py-1.5 text-xs font-black text-white bg-emerald-500 hover:bg-emerald-600 rounded-full transition-all shadow-md transform active:scale-95 flex items-center gap-1.5"
            >
              <Check className="w-3.5 h-3.5" />
              Lau Khô Tay
            </button>
          )}
        </div>

        {/* Các nút hành động dọn dẹp phòng máy */}
        <div className="grid grid-cols-2 gap-2.5">
          {waterNearby ? (
            <button
              id="clear-water-btn"
              onClick={handleClearWater}
              className="py-2.5 px-3 text-xs font-bold text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-xl transition-all flex items-center justify-center gap-2"
            >
              Cất cốc nước ra xa
            </button>
          ) : (
            <div className="py-2.5 px-3 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-xl flex items-center justify-center gap-1.5">
              <Check className="w-4 h-4" />
              Không có nước gần máy
            </div>
          )}

          {!pluggedIn ? (
            <button
              id="plugin-btn"
              onClick={handlePlugIn}
              className="py-2.5 px-3 text-xs font-black text-white bg-slate-800 hover:bg-slate-900 rounded-xl transition-all shadow-sm flex items-center justify-center gap-2"
            >
              Cắm dây nguồn máy
            </button>
          ) : (
            <button
              id="unplug-btn"
              onClick={handlePlugIn}
              className="py-2.5 px-3 text-xs font-bold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-xl transition-all flex items-center justify-center gap-2"
            >
              Rút dây nguồn máy
            </button>
          )}
        </div>

        {/* Trường hợp máy bị đổ nước, có nút Reset giả lập phòng máy */}
        {waterSpilled && (
          <button
            id="reset-lab-btn"
            onClick={() => {
              onUpdateState({
                handsDry: false,
                waterNearby: true,
                waterSpilled: false,
                pluggedIn: false,
                powerOn: false,
                osStatus: 'off'
              });
              onActionTrigger('dry_hands_check');
            }}
            className="w-full py-3 text-sm font-black text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 animate-bounce"
          >
            <RefreshCw className="w-4 h-4" />
            Làm Sạch Nước & Thực Hiện Lại Từ Đầu
          </button>
        )}
      </div>
    </div>
  );
};

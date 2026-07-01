import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, MessageSquare, X, User, Smile, Sparkles, BrainCircuit } from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'user' | 'clicky';
  text: string;
  timestamp: string;
}

interface ChatClickyProps {
  isOpen: boolean;
  onClose: () => void;
  onReceiveClickyResponse: (text: string, expression: any) => void;
}

const PRESET_QUESTIONS = [
  "Tại sao phải lau khô tay thưa hiệp sĩ?",
  "Bé đổ nước vào máy tính thì sao nhỉ?",
  "Tắt máy đột ngột làm máy bị đau bụng hả Clicky?",
  "Tư thế ngồi dũng sĩ là như thế nào ạ?",
];

export const ChatClicky: React.FC<ChatClickyProps> = ({
  isOpen,
  onClose,
  onReceiveClickyResponse,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'clicky',
      text: 'Clicky xin chào hiệp sĩ tập sự! Hãy hỏi Clicky bất cứ điều gì bé muốn biết về phòng máy tính dũng sĩ nhé!',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Cuộn xuống tin nhắn cuối cùng
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSendMessage = async (text: string) => {
    if (!text.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/clicky/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text }),
      });

      if (!response.ok) {
        throw new Error('Lỗi mạng');
      }

      const data = await response.json();
      
      const clickyMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'clicky',
        text: data.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages(prev => [...prev, clickyMsg]);
      
      // Đồng bộ biểu cảm Clicky ở màn hình chính
      onReceiveClickyResponse(data.text, data.expression || 'happy');
    } catch (error) {
      console.error(error);
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'clicky',
        text: 'Clicky đang mải sửa tủ điện một chút, bạn nhỏ hãy nhớ giữ tay thật khô ráo và ngồi thẳng lưng nhé!',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div id="chat-clicky-modal" className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-white rounded-3xl shadow-2xl border-2 border-sky-100 w-full max-w-lg h-[550px] flex flex-col overflow-hidden"
      >
        {/* Header Cuộc Trò Chuyện */}
        <div className="bg-gradient-to-r from-sky-400 to-sky-600 px-5 py-4 text-white flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/20 border border-white/30 flex items-center justify-center font-bold text-lg">
              🤖
            </div>
            <div>
              <h3 className="font-extrabold text-sm leading-tight">Trò Chuyện Cùng Clicky AI</h3>
              <span className="text-[10px] text-sky-100 font-bold flex items-center gap-1 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                Dũng sĩ tư vấn online
              </span>
            </div>
          </div>

          <button
            id="close-chat-btn"
            onClick={onClose}
            className="p-1.5 hover:bg-white/10 rounded-full transition-colors cursor-pointer text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Nội dung tin nhắn */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-slate-50">
          {messages.map(msg => (
            <div
              key={msg.id}
              className={`flex items-start gap-2.5 ${msg.sender === 'user' ? 'flex-row-reverse' : ''}`}
            >
              {/* Avatar người gửi */}
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm flex-shrink-0 ${
                msg.sender === 'user' ? 'bg-indigo-100 text-indigo-700' : 'bg-sky-100 text-sky-700'
              }`}>
                {msg.sender === 'user' ? <User className="w-4 h-4" /> : '🤖'}
              </div>

              {/* Bong bóng thoại */}
              <div className="flex flex-col max-w-[75%]">
                <div className={`px-4 py-2.5 rounded-2xl text-xs font-medium shadow-sm leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-indigo-600 text-white rounded-tr-none'
                    : 'bg-white text-slate-800 border border-slate-100 rounded-tl-none'
                }`}>
                  {msg.text}
                </div>
                <span className={`text-[9px] text-slate-400 mt-1 ${msg.sender === 'user' ? 'text-right' : 'text-left'}`}>
                  {msg.timestamp}
                </span>
              </div>
            </div>
          ))}

          {/* Hiệu ứng Đang nhập chữ */}
          {isLoading && (
            <div className="flex items-start gap-2.5">
              <div className="w-8 h-8 rounded-full bg-sky-100 text-sky-700 flex items-center justify-center text-sm flex-shrink-0">
                🤖
              </div>
              <div className="bg-white border border-slate-100 px-4 py-3 rounded-2xl rounded-tl-none shadow-sm flex gap-1 items-center">
                <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Các câu hỏi nhanh thiết kế cho bé lớp 1 */}
        <div className="px-4 py-2 bg-slate-100/55 border-t border-slate-100 flex flex-wrap gap-2 justify-center">
          {PRESET_QUESTIONS.map((q, idx) => (
            <button
              key={idx}
              id={`preset-question-${idx}`}
              onClick={() => handleSendMessage(q)}
              className="text-[10px] font-bold text-indigo-700 bg-white hover:bg-indigo-50 border border-indigo-100 px-2.5 py-1.5 rounded-full transition-all shadow-sm transform hover:scale-103 active:scale-97 cursor-pointer"
            >
              💬 {q}
            </button>
          ))}
        </div>

        {/* Khung soạn tin nhắn */}
        <div className="p-3 bg-white border-t border-slate-100 flex gap-2.5 items-center">
          <input
            id="chat-input-field"
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage(inputValue)}
            placeholder="Viết câu hỏi của bạn nhỏ ở đây..."
            className="flex-1 bg-slate-50 border border-slate-200 rounded-full px-4 py-2 text-xs font-medium focus:outline-none focus:border-sky-400 transition-colors"
          />

          <button
            id="send-chat-btn"
            onClick={() => handleSendMessage(inputValue)}
            disabled={!inputValue.trim()}
            className="p-2 bg-sky-500 hover:bg-sky-600 disabled:opacity-55 disabled:hover:bg-sky-500 text-white rounded-full transition-all shadow-md transform active:scale-95 cursor-pointer flex items-center justify-center"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </motion.div>
    </div>
  );
};

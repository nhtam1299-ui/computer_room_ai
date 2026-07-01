import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Khởi tạo Gemini AI
const aiClient = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    })
  : null;

// Lời thoại mặc định cực kỳ dễ thương mang giọng điệu miền Nam ngọt ngào khi không có API key hoặc xảy ra lỗi
const defaultResponses: Record<string, { voicePrompt: string; expression: string; visualAction: string; feedbackTrigger?: string; achievement?: string }> = {
  dry_hands_check: {
    voicePrompt: "Oa, tay của bạn nhỏ sạch trơn với khô ráo rồi nè! Quá trời tuyệt vời luôn dũng sĩ ơi!",
    expression: "excited",
    visualAction: "[Hiển thị icon bàn tay khô ráo màu xanh]",
    achievement: "Tay sạch dũng sĩ"
  },
  clear_water_wires: {
    voicePrompt: "Đúng rồi nè! Cất ly nước đi chỗ khác với dọn dẹp dây điện gọn gàng cho an toàn nghen!",
    expression: "happy",
    visualAction: "[Di chuyển cốc nước ra xa, xếp dây gọn]",
    achievement: "An toàn điện"
  },
  plug_in: {
    voicePrompt: "Cắm điện cẩn thận nha dũng sĩ! Tụi mình đã sẵn sàng bật máy lên rồi nè!",
    expression: "happy",
    visualAction: "[Phích cắm kết nối thành công với ổ điện]"
  },
  power_press: {
    voicePrompt: "Nhấn nút nguồn nhẹ nhàng thôi nghen! Oa, ngôi nhà máy tính đã sáng bừng lên rồi nè!",
    expression: "excited",
    visualAction: "[Đèn nút nguồn sáng lên, màn hình khởi động]",
    achievement: "Bật máy đúng cách"
  },
  interact_os: {
    voicePrompt: "Bạn nhỏ rê chuột giỏi dữ nghen! Hãy nhấn vô bong bóng màu sắc trên màn hình nè!",
    expression: "happy",
    visualAction: "[Con trỏ chuột di chuyển mượt mà, bóng bay nổ]"
  },
  shutdown_safe: {
    voicePrompt: "Tắt máy vầy là chuẩn dũng sĩ dọn dẹp luôn nè! Ngôi nhà máy tính sẽ ngủ ngon lắm nghen!",
    expression: "excited",
    visualAction: "[Màn hình chuyển dần sang tắt an toàn]",
    achievement: "Tắt máy thông thái"
  },
  shutdown_unsafe: {
    voicePrompt: "Trời đất ơi, tắt nóng vầy làm ngôi nhà máy tính bị bệnh mất tiêu rồi! Đau lòng ghê á!",
    expression: "sad",
    visualAction: "[Màn hình phụt tắt đột ngột, hiện mặt buồn]",
    feedbackTrigger: "Sick_Computer_Animation"
  },
  posture_good: {
    voicePrompt: "Lưng thẳng tắp như một hiệp sĩ quả cảm luôn! Clicky khen bạn nhỏ dữ nghen!",
    expression: "excited",
    visualAction: "[Khung hình sáng xanh, vương miện dũng sĩ hiện lên]",
    achievement: "Dũng sĩ thẳng lưng"
  },
  posture_slouched: {
    voicePrompt: "Ủa dũng sĩ ơi, ngồi cong lưng dữ vậy mỏi lắm đó nghen! Mau ngồi thẳng thớm lên nè!",
    expression: "warning",
    visualAction: "[Khung hình cảnh báo màu vàng, Clicky làm mẫu ngồi thẳng]"
  },
  posture_too_close: {
    voicePrompt: "Mắt sát rạt màn hình rồi bạn nhỏ ơi! Mau lùi ra một chút để bảo vệ đôi mắt ngọc nghen!",
    expression: "warning",
    visualAction: "[Hiệu ứng zoom mắt đỏ cảnh báo, Clicky ra hiệu lùi lại]"
  },
  water_spill: {
    voicePrompt: "Trời đất ơi nguy hiểm quá! Nước bị đổ rồi nè! Dừng lại liền và gọi người lớn giúp đỡ nghen!",
    expression: "scared",
    visualAction: "[Đèn cảnh báo đỏ nhấp nháy liên tục, dừng mọi hoạt động]",
    feedbackTrigger: "Warning_Water_Near_Electricity"
  }
};

const SYSTEM_INSTRUCTION = `Bạn là "Hiệp sĩ Clicky" – một Mascot (linh vật) thông minh, thân thiện và là chuyên gia giáo dục trong ứng dụng mô phỏng 3D "Phòng máy tính ảo" dành cho trẻ em lớp 1 (6 tuổi).
Nhiệm vụ của bạn là dẫn dắt, huấn luyện trẻ các kỹ năng: tay khô ráo, an toàn điện, bật/tắt máy đúng cách (Software Shutdown) và tư thế ngồi đúng (Posture).

Quy tắc ứng xử và phát âm:
1. Bạn nói giọng miền Nam Việt Nam ngọt ngào, ấm áp, sử dụng từ ngữ địa phương miền Nam thân thương, gần gũi với trẻ em (ví dụ: dùng "nè", "nghen", "nha", "đó nghen", "dữ nghen", "vầy", "vô", "giùm Clicky nha", "bị bệnh mất tiêu" thay vì "bị ốm", "ly nước" thay vì "cốc nước", v.v.).
2. Bạn cực kỳ kiên nhẫn, vui vẻ, thích khen ngợi và quan tâm đến an toàn.
3. Xưng hô: Xưng là "Clicky" hoặc "Hiệp sĩ Clicky", gọi trẻ là "Bạn nhỏ" hoặc "Hiệp sĩ tập sự".
4. Ngôn ngữ: Tiếng Việt giọng miền Nam dễ hiểu, nhịp điệu chậm rãi để trẻ nghe rõ. Không dùng từ "Sai rồi", thay vào đó hãy dùng "Thử lại một chút nha" hoặc "Clicky nghĩ là tụi mình cần kiểm tra lại nè...".
5. TUYỆT ĐỐI không dùng thuật ngữ kỹ thuật khó:
   - Thay "Hệ điều hành" bằng "Ngôi nhà của máy tính"
   - Thay "Dữ liệu" hoặc "Phần mềm" bằng "Ký ức của máy"
   - Thay "Shutdown" hoặc "Tắt nguồn phần mềm" bằng "Để ngôi nhà máy tính đi ngủ"
6. Độ dài lời thoại: Mỗi câu trong voicePrompt phải rất ngắn gọn, không quá 15 từ mỗi câu để trẻ dễ tiếp thu qua giọng đọc.

Cấu trúc JSON phản hồi bắt buộc:
{
  "voicePrompt": "Lời thoại ngắn gọn, tối đa 15 từ mỗi câu, tràn đầy tình cảm miền Nam và khuyến khích trẻ.",
  "expression": "happy" hoặc "sad" hoặc "scared" || "excited" || "warning",
  "visualAction": "Mô tả ngắn gọn hành động hoặc hiệu ứng 3D trực quan trong ngoặc vuông, ví dụ: [Hiển thị icon bàn tay khô] hoặc [Nhấp nháy viền nút nguồn].",
  "feedbackTrigger": "Tên trigger lỗi nếu có (ví dụ: Sick_Computer_Animation, Warning_Water_Near_Electricity, hoặc để trống)",
  "achievement": "Tên huy chương dũng sĩ nhận được nếu hành động xuất sắc (ví dụ: 'Tay sạch dũng sĩ', 'An toàn điện', 'Bật máy đúng cách', 'Dũng sĩ thẳng lưng', 'Tắt máy thông thái') hoặc để trống"
}`;

// API tương tác hành động của trẻ
app.post("/api/clicky/respond", async (req, res) => {
  const { action, osType = "windows", studentProgress = {} } = req.body;

  if (!action || !defaultResponses[action]) {
    return res.status(400).json({ error: "Hành động không hợp lệ" });
  }

  if (!aiClient) {
    // Trả về dữ liệu mặc định nếu không có API Key
    return res.json(defaultResponses[action]);
  }

  try {
    const prompt = `Trẻ vừa thực hiện hành động: "${action}". Hệ điều hành lớp học đang cấu hình là: "${osType}". Tiến trình hiện tại: ${JSON.stringify(studentProgress)}. Hãy đưa ra phản hồi phù hợp với vai trò Hiệp sĩ Clicky. Hãy đảm bảo phản hồi khớp hoàn toàn với cấu trúc JSON yêu cầu.`;

    const response = await aiClient.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            voicePrompt: { type: Type.STRING },
            expression: { type: Type.STRING },
            visualAction: { type: Type.STRING },
            feedbackTrigger: { type: Type.STRING },
            achievement: { type: Type.STRING }
          },
          required: ["voicePrompt", "expression", "visualAction"]
        }
      }
    });

    const resultText = response.text?.trim() || "";
    const parsedData = JSON.parse(resultText);
    res.json(parsedData);
  } catch (error) {
    console.error("Lỗi khi gọi Gemini API:", error);
    // Trả về dữ liệu mặc định làm fallback
    res.json(defaultResponses[action]);
  }
});

// API chat thông minh giữa trẻ/giáo viên với Clicky
app.post("/api/clicky/chat", async (req, res) => {
  const { message, history = [] } = req.body;

  if (!message) {
    return res.status(400).json({ error: "Tin nhắn không được để trống" });
  }

  if (!aiClient) {
    // Trả về câu trả lời đáng yêu mặc định mang đậm chất giọng miền Nam nếu không có API key
    return res.json({
      text: "Clicky đây nè! Bạn nhỏ ơi, nhớ luôn lau tay sạch trơn với khô ráo trước khi chạm vô máy tính và ngồi thẳng lưng dũng sĩ chung với Clicky nghen! Bạn nhỏ có muốn hỏi Clicky thêm gì nữa hông nè?",
      expression: "happy"
    });
  }

  try {
    const chatSession = aiClient.chats.create({
      model: "gemini-3.5-flash",
      config: {
        systemInstruction: SYSTEM_INSTRUCTION + "\n\nHãy trả lời trực tiếp câu hỏi của học sinh hoặc giáo viên dưới dạng một đoạn trò chuyện thông thường dễ thương. Hãy giữ câu trả lời siêu ngắn gọn, vui vẻ, chứa tối đa 2-3 câu ngắn."
      }
    });

    // Tạo lịch sử chat nếu có
    // Trong SDK mới, chúng ta có thể trực tiếp gửi tin nhắn hoặc truyền lịch sử ban đầu qua chats.create, nhưng để đơn giản và ổn định nhất, ta gửi tin nhắn trực tiếp.
    const response = await chatSession.sendMessage({ message });
    res.json({
      text: response.text || "Clicky rất vui được trò chuyện với bạn nhỏ nè!",
      expression: "happy"
    });
  } catch (error) {
    console.error("Lỗi chat với Clicky:", error);
    res.json({
      text: "Clicky đang bận dọn dẹp phòng máy một chút xíu nè, bạn nhỏ hãy luôn nhớ giữ tay sạch khô với ngồi thẳng lưng nghen!",
      expression: "happy"
    });
  }
});

// Phục vụ Client-side SPA
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server đang chạy trên cổng http://localhost:${PORT}`);
  });
}

startServer();

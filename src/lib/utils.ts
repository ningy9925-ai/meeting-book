import { z } from "zod";

export type AiBookingResult = {
  roomName: string | null;
  date: string | null;
  startTime: string | null;
  note: string | null;
  explanation: string;
};

const aiResponseSchema = z.object({
  roomName: z.string().nullable(),
  date: z.string().nullable(),
  startTime: z.string().nullable(),
  note: z.string().nullable(),
  explanation: z.string(),
});

function parseWithRules(input: string): AiBookingResult {
  const lower = input.toLowerCase();
  let roomName: string | null = null;
  if (lower.includes("a") || lower.includes("小")) roomName = "A 会议室";
  if (lower.includes("b") || lower.includes("大")) roomName = "B 大会议室";

  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  let date: string | null = today.toISOString().slice(0, 10);
  if (input.includes("明天")) {
    date = tomorrow.toISOString().slice(0, 10);
  }

  const timeMatch = input.match(/(\d{1,2})[:：]?(\d{0,2})/);
  let startTime: string | null = null;
  if (timeMatch) {
    const h = timeMatch[1].padStart(2, "0");
    const m = (timeMatch[2] || "00").padStart(2, "0");
    startTime = `${h}:${m}`;
  }

  return {
    roomName,
    date,
    startTime,
    note: input,
    explanation: "使用规则解析（未配置 OpenAI Key 时的降级模式）",
  };
}

export async function parseBookingIntent(input: string): Promise<AiBookingResult> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return parseWithRules(input);
  }

  const today = new Date().toISOString().slice(0, 10);

  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        temperature: 0,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content: `你是会议室预约助手。把用户自然语言解析成 JSON。
今天日期是 ${today}。
会议室只有两种：A 会议室、B 大会议室。
返回字段：roomName, date(YYYY-MM-DD), startTime(HH:mm), note, explanation。
无法确定时对应字段设为 null。`,
          },
          { role: "user", content: input },
        ],
      }),
    });

    if (!res.ok) {
      return parseWithRules(input);
    }

    const data = await res.json();
    const content = data.choices?.[0]?.message?.content;
    if (!content) return parseWithRules(input);

    const parsed = aiResponseSchema.safeParse(JSON.parse(content));
    if (!parsed.success) return parseWithRules(input);
    return parsed.data;
  } catch {
    return parseWithRules(input);
  }
}

export function formatDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

export function formatDisplayDate(date: Date) {
  return date.toLocaleDateString("zh-CN", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "short",
  });
}

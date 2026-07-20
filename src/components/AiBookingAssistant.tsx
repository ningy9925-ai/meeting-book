"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function AiBookingAssistant() {
  const router = useRouter();
  const [input, setInput] = useState("明天下午2点约B大会议室，部门周会");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    explanation: string;
    booking?: { id: string };
    parsed?: Record<string, string | null>;
    error?: string;
  } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setResult(null);

    const res = await fetch("/api/ai/book", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ input }),
    });

    const data = await res.json();
    setLoading(false);
    setResult(data);

    if (data.booking) {
      router.refresh();
    }
  }

  return (
    <div className="card p-5">
      <h2 className="text-lg font-semibold text-slate-900">AI 一句话预约</h2>
      <p className="mt-1 text-sm text-slate-500">
        用自然语言描述需求，系统自动解析并创建预约（AI PM 简历亮点）
      </p>

      <form onSubmit={handleSubmit} className="mt-4 space-y-3">
        <textarea
          className="input min-h-24"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="例如：明天上午10点约A会议室，产品评审"
        />
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? "解析中..." : "智能预约"}
        </button>
      </form>

      {result && (
        <div className="mt-4 rounded-lg bg-slate-50 p-4 text-sm">
          <p className="font-medium text-slate-800">{result.explanation}</p>
          {result.parsed && (
            <ul className="mt-2 space-y-1 text-slate-600">
              <li>会议室：{result.parsed.roomName || "未识别"}</li>
              <li>日期：{result.parsed.date || "未识别"}</li>
              <li>时间：{result.parsed.startTime || "未识别"}</li>
            </ul>
          )}
          {result.booking && (
            <p className="mt-2 text-green-700">预约已创建，可在「我的预约」查看。</p>
          )}
          {result.error && <p className="mt-2 text-red-600">{result.error}</p>}
        </div>
      )}
    </div>
  );
}

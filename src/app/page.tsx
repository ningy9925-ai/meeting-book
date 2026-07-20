import Link from "next/link";
import { getSession } from "@/lib/session";
import { AiBookingAssistant } from "@/components/AiBookingAssistant";

export default async function HomePage() {
  const session = await getSession();

  return (
    <div className="space-y-8">
      <section className="card bg-gradient-to-br from-blue-600 to-blue-800 p-8 text-white">
        <p className="text-sm font-medium text-blue-100">AI 产品经理作品集项目</p>
        <h1 className="mt-2 text-3xl font-bold">MeetingBook 智能会议室预约</h1>
        <p className="mt-3 max-w-2xl text-blue-50">
          覆盖 C 端用户预约、B 端管理后台、数据库、鉴权、防超卖、AI 自然语言预约的完整前后端链路。
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/rooms" className="btn bg-white text-blue-700 hover:bg-blue-50">
            浏览会议室
          </Link>
          {!session && (
            <Link href="/login" className="btn border border-white/30 bg-white/10 text-white hover:bg-white/20">
              登录体验
            </Link>
          )}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {[
          { title: "C 端用户", desc: "浏览会议室、选时段预约、查看我的预约、取消预约" },
          { title: "B 端管理", desc: "管理员配置会议室与时段、处理预约、查看数据指标" },
          { title: "AI 能力", desc: "一句话描述需求，系统自动解析并创建预约" },
        ].map((item) => (
          <div key={item.title} className="card p-5">
            <h2 className="font-semibold text-slate-900">{item.title}</h2>
            <p className="mt-2 text-sm text-slate-600">{item.desc}</p>
          </div>
        ))}
      </section>

      {session && (
        <section>
          <AiBookingAssistant />
        </section>
      )}

      {!session && (
        <section className="card p-5 text-sm text-slate-600">
          演示账号：普通用户 <code>user@demo.com / user123</code> · 管理员{" "}
          <code>admin@demo.com / admin123</code>
        </section>
      )}
    </div>
  );
}

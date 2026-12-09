"use client";
// 登录页（顾客/管理员共用），文案中英文，其余语言回退英文
import { useEffect, useState } from "react";
export default function LoginPage() {
  const [zh, setZh] = useState(false);
  const [email, setEmail] = useState(""); const [password, setPassword] = useState("");
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  useEffect(() => { setZh(localStorage.getItem("lang") === "zh"); }, []);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setErr("");
    const res = await fetch("/api/auth/login", { method: "POST",
      headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) { setErr(data.error || "Login failed"); setBusy(false); return; }
    window.location.href = data.user.role === "admin" ? "/admin" : "/account";
  }
  return (
    <main className="wrap" style={{ maxWidth: 460 }}>
      <p><a href="/">← {zh ? "返回首页" : "Home"}</a></p>
      <section className="card">
        <h1>{zh ? "登录" : "Sign in"}</h1>
        <form onSubmit={submit} style={{ display: "grid", gap: 12 }}>
          <input type="email" required placeholder={zh ? "邮箱" : "Email"} value={email}
            onChange={(e) => setEmail(e.target.value)} />
          <input type="password" required placeholder={zh ? "密码" : "Password"} value={password}
            onChange={(e) => setPassword(e.target.value)} />
          {err && <p className="error">{err}</p>}
          <button className="btn" disabled={busy}>{busy ? "…" : zh ? "登录" : "Sign in"}</button>
        </form>
        <p className="muted">{zh ? "还没有账号？" : "No account yet?"}{" "}
          <a href="/register">{zh ? "注册" : "Register"}</a></p>
        <p className="muted" style={{ fontSize: 13 }}>
          {zh ? "演示顾客：demo@customer.example / Demo123456" : "Demo customer: demo@customer.example / Demo123456"}</p>
      </section>
    </main>
  );
}

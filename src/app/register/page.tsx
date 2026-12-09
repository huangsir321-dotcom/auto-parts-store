"use client";
// 顾客注册页
import { useEffect, useState } from "react";
export default function RegisterPage() {
  const [zh, setZh] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", country: "" });
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  useEffect(() => { setZh(localStorage.getItem("lang") === "zh"); }, []);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setErr("");
    const res = await fetch("/api/auth/register", { method: "POST",
      headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) { setErr(data.error || "Register failed"); setBusy(false); return; }
    window.location.href = "/account";
  }
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [k]: e.target.value });
  return (
    <main className="wrap" style={{ maxWidth: 460 }}>
      <p><a href="/">← {zh ? "返回首页" : "Home"}</a></p>
      <section className="card">
        <h1>{zh ? "注册顾客账号" : "Create customer account"}</h1>
        <form onSubmit={submit} style={{ display: "grid", gap: 12 }}>
          <input required placeholder={zh ? "姓名 / 公司名" : "Name / Company"} value={form.name} onChange={set("name")} />
          <input required type="email" placeholder={zh ? "邮箱" : "Email"} value={form.email} onChange={set("email")} />
          <input required type="password" minLength={8}
            placeholder={zh ? "密码（至少8位）" : "Password (min 8 characters)"} value={form.password} onChange={set("password")} />
          <input placeholder={zh ? "国家" : "Country"} value={form.country} onChange={set("country")} />
          {err && <p className="error">{err}</p>}
          <button className="btn" disabled={busy}>{busy ? "…" : zh ? "注册" : "Register"}</button>
        </form>
        <p className="muted">{zh ? "已有账号？" : "Already registered?"}{" "}
          <a href="/login">{zh ? "登录" : "Sign in"}</a></p>
      </section>
    </main>
  );
}

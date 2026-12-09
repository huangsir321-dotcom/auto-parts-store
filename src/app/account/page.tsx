"use client";
// 顾客中心：我的订单 / 我的询盘 / 账号安全（改密码、登录记录）
import { useEffect, useState } from "react";

interface OrderItem { name: string; oe: string; brand: string; qty: number; unitPriceUSD: number; image?: string; }
interface Order { id: string; createdAt: string; status: string; totalUSD: number; currency: string; items: OrderItem[]; }
interface Inquiry { id: string; createdAt: string; status: string; items: { name: string; oe: string; qty: number }[]; }
interface Log { at: string; action: string; detail: string; ip: string; }

export default function AccountPage() {
  const [zh, setZh] = useState(false);
  const [data, setData] = useState<{ user: { name: string; email: string; role: string };
    orders: Order[]; inquiries: Inquiry[]; loginLogs: Log[] } | null>(null);
  const [err, setErr] = useState("");
  const [pw, setPw] = useState({ currentPassword: "", newPassword: "" });
  const [pwMsg, setPwMsg] = useState("");
  const [openOrder, setOpenOrder] = useState<string>("");

  useEffect(() => {
    setZh(localStorage.getItem("lang") === "zh");
    fetch("/api/account/overview").then(async (res) => {
      if (res.status === 401) { window.location.href = "/login"; return; }
      const d = await res.json();
      if (d.ok) setData(d); else setErr(d.error || "Failed");
    }).catch(() => setErr("Network error"));
  }, []);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/";
  }
  async function changePassword(e: React.FormEvent) {
    e.preventDefault(); setPwMsg("");
    const res = await fetch("/api/auth/change-password", { method: "POST",
      headers: { "Content-Type": "application/json" }, body: JSON.stringify(pw) });
    const d = await res.json().catch(() => ({}));
    setPwMsg(res.ok && d.ok
      ? (zh ? "密码已修改，其它设备会话已失效。" : "Password changed; other sessions revoked.")
      : (d.error || "Failed"));
    if (res.ok) setPw({ currentPassword: "", newPassword: "" });
  }

  if (err) return <main className="wrap"><p className="error">{err}</p></main>;
  if (!data) return <main className="wrap"><p className="muted">Loading…</p></main>;
  const statusLabel: Record<string, string> = zh
    ? { pending: "待确认", confirmed: "已确认", shipped: "已发货", completed: "已完成", cancelled: "已取消",
        new: "新询盘", processing: "跟进中", done: "已处理" }
    : { pending: "Pending", confirmed: "Confirmed", shipped: "Shipped", completed: "Completed",
        cancelled: "Cancelled", new: "New", processing: "Processing", done: "Done" };

  return (
    <main className="wrap">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <h1>{zh ? "顾客中心" : "My account"}</h1>
        <span className="row">
          <a href="/">{zh ? "首页" : "Home"}</a>
          {data.user.role === "admin" && <a href="/admin">{zh ? "管理员后台" : "Admin"}</a>}
          <button className="btn ghost" onClick={logout}>{zh ? "退出登录" : "Sign out"}</button>
        </span>
      </div>
      <p className="muted">{data.user.name} · {data.user.email}</p>

      <section className="card">
        <h2>{zh ? "我的订单" : "My orders"} ({data.orders.length})</h2>
        {data.orders.length === 0 && <p className="muted">{zh ? "还没有订单。回首页把产品加入清单后下单。" : "No orders yet."}</p>}
        {data.orders.map((o) => (
          <div key={o.id} style={{ borderBottom: "1px solid #26313d", padding: "10px 0" }}>
            <div className="row" style={{ justifyContent: "space-between" }}>
              <button className="btn ghost" onClick={() => setOpenOrder(openOrder === o.id ? "" : o.id)}>
                {o.id}</button>
              <span>{o.createdAt.slice(0, 16).replace("T", " ")}</span>
              <span className="badge">{statusLabel[o.status] ?? o.status}</span>
              <strong>${o.totalUSD.toFixed(2)}</strong>
              <a className="btn ghost" href={`/api/orders/${o.id}/pdf`}>
                {zh ? "下载订单PDF" : "Download PDF"}</a>
            </div>
            {openOrder === o.id && (
              <div style={{ marginTop: 8 }}>
                {o.items.map((i, idx) => (
                  <div key={idx} className="itemRow">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img className="thumb" src={i.image || "/products/placeholder-braking.svg"} alt="" />
                    <span style={{ flex: 1 }}><strong>{i.name}</strong>
                      <span className="muted"> · {i.brand} · OE {i.oe}</span></span>
                    <span>×{i.qty} @ ${i.unitPriceUSD.toFixed(2)}</span>
                    <strong>${(i.qty * i.unitPriceUSD).toFixed(2)}</strong>
                  </div>
                ))}
                <p className="price" style={{ textAlign: "end" }}>
                  {zh ? "总价" : "Total"}: ${o.totalUSD.toFixed(2)} USD</p>
              </div>
            )}
          </div>
        ))}
      </section>

      <section className="card">
        <h2>{zh ? "我的询盘" : "My inquiries"} ({data.inquiries.length})</h2>
        {data.inquiries.length === 0 && <p className="muted">{zh ? "还没有询盘。" : "No inquiries yet."}</p>}
        {data.inquiries.map((i) => (
          <div key={i.id} className="itemRow">
            <span style={{ flex: 1 }}><strong>{i.id}</strong>
              <span className="muted"> · {i.items.map((x) => `${x.name} ×${x.qty}`).join("; ")}</span></span>
            <span>{i.createdAt.slice(0, 10)}</span>
            <span className="badge">{statusLabel[i.status] ?? i.status}</span>
          </div>
        ))}
      </section>

      <section className="card">
        <h2>{zh ? "账号安全" : "Account security"}</h2>
        <form onSubmit={changePassword} className="formGrid">
          <input type="password" required placeholder={zh ? "当前密码" : "Current password"}
            value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} />
          <input type="password" required minLength={8} placeholder={zh ? "新密码（至少8位）" : "New password (min 8)"}
            value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} />
          <button className="btn">{zh ? "修改密码" : "Change password"}</button>
        </form>
        {pwMsg && <p className="success">{pwMsg}</p>}
        <h3>{zh ? "登录记录" : "Login history"}</h3>
        {data.loginLogs.length === 0 && <p className="muted">—</p>}
        {data.loginLogs.map((l, i) => (
          <div key={i} className="itemRow">
            <span style={{ flex: 1 }}>{l.action} · {l.detail}</span>
            <span className="muted">{l.at.slice(0, 16).replace("T", " ")} · {l.ip}</span>
          </div>
        ))}
      </section>
    </main>
  );
}

"use client";
// 管理员后台：仪表盘 / 上架管理 / 商品管理 / 批发询盘 / 订单管理 / 用户管理 / 操作记录 / 账号安全
// 仅 admin 可进：未登录跳登录页，顾客账号显示无权限。文案中英文，其余语言回退英文。
import { useCallback, useEffect, useState } from "react";

type Tab = "dashboard" | "publish" | "products" | "inquiries" | "orders" | "users" | "logs" | "security";
interface Product { id: string; name: string; nameZh: string; category: string; brand: string; oe: string;
  fitment: string; year: string; make: string; model: string; moq: string; priceUSD: number;
  sample?: boolean; published?: boolean; image?: string; }
const thumbOf = (p: Product) => p.image || `/products/placeholder-${p.category.toLowerCase()}.svg`;
interface Order { id: string; customerName: string; customerEmail: string; country: string;
  totalUSD: number; currency: string; status: string; createdAt: string;
  items: { name: string; oe: string; brand: string; qty: number; unitPriceUSD: number; image?: string }[]; }
interface Inquiry { id: string; name: string; email: string; country: string; message: string;
  status: string; createdAt: string; items: { name: string; oe: string; qty: number }[]; }
interface UserRow { id: string; name: string; email: string; role: string; disabled: boolean; createdAt: string; }
interface Log { at: string; actorEmail: string; actorRole: string; action: string; detail: string; ip: string; }

const CATEGORIES = ["Braking", "Engine", "Suspension", "Filters", "Electrical", "Cooling"];
const ORDER_STATUSES = ["pending", "confirmed", "shipped", "completed", "cancelled"];
const emptyForm = { name: "", nameZh: "", category: "Braking", brand: "", oe: "", fitment: "",
  year: "", make: "", model: "", moq: "100 pcs", priceUSD: "0", published: true, image: "" };

export default function AdminPage() {
  const [zh, setZh] = useState(false);
  const [state, setState] = useState<"loading" | "denied" | "ok">("loading");
  const [tab, setTab] = useState<Tab>("dashboard");
  const [stats, setStats] = useState<Record<string, number> | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [users, setUsers] = useState<UserRow[]>([]);
  const [logs, setLogs] = useState<Log[]>([]);
  const [checked, setChecked] = useState<string[]>([]);
  const [form, setForm] = useState({ ...emptyForm });
  const [editingId, setEditingId] = useState("");
  const [msg, setMsg] = useState("");
  const [openOrder, setOpenOrder] = useState("");
  const [openInquiry, setOpenInquiry] = useState("");
  const [pw, setPw] = useState({ currentPassword: "", newPassword: "" });
  const [uploading, setUploading] = useState(false);

  const load = useCallback(async () => {
    const get = async (url: string) => (await fetch(url)).json().catch(() => ({}));
    const [o, p, ord, inq, u, l] = await Promise.all([
      get("/api/admin/overview"), get("/api/admin/products"), get("/api/admin/orders"),
      get("/api/admin/inquiries"), get("/api/admin/users"), get("/api/admin/logs"),
    ]);
    if (o.stats) setStats(o.stats);
    if (p.products) setProducts(p.products);
    if (ord.orders) setOrders(ord.orders);
    if (inq.inquiries) setInquiries(inq.inquiries);
    if (u.users) setUsers(u.users);
    if (l.logs) setLogs(l.logs);
  }, []);

  useEffect(() => {
    setZh(localStorage.getItem("lang") === "zh");
    fetch("/api/auth/me").then(async (res) => {
      const d = await res.json().catch(() => ({}));
      if (!d.user) { window.location.href = "/login"; return; }
      if (d.user.role !== "admin") { setState("denied"); return; }
      setState("ok"); load();
    }).catch(() => setState("denied"));
  }, [load]);

  const call = async (url: string, method: string, body?: unknown) => {
    const res = await fetch(url, { method, headers: { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body) });
    const d = await res.json().catch(() => ({}));
    if (!res.ok || d.ok === false) { setMsg(d.error || "Failed"); return null; }
    setMsg(zh ? "操作成功" : "Done"); await load(); return d;
  };

  if (state === "loading") return <main className="wrap"><p className="muted">Loading…</p></main>;
  if (state === "denied") return (
    <main className="wrap"><section className="card">
      <h1>{zh ? "无权限" : "Access denied"}</h1>
      <p className="muted">{zh ? "管理员后台仅限管理员账号。" : "Admin area is for administrators only."}</p>
      <p><a href="/">{zh ? "返回首页" : "Home"}</a> · <a href="/login">{zh ? "登录" : "Sign in"}</a></p>
    </section></main>
  );

  const tabs: { key: Tab; zh: string; en: string }[] = [
    { key: "dashboard", zh: "仪表盘", en: "Dashboard" },
    { key: "publish", zh: "上架管理", en: "Publishing" },
    { key: "products", zh: "商品管理", en: "Products" },
    { key: "inquiries", zh: "批发询盘", en: "Inquiries" },
    { key: "orders", zh: "订单管理", en: "Orders" },
    { key: "users", zh: "用户管理", en: "Users" },
    { key: "logs", zh: "操作记录", en: "Audit log" },
    { key: "security", zh: "账号安全", en: "Security" },
  ];
  const statusLabel: Record<string, string> = zh
    ? { pending: "待确认", confirmed: "已确认", shipped: "已发货", completed: "已完成", cancelled: "已取消",
        new: "新询盘", processing: "跟进中", done: "已处理" }
    : { pending: "Pending", confirmed: "Confirmed", shipped: "Shipped", completed: "Completed",
        cancelled: "Cancelled", new: "New", processing: "Processing", done: "Done" };
  const toggleCheck = (id: string) =>
    setChecked(checked.includes(id) ? checked.filter((x) => x !== id) : [...checked, id]);

  async function saveProduct(e: React.FormEvent) {
    e.preventDefault();
    const payload = { ...form, priceUSD: Number(form.priceUSD) || 0 };
    const d = editingId
      ? await call(`/api/admin/products/${editingId}`, "PUT", payload)
      : await call("/api/admin/products", "POST", payload);
    if (d) { setForm({ ...emptyForm }); setEditingId(""); }
  }
  function editProduct(p: Product) {
    setEditingId(p.id);
    setForm({ name: p.name, nameZh: p.nameZh, category: p.category, brand: p.brand, oe: p.oe,
      fitment: p.fitment, year: p.year, make: p.make, model: p.model, moq: p.moq,
      priceUSD: String(p.priceUSD), published: p.published !== false, image: p.image ?? "" });
    setTab("products"); window.scrollTo({ top: 0, behavior: "smooth" });
  }
  // 上传货品图片：POST /api/admin/upload（jpg/png/webp/svg，≤5MB，Cloudflare 上 ≤1.4MB），成功后填入 image 并即时预览
  async function uploadImage(file: File) {
    setUploading(true);
    try {
      const fd = new FormData(); fd.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const d = await res.json().catch(() => ({}));
      if (!res.ok || !d.ok) { setMsg(d.error || "Upload failed"); return; }
      setForm((f) => ({ ...f, image: d.url }));
      setMsg(zh ? "图片已上传，保存商品后前台生效" : "Image uploaded — save the product to publish it");
    } catch { setMsg("Upload failed"); } finally { setUploading(false); }
  }

  return (
    <main className="wrap">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <h1>{zh ? "管理员后台" : "Admin dashboard"}</h1>
        <span className="row">
          <a href="/">{zh ? "前台首页" : "Storefront"}</a>
          <a href="/account">{zh ? "我的账户" : "My account"}</a>
          <button className="btn ghost" onClick={async () => {
            await fetch("/api/auth/logout", { method: "POST" }); window.location.href = "/";
          }}>{zh ? "退出登录" : "Sign out"}</button>
        </span>
      </div>
      <div className="chips">
        {tabs.map((x) => (
          <button key={x.key} className={tab === x.key ? "on" : ""} onClick={() => setTab(x.key)}>
            {zh ? x.zh : x.en}</button>
        ))}
      </div>
      {msg && <p className="success">{msg}</p>}

      {tab === "dashboard" && stats && (
        <div className="catGrid">
          {[
            [zh ? "产品总数" : "Products", stats.products],
            [zh ? "已上架" : "Published", stats.published],
            [zh ? "批发询盘" : "Inquiries", stats.inquiries],
            [zh ? "新询盘" : "New inquiries", stats.newInquiries],
            [zh ? "订单总数" : "Orders", stats.orders],
            [zh ? "待确认订单" : "Pending orders", stats.pendingOrders],
            [zh ? "注册用户" : "Users", stats.users],
            [zh ? "订单金额 USD" : "Order total USD", `$${stats.revenueUSD}`],
          ].map(([label, value]) => (
            <div key={String(label)} className="card cat">
              <div style={{ fontSize: 30, fontWeight: 800, color: "#fb923c" }}>{value}</div>
              <strong>{label}</strong>
            </div>
          ))}
        </div>
      )}

      {tab === "publish" && (
        <section className="card">
          <h2>{zh ? "上架管理" : "Publishing"}</h2>
          <p className="muted">{zh ? "下架后前台立即不可见；可勾选多款批量上下架。" : "Unpublished products disappear from the storefront immediately."}</p>
          <div className="row gap" style={{ maxWidth: 520 }}>
            <button className="btn" disabled={!checked.length}
              onClick={() => call("/api/admin/products/bulk", "POST", { ids: checked, published: true })}>
              {zh ? "批量上架" : "Publish selected"} ({checked.length})</button>
            <button className="btn ghost" disabled={!checked.length}
              onClick={() => call("/api/admin/products/bulk", "POST", { ids: checked, published: false })}>
              {zh ? "批量下架" : "Unpublish selected"} ({checked.length})</button>
          </div>
          {products.map((p) => (
            <div key={p.id} className="itemRow">
              <input type="checkbox" style={{ width: "auto" }} checked={checked.includes(p.id)}
                onChange={() => toggleCheck(p.id)} />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="thumb" src={thumbOf(p)} alt="" />
              <span style={{ flex: 1 }}><strong>{zh ? p.nameZh : p.name}</strong>
                <span className="muted"> · {p.brand} · OE {p.oe} · ${p.priceUSD}</span></span>
              <span className="badge">{p.published !== false ? (zh ? "已上架" : "Published") : (zh ? "已下架" : "Unpublished")}</span>
              <button className="btn ghost" onClick={() =>
                call(`/api/admin/products/${p.id}`, "PUT", { published: p.published === false })}>
                {p.published !== false ? (zh ? "下架" : "Unpublish") : (zh ? "上架" : "Publish")}</button>
            </div>
          ))}
        </section>
      )}

      {tab === "products" && (
        <>
          <section className="card">
            <h2>{editingId ? (zh ? "编辑商品" : "Edit product") : (zh ? "新增商品" : "Add product")}</h2>
            <form onSubmit={saveProduct} className="formGrid">
              <input required placeholder={zh ? "产品名（英文）" : "Name (EN)"} value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <input placeholder={zh ? "产品名（中文）" : "Name (ZH)"} value={form.nameZh}
                onChange={(e) => setForm({ ...form, nameZh: e.target.value })} />
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
              <input required placeholder={zh ? "适配汽车品牌" : "Car brand"} value={form.brand}
                onChange={(e) => setForm({ ...form, brand: e.target.value, make: e.target.value })} />
              <input required placeholder="OE" value={form.oe}
                onChange={(e) => setForm({ ...form, oe: e.target.value })} />
              <input placeholder={zh ? "适配车型，如 Toyota Hilux 2016-2023" : "Fitment"} value={form.fitment}
                onChange={(e) => setForm({ ...form, fitment: e.target.value })} />
              <input placeholder={zh ? "年款" : "Year"} value={form.year}
                onChange={(e) => setForm({ ...form, year: e.target.value })} />
              <input placeholder={zh ? "车型 Model" : "Model"} value={form.model}
                onChange={(e) => setForm({ ...form, model: e.target.value })} />
              <input placeholder="MOQ" value={form.moq}
                onChange={(e) => setForm({ ...form, moq: e.target.value })} />
              <input type="number" step="0.01" min="0" placeholder="priceUSD" value={form.priceUSD}
                onChange={(e) => setForm({ ...form, priceUSD: e.target.value })} />
              <span style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <input placeholder={zh ? "图片URL（/uploads/... 或 https://...，留空显示品类占位图）" : "Image URL (/uploads/... or https://..., empty = placeholder)"}
                  value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} />
                <span className="row" style={{ gap: 10 }}>
                  <label className="btn ghost" style={{ cursor: "pointer" }}>
                    {uploading ? (zh ? "上传中…" : "Uploading…") : (zh ? "📷 上传货品图片" : "📷 Upload image")}
                    <input type="file" accept="image/jpeg,image/png,image/webp,image/svg+xml" hidden
                      onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadImage(f); e.target.value = ""; }} />
                  </label>
                  <span className="muted">{zh ? "jpg/png/webp/svg，≤5MB，Cloudflare 上 ≤1.4MB" : "jpg/png/webp/svg, ≤5MB，Cloudflare 上 ≤1.4MB"}</span>
                  {form.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img className="thumb lg" src={form.image} alt={zh ? "图片预览" : "Preview"} />
                  )}
                </span>
              </span>
              <label className="row" style={{ gap: 8 }}>
                <input type="checkbox" style={{ width: "auto" }} checked={form.published}
                  onChange={(e) => setForm({ ...form, published: e.target.checked })} />
                {zh ? "立即上架" : "Publish immediately"}
              </label>
              <span className="row">
                <button className="btn">{editingId ? (zh ? "保存修改" : "Save") : (zh ? "新增商品" : "Add product")}</button>
                {editingId && <button type="button" className="btn ghost"
                  onClick={() => { setEditingId(""); setForm({ ...emptyForm }); }}>{zh ? "取消" : "Cancel"}</button>}
              </span>
            </form>
          </section>
          <section className="card">
            <h2>{zh ? "全部商品" : "All products"} ({products.length})</h2>
            {products.map((p) => (
              <div key={p.id} className="itemRow">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="thumb" src={thumbOf(p)} alt="" />
                <span style={{ flex: 1 }}><strong>{zh ? p.nameZh : p.name}</strong>
                  <span className="muted"> · {p.category} · {p.brand} · OE {p.oe} · {p.fitment} · MOQ {p.moq} · ${p.priceUSD}</span></span>
                <span className="badge">{p.published !== false ? (zh ? "已上架" : "Published") : (zh ? "已下架" : "Unpublished")}</span>
                <button className="btn ghost" onClick={() => editProduct(p)}>{zh ? "编辑" : "Edit"}</button>
                <button className="btn ghost" onClick={() => {
                  if (confirm(zh ? `删除 ${p.name}？` : `Delete ${p.name}?`))
                    call(`/api/admin/products/${p.id}`, "DELETE");
                }}>{zh ? "删除" : "Delete"}</button>
              </div>
            ))}
          </section>
        </>
      )}

      {tab === "inquiries" && (
        <section className="card">
          <h2>{zh ? "批发询盘" : "Wholesale inquiries"} ({inquiries.length})</h2>
          {inquiries.length === 0 && <p className="muted">{zh ? "暂无询盘。" : "No inquiries yet."}</p>}
          {inquiries.map((i) => (
            <div key={i.id} style={{ borderBottom: "1px solid #26313d", padding: "10px 0" }}>
              <div className="row" style={{ justifyContent: "space-between" }}>
                <button className="btn ghost" onClick={() => setOpenInquiry(openInquiry === i.id ? "" : i.id)}>{i.id}</button>
                <span>{i.name} · {i.email} · {i.country || "-"}</span>
                <span className="muted">{i.createdAt.slice(0, 16).replace("T", " ")}</span>
                <select style={{ width: "auto" }} value={i.status}
                  onChange={(e) => call(`/api/admin/inquiries/${i.id}`, "PATCH", { status: e.target.value })}>
                  {["new", "processing", "done"].map((s) =>
                    <option key={s} value={s}>{statusLabel[s]}</option>)}
                </select>
              </div>
              {openInquiry === i.id && (
                <div style={{ marginTop: 8 }}>
                  {i.items.map((x, idx) => (
                    <div key={idx} className="itemRow">
                      <span style={{ flex: 1 }}>{x.name}</span><span className="muted">OE {x.oe}</span><span>×{x.qty}</span>
                    </div>
                  ))}
                  {i.message && <p className="muted">{i.message}</p>}
                </div>
              )}
            </div>
          ))}
        </section>
      )}

      {tab === "orders" && (
        <section className="card">
          <h2>{zh ? "订单管理" : "Orders"} ({orders.length})</h2>
          {orders.length === 0 && <p className="muted">{zh ? "暂无订单。" : "No orders yet."}</p>}
          {orders.map((o) => (
            <div key={o.id} style={{ borderBottom: "1px solid #26313d", padding: "10px 0" }}>
              <div className="row" style={{ justifyContent: "space-between" }}>
                <button className="btn ghost" onClick={() => setOpenOrder(openOrder === o.id ? "" : o.id)}>{o.id}</button>
                <span>{o.customerName} · {o.customerEmail} · {o.country || "-"}</span>
                <span className="muted">{o.createdAt.slice(0, 16).replace("T", " ")}</span>
                <strong>${o.totalUSD.toFixed(2)}</strong>
                <select style={{ width: "auto" }} value={o.status}
                  onChange={(e) => call(`/api/admin/orders/${o.id}`, "PATCH", { status: e.target.value })}>
                  {ORDER_STATUSES.map((s) => <option key={s} value={s}>{statusLabel[s]}</option>)}
                </select>
                <a className="btn" href={`/api/orders/${o.id}/pdf`} style={{ textDecoration: "none" }}>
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
                </div>
              )}
            </div>
          ))}
        </section>
      )}

      {tab === "users" && (
        <section className="card">
          <h2>{zh ? "用户管理" : "Users"} ({users.length})</h2>
          {users.map((u) => (
            <div key={u.id} className="itemRow">
              <span style={{ flex: 1 }}><strong>{u.name}</strong>
                <span className="muted"> · {u.email} · {u.createdAt.slice(0, 10)}</span></span>
              <span className="badge">{u.role === "admin" ? (zh ? "管理员" : "Admin") : (zh ? "顾客" : "Customer")}</span>
              <span className="badge">{u.disabled ? (zh ? "已禁用" : "Disabled") : (zh ? "正常" : "Active")}</span>
              <button className="btn ghost" onClick={() =>
                call(`/api/admin/users/${u.id}`, "PATCH", { action: u.disabled ? "enable" : "disable" })}>
                {u.disabled ? (zh ? "启用" : "Enable") : (zh ? "禁用" : "Disable")}</button>
              <button className="btn ghost" onClick={async () => {
                const d = await call(`/api/admin/users/${u.id}`, "PATCH", { action: "reset-password" });
                if (d?.tempPassword)
                  setMsg((zh ? "临时密码（只显示一次，请转告用户并提醒改密）：" : "Temporary password (shown once): ") + d.tempPassword);
              }}>{zh ? "重置密码" : "Reset password"}</button>
            </div>
          ))}
        </section>
      )}

      {tab === "logs" && (
        <section className="card">
          <h2>{zh ? "操作记录" : "Audit log"} ({logs.length})</h2>
          {logs.map((l, i) => (
            <div key={i} className="itemRow">
              <span style={{ flex: 1 }}><strong>{l.action}</strong>
                <span className="muted"> · {l.detail}</span></span>
              <span className="muted">{l.actorEmail} ({l.actorRole})</span>
              <span className="muted">{l.at.slice(0, 16).replace("T", " ")} · {l.ip}</span>
            </div>
          ))}
        </section>
      )}

      {tab === "security" && (
        <section className="card">
          <h2>{zh ? "账号安全" : "Account security"}</h2>
          <p className="error">{zh
            ? "⚠️ 若还在用默认管理员密码 Admin123456，请立即修改；上线前把管理员邮箱换成真实邮箱。"
            : "⚠️ If you still use the default admin password Admin123456, change it now; use a real admin email before launch."}</p>
          <form className="formGrid" onSubmit={async (e) => {
            e.preventDefault();
            const d = await call("/api/auth/change-password", "POST", pw);
            if (d) setPw({ currentPassword: "", newPassword: "" });
          }}>
            <input type="password" required placeholder={zh ? "当前密码" : "Current password"}
              value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} />
            <input type="password" required minLength={8} placeholder={zh ? "新密码（至少8位）" : "New password (min 8)"}
              value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} />
            <button className="btn">{zh ? "修改密码" : "Change password"}</button>
          </form>
          <p className="muted">{zh
            ? "改密码后其它设备会话立即失效；禁用用户/重置密码也会使其全部会话失效。"
            : "Changing the password revokes sessions on other devices; disabling or resetting a user revokes all their sessions."}</p>
          <h3>{zh ? "最近登录与安全事件" : "Recent login & security events"}</h3>
          {logs.filter((l) => ["login", "login_failed", "login_blocked", "logout", "change_password"]
            .includes(l.action)).slice(0, 20).map((l, i) => (
            <div key={i} className="itemRow">
              <span style={{ flex: 1 }}>{l.action} · {l.detail}</span>
              <span className="muted">{l.actorEmail} · {l.at.slice(0, 16).replace("T", " ")} · {l.ip}</span>
            </div>
          ))}
        </section>
      )}
    </main>
  );
}

"use client";
// 首页：品类 / OE 搜索 / 车型适配 / 产品 / 360 展示 / 动画教程 / 询价
import { useEffect, useMemo, useState } from "react";
import BrakeViewer from "@/components/BrakeViewer";
import TutorialPlayer from "@/components/TutorialPlayer";
import AiAssistant from "@/components/AiAssistant";
import { categories, products as seedProducts, productImage, type Category, type Product } from "@/data/products";
import { tutorials, tutorialTitles } from "@/data/tutorials";
import { currencies, formatPrice, type CurrencyCode } from "@/data/currencies";
import { site, whatsappLinkFor, type WhatsAppContact } from "@/data/site";
import { dict, langs, pick, type Lang } from "@/i18n";

interface CartItem { product: Product; qty: number; }

export default function Home() {
  const [lang, setLang] = useState<Lang>("en");
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const t = dict[lang];
  // 读取本地保存的语言/货币偏好
  useEffect(() => {
    const savedLang = localStorage.getItem("lang") as Lang | null;
    if (savedLang && dict[savedLang]) setLang(savedLang);
    const savedCur = localStorage.getItem("currency") as CurrencyCode | null;
    if (savedCur && currencies.some((c) => c.code === savedCur)) setCurrency(savedCur);
  }, []);
  const changeLang = (l: Lang) => { setLang(l); localStorage.setItem("lang", l); };
  const changeCurrency = (c: CurrencyCode) => { setCurrency(c); localStorage.setItem("currency", c); };
  const price = (usd: number) => formatPrice(usd, currency, lang);
  const [oe, setOe] = useState("");
  const [year, setYear] = useState(""); const [make, setMake] = useState(""); const [model, setModel] = useState("");
  const [cat, setCat] = useState<Category | "">("");
  const [brand, setBrand] = useState(""); // 汽车品牌筛选
  const [tutCat, setTutCat] = useState<Category | "">("");
  const [tutId, setTutId] = useState(tutorials[0].id);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [form, setForm] = useState({ name: "", email: "", country: "", message: "" });
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "err">("idle");
  // 提交成功后后端返回的双 WhatsApp 跳转（只含已填号码）
  const [waUrls, setWaUrls] = useState<{ label: WhatsAppContact["label"]; display: string; url: string }[]>([]);
  const [waOpen, setWaOpen] = useState(false); // 悬浮 WhatsApp 展开状态
  // 产品以服务端 data/products.json 为准（后台上下架实时生效），首屏先用种子数据
  const [catalog, setCatalog] = useState<Product[]>(seedProducts);
  const [user, setUser] = useState<{ name: string; email: string; role: string } | null>(null);
  const [orderStatus, setOrderStatus] = useState<"idle" | "sending" | "ok" | "err">("idle");
  const [orderId, setOrderId] = useState("");
  useEffect(() => {
    fetch("/api/products").then((r) => r.json()).then((d) => { if (d.ok) setCatalog(d.products); }).catch(() => {});
    fetch("/api/auth/me").then((r) => r.json()).then((d) => setUser(d.user)).catch(() => {});
  }, []);
  const years = [...new Set(catalog.map((p) => p.year))].filter(Boolean).sort().reverse();
  const makes = [...new Set(catalog.map((p) => p.make))].filter(Boolean);
  const models = [...new Set(catalog.map((p) => p.model))].filter(Boolean);
  const carBrands = [...new Set(catalog.map((p) => p.brand))].filter(Boolean);
  async function placeOrder() {
    if (!user) { window.location.href = "/login"; return; }
    setOrderStatus("sending");
    try {
      const res = await fetch("/api/orders", { method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ country: form.country, message: form.message, currency,
          items: cart.map((c) => ({ id: c.product.id, qty: c.qty })) }) });
      const d = await res.json();
      if (!res.ok || !d.ok) throw new Error(d.error || "failed");
      setOrderId(d.order.id); setOrderStatus("ok"); setCart([]);
    } catch { setOrderStatus("err"); }
  }
  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
  }

  const filtered = useMemo(() => catalog.filter((p) =>
    (!cat || p.category === cat) && (!brand || p.brand === brand) &&
    (!oe || p.oe.toLowerCase().includes(oe.toLowerCase()) || p.name.toLowerCase().includes(oe.toLowerCase())) &&
    (!year || p.year === year) && (!make || p.make === make) && (!model || p.model === model)
  ), [catalog, cat, brand, oe, year, make, model]);

  const tutList = tutorials.filter((x) => !tutCat || x.category === tutCat);
  const tut = tutorials.find((x) => x.id === tutId) ?? tutorials[0];
  const inCart = (id: string) => cart.some((c) => c.product.id === id);
  const addCart = (p: Product) => { if (!inCart(p.id)) setCart([...cart, { product: p, qty: 1 }]); };
  const cartTotalUSD = cart.reduce((sum, c) => sum + c.product.priceUSD * c.qty, 0);
  const cartText = cart.map((c) => `- ${c.product.name} (OE ${c.product.oe}) x${c.qty} @ ${price(c.product.priceUSD)}`).join("\n");

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setStatus("sending");
    try {
      const res = await fetch("/api/inquiry", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, lang, currency, items: cart.map((c) => ({ id: c.product.id, name: c.product.name, oe: c.product.oe, moq: c.product.moq, qty: c.qty })) }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "failed");
      setWaUrls(Array.isArray(data.whatsappUrls) ? data.whatsappUrls : []); setStatus("ok");
    } catch { setStatus("err"); }
  }

  const catName = (c: typeof categories[number]) => pick(c.name, lang);

  // 双 WhatsApp 并列显示：已填号码生成链接，未填只显示占位
  const waContacts = (text: string) => (
    <span className="waContacts">
      {site.whatsapps.map((w) => w.number ? (
        <span key={w.display}>WhatsApp ({pick(w.label, lang)}):{" "}
          <a href={whatsappLinkFor(w.number, text)} target="_blank" rel="noreferrer">{w.display}</a></span>
      ) : (
        <span key={w.display} className="muted">WhatsApp ({pick(w.label, lang)}): {w.display} · {t.whatsappPending}</span>
      ))}
    </span>
  );

  return (
    <div dir={lang === "ar" ? "rtl" : "ltr"}>
      <header><div className="head">
        <div><div className="logo">{site.brand.split(" ")[0]} <span>{site.brand.split(" ").slice(1).join(" ")}</span></div>
        <div className="tagline">{t.tagline}</div></div>
        <nav className="langs">
          {user ? (<>
            <a href="/account">{lang === "zh" ? "顾客中心" : "My account"} · {user.name}</a>
            {user.role === "admin" && <a href="/admin">{lang === "zh" ? "管理员后台" : "Admin"}</a>}
            <button onClick={logout}>{lang === "zh" ? "退出" : "Sign out"}</button>
          </>) : (<>
            <a href="/login">{lang === "zh" ? "登录" : "Sign in"}</a>
            <a href="/register">{lang === "zh" ? "注册" : "Register"}</a>
          </>)}
          <label className="selLabel">{t.language}
            <select aria-label={t.language} value={lang} onChange={(e) => changeLang(e.target.value as Lang)}>
              {langs.map((l) => <option key={l.key} value={l.key}>{l.label}</option>)}
            </select>
          </label>
          <label className="selLabel">{t.currency}
            <select aria-label={t.currency} value={currency} onChange={(e) => changeCurrency(e.target.value as CurrencyCode)}>
              {currencies.map((c) => <option key={c.code} value={c.code}>{c.code} {c.symbol}</option>)}
            </select>
          </label>
        </nav>
      </div></header>

      <main className="wrap">
        <section className="hero">
          <div className="heroGear g1" aria-hidden="true">⚙</div>
          <div className="heroGear g2" aria-hidden="true">⚙</div>
          <h1>{t.heroTitle}</h1><p>{t.heroSub}</p>
          <div className="heroBadges">
            <span>{t.heroBadge1}</span><span>{t.heroBadge2}</span><span>{t.heroBadge3}</span>
          </div>
          <div className="card searchRow">
            <input placeholder={t.oePlaceholder} value={oe} onChange={(e) => setOe(e.target.value)} />
            <select value={year} onChange={(e) => setYear(e.target.value)}><option value="">{t.year}: {t.all}</option>{years.map((y) => <option key={y}>{y}</option>)}</select>
            <select value={make} onChange={(e) => setMake(e.target.value)}><option value="">{t.make}: {t.all}</option>{makes.map((m) => <option key={m}>{m}</option>)}</select>
            <select value={model} onChange={(e) => setModel(e.target.value)}><option value="">{t.model}: {t.all}</option>{models.map((m) => <option key={m}>{m}</option>)}</select>
          </div>
        </section>

        <h2>{t.categories}</h2>
        <div className="catGrid">{categories.map((c) => (
          <div key={c.key} className={`card cat ${cat === c.key ? "on" : ""}`}
            onClick={() => setCat(cat === c.key ? "" : c.key)}>
            <div className="icon">{c.icon}</div><strong>{catName(c)}</strong>
          </div>))}</div>

        <h2>{t.carBrands}</h2>
        <div className="chips brandChips">
          <button className={!brand ? "on" : ""} onClick={() => setBrand("")}>{t.all}</button>
          {carBrands.map((b) => (
            <button key={b} className={brand === b ? "on" : ""} onClick={() => setBrand(brand === b ? "" : b)}>{b}</button>
          ))}
        </div>

        <h2>{t.products} <span className="muted">({filtered.length} {t.results})</span></h2>
        <p className="muted">{t.priceNote}</p>
        {filtered.length === 0 && <p className="muted">{t.noResults}</p>}
        <div className="grid">{filtered.map((p) => (
          <div key={p.id} className="card product">
            <div className="productImgWrap">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="productImg" src={productImage(p)} alt={lang === "zh" ? p.nameZh : p.name} loading="lazy" />
            </div>
            <span className="badge">{t.sample}</span> <span className="badge brandBadge">{p.brand}</span>
            <h3>{lang === "zh" ? p.nameZh : p.name}</h3>
            <p className="muted">OE: <strong>{p.oe}</strong><br />{t.fitment}: {p.fitment}<br />{t.moq}: {p.moq}</p>
            <p className="price">{price(p.priceUSD)} <span className="muted">· {t.indicativePrice}</span></p>
            <button className="btn" disabled={inCart(p.id)} onClick={() => addCart(p)}>
              {inCart(p.id) ? t.added : t.addInquiry}</button>
          </div>))}</div>

        <BrakeViewer t={t} />

        <h2>{t.tutorials}</h2>
        <div className="chips">
          <button className={!tutCat ? "on" : ""} onClick={() => setTutCat("")}>{t.all}</button>
          {categories.map((c) => (
            <button key={c.key} className={tutCat === c.key ? "on" : ""} onClick={() => setTutCat(c.key)}>{catName(c)}</button>
          ))}
        </div>
        <div className="chips">{tutList.map((x) => (
          <button key={x.id} className={tutId === x.id ? "on" : ""} onClick={() => setTutId(x.id)}>
            {pick(tutorialTitles[x.id] ?? { en: x.title }, lang)}</button>
        ))}</div>
        <TutorialPlayer tut={tut} t={t} lang={lang} />

        <section className="card">
          <h2>{t.inquiryList} ({cart.length})</h2>
          {cart.length === 0 && <p className="muted">{t.emptyList}</p>}
          {cart.map((c) => (
            <div key={c.product.id} className="itemRow">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="thumb" src={productImage(c.product)} alt="" />
              <span style={{ flex: 1 }}><strong>{lang === "zh" ? c.product.nameZh : c.product.name}</strong>
                <span className="muted"> · OE {c.product.oe} · {t.moq} {c.product.moq} · {price(c.product.priceUSD)}</span></span>
              <strong>{price(c.product.priceUSD * c.qty)}</strong>
              <input type="number" min={1} value={c.qty} aria-label="qty"
                onChange={(e) => setCart(cart.map((x) => x.product.id === c.product.id ? { ...x, qty: Math.max(1, +e.target.value || 1) } : x))} />
              <button className="btn ghost" onClick={() => setCart(cart.filter((x) => x.product.id !== c.product.id))}>{t.remove}</button>
            </div>))}
          {cart.length > 0 && (
            <p className="price" style={{ textAlign: "end" }}>{t.totalIndicative}: {price(cartTotalUSD)}</p>
          )}
          <form onSubmit={submit} style={{ marginTop: 16 }}>
            <div className="formGrid">
              <input required placeholder={t.yourName} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <input required type="email" placeholder={t.email} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              <input placeholder={t.country} value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
              <input placeholder={t.message} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
            </div>
            <div className="row gap" style={{ marginTop: 12 }}>
              <button className="btn" disabled={status === "sending" || cart.length === 0}>
                {status === "sending" ? t.submitting : t.submit}</button>
              <button type="button" className="btn ghost" disabled={orderStatus === "sending" || cart.length === 0}
                onClick={placeOrder}>
                {orderStatus === "sending" ? "…" : user
                  ? (lang === "zh" ? "直接下单" : "Place order")
                  : (lang === "zh" ? "登录后下单" : "Sign in to order")}</button>
            </div>
            {/* 询价联系区：两个 WhatsApp 并列，买家任选其一发送清单 */}
            <p className="muted" style={{ margin: "14px 0 8px" }}>{t.chooseWhatsApp}</p>
            <div className="row gap">
              {site.whatsapps.map((w) => w.number ? (
                <a key={w.display} className="btn ghost" style={{ textAlign: "center", textDecoration: "none" }}
                  target="_blank" rel="noreferrer"
                  href={whatsappLinkFor(w.number, `Hello, I want to ask about auto parts:\n${cartText}`)}>
                  {t.sendWhatsApp} · {pick(w.label, lang)} {w.display}</a>
              ) : (
                <span key={w.display} className="btn ghost waPending">
                  {pick(w.label, lang)} {w.display} · {t.whatsappPending}</span>
              ))}
            </div>
            {status === "ok" && <p className="success">{t.success}</p>}
            {/* 提交成功后：后端返回的双 WhatsApp 跳转按钮（未填号码不出现） */}
            {status === "ok" && waUrls.length > 0 && (
              <div className="row gap" style={{ marginTop: 10 }}>
                {waUrls.map((w) => (
                  <a key={w.url} className="btn" style={{ textAlign: "center", textDecoration: "none" }}
                    target="_blank" rel="noreferrer" href={w.url}>
                    WhatsApp · {pick(w.label, lang)} {w.display}</a>
                ))}
              </div>
            )}
            {status === "err" && <p className="error">Error — please check the form or use WhatsApp.</p>}
            {orderStatus === "ok" && (
              <p className="success">{lang === "zh" ? "下单成功，订单号" : "Order placed"}: {orderId}{" "}
                <a href="/account">{lang === "zh" ? "查看我的订单" : "View my orders"}</a>{" · "}
                <a href={`/api/orders/${orderId}/pdf`}>{lang === "zh" ? "下载订单PDF" : "Download PDF"}</a></p>
            )}
            {orderStatus === "err" && <p className="error">{lang === "zh" ? "下单失败，请重试或用 WhatsApp 询价。" : "Order failed — please retry or use WhatsApp."}</p>}
          </form>
        </section>

        <h2>{t.marketsTitle}</h2>
        <div className="catGrid">{site.markets.map((m) => (
          <div key={m.key} className="card cat" title={`${m.lang.toUpperCase()} · ${m.currency}`}
            onClick={() => { changeLang(m.lang); changeCurrency(m.currency); }}>
            <strong>{pick(m.name, lang)}</strong>
            <div className="muted">{m.currency}</div>
          </div>))}</div>

        <footer>
          <strong>{t.contact}</strong><br />
          {waContacts("Hello, I want to ask about auto parts")}
          <br />Email: <a href={`mailto:${site.email}`}>{site.email}</a>
          <br />{t.markets}
        </footer>
      </main>
      {/* AI 选品助手悬浮入口（WhatsApp 上方，互不错位） */}
      <AiAssistant t={t} lang={lang} currency={currency} addCart={addCart} inCart={inCart} />
      {/* 悬浮 WhatsApp：点击展开销售/售后两个选项 */}
      <div className="waWrap">
        {waOpen && (
          <div className="waMenu">
            <div className="waMenuTitle">{t.chooseWhatsApp}</div>
            {site.whatsapps.map((w) => w.number ? (
              <a key={w.display} className="waOption" target="_blank" rel="noreferrer"
                href={whatsappLinkFor(w.number, "Hello, I want to ask about auto parts")}>
                <strong>{pick(w.label, lang)}</strong><span>{w.display}</span></a>
            ) : (
              <span key={w.display} className="waOption waPending">
                <strong>{pick(w.label, lang)}</strong><span>{w.display} · {t.whatsappPending}</span></span>
            ))}
          </div>
        )}
        <button className="waFloat" aria-expanded={waOpen} onClick={() => setWaOpen(!waOpen)}>
          WhatsApp {waOpen ? "✕" : "▴"}</button>
      </div>
    </div>
  );
}

"use client";
// AI 选品助手：右下角悬浮入口（在 WhatsApp 按钮上方，互不错位）
// 买家用自然语言（中英文）描述车型/OE号/零件/预算 -> 调 /api/assistant 规则匹配推荐
import { useEffect, useRef, useState } from "react";
import { products, productImage, type Product } from "@/data/products";
import { formatPrice, type CurrencyCode } from "@/data/currencies";
import type { Dict, Lang } from "@/i18n";

interface Rec { id: string; name: string; nameZh: string; brand: string; oe: string; fitment: string; moq: string; priceUSD: number; image?: string; category?: Product["category"]; }
interface Msg { role: "user" | "bot"; text: string; recs?: Rec[]; }

export default function AiAssistant({ t, lang, currency, addCart, inCart }: {
  t: Dict; lang: Lang; currency: CurrencyCode;
  addCart: (p: Product) => void; inCart: (id: string) => boolean;
}) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open && msgs.length === 0) setMsgs([{ role: "bot", text: t.aiWelcome }]);
  }, [open, msgs.length, t.aiWelcome]);
  useEffect(() => { scrollRef.current?.scrollTo({ top: 99999, behavior: "smooth" }); }, [msgs, open]);

  async function send(text?: string) {
    const message = (text ?? input).trim();
    if (!message || busy) return;
    setInput(""); setBusy(true);
    setMsgs((m) => [...m, { role: "user", text: message }]);
    try {
      const res = await fetch("/api/assistant", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, lang, currency }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "failed");
      setMsgs((m) => [...m, { role: "bot", text: data.reply, recs: data.recommendations }]);
    } catch {
      setMsgs((m) => [...m, { role: "bot", text: lang === "zh" ? "助手暂时连不上，请用 WhatsApp 联系我们。" : "Assistant unavailable — please reach us on WhatsApp." }]);
    } finally { setBusy(false); }
  }

  const quick = lang === "zh"
    ? ["丰田海拉克斯刹车片", "本田思域机油滤清器", "宝马X5水泵"]
    : ["Toyota Hilux brake pad", "Honda Civic oil filter", "BMW X5 water pump"];

  return (
    <div className="aiWrap">
      {open && (
        <div className="aiPanel" role="dialog" aria-label={t.aiAssistant}>
          <div className="aiHead">
            <strong>🤖 {t.aiAssistant}</strong>
            <button className="aiClose" aria-label="Close" onClick={() => setOpen(false)}>✕</button>
          </div>
          <p className="muted aiHint">{t.aiHint}</p>
          <div className="aiMsgs" ref={scrollRef}>
            {msgs.map((m, i) => (
              <div key={i} className={`aiMsg ${m.role}`}>
                <div>{m.text}</div>
                {m.recs?.map((r) => {
                  const p: Product = products.find((x) => x.id === r.id) ?? {
                    id: r.id, name: r.name, nameZh: r.nameZh, category: "Braking", brand: r.brand,
                    oe: r.oe, fitment: r.fitment, year: "", make: r.brand, model: "",
                    moq: r.moq, priceUSD: r.priceUSD, image: r.image,
                  };
                  return (
                    <div key={r.id} className="aiRec">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img className="aiRecImg" src={productImage({ image: r.image ?? p.image, category: r.category ?? p.category })} alt="" />
                      <strong>{lang === "zh" ? r.nameZh : r.name}</strong>
                      <span className="muted"> · {r.brand}</span>
                      <div className="muted">OE {r.oe} · {t.fitment}: {r.fitment}</div>
                      <div className="row" style={{ justifyContent: "space-between" }}>
                        <span className="price">{formatPrice(r.priceUSD, currency, lang)}
                          <span className="muted"> · {t.indicativePrice}</span></span>
                        {<button className="btn aiAdd" disabled={inCart(p.id)} onClick={() => addCart(p)}>
                          {inCart(p.id) ? t.added : t.addInquiry}</button>}
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
            {busy && <div className="aiMsg bot">…</div>}
          </div>
          <div className="aiQuick">
            {quick.map((q) => <button key={q} onClick={() => send(q)}>{q}</button>)}
          </div>
          <form className="aiForm" onSubmit={(e) => { e.preventDefault(); send(); }}>
            <input value={input} placeholder={t.aiPlaceholder} aria-label={t.aiAssistant}
              onChange={(e) => setInput(e.target.value)} />
            <button className="btn" disabled={busy || !input.trim()}>{t.aiSend}</button>
          </form>
        </div>
      )}
      <button className="aiFloat" aria-expanded={open} onClick={() => setOpen(!open)}>
        🤖 {t.aiAssistant}</button>
    </div>
  );
}

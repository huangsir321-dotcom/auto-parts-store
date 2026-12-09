// 订单 PDF 生成：手写最小 PDF（无第三方依赖），英文标签避免中文字体乱码
import type { Order } from "./store";
import { site } from "@/data/site";

const esc = (s: string) =>
  s.replace(/[^\x20-\x7E]/g, "?").replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
const money = (n: number) => `$${n.toFixed(2)}`;

export function orderPdf(order: Order): Buffer {
  const lines: { text: string; size: number; bold?: boolean; gap?: number }[] = [
    { text: site.brand, size: 20, bold: true, gap: 26 },
    { text: "ORDER / PROFORMA INVOICE", size: 14, bold: true, gap: 22 },
    { text: `Order No.: ${order.id}`, size: 11 },
    { text: `Date: ${order.createdAt.slice(0, 19).replace("T", " ")} UTC`, size: 11 },
    { text: `Status: ${order.status}`, size: 11, gap: 20 },
    { text: "Customer", size: 12, bold: true },
    { text: `Name: ${order.customerName}`, size: 11 },
    { text: `Email: ${order.customerEmail}`, size: 11 },
    { text: `Country: ${order.country || "-"}`, size: 11, gap: 20 },
    { text: "Items", size: 12, bold: true, gap: 18 },
  ];
  order.items.forEach((i, idx) => {
    lines.push({ text: `${idx + 1}. ${i.name}`, size: 11, bold: true });
    lines.push({ text: `    Brand: ${i.brand}   OE: ${i.oe}`, size: 10 });
    lines.push({
      text: `    Qty: ${i.qty}   Unit price: ${money(i.unitPriceUSD)}   Subtotal: ${money(i.qty * i.unitPriceUSD)}`,
      size: 10, gap: 17,
    });
  });
  lines.push({ text: `TOTAL (USD, indicative): ${money(order.totalUSD)}`, size: 13, bold: true, gap: 24 });
  if (order.currency && order.currency !== "USD")
    lines.push({ text: `Customer display currency: ${order.currency} (converted at indicative rate)`, size: 10, gap: 18 });
  if (order.message) lines.push({ text: `Note: ${order.message}`, size: 10, gap: 18 });
  lines.push({ text: "Contact", size: 12, bold: true });
  site.whatsapps.forEach((w) => lines.push({ text: `WhatsApp: ${w.display}`, size: 11 }));
  lines.push({ text: `Email: ${site.email}`, size: 11, gap: 20 });
  lines.push({ text: "Prices are indicative sample prices; final quote, freight and payment terms to be confirmed by inquiry.", size: 9 });

  // 分页：每页从 y=800 开始
  const pages: string[] = [];
  let content = "", y = 800;
  for (const line of lines) {
    const gap = line.gap ?? 15;
    if (y - gap < 50) { pages.push(content); content = ""; y = 800; }
    y -= gap;
    content += `BT /${line.bold ? "F2" : "F1"} ${line.size} Tf 50 ${y} Td (${esc(line.text)}) Tj ET\n`;
  }
  pages.push(content);

  // 组装 PDF 对象：1=Catalog 2=Pages 3/4=字体，其后每页 Page+Contents
  const objects: string[] = [];
  const pageIds = pages.map((_, i) => 5 + i * 2);
  objects[1] = "<< /Type /Catalog /Pages 2 0 R >>";
  objects[2] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pages.length} >>`;
  objects[3] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>";
  objects[4] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>";
  pages.forEach((c, i) => {
    objects[pageIds[i]] =
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents ${pageIds[i] + 1} 0 R ` +
      `/Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> >>`;
    objects[pageIds[i] + 1] = `<< /Length ${Buffer.byteLength(c)} >>\nstream\n${c}endstream`;
  });

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];
  for (let id = 1; id < objects.length; id++) {
    offsets[id] = Buffer.byteLength(pdf);
    pdf += `${id} 0 obj\n${objects[id]}\nendobj\n`;
  }
  const xrefPos = Buffer.byteLength(pdf);
  pdf += `xref\n0 ${objects.length}\n0000000000 65535 f \n`;
  for (let id = 1; id < objects.length; id++)
    pdf += `${String(offsets[id]).padStart(10, "0")} 00000 n \n`;
  pdf += `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`;
  return Buffer.from(pdf, "utf8");
}

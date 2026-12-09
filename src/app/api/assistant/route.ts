// AI 选品助手 API：POST /api/assistant
// 当前为规则匹配引擎：解析买家输入的车型 / 品牌 / OE 号 / 品类 / 年款 / 预算，
// 在站内产品数据（src/data/products.ts）里打分推荐。
// 后续接真实大模型：在 .env.local 配置 OPENAI_API_KEY（或其它模型 API Key），
// 把下面 matchProducts 的结果作为上下文喂给模型生成回复即可；未配置时自动用规则引擎。
import { NextRequest, NextResponse } from "next/server";
import type { Product } from "@/data/products";
import { publishedProducts } from "@/lib/store";
import { site } from "@/data/site";

// 汽车品牌别名（英文 / 中文 / 常见简称）
const brandAliases: Record<string, string[]> = {
  Toyota: ["toyota", "丰田"],
  Honda: ["honda", "本田"],
  Nissan: ["nissan", "日产", "尼桑"],
  Mitsubishi: ["mitsubishi", "三菱"],
  Isuzu: ["isuzu", "五十铃"],
  Ford: ["ford", "福特"],
  Hyundai: ["hyundai", "现代"],
  Kia: ["kia", "起亚"],
  Volkswagen: ["volkswagen", "vw", "大众"],
  BMW: ["bmw", "宝马"],
  "Mercedes-Benz": ["mercedes", "benz", "奔驰", "梅赛德斯"],
  Suzuki: ["suzuki", "铃木"],
};

// 车型中文别名（英文名直接用产品数据里的 model 匹配）
const modelAliases: Record<string, string[]> = {
  Hilux: ["海拉克斯", "海力士"],
  Civic: ["思域"],
  Navara: ["纳瓦拉"],
  Ranger: ["撼路者"],
  Corolla: ["卡罗拉"],
  Pajero: ["帕杰罗"],
  Tucson: ["途胜"],
  Golf: ["高尔夫"],
  "CR-V": ["crv", "cr-v"],
  "X-Trail": ["奇骏", "xtrail", "x-trail"],
  "D-Max": ["dmax", "d-max"],
  Camry: ["凯美瑞"],
  Swift: ["雨燕"],
  Innova: ["英诺华"],
  Sorento: ["索兰托"],
  Fortuner: ["奔跑者"],
};

// 零件 / 品类关键词（中英文）-> 匹配产品英文名或中文名包含的词
const partKeywords: { keys: string[]; match: string[] }[] = [
  { keys: ["brake pad", "刹车片", "制动片"], match: ["brake pad", "刹车片"] },
  { keys: ["brake disc", "brake rotor", "刹车盘", "制动盘"], match: ["brake disc", "刹车盘"] },
  { keys: ["caliper", "卡钳"], match: ["caliper", "卡钳"] },
  { keys: ["brake", "刹车", "制动"], match: ["brake", "刹车", "制动"] },
  { keys: ["oil filter", "机油滤", "机滤"], match: ["oil filter", "机油滤"] },
  { keys: ["air filter", "空气滤", "空滤"], match: ["air filter", "空气滤"] },
  { keys: ["fuel filter", "燃油滤", "柴油滤"], match: ["fuel filter", "燃油滤"] },
  { keys: ["cabin filter", "空调滤"], match: ["cabin", "空调滤"] },
  { keys: ["filter", "滤清器", "滤芯"], match: ["filter", "滤"] },
  { keys: ["spark plug", "火花塞"], match: ["spark plug", "火花塞"] },
  { keys: ["timing belt", "正时皮带"], match: ["timing belt", "正时皮带"] },
  { keys: ["ignition coil", "点火线圈"], match: ["ignition coil", "点火线圈"] },
  { keys: ["fuel pump", "燃油泵", "汽油泵"], match: ["fuel pump", "燃油泵"] },
  { keys: ["shock", "减震", "避震"], match: ["shock", "减震"] },
  { keys: ["control arm", "控制臂", "摆臂"], match: ["control arm", "控制臂"] },
  { keys: ["stabilizer", "平衡杆", "稳定杆"], match: ["stabilizer", "平衡杆"] },
  { keys: ["leaf spring", "钢板弹簧", "板簧"], match: ["leaf spring", "钢板弹簧"] },
  { keys: ["alternator", "发电机"], match: ["alternator", "发电机"] },
  { keys: ["starter", "起动机", "启动机"], match: ["starter", "起动机"] },
  { keys: ["abs sensor", "轮速传感器", "abs传感器"], match: ["abs", "轮速传感器"] },
  { keys: ["radiator", "水箱", "散热器"], match: ["radiator", "水箱", "散热器"] },
  { keys: ["thermostat", "节温器"], match: ["thermostat", "节温器"] },
  { keys: ["water pump", "水泵"], match: ["water pump", "水泵"] },
  { keys: ["engine", "发动机"], match: ["engine"] },
  { keys: ["suspension", "悬挂", "底盘"], match: ["suspension"] },
  { keys: ["electrical", "电气", "电器"], match: ["electrical"] },
  { keys: ["cooling", "冷却"], match: ["cooling"] },
];

function parseBudget(text: string): number | null {
  // 识别预算：$20 / 20 usd / 预算20美元 / under 20 / 低于20
  const m =
    text.match(/\$\s*(\d+(?:\.\d+)?)/) ||
    text.match(/(\d+(?:\.\d+)?)\s*(?:usd|dollars?|美元|美金)/i) ||
    text.match(/(?:budget|under|below|预算|低于|不超过)\s*[:：]?\s*\$?\s*(\d+(?:\.\d+)?)/i);
  return m ? parseFloat(m[1]) : null;
}

function scoreProduct(p: Product, text: string, budget: number | null): number {
  let score = 0;
  const lower = text.toLowerCase();
  // OE 号匹配（去掉横线/空格后比对，容忍买家写法差异）
  const oeNorm = p.oe.toLowerCase().replace(/[^a-z0-9]/g, "");
  const textNorm = lower.replace(/[^a-z0-9]/g, "");
  if (oeNorm.length >= 5 && textNorm.includes(oeNorm)) score += 100;
  else if (oeNorm.length >= 5 && textNorm.includes(oeNorm.slice(0, 6))) score += 40;
  // 品牌
  const aliases = brandAliases[p.brand] ?? [p.brand.toLowerCase()];
  if (aliases.some((a) => lower.includes(a))) score += 30;
  // 车型
  const modelKeys = [p.model.toLowerCase(), ...(modelAliases[p.model] ?? [])];
  if (modelKeys.some((k) => lower.includes(k.toLowerCase()))) score += 40;
  // 零件 / 品类关键词
  for (const pk of partKeywords) {
    if (pk.keys.some((k) => lower.includes(k))) {
      const hit = pk.match.some(
        (m) => p.name.toLowerCase().includes(m) || p.nameZh.includes(m) || p.category.toLowerCase() === m
      );
      if (hit) { score += 50; break; }
    }
  }
  // 年款落在适配年份区间内
  const years = text.match(/20\d{2}/g)?.map(Number) ?? [];
  const range = p.fitment.match(/(\d{4})\s*-\s*(\d{4})/);
  if (range && years.some((y) => y >= +range[1] && y <= +range[2])) score += 20;
  // 预算内加分，超预算扣分（不直接过滤，方便买家对比）
  if (budget !== null) score += p.priceUSD <= budget ? 15 : -25;
  return score;
}

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }
  const message = String(body.message ?? "").trim();
  const lang = String(body.lang ?? "en");
  if (!message) return NextResponse.json({ ok: false, error: "Message is required" }, { status: 400 });

  const zh = lang === "zh" || /[\u4e00-\u9fff]/.test(message);
  const budget = parseBudget(message);
  const scored = (await publishedProducts())
    .map((p) => ({ p, score: scoreProduct(p, message, budget) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);
  const recommendations = scored.map(({ p, score }) => ({
    id: p.id, name: p.name, nameZh: p.nameZh, category: p.category, brand: p.brand,
    oe: p.oe, fitment: p.fitment, moq: p.moq, priceUSD: p.priceUSD, image: p.image ?? "", score,
  }));

  const wa = site.whatsapps.map((w) => w.display).join(" / ");
  const reply = recommendations.length
    ? zh
      ? `为你找到 ${recommendations.length} 款可能适配的产品（示例指示价，最终报价以询价为准）。点「加入询价」即可加入清单，或发 WhatsApp ${wa} 确认适配。`
      : `I found ${recommendations.length} matching part(s) (sample indicative prices — final quote on inquiry). Tap "Add to inquiry", or confirm fitment on WhatsApp ${wa}.`
    : zh
      ? `站内示例产品里没找到匹配的。把车型年款或 OE 号发到 WhatsApp ${wa}，我们帮你查；也可以换个说法再试，比如「丰田海拉克斯刹车片」。`
      : `No match in our sample catalog. Send your vehicle year/model or OE number on WhatsApp ${wa} and we'll check — or try e.g. "Toyota Hilux brake pad".`;

  return NextResponse.json({
    ok: true,
    engine: "rules", // 规则引擎；配置 OPENAI_API_KEY 后可在此切换为大模型回复
    llmConfigured: Boolean(process.env.OPENAI_API_KEY),
    reply,
    recommendations,
  });
}

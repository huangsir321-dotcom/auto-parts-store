// 多货币配置：12 种常用货币
// ⚠️ 汇率是静态参考值（以 USD 为基准，2026-12 前后约数），只用于页面指示价换算；
// 上线后可接实时汇率 API（如 exchangerate.host / open.er-api.com）定期更新此表，
// 或在服务端定时拉取。产品价格为 sample 指示价，最终报价以询价为准。
import type { Lang } from "@/i18n";

export type CurrencyCode =
  | "USD" | "EUR" | "GBP" | "JPY" | "CNY" | "AED"
  | "SAR" | "AUD" | "CAD" | "SGD" | "THB" | "IDR";

export interface Currency {
  code: CurrencyCode;
  symbol: string;
  // 1 USD = rate 单位该货币（静态参考汇率，上线后接实时 API 更新）
  rate: number;
  // 显示小数位：JPY / IDR 等大面额货币不显示小数
  decimals: number;
}

export const currencies: Currency[] = [
  { code: "USD", symbol: "$", rate: 1, decimals: 2 },
  { code: "EUR", symbol: "€", rate: 0.92, decimals: 2 },
  { code: "GBP", symbol: "£", rate: 0.79, decimals: 2 },
  { code: "JPY", symbol: "¥", rate: 155, decimals: 0 },
  { code: "CNY", symbol: "¥", rate: 7.25, decimals: 2 },
  { code: "AED", symbol: "د.إ", rate: 3.67, decimals: 2 },
  { code: "SAR", symbol: "ر.س", rate: 3.75, decimals: 2 },
  { code: "AUD", symbol: "A$", rate: 1.52, decimals: 2 },
  { code: "CAD", symbol: "C$", rate: 1.36, decimals: 2 },
  { code: "SGD", symbol: "S$", rate: 1.34, decimals: 2 },
  { code: "THB", symbol: "฿", rate: 36.5, decimals: 0 },
  { code: "IDR", symbol: "Rp", rate: 16200, decimals: 0 },
];

export const getCurrency = (code: CurrencyCode): Currency =>
  currencies.find((c) => c.code === code) ?? currencies[0];

// 语言 -> Intl 区域设置，用于数字/货币本地化格式
const localeOf: Record<Lang, string> = {
  en: "en-US", zh: "zh-CN", ja: "ja-JP", es: "es-ES", ar: "ar-AE",
  fr: "fr-FR", de: "de-DE", pt: "pt-PT", ru: "ru-RU", th: "th-TH",
  id: "id-ID", vi: "vi-VN",
};

// 把 USD 基准价换算并格式化为所选货币，如 formatPrice(12.5, "JPY", "ja") -> "¥1,938"
export function formatPrice(priceUSD: number, code: CurrencyCode, lang: Lang): string {
  const cur = getCurrency(code);
  const value = priceUSD * cur.rate;
  try {
    return new Intl.NumberFormat(localeOf[lang], {
      style: "currency",
      currency: code,
      minimumFractionDigits: cur.decimals,
      maximumFractionDigits: cur.decimals,
    }).format(value);
  } catch {
    // 极少数环境 Intl 数据不全时兜底
    return `${cur.symbol}${value.toFixed(cur.decimals)}`;
  }
}

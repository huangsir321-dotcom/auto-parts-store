// 站点基础配置：改品牌名、联系方式、市场只改这里
import type { Lang, Localized } from "@/i18n";
import type { CurrencyCode } from "./currencies";

export interface WhatsAppContact {
  // 12 种语言的显示名称：销售咨询 / 售后支持等（缺失语言自动回退英文）
  label: Localized;
  // WhatsApp 号码：带国家区号的纯数字，不要写 + 号、空格或横线
  // 例：中国号码 17376327455 写成 "8617376327455"
  number: string;
  display: string;
}

// 服务市场：点击市场卡片可联动切换语言 + 货币（见 page.tsx）
export interface Market {
  key: string;
  name: Localized;
  lang: Lang;
  currency: CurrencyCode;
}

export const site = {
  brand: "APEX AUTO PARTS", // TODO: 换成你的品牌名
  brandZh: "汽配外贸独立站",
  // 双 WhatsApp 配置：第一个销售咨询，第二个售后支持
  whatsapps: [
    {
      label: {
        en: "Sales", zh: "销售咨询", ja: "営業", es: "Ventas", ar: "المبيعات",
        fr: "Ventes", de: "Vertrieb", pt: "Vendas", ru: "Продажи",
        th: "ฝ่ายขาย", id: "Penjualan", vi: "Bán hàng",
      },
      number: "8617376327455",
      display: "+86 173 7632 7455",
    },
    {
      label: {
        en: "Support", zh: "售后支持", ja: "サポート", es: "Soporte", ar: "الدعم",
        fr: "Assistance", de: "Support", pt: "Suporte", ru: "Поддержка",
        th: "ฝ่ายสนับสนุน", id: "Dukungan", vi: "Hỗ trợ",
      },
      number: "8619857119953",
      display: "+86 198 5711 9953",
    },
  ] as WhatsAppContact[],
  email: "huangsir321@gmail.com",
  markets: [
    {
      key: "europe", lang: "en", currency: "EUR",
      name: { en: "Europe", zh: "欧洲", ja: "欧州", es: "Europa", ar: "أوروبا", fr: "Europe", de: "Europa", pt: "Europa", ru: "Европа", th: "ยุโรป", id: "Eropa", vi: "Châu Âu" },
    },
    {
      key: "usa", lang: "en", currency: "USD",
      name: { en: "USA", zh: "美国", ja: "米国", es: "EE. UU.", ar: "أمريكا", fr: "États-Unis", de: "USA", pt: "EUA", ru: "США", th: "สหรัฐฯ", id: "AS", vi: "Mỹ" },
    },
    {
      key: "japan", lang: "ja", currency: "JPY",
      name: { en: "Japan", zh: "日本", ja: "日本", es: "Japón", ar: "اليابان", fr: "Japon", de: "Japan", pt: "Japão", ru: "Япония", th: "ญี่ปุ่น", id: "Jepang", vi: "Nhật Bản" },
    },
    {
      key: "sea", lang: "en", currency: "SGD",
      name: { en: "Southeast Asia", zh: "东南亚", ja: "東南アジア", es: "Sudeste Asiático", ar: "جنوب شرق آسيا", fr: "Asie du Sud-Est", de: "Südostasien", pt: "Sudeste Asiático", ru: "Юго-Восточная Азия", th: "เอเชียตะวันออกเฉียงใต้", id: "Asia Tenggara", vi: "Đông Nam Á" },
    },
    {
      key: "middle-east", lang: "ar", currency: "AED",
      name: { en: "Middle East", zh: "中东", ja: "中東", es: "Medio Oriente", ar: "الشرق الأوسط", fr: "Moyen-Orient", de: "Nahost", pt: "Oriente Médio", ru: "Ближний Восток", th: "ตะวันออกกลาง", id: "Timur Tengah", vi: "Trung Đông" },
    },
  ] as Market[],
};

// 已填写号码的 WhatsApp（未填的占位不生成链接）
export const activeWhatsapps = site.whatsapps.filter((w) => w.number.trim() !== "");

// 给单个号码生成 wa.me 跳转链接（带预填文案）
export const whatsappLinkFor = (number: string, text: string) =>
  `https://wa.me/${number}?text=${encodeURIComponent(text)}`;

// 给所有已填号码生成链接数组，供页脚/询价区/悬浮按钮/后端 API 共用
export const whatsappLinks = (text: string) =>
  activeWhatsapps.map((w) => ({
    label: w.label,
    display: w.display,
    url: whatsappLinkFor(w.number, text),
  }));

// 兼容旧调用：默认用第一个已填号码
export const whatsappLink = (text: string) =>
  activeWhatsapps[0] ? whatsappLinkFor(activeWhatsapps[0].number, text) : "#";

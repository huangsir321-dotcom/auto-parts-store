// 产品数据区：上真实产品时替换这里（当前均为 sample 示例）
// priceUSD 为示例指示价（美元基准），页面按所选货币用静态参考汇率换算显示，最终报价以询价为准
import type { Localized } from "@/i18n";
export type Category = "Braking" | "Engine" | "Suspension" | "Filters" | "Electrical" | "Cooling";
export interface Product {
  id: string; name: string; nameZh: string; category: Category;
  // brand = 适配汽车品牌（与 make 相同，首页品牌筛选条用）
  brand: string;
  oe: string; fitment: string; year: string; make: string; model: string;
  moq: string; priceUSD: number; sample?: boolean;
  // 产品图片 URL：种子产品为 /products/<id>.svg 示意图；后台上传为 /uploads/...，也可填外部 https 图片地址
  image?: string;
  // 上架状态：后台上架管理控制，false 时前台不显示（种子产品默认 true）
  published?: boolean;
}
// 品类名 12 种语言
export const categories: { key: Category; icon: string; name: Localized }[] = [
  { key: "Braking", icon: "◉", name: { en: "Braking", zh: "制动系统", ja: "ブレーキ", es: "Frenos", ar: "الفرامل", fr: "Freinage", de: "Bremsen", pt: "Freios", ru: "Тормозная система", th: "ระบบเบรก", id: "Pengereman", vi: "Hệ thống phanh" } },
  { key: "Engine", icon: "⚙", name: { en: "Engine", zh: "发动机", ja: "エンジン", es: "Motor", ar: "المحرك", fr: "Moteur", de: "Motor", pt: "Motor", ru: "Двигатель", th: "เครื่องยนต์", id: "Mesin", vi: "Động cơ" } },
  { key: "Suspension", icon: "≋", name: { en: "Suspension", zh: "悬挂系统", ja: "サスペンション", es: "Suspensión", ar: "التعليق", fr: "Suspension", de: "Fahrwerk", pt: "Suspensão", ru: "Подвеска", th: "ระบบกันสะเทือน", id: "Suspensi", vi: "Hệ thống treo" } },
  { key: "Filters", icon: "▦", name: { en: "Filters", zh: "滤清器", ja: "フィルター", es: "Filtros", ar: "الفلاتر", fr: "Filtres", de: "Filter", pt: "Filtros", ru: "Фильтры", th: "ไส้กรอง", id: "Filter", vi: "Lọc" } },
  { key: "Electrical", icon: "ϟ", name: { en: "Electrical", zh: "电气系统", ja: "電装品", es: "Eléctrico", ar: "الكهرباء", fr: "Électrique", de: "Elektrik", pt: "Elétrica", ru: "Электрика", th: "ระบบไฟฟ้า", id: "Kelistrikan", vi: "Hệ thống điện" } },
  { key: "Cooling", icon: "❄", name: { en: "Cooling", zh: "冷却系统", ja: "冷却系", es: "Refrigeración", ar: "التبريد", fr: "Refroidissement", de: "Kühlung", pt: "Arrefecimento", ru: "Охлаждение", th: "ระบบระบายความร้อน", id: "Pendinginan", vi: "Hệ thống làm mát" } },
];
// 36 款示例产品：6 大品类各 6 款，覆盖 12 个适配汽车品牌，每款带 /products/<id>.svg 示意图（sample，上真实产品时替换）
export const products: Product[] = [
  { id: "bp-001", image: "/products/bp-001.svg", name: "Ceramic Brake Pad Set", nameZh: "陶瓷刹车片套装", category: "Braking", brand: "Toyota", oe: "04465-0K340", fitment: "Toyota Hilux 2016-2023", year: "2020", make: "Toyota", model: "Hilux", moq: "100 sets", priceUSD: 12.5, sample: true },
  { id: "bp-009", image: "/products/bp-009.svg", name: "Ceramic Brake Pad Set", nameZh: "陶瓷刹车片套装", category: "Braking", brand: "Honda", oe: "45022-TBA-A00", fitment: "Honda Civic 2016-2021", year: "2019", make: "Honda", model: "Civic", moq: "100 sets", priceUSD: 11.8, sample: true },
  { id: "bd-010", image: "/products/bd-010.svg", name: "Vented Brake Disc", nameZh: "通风刹车盘", category: "Braking", brand: "Nissan", oe: "40206-4JA0A", fitment: "Nissan Navara 2015-2023", year: "2020", make: "Nissan", model: "Navara", moq: "50 pcs", priceUSD: 21.5, sample: true },
  { id: "bc-011", image: "/products/bc-011.svg", name: "Front Brake Caliper", nameZh: "前刹车卡钳", category: "Braking", brand: "Ford", oe: "AB31-2B294-AA", fitment: "Ford Ranger 2012-2022", year: "2018", make: "Ford", model: "Ranger", moq: "30 pcs", priceUSD: 38.0, sample: true },
  { id: "sp-005", image: "/products/sp-005.svg", name: "Iridium Spark Plug", nameZh: "铱金火花塞", category: "Engine", brand: "Toyota", oe: "90919-01253", fitment: "Toyota Corolla 2014-2019", year: "2017", make: "Toyota", model: "Corolla", moq: "1000 pcs", priceUSD: 3.9, sample: true },
  { id: "tb-012", image: "/products/tb-012.svg", name: "Timing Belt Kit", nameZh: "正时皮带套装", category: "Engine", brand: "Mitsubishi", oe: "MD326059", fitment: "Mitsubishi Pajero 2000-2021", year: "2015", make: "Mitsubishi", model: "Pajero", moq: "100 sets", priceUSD: 29.9, sample: true },
  { id: "ic-013", image: "/products/ic-013.svg", name: "Ignition Coil", nameZh: "点火线圈", category: "Engine", brand: "Hyundai", oe: "27301-2E000", fitment: "Hyundai Tucson 2015-2021", year: "2018", make: "Hyundai", model: "Tucson", moq: "200 pcs", priceUSD: 14.2, sample: true },
  { id: "fp-014", image: "/products/fp-014.svg", name: "Fuel Pump Module", nameZh: "燃油泵总成", category: "Engine", brand: "Volkswagen", oe: "5Q0919051", fitment: "Volkswagen Golf 2013-2020", year: "2017", make: "Volkswagen", model: "Golf", moq: "50 pcs", priceUSD: 42.0, sample: true },
  { id: "sa-006", image: "/products/sa-006.svg", name: "Front Shock Absorber", nameZh: "前减震器", category: "Suspension", brand: "Toyota", oe: "48510-09K90", fitment: "Toyota Hilux 2015-2023", year: "2020", make: "Toyota", model: "Hilux", moq: "50 pcs", priceUSD: 24.5, sample: true },
  { id: "ca-015", image: "/products/ca-015.svg", name: "Front Lower Control Arm", nameZh: "前下控制臂", category: "Suspension", brand: "Honda", oe: "51350-TLA-A03", fitment: "Honda CR-V 2017-2022", year: "2020", make: "Honda", model: "CR-V", moq: "50 pcs", priceUSD: 27.8, sample: true },
  { id: "sl-016", image: "/products/sl-016.svg", name: "Stabilizer Link", nameZh: "平衡杆连杆", category: "Suspension", brand: "Nissan", oe: "54618-JD00A", fitment: "Nissan X-Trail 2007-2014", year: "2012", make: "Nissan", model: "X-Trail", moq: "300 pcs", priceUSD: 6.4, sample: true },
  { id: "ls-017", image: "/products/ls-017.svg", name: "Rear Leaf Spring", nameZh: "后钢板弹簧", category: "Suspension", brand: "Isuzu", oe: "8-97365058-0", fitment: "Isuzu D-Max 2012-2020", year: "2017", make: "Isuzu", model: "D-Max", moq: "20 pcs", priceUSD: 56.0, sample: true },
  { id: "of-003", image: "/products/of-003.svg", name: "Oil Filter", nameZh: "机油滤清器", category: "Filters", brand: "Honda", oe: "15400-RTA-004", fitment: "Honda Civic 2016-2021", year: "2018", make: "Honda", model: "Civic", moq: "500 pcs", priceUSD: 2.8, sample: true },
  { id: "af-004", image: "/products/af-004.svg", name: "Engine Air Filter", nameZh: "空气滤清器", category: "Filters", brand: "Toyota", oe: "17801-0H050", fitment: "Toyota Camry 2018-2024", year: "2021", make: "Toyota", model: "Camry", moq: "300 pcs", priceUSD: 4.6, sample: true },
  { id: "ff-018", image: "/products/ff-018.svg", name: "Fuel Filter", nameZh: "燃油滤清器", category: "Filters", brand: "Isuzu", oe: "8-98165071-0", fitment: "Isuzu D-Max 2012-2020", year: "2017", make: "Isuzu", model: "D-Max", moq: "300 pcs", priceUSD: 5.9, sample: true },
  { id: "cf-019", image: "/products/cf-019.svg", name: "Cabin Air Filter", nameZh: "空调滤清器", category: "Filters", brand: "Suzuki", oe: "95860-62J00", fitment: "Suzuki Swift 2010-2017", year: "2015", make: "Suzuki", model: "Swift", moq: "500 pcs", priceUSD: 3.2, sample: true },
  { id: "al-007", image: "/products/al-007.svg", name: "Alternator 12V 130A", nameZh: "发电机 12V 130A", category: "Electrical", brand: "Toyota", oe: "27060-0L200", fitment: "Toyota Innova 2016-2022", year: "2019", make: "Toyota", model: "Innova", moq: "20 pcs", priceUSD: 68.0, sample: true },
  { id: "st-020", image: "/products/st-020.svg", name: "Starter Motor", nameZh: "起动机", category: "Electrical", brand: "BMW", oe: "12412354701", fitment: "BMW 3 Series 2012-2019", year: "2016", make: "BMW", model: "3 Series", moq: "20 pcs", priceUSD: 74.0, sample: true },
  { id: "al-021", image: "/products/al-021.svg", name: "Alternator 14V 150A", nameZh: "发电机 14V 150A", category: "Electrical", brand: "Mercedes-Benz", oe: "A0009067900", fitment: "Mercedes-Benz C-Class 2014-2021", year: "2018", make: "Mercedes-Benz", model: "C-Class", moq: "20 pcs", priceUSD: 92.0, sample: true },
  { id: "as-022", image: "/products/as-022.svg", name: "ABS Wheel Speed Sensor", nameZh: "ABS 轮速传感器", category: "Electrical", brand: "Kia", oe: "95671-2S300", fitment: "Kia Sorento 2015-2020", year: "2018", make: "Kia", model: "Sorento", moq: "200 pcs", priceUSD: 9.6, sample: true },
  { id: "rd-008", image: "/products/rd-008.svg", name: "Aluminum Radiator", nameZh: "铝制水箱散热器", category: "Cooling", brand: "Toyota", oe: "16400-0L180", fitment: "Toyota Hilux / Fortuner 2015-2023", year: "2020", make: "Toyota", model: "Hilux", moq: "30 pcs", priceUSD: 52.0, sample: true },
  { id: "th-023", image: "/products/th-023.svg", name: "Thermostat Housing", nameZh: "节温器座总成", category: "Cooling", brand: "Volkswagen", oe: "04E121600", fitment: "Volkswagen Golf 2013-2020", year: "2017", make: "Volkswagen", model: "Golf", moq: "100 pcs", priceUSD: 16.5, sample: true },
  { id: "wp-024", image: "/products/wp-024.svg", name: "Electric Water Pump", nameZh: "电子水泵", category: "Cooling", brand: "BMW", oe: "11517586925", fitment: "BMW X5 2007-2013", year: "2011", make: "BMW", model: "X5", moq: "30 pcs", priceUSD: 58.0, sample: true },
  { id: "rd-025", image: "/products/rd-025.svg", name: "Aluminum Radiator", nameZh: "铝制水箱散热器", category: "Cooling", brand: "Mercedes-Benz", oe: "A2125003203", fitment: "Mercedes-Benz E-Class 2009-2016", year: "2014", make: "Mercedes-Benz", model: "E-Class", moq: "20 pcs", priceUSD: 79.0, sample: true },
  { id: "bs-026", image: "/products/bs-026.svg", name: "Rear Brake Shoe Set", nameZh: "后刹车蹄套装", category: "Braking", brand: "Suzuki", oe: "53200-62J00", fitment: "Suzuki Swift 2010-2017", year: "2015", make: "Suzuki", model: "Swift", moq: "100 sets", priceUSD: 9.8, sample: true },
  { id: "bd-027", image: "/products/bd-027.svg", name: "Rear Brake Disc", nameZh: "后刹车盘", category: "Braking", brand: "Hyundai", oe: "58411-2S300", fitment: "Hyundai Tucson 2015-2021", year: "2018", make: "Hyundai", model: "Tucson", moq: "50 pcs", priceUSD: 18.6, sample: true },
  { id: "hg-028", image: "/products/hg-028.svg", name: "Cylinder Head Gasket", nameZh: "气缸盖垫片", category: "Engine", brand: "Nissan", oe: "11044-EB300", fitment: "Nissan Navara 2005-2015", year: "2012", make: "Nissan", model: "Navara", moq: "200 pcs", priceUSD: 13.5, sample: true },
  { id: "sb-029", image: "/products/sb-029.svg", name: "Serpentine Belt", nameZh: "附件传动皮带", category: "Engine", brand: "Ford", oe: "AB39-6C301-AB", fitment: "Ford Ranger 2012-2022", year: "2018", make: "Ford", model: "Ranger", moq: "300 pcs", priceUSD: 7.9, sample: true },
  { id: "bj-030", image: "/products/bj-030.svg", name: "Front Lower Ball Joint", nameZh: "前下球头", category: "Suspension", brand: "Mitsubishi", oe: "4013A314", fitment: "Mitsubishi Pajero 2007-2021", year: "2015", make: "Mitsubishi", model: "Pajero", moq: "200 pcs", priceUSD: 11.4, sample: true },
  { id: "wh-031", image: "/products/wh-031.svg", name: "Wheel Hub Bearing", nameZh: "轮毂轴承单元", category: "Suspension", brand: "Kia", oe: "51750-2S000", fitment: "Kia Sorento 2015-2020", year: "2018", make: "Kia", model: "Sorento", moq: "50 pcs", priceUSD: 33.0, sample: true },
  { id: "tf-032", image: "/products/tf-032.svg", name: "Transmission Oil Filter", nameZh: "变速箱油滤清器", category: "Filters", brand: "Volkswagen", oe: "0AM325433E", fitment: "Volkswagen Golf 2013-2020", year: "2017", make: "Volkswagen", model: "Golf", moq: "300 pcs", priceUSD: 8.7, sample: true },
  { id: "of-033", image: "/products/of-033.svg", name: "Oil Filter Cartridge", nameZh: "机油滤芯", category: "Filters", brand: "BMW", oe: "11427566327", fitment: "BMW 3 Series 2012-2019", year: "2016", make: "BMW", model: "3 Series", moq: "500 pcs", priceUSD: 4.2, sample: true },
  { id: "bt-034", image: "/products/bt-034.svg", name: "Car Battery 12V 70Ah", nameZh: "汽车蓄电池 12V 70Ah", category: "Electrical", brand: "Ford", oe: "AB39-10655-AA", fitment: "Ford Ranger 2012-2022", year: "2018", make: "Ford", model: "Ranger", moq: "20 pcs", priceUSD: 64.0, sample: true },
  { id: "hb-035", image: "/products/hb-035.svg", name: "LED Headlight Bulb H11", nameZh: "LED 大灯灯泡 H11", category: "Electrical", brand: "Hyundai", oe: "18647-65011", fitment: "Hyundai Tucson 2015-2021", year: "2018", make: "Hyundai", model: "Tucson", moq: "500 pcs", priceUSD: 6.8, sample: true },
  { id: "cf-036", image: "/products/cf-036.svg", name: "Radiator Cooling Fan Motor", nameZh: "水箱冷却风扇电机", category: "Cooling", brand: "Nissan", oe: "21487-JD00B", fitment: "Nissan X-Trail 2007-2014", year: "2012", make: "Nissan", model: "X-Trail", moq: "50 pcs", priceUSD: 36.5, sample: true },
  { id: "rh-037", image: "/products/rh-037.svg", name: "Radiator Hose Set", nameZh: "水箱上下水管套装", category: "Cooling", brand: "Mitsubishi", oe: "MR404865", fitment: "Mitsubishi Pajero 2000-2021", year: "2015", make: "Mitsubishi", model: "Pajero", moq: "100 sets", priceUSD: 15.9, sample: true },
];
export const years = [...new Set(products.map((p) => p.year))].sort().reverse();
export const makes = [...new Set(products.map((p) => p.make))];
// 适配汽车品牌列表（首页品牌筛选条）：Toyota/Honda/Nissan/Mitsubishi/Isuzu/Ford/Hyundai/Kia/Volkswagen/BMW/Mercedes-Benz/Suzuki
export const carBrands = [...new Set(products.map((p) => p.brand))];
export const models = [...new Set(products.map((p) => p.model))];

// 无图时按品类显示占位图（public/products/placeholder-<品类小写>.svg）
export const categoryPlaceholder = (category: string) =>
  `/products/placeholder-${category.toLowerCase()}.svg`;
export const productImage = (p: { image?: string; category: string }) =>
  p.image && p.image.trim() ? p.image : categoryPlaceholder(p.category);

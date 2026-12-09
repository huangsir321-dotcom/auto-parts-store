// 动画安装教程数据：新增教程往这里加一项即可（scene 决定 SVG 画法）
// 教程标题 12 种语言（tutorialTitles）；每步说明 EN / 中文 / 日语完整，其余语言回退英文，可逐步补译
import type { Category } from "./products";
import type { Localized } from "@/i18n";
export interface Step {
  title: string; titleZh: string; titleJa: string;
  desc: string; descZh: string; descJa: string;
  tip: string; tipZh: string; tipJa: string;
}
export interface Tutorial {
  id: string; scene: string; category: Category;
  title: string; titleZh: string; minutes: number; steps: Step[];
}
// 日语步骤文案：按教程 id 对应，顺序与 steps 一致
const jaSteps: Record<string, [string, string, string][]> = {
  "brake-pad": [
    ["リフトアップしてホイールを外す", "ジャッキで車両を持ち上げスタンドで支え、ホイールを外します。", "ジャッキだけで支えて作業しないでください。"],
    ["キャリパーボルトを外す", "キャリパーのガイドボルト2本を緩めて外します。", "締付トルク約35 Nm（整備マニュアル確認）。"],
    ["キャリパーを外す", "キャリパーをスライドさせて外し、フックで吊ります。ホースを引っ張らないこと。", "キャリパーをホースで吊らないでください。"],
    ["パッドを交換する", "古いパッドを外しブラケットを清掃、クリップ付き新パッドを取り付けます。", "ブレーキグリスはパッドの耳部のみに塗布。"],
    ["組み付けとペダル確認", "キャリパーを戻してボルトを締め、ペダルが硬くなるまで踏みます。", "まず低速でブレーキテストを。"],
  ],
  "oil-filter": [
    ["暖機してオイルを抜く", "5分暖機した後、古いオイルを排出します。", "熱いオイルで火傷注意。手袋着用。"],
    ["古いフィルターを外す", "フィルターレンチで古いフィルターを緩めて外します。", "残油はトレイで受けてください。"],
    ["新ガスケットにオイルを塗る", "新フィルターのガスケットに新しいオイルを薄く塗ります。", "古いガスケットが外れているか確認。"],
    ["取り付けて給油", "手で締めてさらに3/4回転、オイルを補充し漏れを確認します。", "締めすぎ注意。"],
  ],
  "spark-plug": [
    ["イグニッションコイルを外す", "コネクターとボルトを外し、コイルをまっすぐ引き抜きます。", "冷えたエンジンで作業してください。"],
    ["古いプラグを外す", "プラグソケットで古いプラグを緩めて外します。", "シリンダーにゴミを入れないこと。"],
    ["ギャップ確認と新プラグ取付", "電極ギャップを確認し、新プラグを手でねじ込みます。", "無理に締めないこと。ねじ山を壊します。"],
    ["トルク締めとコイル復旧", "規定トルク（通常18-25 Nm）で締め、コイルを戻します。", "メッキプラグに焼付防止剤は不要。"],
  ],
  "shock": [
    ["リフトアップしてホイールを外す", "車両を支えてホイールを外します。", "固い地面でジャッキスタンド使用。"],
    ["下部マウントボルトを外す", "ロアアームを支え、ショック下部ボルトを外します。", "錆びたボルトには浸透油を。"],
    ["上部マウントナットを外す", "エンジンルーム／トランク側から上部ナットを外します。", "落下しないよう本体を支えてください。"],
    ["新ショックを取り付ける", "新ショックを位置決めし、全ボルトを手で仮締めします。", "同軸左右ペア交換がおすすめ。"],
    ["着地後に本締め", "車両を下ろしてから規定トルクで締めます。", "交換後はホイールアライメントを。"],
  ],
  "alternator": [
    ["バッテリーを外す", "まずマイナス端子を外します。", "ショート防止のためです。"],
    ["ベルトの張りを緩める", "テンショナーを回してドライブベルトを外します。", "先にベルトの取り回しを撮影。"],
    ["配線とボルトを外す", "配線を外し、取付ボルトを外して本体を取り出します。", "各コネクターの位置を覚えてください。"],
    ["新オルタネーターを取り付ける", "新しい本体を取り付け、配線を接続します。", "取付前に端子を清掃。"],
    ["ベルト復旧とテスト", "ベルトを戻しバッテリーを接続、充電電圧13.8-14.4Vを確認します。", "電圧異常時は配線を確認。"],
  ],
  "radiator": [
    ["冷却水を抜く", "冷えたエンジンでのみ作業。ドレンを開けて冷却水を回収します。", "熱いラジエーターキャップを開けないこと。"],
    ["ホースとファンを外す", "上下ホースとファンシュラウドを外します。", "古いホースクランプは交換を。"],
    ["ラジエーターを取り出す", "マウントボルトを外し、まっすぐ上に引き上げます。", "フィンを曲げないよう注意。"],
    ["新ラジエーターを取り付ける", "新しい本体を収め、ホースとファンを接続します。", "適合する新しい冷却水を使用。"],
    ["給水・エア抜き・テスト", "ゆっくり給水してエアを抜き、エンジンを回して漏れを確認します。", "冷えた後に液量を再確認。"],
  ],
  "air-filter": [
    ["エアボックスを開ける", "エアフィルターケースのクリップまたはネジを外します。", "多くの車種は工具不要。"],
    ["古いフィルターを取り出す", "古いエレメントを取り出し、向きを覚えます。", "ケース内のゴミを掃除。"],
    ["新フィルターを取り付ける", "新フィルターをシール面に均一に収めます。", "シール面は平らに、隙間なく。"],
    ["閉じて確認", "ケースを閉じ、全クリップを固定します。", "15,000-30,000 kmごとに交換。"],
  ],
};
// 教程标题 12 种语言
export const tutorialTitles: Record<string, Localized> = {
  "brake-pad": { en: "Brake Pad Replacement", zh: "刹车片更换", ja: "ブレーキパッド交換", es: "Cambio de pastillas de freno", ar: "استبدال وسادات الفرامل", fr: "Remplacement des plaquettes de frein", de: "Bremsbelagwechsel", pt: "Troca das pastilhas de freio", ru: "Замена тормозных колодок", th: "การเปลี่ยนผ้าเบรก", id: "Penggantian Kampas Rem", vi: "Thay má phanh" },
  "oil-filter": { en: "Oil Filter Replacement", zh: "机油滤清器更换", ja: "オイルフィルター交換", es: "Cambio del filtro de aceite", ar: "استبدال فلتر الزيت", fr: "Remplacement du filtre à huile", de: "Ölfilterwechsel", pt: "Troca do filtro de óleo", ru: "Замена масляного фильтра", th: "การเปลี่ยนไส้กรองน้ำมันเครื่อง", id: "Penggantian Filter Oli", vi: "Thay lọc dầu" },
  "spark-plug": { en: "Spark Plug Replacement", zh: "火花塞更换", ja: "スパークプラグ交換", es: "Cambio de bujías", ar: "استبدال شمعات الاحتراق", fr: "Remplacement des bougies", de: "Zündkerzenwechsel", pt: "Troca das velas de ignição", ru: "Замена свечей зажигания", th: "การเปลี่ยนหัวเทียน", id: "Penggantian Busi", vi: "Thay bugi" },
  "shock": { en: "Shock Absorber Replacement", zh: "减震器更换", ja: "ショックアブソーバー交換", es: "Cambio de amortiguadores", ar: "استبدال ممتص الصدمات", fr: "Remplacement des amortisseurs", de: "Stoßdämpferwechsel", pt: "Troca dos amortecedores", ru: "Замена амортизаторов", th: "การเปลี่ยนโช้คอัพ", id: "Penggantian Shock Absorber", vi: "Thay giảm xóc" },
  "alternator": { en: "Alternator Replacement", zh: "发电机更换", ja: "オルタネーター交換", es: "Cambio del alternador", ar: "استبدال المولد", fr: "Remplacement de l'alternateur", de: "Lichtmaschinenwechsel", pt: "Troca do alternador", ru: "Замена генератора", th: "การเปลี่ยนไดชาร์จ", id: "Penggantian Alternator", vi: "Thay máy phát điện" },
  "radiator": { en: "Radiator Replacement", zh: "水箱散热器更换", ja: "ラジエーター交換", es: "Cambio del radiador", ar: "استبدال الرديتر", fr: "Remplacement du radiateur", de: "Kühlerwechsel", pt: "Troca do radiador", ru: "Замена радиатора", th: "การเปลี่ยนหม้อน้ำ", id: "Penggantian Radiator", vi: "Thay két nước" },
  "air-filter": { en: "Air Filter Replacement", zh: "空气滤清器更换", ja: "エアフィルター交換", es: "Cambio del filtro de aire", ar: "استبدال فلتر الهواء", fr: "Remplacement du filtre à air", de: "Luftfilterwechsel", pt: "Troca do filtro de ar", ru: "Замена воздушного фильтра", th: "การเปลี่ยนไส้กรองอากาศ", id: "Penggantian Filter Udara", vi: "Thay lọc gió" },
};

// ja 字段先留空，下方统一用 jaSteps 注入，避免每步手写三语
const s = (title: string, titleZh: string, desc: string, descZh: string, tip: string, tipZh: string): Step =>
  ({ title, titleZh, titleJa: title, desc, descZh, descJa: desc, tip, tipZh, tipJa: tip });

const baseTutorials: Tutorial[] = [
  { id: "brake-pad", scene: "brake", category: "Braking", title: "Brake Pad Replacement", titleZh: "刹车片更换", minutes: 30, steps: [
    s("Lift & remove wheel", "举升并拆下车轮", "Jack up the vehicle, support with stands, remove the wheel.", "用千斤顶举升车辆并用支架支撑，拆下车轮。", "Never work under a jack alone.", "切勿只靠千斤顶支撑作业。"),
    s("Remove caliper bolts", "拆下卡钳螺栓", "Loosen and remove the two caliper guide bolts.", "松开并拆下两颗卡钳导向螺栓。", "Torque on refit: 35 Nm (check manual).", "装回扭矩约 35 Nm（以维修手册为准）。"),
    s("Lift the caliper off", "取下卡钳", "Slide the caliper off and hang it with a hook, do not strain the hose.", "滑出卡钳并用挂钩吊住，不要拉扯刹车软管。", "Never let the caliper hang by the hose.", "不要让卡钳靠软管悬吊。"),
    s("Replace the pads", "换上新刹车片", "Remove old pads, clean the bracket, fit new pads with clips.", "取下旧片，清洁支架，装上带卡簧的新刹车片。", "Apply brake grease on pad ears only.", "只在刹车片耳部涂刹车润滑脂。"),
    s("Refit & pump pedal", "装回并踩踏板", "Refit caliper, torque bolts, pump the pedal until firm.", "装回卡钳并拧紧螺栓，反复踩刹车踏板至变硬。", "Test at low speed first.", "先低速试刹车再上路。"),
  ]},
  { id: "oil-filter", scene: "filter", category: "Filters", title: "Oil Filter Replacement", titleZh: "机油滤清器更换", minutes: 20, steps: [
    s("Warm up & drain oil", "热车并放机油", "Warm the engine 5 minutes, then drain the old oil.", "热车 5 分钟后放掉旧机油。", "Hot oil burns — wear gloves.", "机油烫手，务必戴手套。"),
    s("Remove old filter", "拆下旧滤清器", "Unscrew the old filter with a filter wrench.", "用滤清器扳手旋下旧滤清器。", "Catch residual oil with a tray.", "用油盆接住残油。"),
    s("Oil the new gasket", "润滑新密封圈", "Smear clean oil on the new filter gasket.", "在新滤清器密封圈上涂一层新机油。", "Check the old gasket came off.", "确认旧密封圈已一并取下。"),
    s("Fit & refill", "装上并加机油", "Hand-tighten plus 3/4 turn, refill oil, check for leaks.", "手拧紧后再转 3/4 圈，加注机油并检查渗漏。", "Do not over-tighten.", "不要过度拧紧。"),
  ]},
  { id: "spark-plug", scene: "plug", category: "Engine", title: "Spark Plug Replacement", titleZh: "火花塞更换", minutes: 25, steps: [
    s("Remove ignition coil", "拆下点火线圈", "Unplug and unbolt the ignition coil, pull it straight up.", "拔下插头并拆下点火线圈螺栓，垂直拔出线圈。", "Work on a cold engine.", "在冷车状态下操作。"),
    s("Remove old plug", "旋出旧火花塞", "Use a spark plug socket to unscrew the old plug.", "用火花塞套筒旋出旧火花塞。", "Keep dirt out of the cylinder.", "防止杂物掉入气缸。"),
    s("Check gap & fit new plug", "检查间隙并装新塞", "Verify the electrode gap, thread the new plug in by hand.", "核对电极间隙，先用手旋入新火花塞。", "Never force — cross-threading ruins the head.", "切勿硬拧，滑牙会损坏缸盖。"),
    s("Torque & refit coil", "拧紧并装回线圈", "Torque to spec (typically 18-25 Nm), refit the coil.", "按扭矩拧紧（通常 18-25 Nm），装回线圈。", "No anti-seize on plated plugs.", "镀层火花塞不要涂防卡剂。"),
  ]},
  { id: "shock", scene: "shock", category: "Suspension", title: "Shock Absorber Replacement", titleZh: "减震器更换", minutes: 60, steps: [
    s("Lift & remove wheel", "举升并拆轮", "Support the vehicle and remove the wheel.", "支撑车辆并拆下车轮。", "Use jack stands on solid ground.", "在坚实地面使用支架。"),
    s("Unbolt lower mount", "拆下下支座螺栓", "Support the control arm, remove the lower shock bolt.", "支撑下摆臂，拆下减震器下螺栓。", "Penetrating oil helps on rusted bolts.", "锈蚀螺栓先喷松动剂。"),
    s("Remove top mount nuts", "拆顶部固定螺母", "Remove the top mount nuts from the engine bay / trunk.", "从机舱或后备箱侧拆下顶部螺母。", "Hold the unit so it does not drop.", "扶住减震器防止掉落。"),
    s("Fit new shock", "装上新减震器", "Position the new shock, start all bolts by hand.", "放入新减震器，所有螺栓先用手带上。", "Replace in axle pairs.", "建议同轴成对更换。"),
    s("Torque at ride height", "落地后拧紧", "Lower the car, then torque bolts to spec.", "放下车辆后按扭矩拧紧螺栓。", "Get a wheel alignment after.", "更换后做四轮定位。"),
  ]},
  { id: "alternator", scene: "alternator", category: "Electrical", title: "Alternator Replacement", titleZh: "发电机更换", minutes: 50, steps: [
    s("Disconnect battery", "断开电瓶负极", "Disconnect the negative terminal first.", "先断开电瓶负极端子。", "Prevents short circuits.", "防止短路打火。"),
    s("Release belt tension", "松开皮带张紧", "Rotate the tensioner and slip off the drive belt.", "转动张紧轮，取下传动皮带。", "Photo the belt routing first.", "先拍照记录皮带走向。"),
    s("Unplug & unbolt", "拔插头并拆螺栓", "Disconnect wiring, remove mounting bolts, lift out.", "拔下线束插头，拆固定螺栓，取出旧发电机。", "Note each connector position.", "记住每个插头位置。"),
    s("Fit new alternator", "装上新发电机", "Mount the new unit, reconnect wiring.", "装上新发电机并接回线束。", "Clean terminals before fitting.", "安装前清洁端子。"),
    s("Belt on & test", "装皮带并测试", "Refit belt, reconnect battery, check charging voltage 13.8-14.4V.", "装回皮带、接电瓶，检测充电电压 13.8-14.4V。", "Voltage outside range = check wiring.", "电压异常先查线束。"),
  ]},
  { id: "radiator", scene: "radiator", category: "Cooling", title: "Radiator Replacement", titleZh: "水箱散热器更换", minutes: 70, steps: [
    s("Drain coolant", "排放冷却液", "Cold engine only. Open the drain and collect coolant.", "仅冷车操作，打开放水阀收集冷却液。", "Never open a hot radiator cap.", "切勿打开高温水箱盖。"),
    s("Disconnect hoses & fan", "拆水管与风扇", "Remove upper/lower hoses and the fan shroud.", "拆下上下水管和风扇罩。", "Replace old hose clamps.", "老化卡箍一并更换。"),
    s("Lift radiator out", "取出旧水箱", "Unbolt mounts and lift the radiator straight up.", "拆下固定螺栓，垂直提出旧水箱。", "Protect fins from bending.", "保护散热翅片不变形。"),
    s("Fit new radiator", "装上新水箱", "Seat the new radiator, reconnect hoses and fan.", "放入新水箱，接回水管与风扇。", "Use new coolant, correct type.", "使用正确型号新冷却液。"),
    s("Fill, bleed & test", "加注排气并测试", "Fill slowly, bleed air, run engine and check for leaks.", "缓慢加注并排气，运转发动机检查渗漏。", "Re-check level when cold.", "冷车后复查液位。"),
  ]},
  { id: "air-filter", scene: "airfilter", category: "Filters", title: "Air Filter Replacement", titleZh: "空气滤清器更换", minutes: 10, steps: [
    s("Open air box", "打开空滤盒", "Release clips or screws on the air filter housing.", "松开空滤盒卡扣或螺丝。", "No tools needed on most cars.", "多数车型免工具。"),
    s("Remove old filter", "取出旧滤芯", "Lift out the old element, note its orientation.", "取出旧滤芯，记住安装方向。", "Vacuum dirt from the box.", "清理盒内灰尘。"),
    s("Fit new filter", "装入新滤芯", "Seat the new filter evenly on the seal.", "将新滤芯平整压在密封边上。", "Seal must sit flat, no gaps.", "密封边须平整无缝隙。"),
    s("Close & check", "合盖并检查", "Close the housing, secure all clips.", "合上空滤盒，扣紧所有卡扣。", "Replace every 15,000-30,000 km.", "每 1.5-3 万公里更换。"),
  ]},
];

// 注入日语步骤文案后导出
export const tutorials: Tutorial[] = baseTutorials.map((tut) => ({
  ...tut,
  steps: tut.steps.map((step, i) => {
    const ja = jaSteps[tut.id]?.[i];
    return ja ? { ...step, titleJa: ja[0], descJa: ja[1], tipJa: ja[2] } : step;
  }),
}));

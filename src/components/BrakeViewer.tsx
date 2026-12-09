"use client";
// 零件动画展示：拖动旋转（伪3D）+ 爆炸拆解滑杆，纯 SVG/CSS 无外部模型
import { useEffect, useRef, useState } from "react";
import type { Dict } from "@/i18n";
// hydration 修复：三角函数浮点坐标统一四舍五入到 2 位小数，
// 避免服务端/客户端尾数不一致（如 -53.69357503463518 vs ...519）触发 hydration 报错
const r2 = (n: number) => Math.round(n * 100) / 100;

export default function BrakeViewer({ t }: { t: Dict }) {
  const [angle, setAngle] = useState(0);
  const [explode, setExplode] = useState(0); // 0-100
  const [auto, setAuto] = useState(false);
  const drag = useRef<{ x: number; angle: number } | null>(null);

  useEffect(() => {
    if (!auto) return;
    const id = setInterval(() => setAngle((a) => (a + 3) % 360), 30);
    return () => clearInterval(id);
  }, [auto]);

  const squash = r2(0.35 + 0.65 * Math.abs(Math.cos((angle * Math.PI) / 180)));
  const ex = r2(explode * 1.1);
  return (
    <section className="card viewer">
      <h2>{t.viewer}</h2>
      <p className="muted">{t.viewerHint}</p>
      <svg viewBox="0 0 460 260" className="stage"
        onPointerDown={(e) => { drag.current = { x: e.clientX, angle }; (e.target as Element).setPointerCapture?.(e.pointerId); }}
        onPointerMove={(e) => { if (drag.current) setAngle(drag.current.angle + (e.clientX - drag.current.x) * 0.8); }}
        onPointerUp={() => (drag.current = null)} style={{ touchAction: "none", cursor: "grab" }}>
        {/* 刹车盘：scaleX 模拟旋转透视 */}
        <g transform={`translate(190 130) scale(${squash} 1)`} style={{ transition: drag.current ? "none" : "transform .15s" }}>
          <circle r="95" fill="#9aa3ad" /><circle r="78" fill="#7c8590" />
          {Array.from({ length: 12 }).map((_, i) => {
            const a = (i * 30 + angle) * Math.PI / 180;
            return <circle key={i} cx={r2(62 * Math.cos(a))} cy={r2(62 * Math.sin(a))} r="6" fill="#4b5563" />;
          })}
          <circle r="30" fill="#6b7280" />
          {Array.from({ length: 5 }).map((_, i) => {
            const a = (i * 72 + angle) * Math.PI / 180;
            return <circle key={i} cx={r2(18 * Math.cos(a))} cy={r2(18 * Math.sin(a))} r="5" fill="#e5e7eb" />;
          })}
        </g>
        {/* 刹车片与卡钳：随爆炸滑杆分离 */}
        <g style={{ transform: `translateX(${r2(ex * 0.55)}px)`, transition: "transform .3s" }}>
          <rect x="268" y="72" width="18" height="116" rx="7" fill="#f59e0b" />
        </g>
        <g style={{ transform: `translateX(${ex}px)`, transition: "transform .3s" }}>
          <rect x="290" y="56" width="46" height="148" rx="14" fill="#dc2626" />
          <text x="313" y="134" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="700">CALIPER</text>
          <circle cx="313" cy="76" r="8" fill="#374151" /><circle cx="313" cy="184" r="8" fill="#374151" />
        </g>
        <text x="190" y="248" textAnchor="middle" fill="#9ca3af" fontSize="13">{Math.round(((angle % 360) + 360) % 360)}°</text>
      </svg>
      <label className="row">{t.exploded}
        <input type="range" min={0} max={100} value={explode} onChange={(e) => setExplode(+e.target.value)} />
        <span>{explode}%</span>
      </label>
      <button className="btn ghost" onClick={() => setAuto(!auto)}>{auto ? "⏸" : "▶"} {t.autoRotate}</button>
    </section>
  );
}

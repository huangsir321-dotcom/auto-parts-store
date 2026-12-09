"use client";
// 2D 分步动画安装教程播放器：SVG 零件按步骤移动/拆解，支持自动播放
import { useEffect, useState } from "react";
import { tutorialTitles, type Tutorial } from "@/data/tutorials";
import { pick } from "@/i18n";
import type { Dict, Lang } from "@/i18n";
// hydration 修复：SVG 三角函数坐标统一保留 2 位小数（同 BrakeViewer）
const r2 = (n: number) => Math.round(n * 100) / 100;

// 每种零件的简笔画法 + 每步的位移（px），零件随步骤动画移动
function Scene({ scene, step }: { scene: string; step: number }) {
  const move = [0, 46, 92, 46, 0][step] ?? 0; // 拆出→换新→装回的位移曲线
  const lift = [0, -18, -34, -18, 0][step] ?? 0;
  const part = { transform: `translate(${move}px, ${lift}px)`, transition: "transform .8s ease" } as React.CSSProperties;
  const base = "#374151", accent = "#f97316", steel = "#9aa3ad";
  return (
    <svg viewBox="0 0 420 210" className="stage">
      <line x1="20" y1="182" x2="400" y2="182" stroke="#4b5563" strokeWidth="3" />
      {scene === "brake" && (<>
        <circle cx="150" cy="105" r="72" fill={steel} /><circle cx="150" cy="105" r="26" fill="#6b7280" />
        <g style={part}><rect x="205" y="52" width="20" height="106" rx="7" fill="#f59e0b" />
          <rect x="228" y="40" width="42" height="130" rx="12" fill="#dc2626" /></g>
      </>)}
      {scene === "filter" && (<>
        <rect x="90" y="52" width="170" height="52" rx="12" fill={base} />
        <g style={part}><rect x="150" y="104" width="58" height="66" rx="9" fill={accent} />
          <line x1="150" y1="122" x2="208" y2="122" stroke="#fff" strokeWidth="4" /></g>
        <path d="M120 170 q6 12 0 18 q-6-6 0-18" fill="#facc15" opacity={step === 1 ? 1 : 0} style={{ transition: "opacity .5s" }} />
      </>)}
      {scene === "plug" && (<>
        <rect x="80" y="120" width="220" height="56" rx="10" fill={base} />
        <g style={part}><rect x="176" y="34" width="26" height="52" rx="8" fill="#111827" />
          <rect x="184" y="86" width="10" height="34" fill="#e5e7eb" />
          <path d="M189 120 l0 16 l14 0" stroke={accent} strokeWidth="5" fill="none" /></g>
        <text x="300" y="80" fontSize="26" fill="#facc15" opacity={step >= 3 ? 1 : 0} style={{ transition: "opacity .5s" }}>ϟ</text>
      </>)}
      {scene === "shock" && (<>
        <path d="M150 30 h120 M150 30 v24 M270 30 v24" stroke={base} strokeWidth="10" fill="none" />
        <g style={part}><path d="M210 54 l-26 18 l52 18 l-52 18 l52 18 l-26 18" stroke={accent} strokeWidth="9" fill="none" />
          <rect x="198" y="140" width="24" height="36" rx="6" fill={steel} /></g>
        <circle cx="210" cy="182" r="7" fill="#e5e7eb" />
      </>)}
      {scene === "alternator" && (<>
        <circle cx="120" cy="105" r="42" fill={base} /><circle cx="120" cy="105" r="14" fill={steel} />
        <g style={part}><circle cx="245" cy="105" r="52" fill={steel} />
          <circle cx="245" cy="105" r="20" fill="#6b7280" />
          {Array.from({ length: 6 }).map((_, i) => { const a = i * Math.PI / 3;
            return <line key={i} x1={r2(245 + 24 * Math.cos(a))} y1={r2(105 + 24 * Math.sin(a))} x2={r2(245 + 46 * Math.cos(a))} y2={r2(105 + 46 * Math.sin(a))} stroke="#4b5563" strokeWidth="6" />; })}
        </g>
        <path d="M120 63 L245 53 M120 147 L245 157" stroke="#111827" strokeWidth="7" opacity={step === 1 || step === 2 ? 0.15 : 1} style={{ transition: "opacity .5s" }} />
      </>)}
      {scene === "radiator" && (<>
        <g style={part}><rect x="130" y="36" width="150" height="132" rx="10" fill={steel} />
          {Array.from({ length: 7 }).map((_, i) => <line key={i} x1={148 + i * 19} y1="44" x2={148 + i * 19} y2="160" stroke="#6b7280" strokeWidth="5" />)}
          <circle cx="205" cy="102" r="34" fill="none" stroke={base} strokeWidth="7" /></g>
        <path d="M130 56 C80 56 70 90 52 96 M280 150 C330 150 340 120 362 112" stroke={accent} strokeWidth="10" fill="none" opacity={step >= 1 && step <= 3 ? 0.2 : 1} style={{ transition: "opacity .5s" }} />
      </>)}
      {scene === "airfilter" && (<>
        <path d="M90 150 h240 l-18-64 H108 Z" fill={base} />
        <g style={part}><rect x="118" y="96" width="184" height="34" rx="6" fill="#facc15" />
          {Array.from({ length: 9 }).map((_, i) => <line key={i} x1={134 + i * 19} y1="98" x2={134 + i * 19} y2="128" stroke="#ca8a04" strokeWidth="4" />)}</g>
        <path d="M90 86 h240" stroke={accent} strokeWidth="10" style={{ transform: `translateY(${step >= 1 && step <= 2 ? -34 : 0}px)`, transition: "transform .8s ease" }} />
      </>)}
    </svg>
  );
}

export default function TutorialPlayer({ tut, t, lang }: { tut: Tutorial; t: Dict; lang: Lang }) {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  useEffect(() => { setStep(0); setPlaying(false); }, [tut.id]);
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => setStep((v) => (v + 1) % tut.steps.length), 2600);
    return () => clearInterval(id);
  }, [playing, tut]);
  const cur = tut.steps[step];
  // 步骤说明：中文 / 日语用对应文案，其余语言回退英文
  const stepTitle = lang === "zh" ? cur.titleZh : lang === "ja" ? cur.titleJa : cur.title;
  const stepDesc = lang === "zh" ? cur.descZh : lang === "ja" ? cur.descJa : cur.desc;
  const stepTip = lang === "zh" ? cur.tipZh : lang === "ja" ? cur.tipJa : cur.tip;
  return (
    <div className="card player">
      <h3>{pick(tutorialTitles[tut.id] ?? { en: tut.title }, lang)} <span className="muted">· {tut.minutes} {t.minutes}</span></h3>
      <Scene scene={tut.scene} step={step} />
      <p className="stepTitle">{t.step} {step + 1}/{tut.steps.length} · {stepTitle}</p>
      <p>{stepDesc}</p>
      <p className="tip">⚠ {t.tip}: {stepTip}</p>
      <div className="row gap">
        <button className="btn ghost" onClick={() => setStep(Math.max(0, step - 1))}>{t.prev}</button>
        <button className="btn" onClick={() => setPlaying(!playing)}>{playing ? t.pause : t.play}</button>
        <button className="btn ghost" onClick={() => setStep(Math.min(tut.steps.length - 1, step + 1))}>{t.next}</button>
      </div>
      <div className="dots">{tut.steps.map((_, i) => <span key={i} className={i === step ? "on" : ""} onClick={() => setStep(i)}>●</span>)}</div>
    </div>
  );
}

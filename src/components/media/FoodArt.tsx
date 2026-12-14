/**
 * 料理のイラスト（SVG）。
 * 利用許諾のある写真が登録されるまでの代替として、料理ジャンルごとに描き分けたオリジナルのイラストを表示する。
 * すべてこのリポジトリで作成した図形で構成しており、外部の画像は使用していない。
 */
import type { ArtKind } from "@/lib/types";

type Palette = { bg: string; bg2: string; pattern: string };

const palettes: Palette[] = [
  { bg: "#e7dcc6", bg2: "#dccfb5", pattern: "#cdbf9f" }, // 木のテーブル（明）
  { bg: "#2a5544", bg2: "#244b3c", pattern: "#326250" }, // 森
  { bg: "#d9a585", bg2: "#cf9877", pattern: "#c58a68" }, // テラコッタ
  { bg: "#39443f", bg2: "#323c37", pattern: "#434f49" }, // 炭
];

/** サーバーとブラウザで小数の表記が変わらないよう丸める（ハイドレーション不一致の防止） */
const q = (n: number) => Math.round(n * 100) / 100;

function rand(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

function Background({ p, tone }: { p: Palette; tone: number }) {
  const r = rand(tone + 7);
  const lines = Array.from({ length: 9 }, (_, i) => {
    const y = q(18 + i * 34 + r() * 10);
    return <path key={i} d={`M-10 ${y} C 90 ${q(y - 8 + r() * 16)}, 230 ${q(y + 10 - r() * 20)}, 410 ${q(y - 4 + r() * 8)}`} stroke={p.pattern} strokeWidth={1.4} fill="none" opacity={0.55} />;
  });
  return (
    <>
      <rect width="400" height="300" fill={p.bg} />
      <rect width="400" height="300" fill={p.bg2} opacity={0.35} />
      {lines}
    </>
  );
}

function Shadow({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  return <ellipse cx={cx + 6} cy={cy + 9} rx={r} ry={r * 0.96} fill="#000" opacity={0.16} />;
}

function Plate({ cx, cy, r, fill = "#fbf8f2", rim = "#e8e1d3" }: { cx: number; cy: number; r: number; fill?: string; rim?: string }) {
  return (
    <g>
      <Shadow cx={cx} cy={cy} r={r} />
      <circle cx={cx} cy={cy} r={r} fill={fill} />
      <circle cx={cx} cy={cy} r={r * 0.78} fill="none" stroke={rim} strokeWidth={2} />
    </g>
  );
}

function Chopsticks({ x, y, angle = -18, color = "#8a5a3b" }: { x: number; y: number; angle?: number; color?: string }) {
  return (
    <g transform={`rotate(${angle} ${x} ${y})`}>
      <rect x={x} y={y} width={150} height={5} rx={2.5} fill={color} />
      <rect x={x + 4} y={y + 9} width={150} height={5} rx={2.5} fill={color} />
    </g>
  );
}

function Jingisukan({ tone }: { tone: number }) {
  const r = rand(tone + 1);
  const ridges = Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2;
    return <line key={i} x1={q(200 + Math.cos(a) * 28)} y1={150 + Math.sin(a) * 28} x2={q(200 + Math.cos(a) * 104)} y2={150 + Math.sin(a) * 104} stroke="#2b2b2b" strokeWidth={3} opacity={0.7} />;
  });
  const meat = Array.from({ length: 7 }, (_, i) => {
    const a = (i / 7) * Math.PI * 2 + 0.3;
    const x = q(200 + Math.cos(a) * 52);
    const y = q(150 + Math.sin(a) * 48);
    return (
      <g key={i} transform={`rotate(${q(r() * 90 - 45)} ${x} ${y})`}>
        <rect x={x - 22} y={y - 13} width={44} height={26} rx={11} fill={i % 2 ? "#a2523f" : "#b96550"} />
        <path d={`M${x - 14} ${y - 4} q 14 8 28 0`} stroke="#f0d4c4" strokeWidth={3} fill="none" opacity={0.85} />
      </g>
    );
  });
  return (
    <g>
      <Shadow cx={200} cy={150} r={118} />
      <circle cx={200} cy={150} r={118} fill="#3a3a3a" />
      <circle cx={200} cy={150} r={108} fill="#4a4a48" />
      {ridges}
      <circle cx={200} cy={150} r={30} fill="#565653" />
      {/* 外周の野菜 */}
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        const x = q(200 + Math.cos(a) * 96);
        const y = q(150 + Math.sin(a) * 96);
        const colors = ["#e9e2c8", "#6a9a3c", "#e0c25a", "#f2ede0"];
        return <ellipse key={i} cx={x} cy={y} rx={14} ry={7} transform={`rotate(${q((a * 180) / Math.PI + 90)} ${x} ${y})`} fill={colors[i % 4]} />;
      })}
      {meat}
      <circle cx={200} cy={150} r={14} fill="#f3efe6" />
      <circle cx={200} cy={150} r={7} fill="#e8e1cf" />
    </g>
  );
}

function Nigiri({ x, y, fish, band, angle = 0 }: { x: number; y: number; fish: string; band?: string; angle?: number }) {
  return (
    <g transform={`rotate(${angle} ${x} ${y})`}>
      <rect x={x - 32} y={y - 15} width={64} height={30} rx={14} fill="#fbf8f0" />
      <rect x={x - 34} y={y - 13} width={68} height={24} rx={11} fill={fish} />
      <path d={`M${x - 20} ${y - 6} l 14 12 M${x - 4} ${y - 8} l 14 12 M${x + 12} ${y - 7} l 12 10`} stroke="#fff" strokeOpacity={0.45} strokeWidth={2.5} />
      {band ? <rect x={x - 5} y={y - 16} width={10} height={32} fill={band} /> : null}
    </g>
  );
}

function Sushi() {
  return (
    <g>
      <g>
        <rect x={56} y={86} width={292} height={140} rx={10} fill="#000" opacity={0.15} transform="translate(6 9)" />
        <rect x={56} y={86} width={292} height={140} rx={10} fill="#c9a06d" />
        <rect x={56} y={86} width={292} height={140} rx={10} fill="none" stroke="#b58c5b" strokeWidth={3} />
        {[0, 1, 2, 3].map((i) => (
          <line key={i} x1={66} x2={338} y1={104 + i * 34} y2={104 + i * 34} stroke="#b88f5f" strokeWidth={1.3} opacity={0.6} />
        ))}
      </g>
      <Nigiri x={110} y={125} fish="#ef8a5a" angle={-8} />
      <Nigiri x={190} y={122} fish="#c2353f" angle={-4} />
      <Nigiri x={270} y={126} fish="#f1e9dd" angle={6} />
      <Nigiri x={120} y={185} fish="#f2c64b" band="#1f2a22" angle={4} />
      <Nigiri x={200} y={188} fish="#e9a07f" angle={-3} />
      {/* 軍艦（ウニ） */}
      <g>
        <circle cx={282} cy={186} r={24} fill="#1f2a22" />
        <circle cx={282} cy={186} r={18} fill="#e3a23b" />
        <circle cx={276} cy={180} r={5} fill="#efb54d" />
        <circle cx={288} cy={190} r={6} fill="#d48f2a" />
      </g>
      <path d="M318 100 q 18 4 14 22 q -16 -4 -14 -22z" fill="#7fae5a" />
      <circle cx={80} cy={106} r={9} fill="#e9d36f" opacity={0.9} />
    </g>
  );
}

function Seafood({ tone }: { tone: number }) {
  const r = rand(tone + 3);
  const ikura = Array.from({ length: 26 }, (_, i) => {
    const a = r() * Math.PI * 2;
    const d = Math.sqrt(r()) * 30;
    return <circle key={i} cx={q(232 + Math.cos(a) * d)} cy={q(118 + Math.sin(a) * d)} r={6} fill="#e5562e" stroke="#ff9c6b" strokeWidth={1.2} />;
  });
  return (
    <g>
      <Plate cx={200} cy={150} r={112} fill="#2c3d4a" rim="#3b5060" />
      <circle cx={200} cy={150} r={90} fill="#f7f3ea" />
      {/* ウニ */}
      <g>
        {Array.from({ length: 6 }, (_, i) => (
          <ellipse key={i} cx={150 + (i % 3) * 16} cy={116 + Math.floor(i / 3) * 16} rx={12} ry={8} fill={i % 2 ? "#eaa437" : "#f0b54a"} transform={`rotate(${-20 + i * 8} ${150 + (i % 3) * 16} ${116 + Math.floor(i / 3) * 16})`} />
        ))}
      </g>
      {ikura}
      {/* カニ */}
      <g>
        <rect x={140} y={166} width={74} height={18} rx={9} fill="#f4ece2" transform="rotate(-12 177 175)" />
        <rect x={140} y={166} width={74} height={9} rx={4.5} fill="#d6493a" transform="rotate(-12 177 175)" />
        <rect x={146} y={190} width={66} height={16} rx={8} fill="#f4ece2" transform="rotate(-4 179 198)" />
        <rect x={146} y={190} width={66} height={8} rx={4} fill="#d6493a" transform="rotate(-4 179 198)" />
      </g>
      {/* ホタテ */}
      <circle cx={246} cy={182} r={20} fill="#f1e6d1" />
      <circle cx={246} cy={182} r={13} fill="#fbf4e6" />
      <circle cx={270} cy={158} r={14} fill="#f1e6d1" />
      {/* 大葉 */}
      <path d="M196 102 q 24 -6 30 18 q -24 8 -30 -18z" fill="#5e9443" />
      <path d="M198 103 l 26 15" stroke="#7fb85f" strokeWidth={1.5} />
      <circle cx={218} cy={146} r={8} fill="#79a84f" />
    </g>
  );
}

function Ramen({ tone }: { tone: number }) {
  const r = rand(tone + 11);
  const noodles = Array.from({ length: 9 }, (_, i) => {
    const y = 120 + i * 9;
    return <path key={i} d={`M128 ${y} q 18 -8 36 0 t 36 0 t 36 0 t 36 0`} stroke="#f2d98b" strokeWidth={4} fill="none" opacity={0.95} />;
  });
  const corn = Array.from({ length: 14 }, (_, i) => <rect key={i} x={q(234 + r() * 34)} y={q(166 + r() * 26)} width={7} height={6} rx={2} fill="#f5cf3e" />);
  const negi = Array.from({ length: 10 }, (_, i) => <circle key={i} cx={q(150 + r() * 60)} cy={q(176 + r() * 28)} r={4.5} fill="none" stroke="#6fae4b" strokeWidth={2.6} />);
  return (
    <g>
      <Shadow cx={200} cy={150} r={122} />
      <circle cx={200} cy={150} r={122} fill="#b23a2c" />
      <circle cx={200} cy={150} r={116} fill="#f6efe2" />
      <path d="M200 40 a110 110 0 0 1 0 220" stroke="#b23a2c" strokeWidth={3} fill="none" strokeDasharray="10 9" opacity={0.5} />
      <circle cx={200} cy={150} r={100} fill="#c98a45" />
      <circle cx={200} cy={150} r={100} fill="#a8692e" opacity={0.25} />
      {noodles}
      {/* チャーシュー */}
      <circle cx={250} cy={122} r={28} fill="#b07650" />
      <circle cx={250} cy={122} r={20} fill="#c89272" />
      <path d="M232 118 q 18 10 36 0" stroke="#e8c9b0" strokeWidth={3} fill="none" />
      {/* 味玉 */}
      <ellipse cx={160} cy={130} rx={22} ry={17} fill="#f5ecd9" />
      <circle cx={162} cy={131} r={10} fill="#e69a2b" />
      {/* 海苔 */}
      <rect x={262} y={60} width={34} height={70} rx={3} fill="#22302a" transform="rotate(16 279 95)" />
      {/* バター */}
      <rect x={196} y={156} width={26} height={22} rx={4} fill="#f8e7a6" />
      {corn}
      {negi}
      <Chopsticks x={60} y={262} angle={-12} />
    </g>
  );
}

function SoupCurry() {
  return (
    <g>
      <Shadow cx={180} cy={150} r={112} />
      <circle cx={180} cy={150} r={112} fill="#efe7da" />
      <circle cx={180} cy={150} r={98} fill="#c2552a" />
      <circle cx={180} cy={150} r={98} fill="#e07a36" opacity={0.35} />
      <circle cx={150} cy={120} r={14} fill="#e88a3d" opacity={0.6} />
      {/* チキン */}
      <ellipse cx={190} cy={150} rx={44} ry={30} fill="#9a5a2e" transform="rotate(-20 190 150)" />
      <ellipse cx={182} cy={146} rx={30} ry={18} fill="#b36f3c" transform="rotate(-20 182 146)" />
      <rect x={220} y={120} width={30} height={10} rx={5} fill="#efe3cf" transform="rotate(-20 235 125)" />
      {/* なす */}
      <path d="M110 170 q 30 -40 66 -6 q -36 32 -66 6z" fill="#4b2a55" />
      <path d="M118 168 q 26 -28 52 -4" stroke="#e7d7b6" strokeWidth={6} fill="none" />
      {/* にんじん */}
      <rect x={196} y={192} width={54} height={18} rx={9} fill="#ef8b2c" transform="rotate(12 223 201)" />
      {/* ブロッコリー */}
      {[0, 1, 2, 3, 4].map((i) => (
        <circle key={i} cx={140 + (i % 3) * 12} cy={92 + Math.floor(i / 3) * 11} r={9} fill={i % 2 ? "#4e8a37" : "#5f9c43"} />
      ))}
      {/* れんこん */}
      <circle cx={236} cy={96} r={18} fill="#efe6cf" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <circle key={i} cx={q(236 + Math.cos(i) * 9)} cy={q(96 + Math.sin(i) * 9)} r={3} fill="#cfb994" />
      ))}
      {/* ライス */}
      <Plate cx={330} cy={210} r={56} />
      <ellipse cx={330} cy={208} rx={34} ry={28} fill="#fffdf7" />
      <path d="M352 190 q 10 10 2 22 q -12 -8 -2 -22z" fill="#f1d34d" />
    </g>
  );
}

function Yakiniku({ tone }: { tone: number }) {
  const r = rand(tone + 5);
  const grate = Array.from({ length: 13 }, (_, i) => <line key={i} x1={116 + i * 14} y1={66} x2={116 + i * 14} y2={234} stroke="#8c8c88" strokeWidth={3} />);
  const meat = Array.from({ length: 6 }, (_, i) => {
    const x = q(160 + (i % 3) * 44 + r() * 10);
    const y = q(120 + Math.floor(i / 3) * 56 + r() * 8);
    return (
      <g key={i} transform={`rotate(${q(r() * 50 - 25)} ${x} ${y})`}>
        <rect x={x - 26} y={y - 16} width={52} height={32} rx={10} fill={i % 3 === 2 ? "#d88c7a" : "#b83b3b"} />
        <path d={`M${x - 18} ${y - 6} q 10 6 18 0 t 18 2 M${x - 16} ${y + 6} q 12 -4 26 2`} stroke="#f6dccf" strokeWidth={2.4} fill="none" />
      </g>
    );
  });
  return (
    <g>
      <Shadow cx={200} cy={150} r={116} />
      <circle cx={200} cy={150} r={116} fill="#262626" />
      <circle cx={200} cy={150} r={100} fill="#3b2a24" />
      <circle cx={200} cy={150} r={100} fill="#e2582c" opacity={0.18} />
      <clipPath id={`g-${tone}`}>
        <circle cx={200} cy={150} r={100} />
      </clipPath>
      <g clipPath={`url(#g-${tone})`}>{grate}</g>
      {meat}
      <circle cx={340} cy={80} r={28} fill="#fbf8f2" />
      <circle cx={340} cy={80} r={20} fill="#5a3524" />
      <circle cx={344} cy={236} r={24} fill="#fbf8f2" />
      <circle cx={344} cy={236} r={16} fill="#e8d9a8" />
    </g>
  );
}

function Izakaya() {
  return (
    <g>
      {/* ビール */}
      <Shadow cx={90} cy={86} r={44} />
      <circle cx={90} cy={86} r={44} fill="#e5a72a" />
      <circle cx={90} cy={86} r={36} fill="#fffaf0" />
      <circle cx={80} cy={78} r={9} fill="#fff" />
      {/* ホッケ */}
      <g>
        <rect x={150} y={70} width={210} height={98} rx={14} fill="#000" opacity={0.15} transform="translate(6 8)" />
        <rect x={150} y={70} width={210} height={98} rx={14} fill="#fbf8f2" />
        <ellipse cx={252} cy={118} rx={84} ry={34} fill="#c48a52" />
        <ellipse cx={252} cy={118} rx={70} ry={24} fill="#e2b07a" />
        {[0, 1, 2, 3, 4].map((i) => (
          <line key={i} x1={200 + i * 24} y1={98} x2={196 + i * 24} y2={138} stroke="#9e6633" strokeWidth={2} opacity={0.6} />
        ))}
        <path d="M168 104 l -14 -14 v 56 l 14 -14z" fill="#b97b44" />
        <path d="M334 112 q 14 6 0 14" stroke="#f3e0b8" strokeWidth={8} fill="none" />
      </g>
      {/* 焼き鳥 */}
      <g>
        <rect x={60} y={200} width={160} height={50} rx={10} fill="#000" opacity={0.15} transform="translate(6 8)" />
        <rect x={60} y={200} width={160} height={50} rx={10} fill="#2b2f2c" />
        {[0, 1].map((k) => (
          <g key={k}>
            <line x1={72} y1={214 + k * 22} x2={212} y2={214 + k * 22} stroke="#d8c39b" strokeWidth={3} />
            {[0, 1, 2, 3].map((i) => (
              <rect key={i} x={86 + i * 28} y={205 + k * 22} width={22} height={18} rx={6} fill={k ? "#8f4a26" : "#a75f31"} />
            ))}
          </g>
        ))}
      </g>
      {/* 枝豆 */}
      <Plate cx={300} cy={226} r={50} />
      {Array.from({ length: 8 }, (_, i) => (
        <ellipse key={i} cx={282 + (i % 4) * 12} cy={214 + Math.floor(i / 4) * 22} rx={14} ry={6} fill="#7bb04d" transform={`rotate(${i * 22} ${282 + (i % 4) * 12} ${214 + Math.floor(i / 4) * 22})`} />
      ))}
    </g>
  );
}

function Washoku() {
  return (
    <g>
      <rect x={40} y={52} width={320} height={206} rx={12} fill="#000" opacity={0.18} transform="translate(6 9)" />
      <rect x={40} y={52} width={320} height={206} rx={12} fill="#6b1f1b" />
      <rect x={50} y={62} width={300} height={186} rx={8} fill="#7e2621" />
      {/* ご飯 */}
      <circle cx={110} cy={200} r={38} fill="#2a2522" />
      <circle cx={110} cy={200} r={30} fill="#fffdf8" />
      {/* 味噌汁 */}
      <circle cx={200} cy={206} r={36} fill="#3a1e1a" />
      <circle cx={200} cy={206} r={28} fill="#b9873f" />
      <rect x={186} y={196} width={10} height={8} fill="#f0e5c9" />
      <circle cx={210} cy={212} r={4} fill="#6fae4b" />
      {/* 刺身 */}
      <rect x={80} y={80} width={110} height={70} rx={8} fill="#e9e3d6" />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={92 + i * 26} y={92} width={22} height={44} rx={6} fill={i === 1 ? "#f2e8dc" : "#c43c45"} />
      ))}
      <circle cx={176} cy={134} r={6} fill="#97c26a" />
      {/* 煮物 */}
      <circle cx={268} cy={110} r={40} fill="#f2ecdf" />
      <circle cx={256} cy={104} r={12} fill="#d98a3a" />
      <circle cx={280} cy={112} r={13} fill="#a77a4b" />
      <circle cx={266} cy={124} r={10} fill="#5d9442" />
      {/* 小鉢 */}
      <circle cx={292} cy={200} r={24} fill="#2f4a5e" />
      <circle cx={292} cy={200} r={16} fill="#e7d9b0" />
      <Chopsticks x={250} y={238} angle={-4} />
    </g>
  );
}

function Cafe() {
  return (
    <g>
      {/* パフェ（横から） */}
      <g>
        <ellipse cx={150} cy={262} rx={58} ry={10} fill="#000" opacity={0.15} />
        <path d="M100 96 h100 l -16 120 h-68z" fill="#f7f6f2" opacity={0.75} />
        <path d="M104 186 h92 l -6 30 h-80z" fill="#c8395a" />
        <path d="M106 160 h88 l -3 26 h-82z" fill="#fff6e6" />
        <path d="M108 136 h84 l -2 24 h-80z" fill="#e9b25a" />
        <rect x={140} y={216} width={20} height={36} fill="#f1efe9" />
        <ellipse cx={150} cy={254} rx={40} ry={8} fill="#f1efe9" />
        <path d="M104 100 q 46 -70 92 0z" fill="#fffaf0" />
        <circle cx={128} cy={86} r={12} fill="#d8304d" />
        <circle cx={170} cy={78} r={11} fill="#3d3274" />
        <circle cx={150} cy={64} r={10} fill="#d8304d" />
        <path d="M150 52 q 10 -14 20 -8 q -8 10 -20 8z" fill="#5c9a45" />
      </g>
      {/* コーヒー */}
      <Shadow cx={286} cy={170} r={60} />
      <circle cx={286} cy={170} r={60} fill="#fbf8f2" />
      <circle cx={286} cy={170} r={38} fill="#f2ede4" />
      <circle cx={286} cy={170} r={30} fill="#6b3f24" />
      <path d="M272 168 q 14 -14 28 0 q -14 14 -28 0z" fill="#d9b48d" opacity={0.85} />
      <rect x={340} y={162} width={26} height={14} rx={7} fill="#fbf8f2" />
    </g>
  );
}

function Other() {
  return (
    <g>
      <Plate cx={200} cy={150} r={116} />
      {/* キャベツ */}
      {Array.from({ length: 14 }, (_, i) => (
        <path key={i} d={`M${120 + i * 4} ${100 + (i % 5) * 6} q 30 ${10 + (i % 3) * 4} 60 ${-4 + (i % 4) * 3}`} stroke={i % 2 ? "#cfe3a4" : "#e6f0c8"} strokeWidth={4} fill="none" />
      ))}
      {/* ザンギ */}
      {[
        [190, 160],
        [236, 140],
        [222, 188],
        [266, 178],
        [174, 200],
      ].map(([x, y], i) => (
        <path key={i} d={`M${x - 26} ${y} q -4 -22 18 -26 q 22 -6 32 12 q 10 20 -8 30 q -24 12 -42 -16z`} fill={i % 2 ? "#a8642a" : "#bd7434"} stroke="#8c4f1f" strokeWidth={1.5} />
      ))}
      <path d="M128 180 q 20 -26 40 0z" fill="#f4d94a" />
      <path d="M132 178 q 16 -18 32 0" stroke="#fff6b8" strokeWidth={2} fill="none" />
    </g>
  );
}

function Table() {
  const seats = [70, 145, 220, 295];
  return (
    <g>
      <rect x={20} y={70} width={360} height={160} rx={14} fill="#000" opacity={0.15} transform="translate(6 9)" />
      <rect x={20} y={70} width={360} height={160} rx={14} fill="#b98a58" />
      {[0, 1, 2, 3].map((i) => (
        <line key={i} x1={30} x2={370} y1={92 + i * 38} y2={92 + i * 38} stroke="#a77a4a" strokeWidth={1.4} />
      ))}
      {seats.map((x, i) => (
        <g key={`t${i}`}>
          <circle cx={x + 12} cy={104} r={22} fill="#fbf8f2" />
          <circle cx={x + 12} cy={104} r={14} fill={["#c2552a", "#e7c46a", "#b83b3b", "#7bb04d"][i]} />
          <circle cx={x + 12} cy={196} r={22} fill="#fbf8f2" />
          <circle cx={x + 12} cy={196} r={14} fill={["#e5a72a", "#c98a45", "#ef8a5a", "#c43c45"][i]} />
          <circle cx={x + 44} cy={128} r={9} fill="#f6e6a6" stroke="#fffaf0" strokeWidth={3} />
          <circle cx={x + 44} cy={172} r={9} fill="#f6e6a6" stroke="#fffaf0" strokeWidth={3} />
        </g>
      ))}
      <circle cx={200} cy={150} r={30} fill="#3a3a3a" />
      <circle cx={200} cy={150} r={22} fill="#a2523f" />
      <circle cx={200} cy={150} r={8} fill="#6a9a3c" />
      {/* 椅子 */}
      {seats.map((x, i) => (
        <g key={`c${i}`}>
          <rect x={x - 6} y={34} width={36} height={20} rx={8} fill="#000" opacity={0.12} />
          <rect x={x - 6} y={246} width={36} height={20} rx={8} fill="#000" opacity={0.12} />
        </g>
      ))}
    </g>
  );
}

export function FoodArt({ kind, tone = 0, className, title }: { kind: ArtKind; tone?: number; className?: string; title?: string }) {
  const t = Math.abs(tone) % palettes.length;
  const p = palettes[t];
  let body: React.ReactNode;
  switch (kind) {
    case "jingisukan":
      body = <Jingisukan tone={t} />;
      break;
    case "sushi":
      body = <Sushi />;
      break;
    case "seafood":
      body = <Seafood tone={t} />;
      break;
    case "ramen":
      body = <Ramen tone={t} />;
      break;
    case "soupcurry":
      body = <SoupCurry />;
      break;
    case "yakiniku":
      body = <Yakiniku tone={t} />;
      break;
    case "izakaya":
      body = <Izakaya />;
      break;
    case "washoku":
      body = <Washoku />;
      break;
    case "cafe":
      body = <Cafe />;
      break;
    case "table":
      body = <Table />;
      break;
    default:
      body = <Other />;
  }
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className={className} role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <Background p={p} tone={t} />
      {body}
    </svg>
  );
}

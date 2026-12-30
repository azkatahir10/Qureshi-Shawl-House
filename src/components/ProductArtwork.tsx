import { useState } from 'react';

interface ProductArtworkProps {
  artworkKey: string;
  imageUrl?: string;
  title: string;
  className?: string;
}

function Paisley({
  cx,
  cy,
  scale = 1,
  rotate = 0,
  fill = '#8B2B19',
  innerFill = '#F4F1EA',
  opacity = 1,
}: {
  cx: number;
  cy: number;
  scale?: number;
  rotate?: number;
  fill?: string;
  innerFill?: string;
  opacity?: number;
}) {
  return (
    <g transform={`translate(${cx}, ${cy}) rotate(${rotate}) scale(${scale})`} opacity={opacity}>
      <path
        d="M0 30 C-18 30 -24 10 -16 -6 C-8 -22 8 -28 20 -36 C12 -20 18 -10 20 4 C22 18 14 30 0 30 Z"
        fill={fill}
      />
      <path
        d="M0 20 C-10 20 -13 8 -8 -2 C-3 -12 5 -16 10 -21 C7 -11 10 -4 11 4 C12 12 7 20 0 20 Z"
        fill={innerFill}
        opacity={0.78}
      />
      <circle cx="0" cy="8" r="3.6" fill={fill} />
    </g>
  );
}

function DamaskCrest({
  cx,
  cy,
  scale = 1,
  fill = '#8B2B19',
  opacity = 1,
}: {
  cx: number;
  cy: number;
  scale?: number;
  fill?: string;
  opacity?: number;
}) {
  return (
    <g transform={`translate(${cx}, ${cy}) scale(${scale})`} fill={fill} opacity={opacity}>
      <path d="M0 -34 L13 -15 L30 0 L13 15 L0 34 L-13 15 L-30 0 L-13 -15 Z" />
      <path
        d="M0 -22 C7 -13 16 -7 20 0 C16 7 7 13 0 22 C-7 13 -16 7 -20 0 C-16 -7 -7 -13 0 -22 Z"
        fill="#ECE8E0"
        opacity={0.82}
      />
      <path d="M0 -13 L5 -5 L12 0 L5 5 L0 13 L-5 5 L-12 0 L-5 -5 Z" />
    </g>
  );
}

function ShawlFringe({
  xStart,
  y,
  count,
  step = 11,
  color = '#BDB3A1',
  direction = 1,
  length = 22,
}: {
  xStart: number;
  y: number;
  count: number;
  step?: number;
  color?: string;
  direction?: 1 | -1;
  length?: number;
}) {
  return (
    <g>
      {Array.from({ length: count }).map((_, idx) => {
        const x = xStart + idx * step;
        return (
          <line
            key={x}
            x1={x}
            y1={y}
            x2={x + (idx % 2 === 0 ? -0.8 : 0.8)}
            y2={y + direction * length}
            stroke={color}
            strokeWidth="2.1"
            strokeLinecap="round"
          />
        );
      })}
    </g>
  );
}

export function ProductArtwork({ artworkKey, imageUrl, title, className = '' }: ProductArtworkProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (imageUrl && imageUrl.trim().length > 0 && !imgFailed) {
    return (
      <img
        src={imageUrl}
        alt={title}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  return (
    <div
      className={`w-full h-full bg-[#ECE8E0] relative flex items-center justify-center overflow-hidden ${className}`}
      role="img"
      aria-label={title}
    >
      <svg viewBox="0 0 400 500" className="w-full h-full block" preserveAspectRatio="xMidYMid slice">
        <defs>
          <pattern id={`twill-${artworkKey}`} width="7" height="7" patternUnits="userSpaceOnUse">
            <path d="M0 7 L7 0" stroke="#D5CEC0" strokeWidth="0.45" opacity="0.55" />
          </pattern>
          <linearGradient id={`bg-${artworkKey}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F5F2EB" />
            <stop offset="100%" stopColor="#E1DAD0" />
          </linearGradient>
        </defs>
        <rect width="400" height="500" fill={`url(#bg-${artworkKey})`} />
        <rect width="400" height="500" fill={`url(#twill-${artworkKey})`} />
        <rect x="24" y="24" width="352" height="452" fill="none" stroke="#CFC7B7" strokeWidth="0.9" />

        {/* 1. Kashmiri Kani Weave Shawl */}
        {artworkKey === 'kashmiri-kani' && (
          <g>
            <ellipse cx="204" cy="422" rx="108" ry="15" fill="#1D1B18" opacity={0.1} />
            {/* Draped folded shawl stack */}
            <rect x="92" y="88" width="216" height="304" fill="#8B2B19" stroke="#681E10" strokeWidth="1.2" />
            {/* Fine antique ivory side border */}
            <rect x="106" y="88" width="14" height="304" fill="#E8DFCE" />
            <rect x="280" y="88" width="14" height="304" fill="#E8DFCE" />
            <rect x="122" y="88" width="3" height="304" fill="#1D1B18" opacity={0.5} />
            <rect x="275" y="88" width="3" height="304" fill="#1D1B18" opacity={0.5} />
            {/* Woven paisley lattice */}
            <Paisley cx={166} cy={146} scale={0.78} fill="#F2E9D8" innerFill="#8B2B19" />
            <Paisley cx={234} cy={146} scale={0.78} rotate={-10} fill="#F2E9D8" innerFill="#8B2B19" />
            <DamaskCrest cx={200} cy={228} scale={1.1} fill="#F2E9D8" opacity={0.94} />
            <Paisley cx={164} cy={306} scale={0.82} rotate={8} fill="#F2E9D8" innerFill="#8B2B19" />
            <Paisley cx={236} cy={306} scale={0.82} rotate={-8} fill="#F2E9D8" innerFill="#8B2B19" />
            {/* Pallu end band */}
            <rect x="92" y="360" width="216" height="20" fill="#E8DFCE" />
            <rect x="92" y="367" width="216" height="6" fill="#1D1B18" opacity={0.8} />
            <ShawlFringe xStart={98} y={392} count={19} step={11.3} color="#C7BDAA" direction={1} length={24} />
          </g>
        )}

        {/* 2. Kashmiri Sozni Bordered Shawl */}
        {artworkKey === 'kashmiri-sozni' && (
          <g>
            <ellipse cx="204" cy="418" rx="112" ry="15" fill="#1D1B18" opacity={0.09} />
            {/* Clean layered fold */}
            <rect x="86" y="100" width="228" height="288" fill="#F4F0E6" stroke="#CEC5B5" strokeWidth="1.2" />
            {/* Delicate Sozni embroidered frame */}
            <rect x="102" y="116" width="196" height="256" fill="none" stroke="#8B2B19" strokeWidth="7" />
            <rect x="114" y="128" width="172" height="232" fill="none" stroke="#1D1B18" strokeWidth="1.4" strokeDasharray="5 4" />
            {/* Corner paisleys */}
            <Paisley cx={136} cy={156} scale={0.55} rotate={20} fill="#8B2B19" innerFill="#F4F0E6" />
            <Paisley cx={264} cy={156} scale={0.55} rotate={-20} fill="#8B2B19" innerFill="#F4F0E6" />
            <Paisley cx={136} cy={332} scale={0.55} rotate={150} fill="#8B2B19" innerFill="#F4F0E6" />
            <Paisley cx={264} cy={332} scale={0.55} rotate={-150} fill="#8B2B19" innerFill="#F4F0E6" />
            {/* Diagonal fold crease line */}
            <path d="M86 246 Q200 264 314 242" fill="none" stroke="#D5CCBC" strokeWidth="4" />
            <DamaskCrest cx={200} cy={244} scale={0.78} fill="#8B2B19" opacity={0.85} />
            <ShawlFringe xStart={94} y={388} count={20} step={11.2} color="#B8AE9D" direction={1} length={22} />
          </g>
        )}

        {/* 3. Pure Soft Pashmina Wrap */}
        {artworkKey === 'pashmina-wrap' && (
          <g>
            <ellipse cx="204" cy="416" rx="108" ry="16" fill="#1D1B18" opacity={0.09} />
            {/* Soft draped double-layer Pashmina */}
            <path
              d="M94 114 Q200 100 306 114 L318 378 Q200 392 82 378 Z"
              fill="#EFEAE0"
              stroke="#CFC6B7"
              strokeWidth="1.2"
            />
            {/* Front folded drape layer */}
            <path
              d="M116 142 Q200 130 284 142 L292 310 Q200 326 108 310 Z"
              fill="#F7F5EF"
              stroke="#D5CCBD"
              strokeWidth="1"
            />
            {/* Subtle madder selvedge accent */}
            <path d="M110 290 Q200 304 290 290" fill="none" stroke="#8B2B19" strokeWidth="2.5" opacity={0.75} />
            <path d="M86 364 Q200 376 314 364" fill="none" stroke="#C5BBAA" strokeWidth="2" />
            {/* Small woven QHS mark */}
            <rect x="168" y="210" width="64" height="22" fill="#1D1B18" opacity={0.92} />
            <text x="200" y="225" textAnchor="middle" fill="#F6F4EF" fontSize="9.5" fontFamily="serif" letterSpacing="3">
              QHS
            </text>
            <ShawlFringe xStart={90} y={378} count={21} step={11} color="#B8AE9D" direction={1} length={28} />
          </g>
        )}

        {/* 4. Bordered Pashmina Heirloom Shawl */}
        {artworkKey === 'pashmina-border' && (
          <g>
            <ellipse cx="204" cy="416" rx="110" ry="15" fill="#1D1B18" opacity={0.09} />
            {/* Soft stone body */}
            <rect x="92" y="92" width="216" height="296" fill="#E9E3D7" stroke="#C9C0B0" strokeWidth="1.2" />
            {/* Wide woven madder pallu panels */}
            <rect x="92" y="92" width="216" height="44" fill="#7D2516" />
            <rect x="92" y="344" width="216" height="44" fill="#7D2516" />
            {/* Gold hairline trims */}
            <line x1="92" y1="142" x2="308" y2="142" stroke="#B68B44" strokeWidth="2.2" />
            <line x1="92" y1="338" x2="308" y2="338" stroke="#B68B44" strokeWidth="2.2" />
            {/* Small repeated crests in pallu */}
            {[132, 200, 268].map((x) => (
              <g key={x}>
                <DamaskCrest cx={x} cy={114} scale={0.4} fill="#F2E9D8" />
                <DamaskCrest cx={x} cy={366} scale={0.4} fill="#F2E9D8" />
              </g>
            ))}
            {/* Minimal clean center fold crease */}
            <path d="M92 242 Q200 250 308 242" fill="none" stroke="#CFC6B6" strokeWidth="2.5" />
            <ShawlFringe xStart={98} y={388} count={19} step={11.3} color="#C3B9A6" direction={1} length={24} />
          </g>
        )}

        {/* 5. Madder Jamawar Bridal Shawl */}
        {artworkKey === 'jamawar-bridal' && (
          <g>
            <ellipse cx="204" cy="422" rx="112" ry="15" fill="#1D1B18" opacity={0.11} />
            <rect x="88" y="84" width="224" height="310" fill="#6E1F13" stroke="#4D140B" strokeWidth="1.2" />
            {/* Antique gold Jamawar border frame */}
            <rect x="102" y="98" width="196" height="282" fill="none" stroke="#C7A054" strokeWidth="4.5" />
            <rect x="112" y="108" width="176" height="262" fill="none" stroke="#F0E3C6" strokeWidth="1.1" />
            {/* Dense heirloom Jamawar medallions */}
            {[152, 248].map((x) =>
              [148, 240, 330].map((y) => (
                <DamaskCrest key={`${x}-${y}`} cx={x} cy={y} scale={0.58} fill="#D9B76E" opacity={0.92} />
              ))
            )}
            <DamaskCrest cx={200} cy={194} scale={0.92} fill="#F2E6CC" opacity={0.95} />
            <DamaskCrest cx={200} cy={286} scale={0.92} fill="#F2E6CC" opacity={0.95} />
            <ShawlFringe xStart={96} y={394} count={19} step={11.5} color="#C7A054" direction={1} length={22} />
          </g>
        )}

        {/* 6. Antique Motif Jamawar Shawl */}
        {artworkKey === 'jamawar-antique' && (
          <g>
            <ellipse cx="204" cy="420" rx="110" ry="15" fill="#1D1B18" opacity={0.1} />
            <rect x="92" y="88" width="216" height="302" fill="#2A241E" stroke="#1D1B18" strokeWidth="1.2" />
            <rect x="106" y="102" width="188" height="274" fill="none" stroke="#8B2B19" strokeWidth="8" />
            <rect x="118" y="114" width="164" height="250" fill="none" stroke="#C9A258" strokeWidth="1.3" />
            {/* Repeating antique paisleys */}
            <Paisley cx={162} cy={166} scale={0.85} fill="#C9A258" innerFill="#8B2B19" />
            <Paisley cx={238} cy={166} scale={0.85} rotate={-10} fill="#C9A258" innerFill="#8B2B19" />
            <DamaskCrest cx={200} cy={240} scale={1.1} fill="#8B2B19" opacity={0.98} />
            <Paisley cx={162} cy={312} scale={0.85} rotate={10} fill="#C9A258" innerFill="#8B2B19" />
            <Paisley cx={238} cy={312} scale={0.85} rotate={-10} fill="#C9A258" innerFill="#8B2B19" />
            <ShawlFringe xStart={98} y={390} count={19} step={11.3} color="#C9A258" direction={1} length={22} />
          </g>
        )}

        {/* 7. Classic Plain Fine Wool Shawl */}
        {artworkKey === 'plain-wool' && (
          <g>
            <ellipse cx="204" cy="414" rx="112" ry="15" fill="#1D1B18" opacity={0.11} />
            {/* Stacked folded plain wool shawls */}
            <rect x="86" y="290" width="228" height="82" rx="6" fill="#23201C" stroke="#181613" strokeWidth="1" />
            <rect x="82" y="210" width="236" height="88" rx="7" fill="#6F2316" stroke="#53190F" strokeWidth="1" />
            <rect x="86" y="128" width="228" height="90" rx="7" fill="#E8E1D3" stroke="#CBC1B0" strokeWidth="1.1" />
            {/* Soft woven selvage lines */}
            <line x1="86" y1="196" x2="314" y2="196" stroke="#8B2B19" strokeWidth="1.6" opacity={0.45} />
            <line x1="82" y1="278" x2="318" y2="278" stroke="#E8E1D3" strokeWidth="1.3" opacity={0.35} />
            <ShawlFringe xStart={94} y={372} count={20} step={11.1} color="#B8AE9D" direction={1} length={28} />
          </g>
        )}

        {/* 8. Soft Twill Plain Shawl */}
        {artworkKey === 'plain-twill' && (
          <g>
            <ellipse cx="204" cy="412" rx="108" ry="15" fill="#1D1B18" opacity={0.09} />
            {/* Layered diagonal fold */}
            <rect x="96" y="102" width="208" height="278" fill="#8B7E6D" stroke="#716556" strokeWidth="1.2" />
            <path d="M96 102 L304 102 L262 380 L96 380 Z" fill="#A39582" opacity={0.45} />
            {/* Crisp minimalist edge stitch */}
            <rect x="110" y="116" width="180" height="250" fill="none" stroke="#EFECE5" strokeWidth="1.2" opacity={0.55} />
            <rect x="166" y="316" width="68" height="22" fill="#F6F4EF" />
            <text x="200" y="331" textAnchor="middle" fill="#1D1B18" fontSize="9.5" fontFamily="serif" letterSpacing="3">
              QHS
            </text>
            <ShawlFringe xStart={102} y={380} count={19} step={11} color="#CFC6B7" direction={1} length={24} />
          </g>
        )}

        {/* 9. Men's Heritage Bordered Doshala */}
        {artworkKey === 'mens-doshala' && (
          <g>
            <ellipse cx="204" cy="418" rx="112" ry="15" fill="#1D1B18" opacity={0.11} />
            {/* Dignified charcoal wool body */}
            <rect x="88" y="90" width="224" height="296" fill="#322F2B" stroke="#1D1B18" strokeWidth="1.2" />
            {/* Restrained architectural woven border stripes */}
            <rect x="108" y="90" width="10" height="296" fill="#D5C8B0" opacity={0.88} />
            <rect x="282" y="90" width="10" height="296" fill="#D5C8B0" opacity={0.88} />
            <rect x="124" y="90" width="3" height="296" fill="#8B2B19" />
            <rect x="273" y="90" width="3" height="296" fill="#8B2B19" />
            <rect x="88" y="352" width="224" height="12" fill="#D5C8B0" opacity={0.88} />
            <rect x="88" y="344" width="224" height="3.5" fill="#8B2B19" />
            <rect x="88" y="106" width="224" height="12" fill="#D5C8B0" opacity={0.88} />
            <rect x="88" y="122" width="224" height="3.5" fill="#8B2B19" />
            <ShawlFringe xStart={96} y={386} count={19} step={11.5} color="#A69C8B" direction={1} length={24} />
          </g>
        )}

        {/* Fallback elegant monogram crest plate for custom shawls without photo */}
        {![
          'kashmiri-kani',
          'kashmiri-sozni',
          'pashmina-wrap',
          'pashmina-border',
          'jamawar-bridal',
          'jamawar-antique',
          'plain-wool',
          'plain-twill',
          'mens-doshala',
        ].includes(artworkKey) && (
          <g>
            <rect x="92" y="94" width="216" height="292" fill="#EFECE5" stroke="#CFC7B7" strokeWidth="1.2" />
            <DamaskCrest cx={200} cy={224} scale={1.45} fill="#8B2B19" />
            <text x="200" y="328" textAnchor="middle" fill="#1D1B18" fontSize="16" fontFamily="serif" letterSpacing="5">
              QHS
            </text>
            <ShawlFringe xStart={98} y={386} count={19} step={11.3} color="#C3B9A6" direction={1} length={22} />
          </g>
        )}
      </svg>
    </div>
  );
}

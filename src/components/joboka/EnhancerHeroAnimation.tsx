/**
 * Transparent, responsive 10s-looping 3D-styled vector cartoon hero animation
 * showing a candidate transformed inside the "Joboka Enhancer" machine.
 */
export function EnhancerHeroAnimation() {
  return (
    <div className="relative mx-auto w-full max-w-[560px] select-none">
      <style>{`
        .je-root {
          --je-dur: 10s;
        }
        .je-before-wrap {
          animation: je-before-walk var(--je-dur) cubic-bezier(0.42, 0, 0.25, 1) infinite;
          transform-origin: 120px 330px;
        }
        .je-before-bob {
          animation: je-stride-bob var(--je-dur) ease-in-out infinite;
        }
        .je-before-leg-l {
          transform-origin: 108px 344px;
          animation: je-before-swing-l var(--je-dur) ease-in-out infinite;
        }
        .je-before-leg-r {
          transform-origin: 124px 344px;
          animation: je-before-swing-r var(--je-dur) ease-in-out infinite;
        }
        .je-before-arm-l {
          transform-origin: 102px 278px;
          animation: je-before-swing-r var(--je-dur) ease-in-out infinite;
        }
        .je-before-arm-r {
          transform-origin: 132px 278px;
          animation: je-before-swing-l var(--je-dur) ease-in-out infinite;
        }

        .je-after-wrap {
          animation: je-after-emerge var(--je-dur) cubic-bezier(0.22, 1, 0.36, 1) infinite;
          transform-origin: 340px 330px;
        }
        .je-after-bob {
          animation: je-after-stride-bob var(--je-dur) ease-in-out infinite;
        }
        .je-after-leg-l {
          transform-origin: 332px 342px;
          animation: je-after-swing-l var(--je-dur) ease-in-out infinite;
        }
        .je-after-leg-r {
          transform-origin: 348px 342px;
          animation: je-after-swing-r var(--je-dur) ease-in-out infinite;
        }
        .je-after-arm-l {
          transform-origin: 322px 276px;
          animation: je-after-swing-r var(--je-dur) ease-in-out infinite;
        }
        .je-after-arm-r {
          transform-origin: 356px 276px;
          animation: je-after-wave var(--je-dur) ease-in-out infinite;
        }

        .je-label-nothing {
          animation: je-nothing-float var(--je-dur) ease-in-out infinite;
        }
        .je-label-goals {
          animation: je-goals-float var(--je-dur) ease-in-out infinite;
        }

        .je-machine-glow {
          animation: je-pod-glow var(--je-dur) ease-in-out infinite;
        }
        .je-scan-beam {
          animation: je-scan-sweep var(--je-dur) ease-in-out infinite;
        }
        .je-portal-aura {
          animation: je-portal-pulse var(--je-dur) ease-in-out infinite;
        }

        .je-sparkle {
          transform-box: fill-box;
          transform-origin: center;
          animation: je-sparkle-pop var(--je-dur) ease-in-out infinite;
        }
        .je-sparkle-2 { animation-delay: 0.25s; }
        .je-sparkle-3 { animation-delay: 0.5s; }
        .je-sparkle-4 { animation-delay: 0.15s; }
        .je-sparkle-5 { animation-delay: 0.4s; }

        .je-confetti {
          transform-box: fill-box;
          transform-origin: center;
          animation: je-confetti-burst var(--je-dur) cubic-bezier(0.16, 1, 0.3, 1) infinite;
        }
        .je-confetti-b { animation-name: je-confetti-burst-b; }
        .je-confetti-c { animation-name: je-confetti-burst-c; }

        @keyframes je-before-walk {
          0%   { opacity: 0; transform: translateX(-32px) scale(0.95); }
          6%   { opacity: 1; transform: translateX(-18px) scale(1); }
          32%  { opacity: 1; transform: translateX(170px) scale(0.96); }
          37%  { opacity: 0; transform: translateX(198px) scale(0.84); }
          100% { opacity: 0; transform: translateX(198px) scale(0.84); }
        }

        @keyframes je-stride-bob {
          0%, 8%, 16%, 24%, 32%, 100% { transform: translateY(0px); }
          4%, 12%, 20%, 28% { transform: translateY(-4px); }
        }

        @keyframes je-before-swing-l {
          0%, 36%, 100% { transform: rotate(0deg); }
          4%, 12%, 20%, 28% { transform: rotate(18deg); }
          8%, 16%, 24%, 32% { transform: rotate(-18deg); }
        }

        @keyframes je-before-swing-r {
          0%, 36%, 100% { transform: rotate(0deg); }
          4%, 12%, 20%, 28% { transform: rotate(-18deg); }
          8%, 16%, 24%, 32% { transform: rotate(18deg); }
        }

        @keyframes je-nothing-float {
          0%   { opacity: 0; transform: translateY(6px); }
          7%   { opacity: 1; transform: translateY(0px); }
          18%  { opacity: 1; transform: translateY(-5px); }
          31%  { opacity: 1; transform: translateY(0px); }
          36%  { opacity: 0; transform: translateY(-6px); }
          100% { opacity: 0; transform: translateY(-6px); }
        }

        @keyframes je-pod-glow {
          0%, 30% { opacity: 0.18; }
          38%     { opacity: 0.95; }
          56%     { opacity: 1; }
          64%     { opacity: 0.35; }
          100%    { opacity: 0.18; }
        }

        @keyframes je-portal-pulse {
          0%, 30% { opacity: 0.2; transform: scale(0.96); }
          42%     { opacity: 0.95; transform: scale(1.04); }
          52%     { opacity: 1; transform: scale(1.07); }
          62%     { opacity: 0.3; transform: scale(0.98); }
          100%    { opacity: 0.2; transform: scale(0.96); }
        }

        @keyframes je-scan-sweep {
          0%, 33% { opacity: 0; transform: translateY(-65px); }
          37%     { opacity: 1; transform: translateY(-65px); }
          45%     { opacity: 1; transform: translateY(72px); }
          53%     { opacity: 1; transform: translateY(-60px); }
          59%     { opacity: 0; transform: translateY(68px); }
          100%    { opacity: 0; transform: translateY(68px); }
        }

        @keyframes je-sparkle-pop {
          0%, 33% { opacity: 0; transform: scale(0.2) rotate(0deg); }
          40%     { opacity: 1; transform: scale(1.15) rotate(25deg); }
          48%     { opacity: 0.55; transform: scale(0.8) rotate(60deg); }
          55%     { opacity: 1; transform: scale(1.2) rotate(95deg); }
          63%     { opacity: 0; transform: scale(0.2) rotate(130deg); }
          100%    { opacity: 0; transform: scale(0.2) rotate(130deg); }
        }

        @keyframes je-after-emerge {
          0%, 54% { opacity: 0; transform: translateX(-16px) scale(0.84); }
          60%     { opacity: 1; transform: translateX(28px) scale(1); }
          78%     { opacity: 1; transform: translateX(174px) scale(1.03); }
          91%     { opacity: 1; transform: translateX(178px) scale(1.03); }
          97%     { opacity: 0; transform: translateX(190px) scale(0.96); }
          100%    { opacity: 0; transform: translateX(190px) scale(0.96); }
        }

        @keyframes je-after-stride-bob {
          0%, 56%, 64%, 72%, 78%, 90%, 100% { transform: translateY(0px); }
          60%, 68%, 75% { transform: translateY(-5px); }
          84% { transform: translateY(-3px); }
        }

        @keyframes je-after-swing-l {
          0%, 55%, 78%, 100% { transform: rotate(0deg); }
          60%, 68%, 74% { transform: rotate(17deg); }
          64%, 71% { transform: rotate(-17deg); }
        }

        @keyframes je-after-swing-r {
          0%, 55%, 78%, 100% { transform: rotate(0deg); }
          60%, 68%, 74% { transform: rotate(-17deg); }
          64%, 71% { transform: rotate(17deg); }
        }

        @keyframes je-after-wave {
          0%, 55% { transform: rotate(0deg); }
          60%, 68% { transform: rotate(15deg); }
          64%, 72% { transform: rotate(-15deg); }
          79% { transform: rotate(-118deg); }
          84% { transform: rotate(-132deg); }
          89% { transform: rotate(-114deg); }
          96%, 100% { transform: rotate(0deg); }
        }

        @keyframes je-goals-float {
          0%, 58% { opacity: 0; transform: translateY(10px) scale(0.9); }
          64%     { opacity: 1; transform: translateY(0px) scale(1.03); }
          77%     { opacity: 1; transform: translateY(-6px) scale(1); }
          91%     { opacity: 1; transform: translateY(-2px) scale(1); }
          97%     { opacity: 0; transform: translateY(-10px) scale(0.95); }
          100%    { opacity: 0; transform: translateY(-10px) scale(0.95); }
        }

        @keyframes je-confetti-burst {
          0%, 58% { opacity: 0; transform: translate(0px, 28px) scale(0.3) rotate(0deg); }
          64%     { opacity: 1; transform: translate(-18px, -22px) scale(1) rotate(90deg); }
          80%     { opacity: 0.95; transform: translate(-28px, 34px) scale(0.95) rotate(240deg); }
          92%     { opacity: 0; transform: translate(-32px, 78px) scale(0.75) rotate(340deg); }
          100%    { opacity: 0; }
        }

        @keyframes je-confetti-burst-b {
          0%, 58% { opacity: 0; transform: translate(0px, 24px) scale(0.3) rotate(0deg); }
          65%     { opacity: 1; transform: translate(18px, -32px) scale(1.05) rotate(-100deg); }
          82%     { opacity: 0.95; transform: translate(32px, 28px) scale(0.95) rotate(-250deg); }
          93%     { opacity: 0; transform: translate(38px, 76px) scale(0.7) rotate(-360deg); }
          100%    { opacity: 0; }
        }

        @keyframes je-confetti-burst-c {
          0%, 58% { opacity: 0; transform: translate(0px, 22px) scale(0.3) rotate(0deg); }
          64%     { opacity: 1; transform: translate(4px, -42px) scale(1) rotate(120deg); }
          82%     { opacity: 0.95; transform: translate(-8px, 16px) scale(0.9) rotate(280deg); }
          94%     { opacity: 0; transform: translate(-10px, 68px) scale(0.7) rotate(390deg); }
          100%    { opacity: 0; }
        }

        @media (prefers-reduced-motion: reduce) {
          .je-before-wrap,
          .je-before-bob,
          .je-before-leg-l,
          .je-before-leg-r,
          .je-before-arm-l,
          .je-before-arm-r,
          .je-after-wrap,
          .je-after-bob,
          .je-after-leg-l,
          .je-after-leg-r,
          .je-after-arm-l,
          .je-after-arm-r,
          .je-label-nothing,
          .je-label-goals,
          .je-machine-glow,
          .je-scan-beam,
          .je-portal-aura,
          .je-sparkle,
          .je-confetti {
            animation: none !important;
          }
          .je-before-wrap,
          .je-label-nothing {
            opacity: 0.92;
            transform: translateX(0px);
          }
          .je-after-wrap,
          .je-label-goals {
            opacity: 1;
            transform: translateX(176px);
          }
          .je-scan-beam { opacity: 0.7; }
          .je-confetti { opacity: 0.9; }
        }
      `}</style>

      <svg
        viewBox="0 0 640 460"
        className="je-root h-auto w-full overflow-visible bg-transparent"
        role="img"
        aria-label="3D cartoon animation of a disappointed professional entering the Joboka Enhancer machine with Nothing achieved, being scanned with glowing green lights, and emerging smiling in professional attire with Goals achieved and confetti."
      >
        <defs>
          {/* Machine 3D Glossy Gradients */}
          <linearGradient id="je-shell-white" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="55%" stopColor="#F2FBF5" />
            <stop offset="100%" stopColor="#D7EDE0" />
          </linearGradient>
          <linearGradient id="je-green-body" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1FA365" />
            <stop offset="45%" stopColor="#075B43" />
            <stop offset="100%" stopColor="#043A2A" />
          </linearGradient>
          <linearGradient id="je-green-bright" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#A5EB6E" />
            <stop offset="50%" stopColor="#7CC04B" />
            <stop offset="100%" stopColor="#26874E" />
          </linearGradient>
          <linearGradient id="je-base-metal" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="45%" stopColor="#DCECE3" />
            <stop offset="100%" stopColor="#9DBFAF" />
          </linearGradient>
          <linearGradient id="je-chamber-bg" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#084836" />
            <stop offset="55%" stopColor="#0B6D4E" />
            <stop offset="100%" stopColor="#118E63" />
          </linearGradient>
          <radialGradient id="je-portal-rad" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#C8FF9B" stopOpacity="0.95" />
            <stop offset="45%" stopColor="#65D67D" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#075B43" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="je-scan-grad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#B9FF8D" stopOpacity="0" />
            <stop offset="48%" stopColor="#9BF87F" stopOpacity="0.95" />
            <stop offset="52%" stopColor="#FFFFFF" stopOpacity="1" />
            <stop offset="100%" stopColor="#4ADE80" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="je-glass-shine" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.58" />
            <stop offset="35%" stopColor="#FFFFFF" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.02" />
          </linearGradient>

          {/* Character 3D Glossy Gradients */}
          <radialGradient id="je-skin" cx="38%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#FFE1C8" />
            <stop offset="65%" stopColor="#F4BE98" />
            <stop offset="100%" stopColor="#D6946C" />
          </radialGradient>
          <linearGradient id="je-hair" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3B4252" />
            <stop offset="100%" stopColor="#161A23" />
          </linearGradient>
          <linearGradient id="je-sad-shirt" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#B8C4CC" />
            <stop offset="100%" stopColor="#7C8B99" />
          </linearGradient>
          <linearGradient id="je-sad-pants" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#5B6775" />
            <stop offset="100%" stopColor="#39434F" />
          </linearGradient>
          <linearGradient id="je-suit" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0E7B5A" />
            <stop offset="55%" stopColor="#074B37" />
            <stop offset="100%" stopColor="#032C20" />
          </linearGradient>
          <linearGradient id="je-suit-pants" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#1E3630" />
            <stop offset="100%" stopColor="#0D1E19" />
          </linearGradient>
          <linearGradient id="je-gold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFE57F" />
            <stop offset="100%" stopColor="#E5A21B" />
          </linearGradient>

          <filter id="je-soft-shadow" x="-25%" y="-25%" width="150%" height="150%">
            <feDropShadow dx="0" dy="8" stdDeviation="8" floodColor="#053325" floodOpacity="0.16" />
          </filter>
          <filter id="je-glow-fx" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="8" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <clipPath id="je-chamber-clip">
            <rect x="249" y="160" width="142" height="202" rx="68" />
          </clipPath>
        </defs>

        {/* Ground Realistic Contact Shadows */}
        <ellipse cx="320" cy="402" rx="138" ry="20" fill="#073C35" opacity="0.14" />
        <ellipse cx="320" cy="399" rx="108" ry="13" fill="#073C35" opacity="0.18" />

        {/* === BEFORE CHARACTER ("Nothing achieved.") === */}
        <g className="je-before-wrap">
          <ellipse cx="116" cy="394" rx="28" ry="7" fill="#073C35" opacity="0.15" />

          {/* Floating Label: Nothing achieved. */}
          <g className="je-label-nothing" filter="url(#je-soft-shadow)">
            <rect
              x="38"
              y="144"
              width="156"
              height="36"
              rx="18"
              fill="#FFFFFF"
              stroke="#DCE5DF"
              strokeWidth="1.5"
            />
            <circle cx="57" cy="162" r="7" fill="#FDE8E8" />
            <path
              d="M54 159 L60 165 M60 159 L54 165"
              stroke="#DC2626"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <text
              x="71"
              y="167"
              fill="#334155"
              fontSize="12.5"
              fontWeight="700"
              fontFamily="Inter, system-ui, sans-serif"
            >
              Nothing achieved.
            </text>
            <path d="M110 180 L116 188 L122 180 Z" fill="#FFFFFF" />
          </g>

          <g className="je-before-bob">
            {/* Back Arm */}
            <g className="je-before-arm-l">
              <path
                d="M104 280 C95 298, 92 315, 96 326"
                stroke="#8594A1"
                strokeWidth="12"
                strokeLinecap="round"
                fill="none"
              />
              <circle cx="96" cy="328" r="6.5" fill="url(#je-skin)" />
            </g>

            {/* Legs */}
            <g className="je-before-leg-l">
              <path
                d="M109 342 L103 382"
                stroke="url(#je-sad-pants)"
                strokeWidth="15"
                strokeLinecap="round"
              />
              <rect x="94" y="378" width="22" height="10" rx="5" fill="#2A313A" />
            </g>
            <g className="je-before-leg-r">
              <path
                d="M123 342 L129 382"
                stroke="url(#je-sad-pants)"
                strokeWidth="15"
                strokeLinecap="round"
              />
              <rect x="120" y="378" width="22" height="10" rx="5" fill="#1F252D" />
            </g>

            {/* Slumped Torso (Casual Hoodie/Tee) */}
            <path
              d="M96 278 C96 266, 138 266, 138 282 L134 344 C134 350, 100 350, 100 344 Z"
              fill="url(#je-sad-shirt)"
            />
            <path
              d="M103 280 C106 272, 122 272, 126 278"
              stroke="#FFFFFF"
              strokeOpacity="0.35"
              strokeWidth="3"
              strokeLinecap="round"
              fill="none"
            />

            {/* Head & Disappointed Expression (tilted forward slightly) */}
            <g transform="translate(3, 5) rotate(6 118 242)">
              <rect x="111" y="256" width="12" height="16" rx="6" fill="url(#je-skin)" />
              <circle cx="118" cy="236" r="24" fill="url(#je-skin)" />
              {/* Messy Hair */}
              <path
                d="M94 234 C93 212, 118 202, 136 213 C145 219, 144 232, 138 235 C135 224, 121 221, 108 224 C101 226, 98 232, 94 234 Z"
                fill="url(#je-hair)"
              />
              {/* Specular face highlight */}
              <ellipse cx="110" cy="228" rx="6" ry="3.5" fill="#FFFFFF" opacity="0.22" />
              {/* Sad Brows & Eyes */}
              <path
                d="M111 232 L118 230 M126 230 L133 232"
                stroke="#2A2F3A"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <circle cx="115" cy="236" r="2.4" fill="#1E242D" />
              <circle cx="129" cy="236" r="2.4" fill="#1E242D" />
              {/* Downturned frown */}
              <path
                d="M116 247 Q122 242 128 247"
                stroke="#9C573E"
                strokeWidth="2.3"
                strokeLinecap="round"
                fill="none"
              />
            </g>

            {/* Front Arm holding crumpled folder */}
            <g className="je-before-arm-r">
              <path
                d="M130 282 C137 298, 138 312, 134 323"
                stroke="#A5B4C0"
                strokeWidth="12"
                strokeLinecap="round"
                fill="none"
              />
              <circle cx="134" cy="325" r="6.5" fill="url(#je-skin)" />
              <rect
                x="130"
                y="320"
                width="18"
                height="13"
                rx="2"
                transform="rotate(14 134 325)"
                fill="#E2E8F0"
                stroke="#94A3B8"
                strokeWidth="1"
              />
            </g>
          </g>
        </g>

        {/* === FUTURISTIC MACHINE: JOBOKA ENHANCER (Center) === */}
        <g filter="url(#je-soft-shadow)">
          {/* Stepped Chrome & White Base Platform */}
          <rect x="206" y="384" width="228" height="18" rx="9" fill="url(#je-base-metal)" />
          <rect x="220" y="370" width="200" height="18" rx="9" fill="url(#je-green-body)" />
          <rect x="236" y="374" width="168" height="4" rx="2" fill="#A5EB6E" opacity="0.7" />

          {/* Left & Right Glossy Entry/Exit Arch Pillars */}
          <rect x="218" y="138" width="204" height="236" rx="88" fill="url(#je-shell-white)" />
          <rect
            x="224"
            y="144"
            width="192"
            height="224"
            rx="82"
            fill="none"
            stroke="url(#je-green-body)"
            strokeWidth="10"
          />

          {/* Top Glossy Specular Rim */}
          <path
            d="M250 154 C280 138, 360 138, 390 154"
            stroke="#FFFFFF"
            strokeWidth="5"
            strokeLinecap="round"
            fill="none"
            opacity="0.9"
          />

          {/* Glowing Inner Chamber */}
          <rect x="249" y="160" width="142" height="202" rx="68" fill="url(#je-chamber-bg)" />

          {/* Pulsing Magical Aura */}
          <ellipse
            cx="320"
            cy="264"
            rx="66"
            ry="88"
            fill="url(#je-portal-rad)"
            className="je-portal-aura"
          />

          {/* Clipped Scanning Lights & Tech Rings Inside Chamber */}
          <g clipPath="url(#je-chamber-clip)">
            <ellipse cx="320" cy="346" rx="52" ry="10" fill="#9FF67C" className="je-machine-glow" />
            {/* Grid Lines Inside Chamber */}
            <path
              d="M265 200 H375 M255 240 H385 M255 280 H385 M265 320 H375"
              stroke="#7CC04B"
              strokeOpacity="0.24"
              strokeWidth="1"
            />
            {/* Vertical Laser Scan Beam */}
            <g className="je-scan-beam" filter="url(#je-glow-fx)">
              <rect x="248" y="232" width="144" height="36" fill="url(#je-scan-grad)" />
              <line x1="250" y1="250" x2="390" y2="250" stroke="#FFFFFF" strokeWidth="2.5" />
            </g>
          </g>

          {/* Curved 3D Glass Reflection Overlay */}
          <path
            d="M254 226 C254 182, 286 164, 324 164 C338 164, 352 167, 362 173 C316 178, 282 216, 268 296 C258 274, 254 252, 254 226 Z"
            fill="url(#je-glass-shine)"
          />

          {/* Crown Brand Header: Joboka Logo Mark + "JOBOKA ENHANCER" */}
          <g transform="translate(0, -10)">
            <rect
              x="234"
              y="100"
              width="172"
              height="44"
              rx="22"
              fill="url(#je-green-body)"
              stroke="#FFFFFF"
              strokeWidth="2.5"
            />
            <rect x="244" y="104" width="152" height="8" rx="4" fill="#FFFFFF" opacity="0.18" />
            {/* Authentic Joboka Leaf Mark */}
            <g transform="translate(248, 107) scale(0.64)">
              <path d="M4 30c3 7 10 10 16 8-6 4-15 2-18-5z" fill="#B9E38A" />
              <path
                d="M25 14v15c0 7-5 12-12 12-3 0-6-1-8-3 3 1 6 1 8 0 4-2 6-5 6-10V14z"
                fill="#FFFFFF"
              />
              <circle cx="22.2" cy="7" r="3.6" fill="#B9E38A" />
              <path d="M28 18c5 0 9 3 10 8-3-2-6-3-10-3z" fill="#7CC04B" />
            </g>
            <text
              x="278"
              y="126.5"
              fill="#FFFFFF"
              fontSize="12"
              fontWeight="800"
              letterSpacing="0.55"
              fontFamily="Plus Jakarta Sans, Inter, system-ui, sans-serif"
            >
              JOBOKA ENHANCER
            </text>
          </g>

          {/* Status Indicator Light */}
          <circle
            cx="320"
            cy="152"
            r="5"
            fill="#A5EB6E"
            stroke="#FFFFFF"
            strokeWidth="1.5"
            className="je-machine-glow"
          />
        </g>

        {/* Magical Scanning Sparkles around Machine */}
        <g filter="url(#je-glow-fx)">
          <path
            d="M242 198 L245 206 L253 209 L245 212 L242 220 L239 212 L231 209 L239 206 Z"
            fill="#FFF7C2"
            className="je-sparkle"
          />
          <path
            d="M394 188 L397 196 L405 199 L397 202 L394 210 L391 202 L383 199 L391 196 Z"
            fill="#A7F3D0"
            className="je-sparkle je-sparkle-2"
          />
          <path
            d="M282 292 L284 298 L290 300 L284 302 L282 308 L280 302 L274 300 L280 298 Z"
            fill="#FFFFFF"
            className="je-sparkle je-sparkle-3"
          />
          <path
            d="M362 284 L365 292 L373 295 L365 298 L362 306 L359 298 L351 295 L359 292 Z"
            fill="#FFE57F"
            className="je-sparkle je-sparkle-4"
          />
          <path
            d="M322 214 L325 222 L333 225 L325 228 L322 236 L319 228 L311 225 L319 222 Z"
            fill="#B9FF8D"
            className="je-sparkle je-sparkle-5"
          />
        </g>

        {/* === AFTER CHARACTER ("Goals achieved!" + Celebratory Confetti) === */}
        <g className="je-after-wrap">
          <ellipse cx="340" cy="394" rx="30" ry="7.5" fill="#073C35" opacity="0.18" />

          {/* Celebratory Confetti */}
          <g>
            <rect
              x="315"
              y="188"
              width="8"
              height="8"
              rx="2"
              fill="#7CC04B"
              className="je-confetti"
            />
            <circle
              cx="352"
              cy="182"
              r="4.5"
              fill="#F5B731"
              className="je-confetti je-confetti-b"
            />
            <rect
              x="336"
              y="174"
              width="9"
              height="5"
              rx="2"
              fill="#075B43"
              className="je-confetti je-confetti-c"
            />
            <rect
              x="302"
              y="214"
              width="7"
              height="7"
              rx="1.5"
              fill="#FFE57F"
              className="je-confetti je-confetti-b"
            />
            <circle cx="370" cy="212" r="4" fill="#3FA34D" className="je-confetti" />
            <rect
              x="362"
              y="194"
              width="8"
              height="5"
              rx="2"
              fill="#FFFFFF"
              stroke="#7CC04B"
              strokeWidth="1"
              className="je-confetti je-confetti-c"
            />
            <path
              d="M324 196 L327 202 L333 204 L327 206 L324 212 L321 206 L315 204 L321 202 Z"
              fill="url(#je-gold)"
              className="je-confetti"
            />
          </g>

          {/* Floating Label: Goals achieved! */}
          <g className="je-label-goals" filter="url(#je-soft-shadow)">
            <rect
              x="266"
              y="142"
              width="152"
              height="38"
              rx="19"
              fill="#075B43"
              stroke="#A5EB6E"
              strokeWidth="1.8"
            />
            <circle cx="286" cy="161" r="8.5" fill="#7CC04B" />
            <path
              d="M282.5 161 L285.5 164 L290.5 158"
              stroke="#FFFFFF"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            <text
              x="301"
              y="166"
              fill="#FFFFFF"
              fontSize="13"
              fontWeight="800"
              fontFamily="Plus Jakarta Sans, Inter, system-ui, sans-serif"
            >
              Goals achieved!
            </text>
            <path d="M335 180 L341 188 L347 180 Z" fill="#075B43" />
          </g>

          <g className="je-after-bob">
            {/* Left Arm holding sleek green-accented briefcase */}
            <g className="je-after-arm-l">
              <path
                d="M322 276 C313 294, 310 310, 312 322"
                stroke="url(#je-suit)"
                strokeWidth="12"
                strokeLinecap="round"
                fill="none"
              />
              <circle cx="312" cy="324" r="6" fill="url(#je-skin)" />
              {/* Sleek Briefcase */}
              <rect
                x="294"
                y="324"
                width="30"
                height="22"
                rx="5"
                fill="#073C35"
                stroke="#7CC04B"
                strokeWidth="1.5"
              />
              <rect
                x="304"
                y="319"
                width="10"
                height="5"
                rx="2"
                fill="none"
                stroke="#073C35"
                strokeWidth="2.5"
              />
              <circle cx="309" cy="335" r="2.2" fill="#A5EB6E" />
            </g>

            {/* Tailored Legs */}
            <g className="je-after-leg-l">
              <path
                d="M333 340 L328 382"
                stroke="url(#je-suit-pants)"
                strokeWidth="15"
                strokeLinecap="round"
              />
              <rect x="320" y="378" width="22" height="10" rx="5" fill="#111827" />
            </g>
            <g className="je-after-leg-r">
              <path
                d="M348 340 L353 382"
                stroke="url(#je-suit-pants)"
                strokeWidth="15"
                strokeLinecap="round"
              />
              <rect x="346" y="378" width="22" height="10" rx="5" fill="#0B0F17" />
            </g>

            {/* Confident Upright Blazer & Crisp White Shirt + Tie */}
            <path
              d="M318 274 C318 264, 362 264, 362 276 L358 342 C358 348, 322 348, 322 342 Z"
              fill="url(#je-suit)"
            />
            {/* Crisp White V-Neck Shirt */}
            <path d="M331 268 L349 268 L340 302 Z" fill="#FFFFFF" />
            {/* Brand Green Tie */}
            <path d="M338 270 L342 270 L344 294 L340 301 L336 294 Z" fill="#7CC04B" />
            {/* Lapel Highlights */}
            <path
              d="M327 271 L336 298 M353 271 L344 298"
              stroke="#FFFFFF"
              strokeOpacity="0.28"
              strokeWidth="2"
              strokeLinecap="round"
            />
            {/* Golden Career ID Lapel Pin */}
            <circle cx="350" cy="288" r="3" fill="url(#je-gold)" />

            {/* Confident Smiling Head */}
            <g>
              <rect x="334" y="252" width="12" height="16" rx="6" fill="url(#je-skin)" />
              <circle cx="340" cy="233" r="24" fill="url(#je-skin)" />
              {/* Styled Glossy Hair */}
              <path
                d="M316 230 C316 207, 344 200, 359 212 C366 218, 365 229, 362 232 C355 218, 336 216, 324 224 C320 226, 318 228, 316 230 Z"
                fill="url(#je-hair)"
              />
              {/* Glossy Hair & Cheek Highlights */}
              <ellipse cx="332" cy="224" rx="6.5" ry="3.5" fill="#FFFFFF" opacity="0.26" />
              {/* Happy Brows & Bright Eyes */}
              <path
                d="M328 228 Q333 225 337 228 M344 228 Q349 225 353 228"
                stroke="#1E242D"
                strokeWidth="2"
                strokeLinecap="round"
                fill="none"
              />
              <circle cx="333" cy="233" r="2.5" fill="#161B22" />
              <circle cx="348" cy="233" r="2.5" fill="#161B22" />
              <circle cx="334" cy="232" r="0.8" fill="#FFFFFF" />
              <circle cx="349" cy="232" r="0.8" fill="#FFFFFF" />
              {/* Bright Smile */}
              <path
                d="M332 242 Q340 250 349 242 Z"
                fill="#FFFFFF"
                stroke="#B4533C"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
            </g>

            {/* Right Arm (Waves triumphantly when emerged) */}
            <g className="je-after-arm-r">
              <path
                d="M356 276 C364 294, 365 310, 362 322"
                stroke="url(#je-suit)"
                strokeWidth="12"
                strokeLinecap="round"
                fill="none"
              />
              <circle cx="362" cy="324" r="6" fill="url(#je-skin)" />
            </g>
          </g>
        </g>
      </svg>
    </div>
  );
}

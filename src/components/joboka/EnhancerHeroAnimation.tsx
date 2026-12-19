/**
 * Premium, glossy 3D-styled transparent SVG+CSS hero animation (10s seamless loop).
 * Shows a candidate walking into the "Joboka Enhancer" pod, scanning inside, and emerging
 * transformed with celebratory confetti.
 */
export function EnhancerHeroAnimation() {
  return (
    <div className="relative mx-auto w-full max-w-[580px] select-none">
      <style>{`
        .je-root {
          --je-dur: 10s;
        }
        .je-before-wrap {
          animation: je-before-walk var(--je-dur) cubic-bezier(0.4, 0, 0.25, 1) infinite;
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

        .je-door-l {
          animation: je-door-open-l var(--je-dur) ease-in-out infinite;
        }
        .je-door-r {
          animation: je-door-open-r var(--je-dur) ease-in-out infinite;
        }
        .je-silhouette {
          transform-origin: 330px 290px;
          animation: je-pod-silhouette var(--je-dur) ease-in-out infinite;
        }
        .je-holo-ring {
          transform-origin: 330px 270px;
          animation: je-holo-spin var(--je-dur) linear infinite;
        }

        .je-after-wrap {
          animation: je-after-emerge var(--je-dur) cubic-bezier(0.22, 1, 0.36, 1) infinite;
          transform-origin: 350px 330px;
        }
        .je-after-bob {
          animation: je-after-stride-bob var(--je-dur) ease-in-out infinite;
        }
        .je-after-leg-l {
          transform-origin: 342px 342px;
          animation: je-after-swing-l var(--je-dur) ease-in-out infinite;
        }
        .je-after-leg-r {
          transform-origin: 358px 342px;
          animation: je-after-swing-r var(--je-dur) ease-in-out infinite;
        }
        .je-after-arm-l {
          transform-origin: 332px 276px;
          animation: je-after-swing-r var(--je-dur) ease-in-out infinite;
        }
        .je-after-arm-r {
          transform-origin: 366px 276px;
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
        .je-led-1 { animation: je-led-seq var(--je-dur) ease-in-out infinite; }
        .je-led-2 { animation: je-led-seq var(--je-dur) ease-in-out infinite 0.35s; }
        .je-led-3 { animation: je-led-seq var(--je-dur) ease-in-out infinite 0.7s; }

        .je-sparkle {
          transform-box: fill-box;
          transform-origin: center;
          animation: je-sparkle-pop var(--je-dur) ease-in-out infinite;
        }
        .je-sparkle-2 { animation-delay: 0.2s; }
        .je-sparkle-3 { animation-delay: 0.45s; }
        .je-sparkle-4 { animation-delay: 0.12s; }
        .je-sparkle-5 { animation-delay: 0.35s; }
        .je-sparkle-6 { animation-delay: 0.58s; }

        .je-confetti {
          transform-box: fill-box;
          transform-origin: center;
          animation: je-confetti-burst var(--je-dur) cubic-bezier(0.16, 1, 0.3, 1) infinite;
        }
        .je-confetti-b { animation-name: je-confetti-burst-b; }
        .je-confetti-c { animation-name: je-confetti-burst-c; }
        .je-confetti-d { animation-name: je-confetti-burst-d; }

        @keyframes je-before-walk {
          0%   { opacity: 0; transform: translateX(-26px) scale(0.95); }
          6%   { opacity: 1; transform: translateX(-12px) scale(1); }
          31%  { opacity: 1; transform: translateX(176px) scale(0.96); }
          37%  { opacity: 0; transform: translateX(206px) scale(0.84); }
          100% { opacity: 0; transform: translateX(206px) scale(0.84); }
        }

        @keyframes je-stride-bob {
          0%, 8%, 16%, 24%, 32%, 100% { transform: translateY(0px); }
          4%, 12%, 20%, 28% { transform: translateY(-4px); }
        }

        @keyframes je-before-swing-l {
          0%, 36%, 100% { transform: rotate(0deg); }
          4%, 12%, 20%, 28% { transform: rotate(19deg); }
          8%, 16%, 24%, 32% { transform: rotate(-19deg); }
        }

        @keyframes je-before-swing-r {
          0%, 36%, 100% { transform: rotate(0deg); }
          4%, 12%, 20%, 28% { transform: rotate(-19deg); }
          8%, 16%, 24%, 32% { transform: rotate(19deg); }
        }

        @keyframes je-nothing-float {
          0%   { opacity: 0; transform: translateY(6px); }
          7%   { opacity: 1; transform: translateY(0px); }
          18%  { opacity: 1; transform: translateY(-5px); }
          30%  { opacity: 1; transform: translateY(0px); }
          36%  { opacity: 0; transform: translateY(-6px); }
          100% { opacity: 0; transform: translateY(-6px); }
        }

        @keyframes je-door-open-l {
          0%, 22% { transform: translateX(0px); opacity: 0.72; }
          29%, 36% { transform: translateX(-28px); opacity: 0.25; }
          41%, 54% { transform: translateX(0px); opacity: 0.84; }
          58%, 68% { transform: translateX(-28px); opacity: 0.25; }
          74%, 100% { transform: translateX(0px); opacity: 0.72; }
        }

        @keyframes je-door-open-r {
          0%, 22% { transform: translateX(0px); opacity: 0.72; }
          29%, 36% { transform: translateX(28px); opacity: 0.25; }
          41%, 54% { transform: translateX(0px); opacity: 0.84; }
          58%, 68% { transform: translateX(28px); opacity: 0.25; }
          74%, 100% { transform: translateX(0px); opacity: 0.72; }
        }

        @keyframes je-pod-silhouette {
          0%, 34% { opacity: 0; transform: scale(0.9); }
          39%     { opacity: 0.9; transform: scale(1); }
          48%     { opacity: 1; transform: scale(1.04); }
          56%     { opacity: 0.85; transform: scale(1.02); }
          60%, 100% { opacity: 0; transform: scale(0.92); }
        }

        @keyframes je-holo-spin {
          0%, 33% { opacity: 0; transform: rotate(0deg) scale(0.8); }
          40%, 56% { opacity: 0.9; transform: rotate(220deg) scale(1); }
          62%, 100% { opacity: 0; transform: rotate(360deg) scale(0.8); }
        }

        @keyframes je-pod-glow {
          0%, 31% { opacity: 0.22; }
          39%     { opacity: 0.98; }
          56%     { opacity: 1; }
          65%     { opacity: 0.35; }
          100%    { opacity: 0.22; }
        }

        @keyframes je-portal-pulse {
          0%, 30% { opacity: 0.22; transform: scale(0.96); }
          42%     { opacity: 0.96; transform: scale(1.05); }
          53%     { opacity: 1; transform: scale(1.08); }
          63%     { opacity: 0.3; transform: scale(0.98); }
          100%    { opacity: 0.22; transform: scale(0.96); }
        }

        @keyframes je-scan-sweep {
          0%, 34% { opacity: 0; transform: translateY(-76px); }
          38%     { opacity: 1; transform: translateY(-76px); }
          46%     { opacity: 1; transform: translateY(82px); }
          54%     { opacity: 1; transform: translateY(-68px); }
          60%     { opacity: 0; transform: translateY(72px); }
          100%    { opacity: 0; transform: translateY(72px); }
        }

        @keyframes je-led-seq {
          0%, 32% { fill: #2E6F57; }
          38%, 57% { fill: #B9FF8D; }
          63%, 100% { fill: #2E6F57; }
        }

        @keyframes je-sparkle-pop {
          0%, 34% { opacity: 0; transform: scale(0.2) rotate(0deg); }
          41%     { opacity: 1; transform: scale(1.2) rotate(30deg); }
          49%     { opacity: 0.65; transform: scale(0.85) rotate(65deg); }
          56%     { opacity: 1; transform: scale(1.25) rotate(100deg); }
          64%     { opacity: 0; transform: scale(0.2) rotate(140deg); }
          100%    { opacity: 0; transform: scale(0.2) rotate(140deg); }
        }

        @keyframes je-after-emerge {
          0%, 54% { opacity: 0; transform: translateX(-16px) scale(0.86); }
          60%     { opacity: 1; transform: translateX(30px) scale(1); }
          77%     { opacity: 1; transform: translateX(174px) scale(1.03); }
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
          60%, 68%, 74% { transform: rotate(18deg); }
          64%, 71% { transform: rotate(-18deg); }
        }

        @keyframes je-after-swing-r {
          0%, 55%, 78%, 100% { transform: rotate(0deg); }
          60%, 68%, 74% { transform: rotate(-18deg); }
          64%, 71% { transform: rotate(18deg); }
        }

        @keyframes je-after-wave {
          0%, 55% { transform: rotate(0deg); }
          60%, 68% { transform: rotate(16deg); }
          64%, 72% { transform: rotate(-16deg); }
          79% { transform: rotate(-118deg); }
          84% { transform: rotate(-134deg); }
          89% { transform: rotate(-114deg); }
          96%, 100% { transform: rotate(0deg); }
        }

        @keyframes je-goals-float {
          0%, 58% { opacity: 0; transform: translateY(10px) scale(0.9); }
          64%     { opacity: 1; transform: translateY(0px) scale(1.04); }
          77%     { opacity: 1; transform: translateY(-6px) scale(1); }
          91%     { opacity: 1; transform: translateY(-2px) scale(1); }
          97%     { opacity: 0; transform: translateY(-10px) scale(0.95); }
          100%    { opacity: 0; transform: translateY(-10px) scale(0.95); }
        }

        @keyframes je-confetti-burst {
          0%, 58% { opacity: 0; transform: translate(0px, 30px) scale(0.3) rotate(0deg); }
          65%     { opacity: 1; transform: translate(-24px, -28px) scale(1.05) rotate(95deg); }
          82%     { opacity: 0.95; transform: translate(-36px, 34px) scale(0.95) rotate(245deg); }
          93%     { opacity: 0; transform: translate(-42px, 82px) scale(0.75) rotate(350deg); }
          100%    { opacity: 0; }
        }

        @keyframes je-confetti-burst-b {
          0%, 58% { opacity: 0; transform: translate(0px, 26px) scale(0.3) rotate(0deg); }
          65%     { opacity: 1; transform: translate(22px, -36px) scale(1.08) rotate(-110deg); }
          82%     { opacity: 0.95; transform: translate(38px, 28px) scale(0.95) rotate(-255deg); }
          93%     { opacity: 0; transform: translate(44px, 78px) scale(0.7) rotate(-365deg); }
          100%    { opacity: 0; }
        }

        @keyframes je-confetti-burst-c {
          0%, 58% { opacity: 0; transform: translate(0px, 24px) scale(0.3) rotate(0deg); }
          64%     { opacity: 1; transform: translate(6px, -46px) scale(1.05) rotate(130deg); }
          82%     { opacity: 0.95; transform: translate(-10px, 18px) scale(0.92) rotate(290deg); }
          94%     { opacity: 0; transform: translate(-12px, 70px) scale(0.7) rotate(390deg); }
          100%    { opacity: 0; }
        }

        @keyframes je-confetti-burst-d {
          0%, 59% { opacity: 0; transform: translate(0px, 24px) scale(0.3) rotate(0deg); }
          66%     { opacity: 1; transform: translate(30px, -18px) scale(1) rotate(80deg); }
          83%     { opacity: 0.95; transform: translate(48px, 40px) scale(0.9) rotate(230deg); }
          94%     { opacity: 0; transform: translate(52px, 82px) scale(0.7) rotate(340deg); }
          100%    { opacity: 0; }
        }

        @media (prefers-reduced-motion: reduce) {
          .je-before-wrap,
          .je-before-bob,
          .je-before-leg-l,
          .je-before-leg-r,
          .je-before-arm-l,
          .je-before-arm-r,
          .je-door-l,
          .je-door-r,
          .je-silhouette,
          .je-holo-ring,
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
          .je-led-1,
          .je-led-2,
          .je-led-3,
          .je-sparkle,
          .je-confetti {
            animation: none !important;
          }
          .je-before-wrap,
          .je-label-nothing {
            opacity: 0.95;
            transform: translateX(0px);
          }
          .je-after-wrap,
          .je-label-goals {
            opacity: 1;
            transform: translateX(174px);
          }
          .je-scan-beam { opacity: 0.72; }
          .je-confetti { opacity: 0.92; }
        }
      `}</style>

      <svg
        viewBox="0 0 660 470"
        className="je-root h-auto w-full overflow-visible bg-transparent"
        role="img"
        aria-label="3D cartoon animation of a disappointed young professional walking into the Joboka Enhancer machine with Nothing achieved, being scanned by glowing green lights and sparkles, and emerging smiling in professional attire with Goals achieved and celebratory confetti."
      >
        <defs>
          <linearGradient id="je-shell-white" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="52%" stopColor="#F3FBF6" />
            <stop offset="100%" stopColor="#CCE5D6" />
          </linearGradient>
          <linearGradient id="je-shell-depth" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#BDD9C9" />
            <stop offset="50%" stopColor="#EBF6EF" />
            <stop offset="100%" stopColor="#A9CCB8" />
          </linearGradient>
          <linearGradient id="je-green-body" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#26B370" />
            <stop offset="45%" stopColor="#075B43" />
            <stop offset="100%" stopColor="#033123" />
          </linearGradient>
          <linearGradient id="je-base-metal" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="48%" stopColor="#DBEBE2" />
            <stop offset="100%" stopColor="#94B7A5" />
          </linearGradient>
          <linearGradient id="je-chamber-bg" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#042E22" />
            <stop offset="50%" stopColor="#096246" />
            <stop offset="100%" stopColor="#12996A" />
          </linearGradient>
          <radialGradient id="je-portal-rad" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#D6FFB0" stopOpacity="0.98" />
            <stop offset="48%" stopColor="#65D67D" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#075B43" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="je-scan-grad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#B9FF8D" stopOpacity="0" />
            <stop offset="44%" stopColor="#9BF87F" stopOpacity="0.9" />
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity="1" />
            <stop offset="56%" stopColor="#7CC04B" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#4ADE80" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="je-glass-shine" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.62" />
            <stop offset="38%" stopColor="#FFFFFF" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.02" />
          </linearGradient>

          <radialGradient id="je-skin" cx="36%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FFE5CE" />
            <stop offset="62%" stopColor="#F4BD96" />
            <stop offset="100%" stopColor="#D28E66" />
          </radialGradient>
          <linearGradient id="je-hair" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#40485A" />
            <stop offset="100%" stopColor="#141821" />
          </linearGradient>
          <linearGradient id="je-sad-shirt" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#C1CDD6" />
            <stop offset="100%" stopColor="#758594" />
          </linearGradient>
          <linearGradient id="je-sad-pants" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#5E6B7A" />
            <stop offset="100%" stopColor="#343E4A" />
          </linearGradient>
          <linearGradient id="je-suit" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#148F68" />
            <stop offset="48%" stopColor="#075B43" />
            <stop offset="100%" stopColor="#032C20" />
          </linearGradient>
          <linearGradient id="je-suit-pants" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#1D3831" />
            <stop offset="100%" stopColor="#0B1B16" />
          </linearGradient>
          <linearGradient id="je-gold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFF09E" />
            <stop offset="50%" stopColor="#F5B731" />
            <stop offset="100%" stopColor="#C97D0C" />
          </linearGradient>

          <filter id="je-soft-shadow" x="-25%" y="-25%" width="150%" height="150%">
            <feDropShadow dx="0" dy="9" stdDeviation="9" floodColor="#042E22" floodOpacity="0.18" />
          </filter>
          <filter id="je-glow-fx" x="-45%" y="-45%" width="190%" height="190%">
            <feGaussianBlur stdDeviation="8" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <clipPath id="je-chamber-clip">
            <rect x="259" y="160" width="142" height="202" rx="68" />
          </clipPath>
        </defs>

        {/* Ground Realistic Ambient & Contact Shadows */}
        <ellipse cx="330" cy="408" rx="154" ry="22" fill="#073C35" opacity="0.13" />
        <ellipse cx="330" cy="403" rx="116" ry="13" fill="#073C35" opacity="0.2" />

        {/* === BEFORE CHARACTER ("Nothing achieved.") === */}
        <g className="je-before-wrap">
          <ellipse cx="116" cy="396" rx="28" ry="7" fill="#073C35" opacity="0.16" />

          {/* Floating Glassmorphic Pill: Nothing achieved. */}
          <g className="je-label-nothing" filter="url(#je-soft-shadow)">
            <rect
              x="36"
              y="142"
              width="160"
              height="38"
              rx="19"
              fill="#FFFFFF"
              stroke="#DCE5DF"
              strokeWidth="1.5"
            />
            <circle cx="56" cy="161" r="8" fill="#FEE2E2" />
            <path
              d="M52.5 157.5 L59.5 164.5 M59.5 157.5 L52.5 164.5"
              stroke="#DC2626"
              strokeWidth="1.9"
              strokeLinecap="round"
            />
            <text
              x="71"
              y="165.5"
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

            <g className="je-before-leg-l">
              <path
                d="M109 342 L103 382"
                stroke="url(#je-sad-pants)"
                strokeWidth="15"
                strokeLinecap="round"
              />
              <rect x="93" y="378" width="24" height="10" rx="5" fill="#2A313A" />
            </g>
            <g className="je-before-leg-r">
              <path
                d="M123 342 L129 382"
                stroke="url(#je-sad-pants)"
                strokeWidth="15"
                strokeLinecap="round"
              />
              <rect x="120" y="378" width="24" height="10" rx="5" fill="#1B2128" />
            </g>

            <path
              d="M96 278 C96 266, 138 266, 138 282 L134 344 C134 350, 100 350, 100 344 Z"
              fill="url(#je-sad-shirt)"
            />
            <path
              d="M103 280 C106 272, 122 272, 126 278"
              stroke="#FFFFFF"
              strokeOpacity="0.4"
              strokeWidth="3"
              strokeLinecap="round"
              fill="none"
            />

            <g transform="translate(3, 5) rotate(6 118 242)">
              <rect x="111" y="256" width="12" height="16" rx="6" fill="url(#je-skin)" />
              <circle cx="118" cy="236" r="24" fill="url(#je-skin)" />
              <path
                d="M94 234 C93 212, 118 202, 136 213 C145 219, 144 232, 138 235 C135 224, 121 221, 108 224 C101 226, 98 232, 94 234 Z"
                fill="url(#je-hair)"
              />
              <ellipse cx="110" cy="227" rx="6.5" ry="3.5" fill="#FFFFFF" opacity="0.25" />
              <path
                d="M111 232 L118 230 M126 230 L133 232"
                stroke="#2A2F3A"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <circle cx="115" cy="236" r="2.4" fill="#1E242D" />
              <circle cx="129" cy="236" r="2.4" fill="#1E242D" />
              <path
                d="M116 247 Q122 242 128 247"
                stroke="#9C573E"
                strokeWidth="2.3"
                strokeLinecap="round"
                fill="none"
              />
            </g>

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
                width="19"
                height="13"
                rx="2.5"
                transform="rotate(14 134 325)"
                fill="#E2E8F0"
                stroke="#94A3B8"
                strokeWidth="1.2"
              />
            </g>
          </g>
        </g>

        {/* === FUTURISTIC 3D MACHINE: JOBOKA ENHANCER (Center) === */}
        <g filter="url(#je-soft-shadow)">
          {/* Rear 3D Chassis Depth */}
          <rect x="218" y="142" width="224" height="236" rx="92" fill="url(#je-shell-depth)" />

          {/* Stepped Chrome & Emerald Base Platform */}
          <ellipse cx="330" cy="396" rx="122" ry="13" fill="url(#je-base-metal)" />
          <rect x="214" y="382" width="232" height="18" rx="9" fill="url(#je-base-metal)" />
          <rect x="228" y="368" width="204" height="18" rx="9" fill="url(#je-green-body)" />
          <rect x="246" y="372" width="168" height="4" rx="2" fill="#A5EB6E" opacity="0.75" />

          {/* Main Glossy White & Emerald Front Shell */}
          <rect x="228" y="138" width="204" height="236" rx="88" fill="url(#je-shell-white)" />
          <rect
            x="234"
            y="144"
            width="192"
            height="224"
            rx="82"
            fill="none"
            stroke="url(#je-green-body)"
            strokeWidth="10.5"
          />

          {/* Side Glossy Specular Highlight Bars */}
          <rect x="236" y="198" width="6" height="114" rx="3" fill="#FFFFFF" opacity="0.55" />
          <rect x="418" y="198" width="6" height="114" rx="3" fill="#A5EB6E" opacity="0.35" />

          {/* Top Glossy Rim Highlight */}
          <path
            d="M260 154 C290 138, 370 138, 400 154"
            stroke="#FFFFFF"
            strokeWidth="5"
            strokeLinecap="round"
            fill="none"
            opacity="0.92"
          />

          {/* Glowing Inner Chamber */}
          <rect x="259" y="160" width="142" height="202" rx="68" fill="url(#je-chamber-bg)" />

          {/* Pulsing Energy Floor & Aura */}
          <ellipse
            cx="330"
            cy="264"
            rx="68"
            ry="90"
            fill="url(#je-portal-rad)"
            className="je-portal-aura"
          />

          {/* Clipped Inside Chamber: Scanning Silhouette, Hologram Ring, Laser Sweep & Doors */}
          <g clipPath="url(#je-chamber-clip)">
            <ellipse cx="330" cy="346" rx="54" ry="11" fill="#9FF67C" className="je-machine-glow" />
            <path
              d="M275 200 H385 M265 240 H395 M265 280 H395 M275 320 H385"
              stroke="#7CC04B"
              strokeOpacity="0.25"
              strokeWidth="1"
            />

            {/* Holographic Scanning Orbit Ring */}
            <circle
              cx="330"
              cy="270"
              r="52"
              fill="none"
              stroke="#B9FF8D"
              strokeWidth="2.5"
              strokeDasharray="18 12"
              className="je-holo-ring"
            />

            {/* Glowing Transformation Silhouette Inside Pod */}
            <g className="je-silhouette" filter="url(#je-glow-fx)">
              <circle cx="330" cy="234" r="20" fill="#D8FFBC" opacity="0.88" />
              <path
                d="M308 272 C308 260, 352 260, 352 272 L349 336 C349 343, 311 343, 311 336 Z"
                fill="#A5EB6E"
                opacity="0.86"
              />
            </g>

            {/* Twin Articulated Translucent Chamber Doors */}
            <rect
              x="259"
              y="160"
              width="71"
              height="202"
              fill="#0B5F47"
              fillOpacity="0.34"
              stroke="#A5EB6E"
              strokeOpacity="0.45"
              strokeWidth="1"
              className="je-door-l"
            />
            <rect
              x="330"
              y="160"
              width="71"
              height="202"
              fill="#0B5F47"
              fillOpacity="0.34"
              stroke="#A5EB6E"
              strokeOpacity="0.45"
              strokeWidth="1"
              className="je-door-r"
            />

            {/* Laser Scan Beam */}
            <g className="je-scan-beam" filter="url(#je-glow-fx)">
              <rect x="256" y="232" width="148" height="40" fill="url(#je-scan-grad)" />
              <line x1="258" y1="252" x2="402" y2="252" stroke="#FFFFFF" strokeWidth="3" />
            </g>
          </g>

          {/* Curved 3D Glass Reflection Overlay */}
          <path
            d="M264 226 C264 182, 296 164, 334 164 C348 164, 362 167, 372 173 C326 178, 292 216, 278 296 C268 274, 264 252, 264 226 Z"
            fill="url(#je-glass-shine)"
          />

          {/* Crown Brand Header: Joboka Logo + "JOBOKA ENHANCER" + Scanning LEDs */}
          <g transform="translate(0, -10)">
            <rect
              x="240"
              y="98"
              width="180"
              height="46"
              rx="23"
              fill="url(#je-green-body)"
              stroke="#FFFFFF"
              strokeWidth="2.5"
            />
            <rect x="252" y="102" width="156" height="8" rx="4" fill="#FFFFFF" opacity="0.2" />
            <g transform="translate(256, 106) scale(0.64)">
              <path d="M4 30c3 7 10 10 16 8-6 4-15 2-18-5z" fill="#B9E38A" />
              <path
                d="M25 14v15c0 7-5 12-12 12-3 0-6-1-8-3 3 1 6 1 8 0 4-2 6-5 6-10V14z"
                fill="#FFFFFF"
              />
              <circle cx="22.2" cy="7" r="3.6" fill="#B9E38A" />
              <path d="M28 18c5 0 9 3 10 8-3-2-6-3-10-3z" fill="#7CC04B" />
            </g>
            <text
              x="286"
              y="125"
              fill="#FFFFFF"
              fontSize="12"
              fontWeight="800"
              letterSpacing="0.55"
              fontFamily="Plus Jakarta Sans, Inter, system-ui, sans-serif"
            >
              JOBOKA ENHANCER
            </text>
          </g>

          {/* 3-Pip Progress LEDs */}
          <circle cx="316" cy="151" r="3.5" className="je-led-1" />
          <circle cx="330" cy="151" r="4" className="je-led-2" />
          <circle cx="344" cy="151" r="3.5" className="je-led-3" />
        </g>

        {/* Magical Scanning Sparkles Around Pod */}
        <g filter="url(#je-glow-fx)">
          <path
            d="M250 198 L253 206 L261 209 L253 212 L250 220 L247 212 L239 209 L247 206 Z"
            fill="#FFF7C2"
            className="je-sparkle"
          />
          <path
            d="M406 188 L409 196 L417 199 L409 202 L406 210 L403 202 L395 199 L403 196 Z"
            fill="#A7F3D0"
            className="je-sparkle je-sparkle-2"
          />
          <path
            d="M292 292 L294 298 L300 300 L294 302 L292 308 L290 302 L284 300 L290 298 Z"
            fill="#FFFFFF"
            className="je-sparkle je-sparkle-3"
          />
          <path
            d="M372 284 L375 292 L383 295 L375 298 L372 306 L369 298 L361 295 L369 292 Z"
            fill="#FFE57F"
            className="je-sparkle je-sparkle-4"
          />
          <path
            d="M332 212 L335 220 L343 223 L335 226 L332 234 L329 226 L321 223 L329 220 Z"
            fill="#B9FF8D"
            className="je-sparkle je-sparkle-5"
          />
          <path
            d="M330 330 L332 335 L337 337 L332 339 L330 344 L328 339 L323 337 L328 335 Z"
            fill="#FFFFFF"
            className="je-sparkle je-sparkle-6"
          />
        </g>

        {/* === AFTER CHARACTER ("Goals achieved!" + Celebratory Confetti) === */}
        <g className="je-after-wrap">
          <ellipse cx="350" cy="396" rx="30" ry="7.5" fill="#073C35" opacity="0.18" />

          {/* Celebratory Confetti */}
          <g>
            <rect
              x="323"
              y="186"
              width="8.5"
              height="8.5"
              rx="2"
              fill="#7CC04B"
              className="je-confetti"
            />
            <circle
              cx="362"
              cy="180"
              r="4.8"
              fill="#F5B731"
              className="je-confetti je-confetti-b"
            />
            <rect
              x="345"
              y="172"
              width="10"
              height="5"
              rx="2.5"
              fill="#075B43"
              className="je-confetti je-confetti-c"
            />
            <rect
              x="310"
              y="212"
              width="7.5"
              height="7.5"
              rx="1.5"
              fill="#FFE57F"
              className="je-confetti je-confetti-b"
            />
            <circle
              cx="382"
              cy="212"
              r="4.5"
              fill="#3FA34D"
              className="je-confetti je-confetti-d"
            />
            <rect
              x="372"
              y="192"
              width="8.5"
              height="5"
              rx="2"
              fill="#FFFFFF"
              stroke="#7CC04B"
              strokeWidth="1.2"
              className="je-confetti je-confetti-c"
            />
            <path
              d="M333 196 L336 202 L342 204 L336 206 L333 212 L330 206 L324 204 L330 202 Z"
              fill="url(#je-gold)"
              className="je-confetti"
            />
            <path
              d="M366 220 L368 225 L373 227 L368 229 L366 234 L364 229 L359 227 L364 225 Z"
              fill="#7CC04B"
              className="je-confetti je-confetti-d"
            />
          </g>

          {/* Floating Label: Goals achieved! */}
          <g className="je-label-goals" filter="url(#je-soft-shadow)">
            <rect
              x="276"
              y="140"
              width="154"
              height="39"
              rx="19.5"
              fill="#075B43"
              stroke="#A5EB6E"
              strokeWidth="1.9"
            />
            <circle cx="296" cy="159.5" r="9" fill="#7CC04B" />
            <path
              d="M292 159.5 L295 162.5 L300.5 156.5"
              stroke="#FFFFFF"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            <text
              x="311"
              y="164.5"
              fill="#FFFFFF"
              fontSize="13"
              fontWeight="800"
              fontFamily="Plus Jakarta Sans, Inter, system-ui, sans-serif"
            >
              Goals achieved!
            </text>
            <path d="M345 179 L351 187 L357 179 Z" fill="#075B43" />
          </g>

          <g className="je-after-bob">
            {/* Left Arm holding sleek green-accented briefcase */}
            <g className="je-after-arm-l">
              <path
                d="M332 276 C323 294, 320 310, 322 322"
                stroke="url(#je-suit)"
                strokeWidth="12"
                strokeLinecap="round"
                fill="none"
              />
              <circle cx="322" cy="324" r="6" fill="url(#je-skin)" />
              <rect
                x="303"
                y="324"
                width="31"
                height="22"
                rx="5.5"
                fill="#073C35"
                stroke="#7CC04B"
                strokeWidth="1.6"
              />
              <rect
                x="313.5"
                y="319"
                width="10"
                height="5"
                rx="2"
                fill="none"
                stroke="#073C35"
                strokeWidth="2.5"
              />
              <circle cx="318.5" cy="335" r="2.4" fill="#A5EB6E" />
            </g>

            {/* Tailored Legs */}
            <g className="je-after-leg-l">
              <path
                d="M343 340 L338 382"
                stroke="url(#je-suit-pants)"
                strokeWidth="15"
                strokeLinecap="round"
              />
              <rect x="330" y="378" width="23" height="10" rx="5" fill="#111827" />
            </g>
            <g className="je-after-leg-r">
              <path
                d="M358 340 L363 382"
                stroke="url(#je-suit-pants)"
                strokeWidth="15"
                strokeLinecap="round"
              />
              <rect x="356" y="378" width="23" height="10" rx="5" fill="#0B0F17" />
            </g>

            {/* Confident Upright Blazer & Crisp White Shirt + Tie */}
            <path
              d="M328 274 C328 264, 372 264, 372 276 L368 342 C368 348, 332 348, 332 342 Z"
              fill="url(#je-suit)"
            />
            <path d="M341 268 L359 268 L350 302 Z" fill="#FFFFFF" />
            <path d="M348 270 L352 270 L354 294 L350 301 L346 294 Z" fill="#7CC04B" />
            <path
              d="M337 271 L346 298 M363 271 L354 298"
              stroke="#FFFFFF"
              strokeOpacity="0.3"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle cx="360" cy="288" r="3.2" fill="url(#je-gold)" />

            {/* Confident Smiling Head */}
            <g>
              <rect x="344" y="252" width="12" height="16" rx="6" fill="url(#je-skin)" />
              <circle cx="350" cy="233" r="24" fill="url(#je-skin)" />
              <path
                d="M326 230 C326 207, 354 200, 369 212 C376 218, 375 229, 372 232 C365 218, 346 216, 334 224 C330 226, 328 228, 326 230 Z"
                fill="url(#je-hair)"
              />
              <ellipse cx="342" cy="224" rx="6.5" ry="3.5" fill="#FFFFFF" opacity="0.28" />
              <path
                d="M338 228 Q343 225 347 228 M354 228 Q359 225 363 228"
                stroke="#1E242D"
                strokeWidth="2"
                strokeLinecap="round"
                fill="none"
              />
              <circle cx="343" cy="233" r="2.5" fill="#161B22" />
              <circle cx="358" cy="233" r="2.5" fill="#161B22" />
              <circle cx="344" cy="232" r="0.85" fill="#FFFFFF" />
              <circle cx="359" cy="232" r="0.85" fill="#FFFFFF" />
              <path
                d="M342 242 Q350 250 359 242 Z"
                fill="#FFFFFF"
                stroke="#B4533C"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
            </g>

            {/* Right Arm (Waves triumphantly when emerged) */}
            <g className="je-after-arm-r">
              <path
                d="M366 276 C374 294, 375 310, 372 322"
                stroke="url(#je-suit)"
                strokeWidth="12"
                strokeLinecap="round"
                fill="none"
              />
              <circle cx="372" cy="324" r="6" fill="url(#je-skin)" />
            </g>
          </g>
        </g>
      </svg>
    </div>
  );
}

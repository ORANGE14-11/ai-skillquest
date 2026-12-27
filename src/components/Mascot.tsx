// AI SkillQuest mascot — soft 3D-style robot with graduation cap, as inline SVG.
// Used across landing, dashboard and empty states so the whole platform shares
// one consistent brand character without shipping heavy image files.

interface MascotProps {
  size?: number;
  className?: string;
  /** show the open "AI" book in front of the robot */
  withBook?: boolean;
}

export default function Mascot({ size = 220, className = '', withBook = true }: MascotProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 240 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="AI SkillQuest robot mascot"
    >
      <defs>
        <linearGradient id="m-body" x1="60" y1="60" x2="180" y2="220" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#E9E2FF" />
        </linearGradient>
        <linearGradient id="m-face" x1="80" y1="90" x2="160" y2="150" gradientUnits="userSpaceOnUse">
          <stop stopColor="#2A1B5E" />
          <stop offset="1" stopColor="#150E33" />
        </linearGradient>
        <linearGradient id="m-cap" x1="70" y1="20" x2="170" y2="70" gradientUnits="userSpaceOnUse">
          <stop stopColor="#5A3FB8" />
          <stop offset="1" stopColor="#2E1E66" />
        </linearGradient>
        <linearGradient id="m-book" x1="80" y1="170" x2="160" y2="215" gradientUnits="userSpaceOnUse">
          <stop stopColor="#7655FF" />
          <stop offset="1" stopColor="#5425E8" />
        </linearGradient>
        <radialGradient id="m-cheek" cx="0.5" cy="0.5" r="0.5">
          <stop stopColor="#BBA7FF" stopOpacity="0.9" />
          <stop offset="1" stopColor="#BBA7FF" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* soft shadow */}
      <ellipse cx="120" cy="222" rx="62" ry="10" fill="#5425E8" opacity="0.14" />

      {/* antenna */}
      <line x1="120" y1="34" x2="120" y2="52" stroke="#BBA7FF" strokeWidth="5" strokeLinecap="round" />
      <circle cx="120" cy="30" r="7" fill="#7655FF">
        <animate attributeName="opacity" values="1;0.5;1" dur="2.4s" repeatCount="indefinite" />
      </circle>

      {/* graduation cap */}
      <path d="M120 18 L196 46 L120 74 L44 46 Z" fill="url(#m-cap)" />
      <path d="M84 58 L84 82 Q120 98 156 82 L156 58 L120 72 Z" fill="#241457" />
      <path d="M196 46 L196 84" stroke="#F5B944" strokeWidth="4" strokeLinecap="round" />
      <circle cx="196" cy="90" r="6" fill="#F5B944" />

      {/* head */}
      <rect x="56" y="66" width="128" height="104" rx="46" fill="url(#m-body)" />
      <rect x="56" y="66" width="128" height="104" rx="46" fill="none" stroke="#D9CCFF" strokeWidth="2" />

      {/* face screen */}
      <rect x="74" y="88" width="92" height="62" rx="30" fill="url(#m-face)" />
      {/* happy eyes */}
      <path d="M96 122 Q102 112 108 122" stroke="#8FE3FF" strokeWidth="5" strokeLinecap="round" fill="none" />
      <path d="M132 122 Q138 112 144 122" stroke="#8FE3FF" strokeWidth="5" strokeLinecap="round" fill="none" />
      {/* smile */}
      <path d="M108 134 Q120 144 132 134" stroke="#8FE3FF" strokeWidth="5" strokeLinecap="round" fill="none" />
      {/* cheeks */}
      <circle cx="90" cy="134" r="8" fill="url(#m-cheek)" />
      <circle cx="150" cy="134" r="8" fill="url(#m-cheek)" />

      {/* ears */}
      <circle cx="52" cy="112" r="10" fill="#D9CCFF" />
      <circle cx="188" cy="112" r="10" fill="#D9CCFF" />

      {/* body */}
      <path d="M84 170 Q84 158 96 158 L144 158 Q156 158 156 170 L156 196 Q156 208 144 208 L96 208 Q84 208 84 196 Z" fill="url(#m-body)" stroke="#D9CCFF" strokeWidth="2" />
      <circle cx="120" cy="183" r="9" fill="#7655FF" opacity="0.85">
        <animate attributeName="r" values="9;10.5;9" dur="2s" repeatCount="indefinite" />
      </circle>

      {/* arms */}
      <path d="M84 176 Q66 178 62 192" stroke="#D9CCFF" strokeWidth="10" strokeLinecap="round" fill="none" />
      <path d="M156 176 Q174 178 178 192" stroke="#D9CCFF" strokeWidth="10" strokeLinecap="round" fill="none" />

      {/* book */}
      {withBook && (
        <g>
          <path d="M64 196 Q92 184 120 196 Q148 184 176 196 L176 214 Q148 202 120 214 Q92 202 64 214 Z" fill="url(#m-book)" />
          <path d="M120 196 L120 214" stroke="#4A1FD0" strokeWidth="2.5" />
          <text x="88" y="207" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="800" fontSize="11" fill="#FFFFFF" opacity="0.95">AI</text>
          <path d="M130 200 Q142 197 156 201" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.55" />
          <path d="M130 206 Q142 203 156 207" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.35" />
        </g>
      )}
    </svg>
  );
}

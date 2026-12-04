import React from 'react';

export function HeroTeachersArtwork({ className = '' }) {
  return (
    <svg
      viewBox="0 0 560 400"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`w-full h-auto select-none ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="heroChairYellow" x1="160" y1="180" x2="290" y2="330" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F8C652" />
          <stop offset="100%" stopColor="#D99824" />
        </linearGradient>
        <linearGradient id="heroBeanOrange" x1="370" y1="215" x2="500" y2="350" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#EA7B32" />
          <stop offset="100%" stopColor="#C35818" />
        </linearGradient>
        <linearGradient id="heroShirtOrange" x1="185" y1="145" x2="265" y2="235" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E67A35" />
          <stop offset="100%" stopColor="#C7581A" />
        </linearGradient>
        <filter id="softShadow" x="-10%" y="-10%" width="120%" height="130%">
          <feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#7A4423" floodOpacity="0.10" />
        </filter>
      </defs>

      {/* Subtle Warm Ambient Backdrop Shape */}
      <path
        d="M95 190C95 104 168 42 290 42C412 42 508 112 508 205C508 298 426 356 298 356C170 356 95 276 95 190Z"
        fill="#F6E5D7"
        opacity="0.7"
      />
      <circle cx="486" cy="96" r="18" fill="#FBECE2" />
      <circle cx="96" cy="128" r="10" fill="#F4C1A3" opacity="0.55" />

      {/* Floor Shadow */}
      <ellipse cx="305" cy="348" rx="205" ry="18" fill="#E8D8C8" opacity="0.7" />

      {/* Floating Chart Whiteboard */}
      <g filter="url(#softShadow)">
        <rect x="260" y="54" width="210" height="122" rx="18" fill="#FFFFFF" stroke="#EADFD2" strokeWidth="2" />
        <rect x="278" y="72" width="54" height="8" rx="4" fill="#F1E6DA" />
        {/* Bar Chart */}
        <rect x="282" y="128" width="16" height="28" rx="5" fill="#F4B73F" />
        <rect x="304" y="114" width="16" height="42" rx="5" fill="#DE6B27" />
        <rect x="326" y="100" width="16" height="56" rx="5" fill="#D96B27" />
        <rect x="348" y="92" width="16" height="64" rx="5" fill="#4B8C84" />
        {/* Line Spark */}
        <path d="M286 116L310 102L334 88L360 76" stroke="#D96B27" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="360" cy="76" r="4.5" fill="#D96B27" />
        {/* Pie Chart */}
        <circle cx="422" cy="116" r="30" fill="#4B8C84" />
        <path d="M422 116L422 86A30 30 0 0 1 449 129Z" fill="#DE6B27" />
        <path d="M422 116L449 129A30 30 0 0 1 404 140Z" fill="#F4B73F" />
      </g>

      {/* Ceramic Plant Left */}
      <g>
        <path d="M98 286C74 268 72 245 86 240C100 235 106 260 105 284Z" fill="#4B8C84" />
        <path d="M110 284C102 252 114 230 128 234C142 238 128 268 117 284Z" fill="#63A39B" />
        <path d="M116 286C136 270 152 256 146 244C140 232 122 254 114 282Z" fill="#3D7871" />
        <rect x="86" y="282" width="48" height="48" rx="14" fill="#FBF8F3" stroke="#E5D7C6" strokeWidth="2" />
        <rect x="82" y="280" width="56" height="10" rx="5" fill="#F2E7DA" />
      </g>

      {/* Mustard Armchair & Male Educator */}
      <g filter="url(#softShadow)">
        {/* Chair Back & Cushion */}
        <rect x="148" y="180" width="128" height="118" rx="28" fill="url(#heroChairYellow)" />
        <rect x="138" y="232" width="26" height="72" rx="13" fill="#E3A530" />
        <rect x="256" y="232" width="26" height="72" rx="13" fill="#E3A530" />
        {/* Legs */}
        <line x1="168" y1="296" x2="160" y2="334" stroke="#6E4E37" strokeWidth="7" strokeLinecap="round" />
        <line x1="256" y1="296" x2="264" y2="334" stroke="#6E4E37" strokeWidth="7" strokeLinecap="round" />
      </g>

      {/* Male Character */}
      <g>
        {/* Trousers & Shoes */}
        <path d="M214 252L276 266L284 328H260L254 284L202 276Z" fill="#E9DEC9" />
        <path d="M188 258L252 274L258 332H234L228 292L182 280Z" fill="#DFD1BA" />
        <rect x="230" y="326" width="32" height="14" rx="7" fill="#FFFFFF" stroke="#D5C8B8" strokeWidth="1.5" />
        <rect x="256" y="324" width="32" height="14" rx="7" fill="#FFFFFF" stroke="#D5C8B8" strokeWidth="1.5" />
        {/* Torso & Arm */}
        <rect x="174" y="156" width="76" height="104" rx="28" fill="url(#heroShirtOrange)" />
        <path d="M236 176L294 170" stroke="#F0BE9C" strokeWidth="16" strokeLinecap="round" />
        {/* Head */}
        <circle cx="212" cy="122" r="27" fill="#F0BE9C" />
        <path d="M185 118C185 97 202 88 220 92C236 96 242 108 238 118C226 112 198 112 185 118Z" fill="#2A2421" />
        <path d="M192 128C194 142 204 148 214 148C225 148 232 140 234 128C226 135 202 135 192 128Z" fill="#2A2421" />
        <circle cx="204" cy="120" r="2.5" fill="#221F1D" />
        <circle cx="220" cy="120" r="2.5" fill="#221F1D" />
        {/* Laptop on lap */}
        <path d="M214 236H272L284 202H226Z" fill="#B5BBC2" stroke="#9AA1A9" strokeWidth="1.5" />
        <rect x="196" y="234" width="78" height="8" rx="4" fill="#8C939B" />
      </g>

      {/* Orange Beanbag & Female Educator */}
      <g filter="url(#softShadow)">
        <path
          d="M366 286C366 240 398 206 446 206C494 206 516 250 512 296C508 334 476 344 432 344C386 344 366 322 366 286Z"
          fill="url(#heroBeanOrange)"
        />
      </g>

      {/* Female Character */}
      <g>
        {/* Trousers & Shoes */}
        <path d="M388 262L332 276L318 332H344L356 292L404 282Z" fill="#3B6E68" />
        <rect x="304" y="328" width="32" height="13" rx="6.5" fill="#FFFFFF" stroke="#D5C8B8" strokeWidth="1.5" />
        {/* Cream Top & Hijab */}
        <rect x="384" y="166" width="68" height="98" rx="26" fill="#FBF5EB" stroke="#EADBC8" strokeWidth="1.5" />
        <path d="M388 184L352 214" stroke="#F2C8A8" strokeWidth="14" strokeLinecap="round" />
        {/* Head + Neat Bun/Hijab */}
        <circle cx="446" cy="116" r="14" fill="#2A2421" />
        <circle cx="418" cy="132" r="25" fill="#F2C8A8" />
        <path d="M394 128C394 108 410 100 428 104C440 108 446 122 440 136C432 122 406 118 394 128Z" fill="#2A2421" />
        <circle cx="408" cy="132" r="2.4" fill="#221F1D" />
        <circle cx="422" cy="132" r="2.4" fill="#221F1D" />
        {/* Laptop */}
        <path d="M342 240H394L380 206H328Z" fill="#C4C9CF" stroke="#9AA1A9" strokeWidth="1.5" />
        <rect x="338" y="238" width="70" height="7" rx="3.5" fill="#8C939B" />
      </g>
    </svg>
  );
}

export function ProcessChartArtwork({ className = '' }) {
  return (
    <svg
      viewBox="0 0 460 340"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`w-full h-auto select-none ${className}`}
      aria-hidden="true"
    >
      <defs>
        <filter id="procShadow" x="-10%" y="-10%" width="120%" height="130%">
          <feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#7A4423" floodOpacity="0.10" />
        </filter>
      </defs>

      {/* Background Soft Blob */}
      <ellipse cx="230" cy="175" rx="188" ry="136" fill="#F4DAC8" opacity="0.65" />

      {/* Spark Lines above Head */}
      <line x1="146" y1="84" x2="134" y2="70" stroke="#D96B27" strokeWidth="3.5" strokeLinecap="round" />
      <line x1="164" y1="74" x2="162" y2="56" stroke="#F4B73F" strokeWidth="3.5" strokeLinecap="round" />
      <line x1="184" y1="78" x2="196" y2="66" stroke="#4B8C84" strokeWidth="3.5" strokeLinecap="round" />

      {/* Floating Ascending Chart */}
      <g filter="url(#procShadow)">
        <rect x="234" y="60" width="166" height="122" rx="18" fill="#FFFFFF" stroke="#EAD8CA" strokeWidth="2" />
        <circle cx="254" cy="76" r="4" fill="#DE6B27" />
        <circle cx="268" cy="76" r="4" fill="#F4B73F" />
        <circle cx="282" cy="76" r="4" fill="#4B8C84" />
        <path d="M254 152L292 134L326 142L374 96" stroke="#D96B27" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="292" cy="134" r="5" fill="#D96B27" />
        <circle cx="326" cy="142" r="5" fill="#D96B27" />
        <circle cx="374" cy="96" r="6" fill="#4B8C84" />
        <rect x="254" y="160" width="122" height="6" rx="3" fill="#F2E7DA" />
      </g>

      {/* Educator Sitting at Desk */}
      <g>
        <rect x="128" y="168" width="84" height="96" rx="32" fill="#4B8C84" />
        <circle cx="170" cy="128" r="28" fill="#F1C2A0" />
        {/* Hair & Glasses */}
        <path d="M140 124C140 98 158 88 182 94C198 98 204 114 196 124C182 114 156 114 140 124Z" fill="#2A2421" />
        <circle cx="160" cy="126" r="7.5" stroke="#221F1D" strokeWidth="2.5" fill="#FFFFFF" fillOpacity="0.2" />
        <circle cx="180" cy="126" r="7.5" stroke="#221F1D" strokeWidth="2.5" fill="#FFFFFF" fillOpacity="0.2" />
        <line x1="168" y1="126" x2="172" y2="126" stroke="#221F1D" strokeWidth="2.5" />
        {/* Thoughtful Hand */}
        <path d="M196 206L182 162" stroke="#F1C2A0" strokeWidth="14" strokeLinecap="round" />
      </g>

      {/* Minimal Desk */}
      <g filter="url(#procShadow)">
        <rect x="70" y="256" width="320" height="18" rx="9" fill="#D8B38C" />
        {/* Plant on left */}
        <path d="M98 228C82 204 92 178 106 184C116 188 112 212 106 228Z" fill="#4B8C84" />
        <path d="M110 228C118 202 134 190 138 204C142 214 126 226 116 228Z" fill="#62A39A" />
        <rect x="90" y="226" width="38" height="32" rx="10" fill="#FFFFFF" stroke="#E5D7C6" strokeWidth="2" />
        {/* Warm Orange Mug */}
        <rect x="138" y="232" width="24" height="24" rx="7" fill="#DE6B27" />
        {/* Laptop */}
        <path d="M212 254H300L314 206H226Z" fill="#9AA1AA" />
        <rect x="196" y="252" width="114" height="8" rx="4" fill="#7D848D" />
        {/* Stack of Books */}
        <rect x="320" y="242" width="54" height="14" rx="4" fill="#4B8C84" />
        <rect x="324" y="228" width="46" height="14" rx="4" fill="#F4B73F" />
      </g>
    </svg>
  );
}

export function TeamCollabArtwork({ className = '' }) {
  return (
    <svg
      viewBox="0 0 480 340"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`w-full h-auto select-none ${className}`}
      aria-hidden="true"
    >
      <defs>
        <filter id="teamShadow" x="-10%" y="-10%" width="120%" height="130%">
          <feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#7A4423" floodOpacity="0.10" />
        </filter>
      </defs>

      <ellipse cx="245" cy="180" rx="196" ry="132" fill="#F6E5D7" opacity="0.68" />

      {/* Pastel Sticky Notes on Wall */}
      <g opacity="0.9">
        <rect x="192" y="54" width="28" height="28" rx="6" fill="#F4B73F" />
        <rect x="228" y="64" width="26" height="26" rx="6" fill="#4B8C84" />
        <rect x="200" y="90" width="24" height="24" rx="6" fill="#F29F74" />
      </g>

      {/* Coordinator Standing Back Right (Sage Shirt + Terracotta Cap) */}
      <g>
        <rect x="304" y="136" width="84" height="118" rx="30" fill="#4B8C84" />
        <circle cx="344" cy="96" r="25" fill="#EEC09D" />
        {/* Cap */}
        <path d="M318 90C318 72 332 64 352 66C366 68 372 78 368 88H318Z" fill="#DE6B27" />
        <rect x="310" y="84" width="38" height="8" rx="4" fill="#C05A1B" />
        {/* Beard */}
        <path d="M324 102C326 116 334 122 344 122C354 122 362 116 364 102C354 108 334 108 324 102Z" fill="#2A2421" />
      </g>

      {/* Left Team Member (Mustard Top) */}
      <g>
        <rect x="98" y="170" width="76" height="90" rx="28" fill="#F4B73F" />
        <circle cx="136" cy="134" r="24" fill="#F0C3A0" />
        <path d="M108 134C108 108 128 100 146 106C162 112 168 134 162 152C150 148 122 146 108 134Z" fill="#2A2421" />
      </g>

      {/* Center Member Typing (Cream Knitwear + Glasses) */}
      <g>
        <rect x="210" y="164" width="82" height="96" rx="28" fill="#F8EFE2" stroke="#E5D5C3" strokeWidth="2" />
        <circle cx="250" cy="128" r="25" fill="#F2C8A8" />
        <path d="M225 122C225 102 242 94 260 98C272 102 276 114 274 122C260 114 240 114 225 122Z" fill="#2A2421" />
        <circle cx="241" cy="128" r="7" stroke="#221F1D" strokeWidth="2.3" fill="none" />
        <circle cx="259" cy="128" r="7" stroke="#221F1D" strokeWidth="2.3" fill="none" />
      </g>

      {/* Wooden Desk & Open Laptop & Ceramic Plant */}
      <g filter="url(#teamShadow)">
        <rect x="64" y="254" width="356" height="18" rx="9" fill="#D8B38C" />
        <path d="M206 252H296L282 204H192Z" fill="#B2B8C0" />
        <rect x="198" y="250" width="112" height="8" rx="4" fill="#899098" />
        {/* Plant on Right */}
        <path d="M366 226C354 202 364 176 378 182C388 186 382 210 374 226Z" fill="#4B8C84" />
        <path d="M380 226C390 198 408 190 410 204C412 214 396 226 386 226Z" fill="#63A39B" />
        <rect x="358" y="224" width="40" height="32" rx="10" fill="#FFFFFF" stroke="#E5D7C6" strokeWidth="2" />
      </g>
    </svg>
  );
}

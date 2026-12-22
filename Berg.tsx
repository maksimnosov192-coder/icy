export default function Berg(){
  return <div className="trail" aria-hidden="true">
    <svg viewBox="160 180 930 910">
      <defs>
        <radialGradient id="iceFace" cx=".65" cy=".23" r=".83">
          <stop stopColor="#fff"/><stop offset=".38" stopColor="#eaf0f7"/>
          <stop offset=".74" stopColor="#c9e1f1"/><stop offset=".94" stopColor="#88d2ee"/><stop offset="1" stopColor="#91edff"/>
        </radialGradient>
        <linearGradient id="ridge" x2=".35" y2="1">
          <stop stopColor="#93b7cf"/><stop offset=".7" stopColor="#bad5e7"/><stop offset="1" stopColor="#effaff"/>
        </linearGradient>
        <radialGradient id="pupil" cx=".65" cy=".25" r=".88">
          <stop stopColor="#273e59"/><stop offset=".75" stopColor="#14334b"/><stop offset="1" stopColor="#265376"/>
        </radialGradient>
        <filter id="soft"><feGaussianBlur stdDeviation="6"/></filter>
        <filter id="shade" x="-50%" y="-50%" width="200%" height="220%"><feDropShadow dy="7" stdDeviation="9" floodColor="#38668b" floodOpacity=".26"/></filter>
        <path id="bergBody" d="M180 802Q180 756 275 550C300 493 365 505 389 464L433 394C448 367 490 388 545 319Q646 162 672 215Q772 383 887 502Q938 555 1055 757Q1088 800 1046 885C994 997 964 1068 891 1070H368Q281 1070 226 945Q180 851 180 802Z"/>
        <clipPath id="cut"><use href="#bergBody"/></clipPath>
      </defs>
      <use href="#bergBody" fill="url(#iceFace)" stroke="#cae6f6" strokeWidth="3"/>
      <g clipPath="url(#cut)" filter="url(#soft)">
        <path fill="url(#ridge)" d="M423 392 657 169 662 338 555 422Z"/>
        <path fill="url(#ridge)" d="M258 548 427 388 563 427 592 453 316 590Z"/>
        <path fill="#fff" opacity=".69" d="M653 165Q613 436 984 785L1095 766 780 206Z"/>
        <path fill="#66b3d1" opacity=".21" d="M160 816 256 786 318 588 268 521Z M984 785 1078 772 972 1090 827 1081Z"/>
        <path fill="#55bddc" opacity=".22" d="M170 786 256 786 433 1077 239 1050Z"/>
      </g>
      <g filter="url(#shade)">
        {[500,752].map(x=><g key={x} className="blink">
          <ellipse cx={x} cy="682" rx="63" ry="79" fill="url(#pupil)" stroke="#fff" strokeWidth="2"/>
          <circle cx={x+28} cy="640" r="12.5" fill="#fafcff"/>
        </g>)}
        <path d="M585 783C607 808 648 808 671 783" stroke="url(#pupil)" strokeWidth="18" strokeLinecap="round" fill="none"/>
      </g>
    </svg>
  </div>
}

"use client";

interface ZoriaLogoProps {
  size?: number;
}

export default function ZoriaLogo({ size = 48 }: ZoriaLogoProps) {
  const p = "zl";
  return (
    <svg width={size} height={size} viewBox="-30 50 560 450" xmlns="http://www.w3.org/2000/svg" style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id={`${p}-gTop`} x1="80" y1="80" x2="80" y2="145" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#bfdbfe"/><stop offset="100%" stopColor="#60a5fa"/>
        </linearGradient>
        <linearGradient id={`${p}-gMid`} x1="80" y1="155" x2="80" y2="350" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#818cf8"/><stop offset="50%" stopColor="#a78bfa"/><stop offset="100%" stopColor="#8b5cf6"/>
        </linearGradient>
        <linearGradient id={`${p}-gBot`} x1="80" y1="358" x2="80" y2="420" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#5eead4"/><stop offset="100%" stopColor="#2dd4bf"/>
        </linearGradient>
        <linearGradient id={`${p}-gAll`} x1="80" y1="80" x2="80" y2="420" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#60a5fa"/><stop offset="45%" stopColor="#a78bfa"/><stop offset="100%" stopColor="#2dd4bf"/>
        </linearGradient>
        <filter id={`${p}-fBloom`} x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="22"/></filter>
        <filter id={`${p}-fEdge`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="2.5" result="b"/>
          <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
        <clipPath id={`${p}-cTop`}><polygon points="-50,50 560,50 560,149 415,146 300,151 175,146 80,150 -50,147"/></clipPath>
        <clipPath id={`${p}-cMid`}><polygon points="-50,155 80,153 175,150 300,155 415,151 560,154 560,351 415,349 300,353 175,349 80,354 -50,351"/></clipPath>
        <clipPath id={`${p}-cBot`}><polygon points="-50,356 80,354 175,358 300,354 415,357 560,355 560,490 -50,490"/></clipPath>
        <clipPath id={`${p}-gb1`}><rect x="-50" y="178" width="610" height="16"/></clipPath>
        <clipPath id={`${p}-gb2`}><rect x="-50" y="235" width="610" height="11"/></clipPath>
        <clipPath id={`${p}-gb3`}><rect x="-50" y="300" width="610" height="8"/></clipPath>
      </defs>
      <path d="M 80,80 L 420,80 L 420,145 L 165,355 L 420,355 L 420,420 L 80,420 L 80,355 L 335,145 L 80,145 Z" fill={`url(#${p}-gAll)`} filter={`url(#${p}-fBloom)`} opacity="0.55" transform="scale(1.2) translate(-40,-35)"/>
      <path d="M 80,80 L 420,80 L 420,145 L 165,355 L 420,355 L 420,420 L 80,420 L 80,355 L 335,145 L 80,145 Z" fill="none" stroke="#f87171" strokeWidth="0.8" opacity="0.3" transform="translate(-4,0)"/>
      <path d="M 80,80 L 420,80 L 420,145 L 165,355 L 420,355 L 420,420 L 80,420 L 80,355 L 335,145 L 80,145 Z" fill="none" stroke="#38bdf8" strokeWidth="0.8" opacity="0.3" transform="translate(4,0)"/>
      <g clipPath={`url(#${p}-cTop)`}><path d="M 80,80 L 420,80 L 420,145 L 165,355 L 420,355 L 420,420 L 80,420 L 80,355 L 335,145 L 80,145 Z" fill={`url(#${p}-gTop)`} transform="translate(0,-4)"/></g>
      <g clipPath={`url(#${p}-cMid)`}><path d="M 80,80 L 420,80 L 420,145 L 165,355 L 420,355 L 420,420 L 80,420 L 80,355 L 335,145 L 80,145 Z" fill={`url(#${p}-gMid)`}/></g>
      <g clipPath={`url(#${p}-cBot)`}><path d="M 80,80 L 420,80 L 420,145 L 165,355 L 420,355 L 420,420 L 80,420 L 80,355 L 335,145 L 80,145 Z" fill={`url(#${p}-gBot)`} transform="translate(0,4)"/></g>
      <g clipPath={`url(#${p}-gb1)`} transform="translate(7,0)" opacity="0.85"><path d="M 80,80 L 420,80 L 420,145 L 165,355 L 420,355 L 420,420 L 80,420 L 80,355 L 335,145 L 80,145 Z" fill={`url(#${p}-gMid)`}/></g>
      <g clipPath={`url(#${p}-gb2)`} transform="translate(-5,0)" opacity="0.8"><path d="M 80,80 L 420,80 L 420,145 L 165,355 L 420,355 L 420,420 L 80,420 L 80,355 L 335,145 L 80,145 Z" fill={`url(#${p}-gMid)`}/></g>
      <g clipPath={`url(#${p}-gb3)`} transform="translate(9,0)" opacity="0.85"><path d="M 80,80 L 420,80 L 420,145 L 165,355 L 420,355 L 420,420 L 80,420 L 80,355 L 335,145 L 80,145 Z" fill={`url(#${p}-gMid)`}/></g>
      <path d="M 80,80 L 420,80 L 420,145 L 165,355 L 420,355 L 420,420 L 80,420 L 80,355 L 335,145 L 80,145 Z" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="1.5" filter={`url(#${p}-fEdge)`}/>
      <g filter={`url(#${p}-fEdge)`} opacity="0.85">
        <line x1="80" y1="80" x2="38" y2="38" stroke="#60a5fa" strokeWidth="2"/>
        <line x1="420" y1="80" x2="462" y2="38" stroke="#60a5fa" strokeWidth="2"/>
        <line x1="420" y1="145" x2="475" y2="128" stroke="#a78bfa" strokeWidth="2"/>
        <line x1="80" y1="355" x2="25" y2="338" stroke="#a78bfa" strokeWidth="2"/>
        <line x1="80" y1="420" x2="38" y2="462" stroke="#2dd4bf" strokeWidth="2"/>
        <line x1="420" y1="420" x2="462" y2="462" stroke="#2dd4bf" strokeWidth="2"/>
      </g>
    </svg>
  );
}

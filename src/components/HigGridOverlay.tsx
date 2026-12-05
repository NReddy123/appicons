interface HigGridOverlayProps {
  size: number;
  darkSurface: boolean;
}

export function HigGridOverlay({ size, darkSurface }: HigGridOverlayProps) {
  const strokeMain = darkSurface ? 'rgba(148, 163, 184, 0.55)' : 'rgba(15, 23, 42, 0.35)';
  const strokeAccent = darkSurface ? 'rgba(96, 165, 250, 0.7)' : 'rgba(29, 78, 216, 0.55)';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 1024 1024"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0"
    >
      {/* Outer 1024px frame */}
      <rect x="1" y="1" width="1022" height="1022" stroke={strokeMain} strokeWidth="2" />

      {/* Apple macOS 824px HIG Icon Boundary (100px margin each side) */}
      <rect
        x="100"
        y="100"
        width="824"
        height="824"
        rx="185"
        stroke={strokeAccent}
        strokeWidth="3"
        strokeDasharray="10 8"
      />

      {/* Inner optical symbol safe box (~600px) */}
      <rect
        x="212"
        y="212"
        width="600"
        height="600"
        stroke={strokeMain}
        strokeWidth="2"
        strokeDasharray="6 6"
      />

      {/* Concentric optical circles */}
      <circle cx="512" cy="512" r="360" stroke={strokeMain} strokeWidth="1.5" />
      <circle cx="512" cy="512" r="224" stroke={strokeMain} strokeWidth="1.5" />

      {/* Center axes and diagonals */}
      <line x1="512" y1="0" x2="512" y2="1024" stroke={strokeMain} strokeWidth="1.5" />
      <line x1="0" y1="512" x2="1024" y2="512" stroke={strokeMain} strokeWidth="1.5" />
      <line x1="0" y1="0" x2="1024" y2="1024" stroke={strokeMain} strokeWidth="1.5" />
      <line x1="1024" y1="0" x2="0" y2="1024" stroke={strokeMain} strokeWidth="1.5" />
    </svg>
  );
}

/**
 * Light Amazigh-inspired geometric divider (diamonds + dots).
 * Decorative only — hidden from assistive tech.
 */
export const AmazighOrnament = ({
  className = "",
  stroke = "#B5562B",
}: {
  className?: string;
  stroke?: string;
}) => {
  const diamonds: number[] = [];
  for (let x = 24; x <= 616; x += 40) diamonds.push(x);
  const dots: number[] = [];
  for (let x = 44; x <= 600; x += 40) dots.push(x);

  return (
    <svg
      aria-hidden
      viewBox="0 0 640 28"
      fill="none"
      className={className}
      preserveAspectRatio="xMidYMid meet"
    >
      {diamonds.map((x) => (
        <path
          key={`d${x}`}
          d={`M ${x} 5 L ${x + 9} 14 L ${x} 23 L ${x - 9} 14 Z`}
          stroke={stroke}
          strokeOpacity={x === 324 ? 0.9 : 0.45}
          strokeWidth={x === 324 ? 1.6 : 1.1}
        />
      ))}
      {dots.map((x) => (
        <circle key={`c${x}`} cx={x} cy={14} r={1.6} fill={stroke} fillOpacity={0.45} />
      ))}
      <path d="M 312 14 L 320 6 L 328 14 L 320 22 Z" fill={stroke} fillOpacity={0.75} />
    </svg>
  );
};

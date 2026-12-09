const GOLDEN_RATIO = (1 + Math.sqrt(5)) / 2;
const GROWTH = Math.log(GOLDEN_RATIO) / (Math.PI / 2);
const TURN_ANGLE = 3 * Math.PI;
const START_ANGLE = -Math.PI / 2;
const STEPS = 120;

function spiralPath() {
  const maxRadius = Math.exp(GROWTH * TURN_ANGLE);
  const points = [];
  for (let i = 0; i <= STEPS; i++) {
    const angle = (i / STEPS) * TURN_ANGLE;
    const radius = Math.exp(GROWTH * angle) / maxRadius;
    const x = (radius * Math.cos(angle + START_ANGLE)).toFixed(3);
    const y = (-radius * Math.sin(angle + START_ANGLE)).toFixed(3);
    points.push(`${i === 0 ? "M" : "L"}${x} ${y}`);
  }
  return points.join(" ");
}

type HeaderProps = {
  onLogout?: () => void;
};

export default function Header({ onLogout }: HeaderProps) {
  return (
    <header className="flex h-55 items-center justify-between">
      <div className="flex items-center gap-8">
        <svg
          viewBox="-1.1 -1.1 2.2 2.2"
          className="h-34 w-34"
          aria-hidden="true"
          fill="none"
          stroke="var(--color-text)"
          strokeWidth="1.6"
          strokeLinecap="round"
        >
          <path d={spiralPath()} vectorEffect="non-scaling-stroke" />
        </svg>
        <h1>Spira</h1>
      </div>
      {onLogout && <button onClick={onLogout}>Abmelden</button>}
    </header>
  );
}

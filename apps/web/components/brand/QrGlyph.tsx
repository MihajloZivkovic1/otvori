/**
 * A QR-looking glyph for illustrations (it does not encode anything). The pattern is generated from a fixed seed, so
 * the server and the browser draw exactly the same squares.
 */
const SIZE = 21;

function buildPath(): string {
  let seed = 7;
  const random = () => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed / 0x7fffffff;
  };
  const inFinder = (x: number, y: number) =>
    (x < 8 && y < 8) || (x >= SIZE - 8 && y < 8) || (x < 8 && y >= SIZE - 8);
  let d = '';
  for (let y = 0; y < SIZE; y += 1) {
    for (let x = 0; x < SIZE; x += 1) {
      if (inFinder(x, y)) continue;
      if (random() > 0.52) d += `M${x} ${y}h1v1h-1z`;
    }
  }
  return d;
}

const MODULES = buildPath();

function Finder({ x, y }: { x: number; y: number }) {
  return (
    <>
      <path d={`M${x} ${y}h7v7h-7z M${x + 1} ${y + 1}v5h5v-5z`} fillRule="evenodd" />
      <rect x={x + 2} y={y + 2} width="3" height="3" />
    </>
  );
}

export function QrGlyph({ className, title }: { className?: string; title?: string }) {
  return (
    <svg
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      className={className}
      fill="currentColor"
      shapeRendering="crispEdges"
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      <Finder x={0} y={0} />
      <Finder x={SIZE - 7} y={0} />
      <Finder x={0} y={SIZE - 7} />
      <path d={MODULES} />
    </svg>
  );
}

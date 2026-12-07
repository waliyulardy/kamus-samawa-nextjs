import {
  type SateraBase,
  type SateraToken,
  parseSateraCode,
  transliterateToSateraJontal,
} from '../lib/satera-jontal';

type GlyphSpec = {
  w: number;
  d: string;
  dots?: readonly [number, number, number?][];
};

const GLYPH_SPECS: Record<SateraBase, GlyphSpec> = {
  k: { w: 19, d: 'M3 21 L10 11 M9 21 L16 11' },
  g: { w: 21, d: 'M2 21 L7.5 11 L13 21 L18.5 11', dots: [[7.5, 19.2, 1.5]] },
  ng: { w: 18, d: 'M11.5 11 L4 21 M8.5 15 L15 21' },
  p: { w: 21, d: 'M2 21 L7.5 11 L13 21 L18.5 11' },
  b: { w: 24, d: 'M2 21 L6 11 L10 21 L14 11 L18 21 L22 11' },
  m: { w: 19, d: 'M3 11 L9.5 21 L16 11' },
  t: { w: 19, d: 'M3 21 L9.5 11 L16 21' },
  d: { w: 19, d: 'M3 11 L9.5 21 L16 11', dots: [[9.5, 12.6, 1.5]] },
  n: { w: 19, d: 'M3 21 L9.5 11 L16 21', dots: [[9.5, 19.4, 1.5]] },
  c: { w: 21, d: 'M2 21 L7.5 11 L13 21 L18.5 11 M10.2 11 L15.5 20' },
  j: { w: 19, d: 'M3 21 L11.5 11 L16.5 15 L11.5 19 L7.5 15.5' },
  ny: { w: 23, d: 'M2 21 L6.5 11 L11.5 17.5 L16.5 11 L21 21 M9 17.5 L11.5 21 L14 17.5' },
  y: { w: 18, d: 'M3.5 11 L14.5 21 M14.5 11 L3.5 21' },
  r: { w: 19, d: 'M3 21 L9.5 14.5 L16 21 M3 16 L9.5 9.5 L16 16' },
  l: { w: 21, d: 'M2 21 L7.5 11 L13 21 L18.5 11 M5.2 21 L9.6 13' },
  w: { w: 23, d: 'M2 21 L6.5 11 L11.5 20 L16.5 11 L21 21' },
  s: { w: 19, d: 'M9.5 10.5 L16 16 L9.5 21.5 L3 16 Z' },
  a: { w: 23, d: 'M2 21 L6.5 11 L11.5 20 L16.5 11 L21 21', dots: [[16.5, 19.4, 1.5]] },
  h: { w: 23, d: 'M2.5 16 L7 11.5 L11.5 16 L16 11.5 L20.5 16 L16 20.5 L11.5 16 L7 20.5 Z' },
  q: { w: 17, d: 'M4.5 11 L13.5 16 L4.5 21' },
  f: { w: 17, d: 'M12.5 11 L3.5 16 L12.5 21' },
  z: { w: 20, d: 'M4 11.5 L16 11.5 M10 11.5 A4.5 4.5 0 1 1 9.99 11.5' },
  kh: { w: 19, d: 'M9.5 11 L9.5 21 M9.5 16 L4 21 M9.5 16 L15 21' },
  sy: { w: 23, d: 'M2.5 16 L7 11.5 L11.5 16 L16 11.5 L20.5 16 L16 20.5 L11.5 16 L7 20.5 Z M2.5 11 L6 14.5 M2.5 21 L6 17.5' },
  dh: { w: 21, d: 'M2.5 16 L7 12 L11.5 16 L16 12 L19.5 15 M2.5 16 L7 20 L11.5 16 L16 20 L19.5 17' },
};

const SIZE_HEIGHT: Record<'xs' | 'sm' | 'md' | 'lg', number> = {
  xs: 20,
  sm: 24,
  md: 28,
  lg: 34,
};

const GLYPH_GAP = 3.5;
const WORD_GAP = 11;
const LEFT_SIGN_W = 8.5;
const RIGHT_SIGN_W = 8.5;

type SateraJontalProps = {
  code?: string;
  text?: string;
  label?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
};

export function SateraJontal({
  code,
  text,
  label,
  size = 'md',
  className,
}: SateraJontalProps) {
  const tokens: SateraToken[] = code
    ? parseSateraCode(code)
    : text
      ? transliterateToSateraJontal(text)
      : [];

  if (tokens.length === 0) return null;

  let cursorX = 2;
  const cells: {
    key: number;
    spec: GlyphSpec;
    token: Extract<SateraToken, { type: 'glyph' }>;
    xCell: number;
    xBase: number;
  }[] = [];

  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    if (tok.type === 'space') {
      cursorX += WORD_GAP;
      continue;
    }
    const spec = GLYPH_SPECS[tok.base];
    const leftOffset = tok.vowel === 'e' ? LEFT_SIGN_W : 0;
    const rightExtra = tok.vowel === 'o' ? RIGHT_SIGN_W : 0;
    const xCell = cursorX;
    const xBase = xCell + leftOffset;
    cells.push({ key: i, spec, token: tok, xCell, xBase });
    cursorX += leftOffset + spec.w + rightExtra + GLYPH_GAP;
  }

  const totalWidth = Math.max(24, Math.ceil(cursorX - GLYPH_GAP + 2));
  const pxHeight = SIZE_HEIGHT[size];
  const pxWidth = Math.max(16, Math.round((totalWidth / 32) * pxHeight));

  return (
    <svg
      className={className ? `jontal-svg ${className}` : 'jontal-svg'}
      viewBox={`0 0 ${totalWidth} 32`}
      width={pxWidth}
      height={pxHeight}
      role="img"
      aria-label={label ?? (text ? `Aksara Satera Jontal: ${text}` : 'Aksara Satera Jontal')}
    >
      {cells.map(({ key, spec, token, xCell, xBase }) => {
        const cx = xBase + spec.w / 2;
        return (
          <g key={key}>
            {token.vowel === 'e' ? (
              <path
                d={`M${xCell + 2} 20.5 L${xCell + 6.5} 11.5`}
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
              />
            ) : null}

            <g transform={`translate(${xBase}, 0)`}>
              <path
                d={spec.d}
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {spec.dots?.map(([dx, dy, r], dIdx) => (
                <circle key={dIdx} cx={dx} cy={dy} r={r ?? 1.5} fill="currentColor" />
              ))}
            </g>

            {token.vowel === 'o' ? (
              <path
                d={`M${xBase + spec.w + 1.5} 11.5 L${xBase + spec.w + 6} 20.5`}
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
              />
            ) : null}

            {token.vowel === 'i' ? (
              <circle cx={cx} cy={5.2} r={1.7} fill="currentColor" />
            ) : null}

            {token.vowel === 'u' ? (
              <circle cx={cx} cy={26.8} r={1.7} fill="currentColor" />
            ) : null}

            {token.vowel === '0' ? (
              <path
                d={`M${cx + 0.5} 4.2 L${cx + 3.2} 7.8 L${cx + 6.8} 2.6`}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}

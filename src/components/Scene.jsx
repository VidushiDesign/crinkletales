// Illustrated picture placeholders: a small scene that fits what the entry
// is about (chai, a train, the beach, friends...). Bundled with the app, so
// nothing is searched online. Shown in a photo frame until a real photo is
// added. 4:5 like the default photo frame. Pop = bright + thick ink,
// Japandi = muted + fine line.

const PAL = {
  pop: {
    sky: '#CFE0FF', sun: '#F5C431', grass: '#C8DDB0', red: '#FF5B37', blue: '#2E4BFF', butter: '#FBE7A6',
    cream: '#FFFDF7', sand: '#E8D2AE', ink: '#1B1A17', white: '#FFFFFF', night: '#2B2F5E', pink: '#FFB8A6', brown: '#B07A4A',
  },
  japandi: {
    sky: '#DCE0D3', sun: '#E3C79A', grass: '#B9C2A8', red: '#C9A27E', blue: '#8E99AD', butter: '#EDE6DA',
    cream: '#F7F3EC', sand: '#E3D5C1', ink: '#2B2A27', white: '#FBF9F5', night: '#5E6372', pink: '#E9DCD3', brown: '#A98B6C',
  },
};

const S = {
  chai: (c) => (
    <>
      <rect width="80" height="100" fill={c.butter} stroke="none" />
      <path d="M0 70h80v30H0z" fill={c.sand} />
      <path d="M26 40h28l-4 34a4 4 0 01-4 4H34a4 4 0 01-4-4z" fill={c.brown} />
      <path d="M27 48h26" fill="none" />
      <path d="M33 24c-3 4 3 7 0 11M41 22c-3 4 3 7 0 11M49 24c-3 4 3 7 0 11" fill="none" strokeLinecap="round" />
      <ellipse cx="64" cy="76" rx="9" ry="4" fill={c.sun} />
    </>
  ),
  coffee: (c) => (
    <>
      <rect width="80" height="100" fill={c.sky} stroke="none" />
      <path d="M0 72h80v28H0z" fill={c.sand} />
      <path d="M20 42h36v26a10 10 0 01-10 10H30a10 10 0 01-10-10z" fill={c.cream} />
      <path d="M56 48h5a7 7 0 010 14h-5" fill="none" />
      <path d="M38 52c-4-5-10 0-4 5l4 3 4-3c6-5 0-10-4-5z" fill={c.brown} />
      <path d="M32 28c-3 4 3 6 0 10M44 26c-3 4 3 6 0 10" fill="none" strokeLinecap="round" />
    </>
  ),
  food: (c) => (
    <>
      <rect width="80" height="100" fill={c.red} stroke="none" />
      <circle cx="40" cy="58" r="30" fill={c.cream} />
      <path d="M14 56h52c0 16-11 26-26 26S14 72 14 56z" fill={c.blue} />
      <path d="M24 52c3-8 10-10 16-5 5-6 13-4 15 5" fill={c.sun} />
      <path d="M50 18l-6 30M60 22L50 48" fill="none" strokeLinecap="round" />
    </>
  ),
  pizza: (c) => (
    <>
      <rect width="80" height="100" fill={c.grass} stroke="none" />
      <path d="M14 30l56 6-30 52z" fill={c.sun} />
      <path d="M14 30c18-6 38-4 56 6" fill="none" strokeWidth="6" stroke={c.brown} />
      <circle cx="36" cy="44" r="5" fill={c.red} />
      <circle cx="50" cy="50" r="4" fill={c.red} />
      <circle cx="40" cy="62" r="4" fill={c.red} />
    </>
  ),
  cake: (c) => (
    <>
      <rect width="80" height="100" fill={c.pink} stroke="none" />
      <path d="M16 56h48v28H16z" fill={c.cream} />
      <path d="M16 56c6 6 10-4 16 2s10-4 16 2 10-4 16-2v-8H16z" fill={c.red} />
      <path d="M40 36v12" />
      <path d="M40 26c-4 5-3 9 0 10 3-1 4-5 0-10z" fill={c.sun} />
      <path d="M10 84h60" />
    </>
  ),
  party: (c) => (
    <>
      <rect width="80" height="100" fill={c.butter} stroke="none" />
      <ellipse cx="28" cy="34" rx="11" ry="14" fill={c.red} />
      <ellipse cx="50" cy="28" rx="11" ry="14" fill={c.blue} />
      <ellipse cx="44" cy="50" rx="10" ry="13" fill={c.sun} />
      <path d="M28 48c2 10-4 20 6 40M50 42c-2 14 6 22-6 46M44 63c0 10-2 14 0 25" fill="none" />
      {[[12, 70], [66, 66], [62, 84], [16, 88], [70, 44]].map(([x, y], i) => (
        <rect key={i} x={x} y={y} width="5" height="3" fill={[c.red, c.blue, c.grass][i % 3]} transform={`rotate(${i * 40} ${x} ${y})`} />
      ))}
    </>
  ),
  train: (c) => (
    <>
      <rect width="80" height="100" fill={c.sky} stroke="none" />
      <path d="M0 78h80v22H0z" fill={c.grass} />
      <path d="M18 30a8 8 0 018-8h28a8 8 0 018 8v42H18z" fill={c.red} />
      <rect x="24" y="30" width="32" height="16" rx="3" fill={c.cream} />
      <circle cx="28" cy="62" r="4" fill={c.sun} />
      <circle cx="52" cy="62" r="4" fill={c.sun} />
      <path d="M22 72l-8 14M58 72l8 14M10 92h60" fill="none" />
    </>
  ),
  plane: (c) => (
    <>
      <rect width="80" height="100" fill={c.sky} stroke="none" />
      <path d="M8 80a10 10 0 0110-10 14 14 0 0126 0 8 8 0 018 8v2H8z" fill={c.white} />
      <path d="M12 44l52-14 6 4-14 10-6 18-6-2 2-14-18 4-6 6-4-2 4-8z" fill={c.blue} />
      <path d="M50 22a6 6 0 016-6 9 9 0 0116 2 5 5 0 010 10H50z" fill={c.white} />
    </>
  ),
  road: (c) => (
    <>
      <rect width="80" height="100" fill={c.butter} stroke="none" />
      <circle cx="58" cy="26" r="9" fill={c.sun} />
      <path d="M0 52l18-16 14 10 16-18 32 24v48H0z" fill={c.grass} />
      <path d="M34 100l5-48h2l5 48z" fill={c.ink} stroke="none" />
      <path d="M40 60v6M40 74v8M40 90v8" stroke={c.cream} strokeWidth="1.6" />
    </>
  ),
  beach: (c) => (
    <>
      <rect width="80" height="100" fill={c.sky} stroke="none" />
      <circle cx="60" cy="24" r="10" fill={c.sun} />
      <path d="M0 52c10-4 20 4 30 0s20-4 30 0 14 2 20 0v18H0z" fill={c.blue} />
      <path d="M0 70c20-6 50-6 80 0v30H0z" fill={c.sand} />
      <path d="M22 90l10-36" fill="none" />
      <path d="M12 58c4-12 26-12 32 0z" fill={c.red} />
    </>
  ),
  mountains: (c) => (
    <>
      <rect width="80" height="100" fill={c.sky} stroke="none" />
      <circle cx="62" cy="22" r="8" fill={c.sun} />
      <path d="M-2 82l26-46 16 24 12-18 30 40z" fill={c.blue} />
      <path d="M24 36l-7 12 5-2 3 4 4-4 3 2z" fill={c.white} />
      <path d="M0 82h80v18H0z" fill={c.grass} />
    </>
  ),
  city: (c) => (
    <>
      <rect width="80" height="100" fill={c.butter} stroke="none" />
      <path d="M6 88V40h16v48M24 88V22h18v66M44 88V48h14v40M60 88V32h14v56" fill={c.sky} />
      {[30, 36, 46, 54, 62, 70].map((y) => (
        <path key={y} d={`M28 ${y}h4M35 ${y}h4`} />
      ))}
      <path d="M2 88h76" />
    </>
  ),
  palace: (c) => (
    <>
      <rect width="80" height="100" fill={c.pink} stroke="none" />
      <path d="M12 86V54h56v32z" fill={c.cream} />
      <path d="M28 54c0-14 24-14 24 0z" fill={c.sun} />
      <path d="M40 34v6" />
      <path d="M16 54V44c0-4 8-4 8 0v10M56 54V44c0-4 8-4 8 0v10" fill={c.sun} />
      <path d="M34 86V72c0-8 12-8 12 0v14M20 70v-6c0-4 6-4 6 0v6M54 70v-6c0-4 6-4 6 0v6" fill={c.sand} />
      <path d="M6 86h68" />
    </>
  ),
  lake: (c) => (
    <>
      <rect width="80" height="100" fill={c.butter} stroke="none" />
      <path d="M0 54c14-14 26-14 40-4 12-10 26-10 40 2v6H0z" fill={c.grass} />
      <path d="M0 56h80v44H0z" fill={c.blue} />
      <path d="M22 72h32l-6 8H28z" fill={c.red} />
      <path d="M38 72V56l10 12z" fill={c.cream} />
      <path d="M10 90h10M54 88h14" stroke={c.cream} />
    </>
  ),
  park: (c) => (
    <>
      <rect width="80" height="100" fill={c.sky} stroke="none" />
      <path d="M0 74h80v26H0z" fill={c.grass} />
      <circle cx="24" cy="40" r="16" fill={c.grass} />
      <path d="M24 56v20" />
      <circle cx="58" cy="50" r="11" fill={c.grass} />
      <path d="M58 61v14" />
      <path d="M32 82h22M34 82v6M52 82v6M32 77h22" fill="none" />
    </>
  ),
  flowers: (c) => (
    <>
      <rect width="80" height="100" fill={c.sky} stroke="none" />
      <path d="M28 64h24l-4 26H32z" fill={c.blue} />
      <path d="M40 64V36M40 50l-12-12M40 54l12-14" fill="none" />
      {[[40, 30, c.red], [26, 34, c.sun], [54, 36, c.pink]].map(([x, y, f], i) => (
        <g key={i}>
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cx={x} cy={y - 5} rx="3.5" ry="5" fill={f} transform={`rotate(${a} ${x} ${y})`} />
          ))}
          <circle cx={x} cy={y} r="2.6" fill={c.sun} />
        </g>
      ))}
    </>
  ),
  rain: (c) => (
    <>
      <rect width="80" height="100" fill={c.night} stroke="none" />
      <rect x="10" y="12" width="60" height="76" rx="4" fill={c.sky} />
      <path d="M40 12v76M10 50h60" fill="none" />
      <path d="M18 34a7 7 0 010-14 9 9 0 0117-2 6 6 0 01-1 16z" fill={c.white} />
      {[[20, 40], [28, 44], [52, 26], [60, 36], [22, 62], [50, 64], [62, 72], [30, 76]].map(([x, y], i) => (
        <path key={i} d={`M${x} ${y}l-2 6`} stroke={c.blue} strokeLinecap="round" />
      ))}
    </>
  ),
  night: (c) => (
    <>
      <rect width="80" height="100" fill={c.night} stroke="none" />
      <path d="M52 16a16 16 0 1010 28 13 13 0 01-10-28z" fill={c.sun} />
      {[[14, 20], [26, 40], [18, 58], [64, 60], [44, 30]].map(([x, y], i) => (
        <path key={i} d={`M${x} ${y - 3}v6M${x - 3} ${y}h6`} stroke={c.butter} strokeLinecap="round" />
      ))}
      <path d="M0 82c20-12 40-12 80 2v16H0z" fill={c.blue} />
    </>
  ),
  sunset: (c) => (
    <>
      <rect width="80" height="100" fill={c.pink} stroke="none" />
      <path d="M0 30h80M0 40h80" stroke={c.butter} strokeWidth="3" />
      <path d="M16 66a24 24 0 0148 0z" fill={c.red} />
      <path d="M0 66h80v34H0z" fill={c.blue} />
      <path d="M22 74h36M28 82h24M34 90h12" stroke={c.sun} strokeWidth="2.4" />
    </>
  ),
  snow: (c) => (
    <>
      <rect width="80" height="100" fill={c.sky} stroke="none" />
      <path d="M0 80c20-6 50-6 80 0v20H0z" fill={c.white} />
      <circle cx="40" cy="66" r="14" fill={c.white} />
      <circle cx="40" cy="42" r="10" fill={c.white} />
      <path d="M40 43l8 2-8 2z" fill={c.red} />
      <path d="M30 32h20M34 32v-8h12v8" fill={c.ink} />
      {[[12, 20], [66, 24], [16, 52], [66, 50]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="1.6" fill={c.white} />
      ))}
    </>
  ),
  home: (c) => (
    <>
      <rect width="80" height="100" fill={c.butter} stroke="none" />
      <path d="M0 82h80v18H0z" fill={c.grass} />
      <path d="M16 50l24-22 24 22v32H16z" fill={c.cream} />
      <path d="M10 54l30-28 30 28" fill="none" />
      <path d="M34 82V64h12v18" fill={c.red} />
      <rect x="20" y="56" width="10" height="10" fill={c.sun} />
      <path d="M54 34v-10h6v16" fill={c.sand} />
      <path d="M57 18c-3-3 3-6 0-9" fill="none" strokeLinecap="round" />
    </>
  ),
  friends: (c) => (
    <>
      <rect width="80" height="100" fill={c.grass} stroke="none" />
      <circle cx="26" cy="38" r="11" fill={c.sun} />
      <circle cx="54" cy="38" r="11" fill={c.pink} />
      <path d="M10 92c0-22 8-34 16-34s16 12 16 34M38 92c0-22 8-34 16-34s16 12 16 34" fill={c.blue} />
      <path d="M22 40c2 3 6 3 8 0M50 40c2 3 6 3 8 0" fill="none" strokeLinecap="round" />
      <path d="M38 22l2-6 2 6 6 2-6 2-2 6-2-6-6-2z" fill={c.white} />
    </>
  ),
  family: (c) => (
    <>
      <rect width="80" height="100" fill={c.sky} stroke="none" />
      <circle cx="20" cy="36" r="9" fill={c.sand} />
      <circle cx="58" cy="36" r="9" fill={c.sand} />
      <circle cx="39" cy="54" r="7" fill={c.sun} />
      <path d="M8 92c0-20 6-30 12-30s12 10 12 30M46 92c0-20 6-30 12-30s12 10 12 30" fill={c.red} />
      <path d="M30 92c0-14 4-22 9-22s9 8 9 22" fill={c.blue} />
      <path d="M36 22c-4-5-10 0-4 5l4 3 4-3c6-5 0-10-4-5z" fill={c.red} />
    </>
  ),
  love: (c) => (
    <>
      <rect width="80" height="100" fill={c.pink} stroke="none" />
      <path d="M40 80C14 62 8 46 12 34c4-12 20-16 28-4 8-12 24-8 28 4 4 12-2 28-28 46z" fill={c.red} />
      <path d="M60 22c-3-4-8 0-3 4l3 2 3-2c5-4 0-8-3-4z" fill={c.cream} />
      <path d="M20 84c-2-3-6 0-2 3l2 2 2-2c4-3 0-6-2-3z" fill={c.cream} />
    </>
  ),
  music: (c) => (
    <>
      <rect width="80" height="100" fill={c.butter} stroke="none" />
      <path d="M18 60a22 22 0 0144 0" fill="none" strokeWidth="5" stroke={c.ink} />
      <rect x="12" y="56" width="12" height="20" rx="5" fill={c.red} />
      <rect x="56" y="56" width="12" height="20" rx="5" fill={c.red} />
      <path d="M34 30V14l14-3v16" fill="none" />
      <circle cx="31" cy="30" r="4" fill={c.blue} />
      <circle cx="45" cy="27" r="4" fill={c.blue} />
    </>
  ),
  book: (c) => (
    <>
      <rect width="80" height="100" fill={c.grass} stroke="none" />
      <path d="M40 34c-8-6-20-6-28-2v44c8-4 20-4 28 2 8-6 20-6 28-2V32c-8-4-20-4-28 2z" fill={c.cream} />
      <path d="M40 34v44M18 42c5-1 11-1 16 1M18 50c5-1 11-1 16 1M46 43c5-2 11-2 16-1M46 51c5-2 11-2 16-1" fill="none" />
      <path d="M58 20c6 2 8 8 4 14-6-2-8-8-4-14z" fill={c.sun} />
    </>
  ),
  work: (c) => (
    <>
      <rect width="80" height="100" fill={c.sky} stroke="none" />
      <path d="M0 74h80v26H0z" fill={c.sand} />
      <rect x="14" y="40" width="40" height="28" rx="2" fill={c.cream} />
      <path d="M8 74h52l-4-6H12z" fill={c.ink} />
      <path d="M22 50h18M22 56h12" fill="none" />
      <path d="M62 58h10v14a2 2 0 01-2 2h-6a2 2 0 01-2-2z" fill={c.red} />
    </>
  ),
  gym: (c) => (
    <>
      <rect width="80" height="100" fill={c.butter} stroke="none" />
      <path d="M24 50h32" strokeWidth="4" />
      <rect x="12" y="38" width="10" height="24" rx="2" fill={c.blue} />
      <rect x="58" y="38" width="10" height="24" rx="2" fill={c.blue} />
      <rect x="6" y="42" width="6" height="16" rx="2" fill={c.red} />
      <rect x="68" y="42" width="6" height="16" rx="2" fill={c.red} />
      <path d="M30 80l4-8 4 8 4-8 4 8" fill="none" strokeLinecap="round" />
    </>
  ),
  pet: (c) => (
    <>
      <rect width="80" height="100" fill={c.grass} stroke="none" />
      <path d="M22 40c-8-6-14 6-10 18 6 2 10-6 10-18zM58 40c8-6 14 6 10 18-6 2-10-6-10-18z" fill={c.brown} />
      <ellipse cx="40" cy="54" rx="20" ry="22" fill={c.sand} />
      <circle cx="32" cy="50" r="2.4" fill={c.ink} />
      <circle cx="48" cy="50" r="2.4" fill={c.ink} />
      <path d="M36 60h8l-4 4z" fill={c.ink} />
      <path d="M36 68c2 2 6 2 8 0" fill="none" />
    </>
  ),
  shop: (c) => (
    <>
      <rect width="80" height="100" fill={c.pink} stroke="none" />
      <path d="M18 40h44l-4 46H22z" fill={c.sun} />
      <path d="M30 40v-6a10 10 0 0120 0v6" fill="none" />
      <path d="M40 58c-4-5-10 0-4 5l4 3 4-3c6-5 0-10-4-5z" fill={c.red} />
    </>
  ),
  movie: (c) => (
    <>
      <rect width="80" height="100" fill={c.night} stroke="none" />
      <path d="M24 46h32l-4 40H28z" fill={c.cream} />
      <path d="M32 46l2 40M46 46l-2 40" stroke={c.red} strokeWidth="3" />
      {[[28, 40], [36, 36], [44, 38], [52, 40], [40, 30]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="5" fill={c.butter} />
      ))}
    </>
  ),
};

export const SCENE_KINDS = Object.keys(S);

export default function Scene({ kind = 'home', skin = 'pop' }) {
  const draw = S[kind] || S.home;
  const c = PAL[skin] || PAL.pop;
  return (
    <svg
      viewBox="0 0 80 100"
      preserveAspectRatio="xMidYMid slice"
      className="scene"
      stroke={c.ink}
      strokeWidth={skin === 'japandi' ? 1.1 : 2}
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {draw(c)}
    </svg>
  );
}

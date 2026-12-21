// Small explanatory drawings use the same linework as the market preview.
const drawings = {
  origin: (
    <>
      <path opacity=".5" d="M2 27h62M24 3v46" strokeDasharray="2 4" />
      <path d="m2 33 8-8 7 6 7-4 10-8 7 2 11-11 9-3M24 27l12 3 6-4 10 2 9-4" />
      <path d="m24 27 11 10 9-2 8 7 9 2" opacity=".6" />
      <circle cx="24" cy="27" r="3.5" fill="white" stroke="none" />
      <circle cx="61" cy="7" r="2.5" fill="currentColor" />
    </>
  ),
  news: (
    <>
      <path opacity=".45" d="M4 34h55M25 8v38M48 8v38" strokeDasharray="2 4" />
      <path d="m3 32 8-4 9 4 5-2 3-15 8 7 6-4 6 11 6-2 7 11" />
      <path fill="currentColor" d="m25 4 3 3-3 3-3-3zM48 4l3 3-3 3-3-3z" />
      <circle cx="25" cy="30" r="2" fill="white" />
      <circle cx="48" cy="29" r="2" fill="white" />
    </>
  ),
  position: (
    <>
      <path d="m3 37 10-7 8 3 7-11 6 3 10-13 7 6 10-9" opacity=".55" />
      <path d="M13 30h38V18H13z" fill="currentColor" stroke="none" opacity=".14" />
      <path d="M13 30h38V18H13z" strokeDasharray="2 4" />
      <path d="M13 46V34m-5 5 5-5 5 5M51 2v12m-5-5 5 5 5-5" strokeWidth="2.5" />
    </>
  ),
  asset: (
    <>
      <path d="M5 23v11l27 13 27-13V23M5 28l27 13 27-13M32 36v11" opacity=".55" />
      <path fill="currentColor" fillOpacity=".09" d="M5 23 32 10l27 13-27 13z" />
      <path d="M22 15v7m10-13v11m10-16v11" />
      <path d="M22 17v3m10-8v5m10-9v3" strokeWidth="5" />
    </>
  ),
  pace: (
    <>
      <path d="M3 25h58" opacity=".45" />
      {[4, 18, 29, 38, 45, 50, 54, 57, 60].map((x, i) => (
        <path key={x} d={`M${x} ${19 - i * 1.5}V${31 + i * 1.5}`} opacity={0.36 + i * 0.08} />
      ))}
      <path d="m11 7 7 6-7 6" />
    </>
  ),
  rules: (
    <>
      <path d="M2 25h17m13 0h28M25 19V9h23M25 31v10h23" />
      <path fill="currentColor" fillOpacity=".18" d="m25 18 7 7-7 7-7-7z" />
      <circle cx="51" cy="9" r="3" fill="currentColor" />
      <circle cx="51" cy="41" r="3" />
      <path d="m56 21 4 4-4 4" />
    </>
  ),
  liquidity: (
    <>
      <path d="M3 9h9v9h8v9h8v9h8v-9h8v-9h8V9h9v33H3z" fill="currentColor" fillOpacity=".09" stroke="none" />
      <path d="M3 9h9v9h8v9h8v9h8v-9h8v-9h8V9h9" />
      <path d="M32 3v43M3 42h58" opacity=".5" strokeDasharray="2 4" />
      <circle cx="32" cy="36" r="2.5" fill="currentColor" />
    </>
  ),
};

export default function MarketDiagram({ kind, className }: {
  kind: keyof typeof drawings;
  className: string;
}) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 64 50" fill="none"
      stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round">
      {drawings[kind]}
    </svg>
  );
}

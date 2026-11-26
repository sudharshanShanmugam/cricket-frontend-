const COPY = {
  live: ['No match is live right now.', 'The score will appear here as soon as play begins.'],
  upcoming: ['No upcoming matches.', 'New fixtures will show up here.'],
  results: ['No results yet.', 'Finished matches and winners will be listed here.'],
};

const Stumps = () => (
  <g>
    {[196, 212, 228].map((x) => <rect key={x} x={x} y="92" width="7" height="86" rx="3" fill="#d98c3f" />)}
    <rect x="195" y="87" width="19" height="6" rx="3" fill="#a9612a" />
    <rect x="217" y="87" width="19" height="6" rx="3" fill="#a9612a" />
  </g>
);

/** Leaning bat and a bouncing ball: play is about to start. */
const Live = () => (
  <>
    <Stumps />
    <g transform="rotate(28 105 130)">
      <rect x="101" y="52" width="9" height="42" rx="4" fill="#17202e" />
      <path d="M95 90h21l3 12v66q0 8-8 8h-11q-8 0-8-8v-66z" fill="#f6c177" stroke="#a9612a" strokeWidth="2" />
      <path d="M105.5 100v68" stroke="#a9612a" strokeWidth="2" opacity="0.5" />
    </g>
    <ellipse className="art-shadow" cx="164" cy="179" rx="12" ry="3" fill="#17202e" />
    <g className="art-bounce">
      <circle cx="164" cy="165" r="12" fill="#d92d20" />
      <path d="M157 156q9 9 4 20M163 154q10 10 6 21" fill="none" stroke="#fff" strokeWidth="1.5" strokeDasharray="2 2" />
    </g>
  </>
);

/** Calendar beside the stumps: fixtures to come. */
const Upcoming = () => (
  <>
    <Stumps />
    <g className="art-float">
      <rect x="72" y="76" width="92" height="86" rx="12" fill="#fff" stroke="#f26122" strokeWidth="3" />
      <path d="M72 100v-12q0-12 12-12h68q12 0 12 12v12z" fill="#f26122" />
      <rect x="92" y="68" width="7" height="18" rx="3" fill="#17202e" />
      <rect x="137" y="68" width="7" height="18" rx="3" fill="#17202e" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <rect key={i} x={86 + (i % 4) * 18} y={112 + Math.floor(i / 4) * 20} width="10" height="10" rx="3" fill={i === 5 ? '#fbb018' : '#e6e8ec'} />
      ))}
    </g>
  </>
);

/** Trophy: winners will be shown here. */
const Results = () => (
  <g className="art-float">
    <path d="M122 78H98q0 38 34 40M198 78h24q0 38-34 40" fill="none" stroke="#fbb018" strokeWidth="8" strokeLinecap="round" />
    <path d="M118 66h84v26q0 40-42 46q-42-6-42-46z" fill="#fbb018" />
    <rect x="153" y="136" width="14" height="22" fill="#d98c3f" />
    <rect x="132" y="155" width="56" height="20" rx="5" fill="#17202e" />
    <path d="M160 79l6 13 14 2-10 10 2 14-12-7-12 7 2-14-10-10 14-2z" fill="#fff" />
  </g>
);

const ART = { live: Live, upcoming: Upcoming, results: Results };

export default function EmptyMatches({ tab }) {
  const Art = ART[tab];
  const [title, detail] = COPY[tab];
  return (
    <div className="state empty-art">
      <svg viewBox="0 0 320 210" aria-hidden="true" focusable="false">
        <circle cx="160" cy="105" r="96" fill="#fff1e8" />
        <circle className="art-twinkle" cx="62" cy="56" r="5" fill="#fbb018" />
        <circle className="art-twinkle late" cx="266" cy="70" r="7" fill="#f26122" />
        <circle className="art-twinkle" cx="250" cy="30" r="4" fill="#6941c6" />
        <circle className="art-twinkle late" cx="46" cy="118" r="4" fill="#175cd3" />
        <ellipse cx="160" cy="180" rx="140" ry="18" fill="#a6d9a0" />
        <ellipse cx="160" cy="179" rx="92" ry="9" fill="#e9d3a7" />
        <Art />
      </svg>
      <h2>{title}</h2>
      <p>{detail}</p>
    </div>
  );
}

import './trip-companions.css';

const ink = '#100d0d';
const red = '#df3038';
const ginger = '#ff9841';
const leaf = '#b7df83';
const shell = '#419265';
const outline = { fill: 'none', stroke: ink, strokeWidth: 2.85, strokeLinecap: 'round', strokeLinejoin: 'round' };

function Eyes({ x, y, gap = 6 }) {
  return <g transform={`translate(${x} ${y})`}>
    <g className="companion-eyes" stroke="none" fill={ink}>
      <ellipse cx={-gap} rx="1.85" ry="3" />
      <ellipse cx={gap} rx="1.75" ry="2.85" />
    </g>
  </g>;
}

// Keep little gaps in the ink at the ears, cheeks and tufts of fur.
function CatFace() {
  return <>
    <g stroke="none">
      <path fill="white" d="M5 18 6 3Q9 1 17 9Q22 6 27 9L37 2 39 18Q44 21 41 26Q40 37 22 37Q3 36 2 25Z" />
      <path fill={ginger} d="M5 21 6 3 17 9 23 8Q18 19 5 21M38 18Q31 14 27 9L37 3Z" />
      <path fill={ginger} d="M4 23 11 25 4 27M40 22 34 24 40 26" />
    </g>
    <path d="M5 17Q4 10 6 3Q8 1 15 8M18 9Q21 7 26 8M28 8 36 2Q39 5 38 16M39 18Q42 20 42 23M41 27Q40 32 33 34M30 35Q26 38 20 36M17 36Q8 36 5 30M3 27Q1 23 4 20" />
    <path d="M9 10 9 8 11 10M32 10 35 8V11M18 10 17 13M23 9 23 12M28 10 29 13" strokeWidth="2" />
    <Eyes x={23} y={21} gap={7} />
    <path d="M21 24H25L23 26Z" fill={ink} strokeWidth="1.5" />
    <path d="M18 28Q21 30 23 26Q25 30 28 28M8 24 1 23M9 27 2 29M36 24 43 23M36 27 42 29" strokeWidth="2" />
  </>;
}

function DachshundFace() {
  return <>
    <path fill="white" stroke="none" d="M3 26Q-1 13 9 8L14 7Q23-1 34 7Q43 8 42 24L38 27Q34 36 22 35Q14 34 12 28Z" />
    <path d="M32 7Q38 6 41 13M42 16Q44 25 39 27L37 25M15 7Q21 2 25 4M27 4Q31 3 34 8M35 10 36 15Q42 14 42 20M41 23Q41 28 37 30M35 32Q32 35 27 34M24 35Q18 35 15 31M13 29 11 25" />
    <path fill="white" d="M13 9Q9 21 12 25Q10 31 4 28L2 25 3 22Q0 21 2 16Q4 6 15 7" stroke="none" />
    <path d="M15 7Q6 6 3 14M2 17Q0 22 3 24M3 26Q5 31 10 28M12 26Q10 22 12 15M35 16 37 17" />
    <path d="M6 17 8 15M6 21 7 20M18 11 20 12M29 12 32 11M22 20Q25 19 28 20" strokeWidth="2" />
    <Eyes x={25.5} y={16.5} gap={5.5} />
    <path fill={ink} stroke="none" d="M22 24C21 20 33 20 33 24C33 29 22 29 22 24Z" />
  </>;
}

function TurtleFace() {
  return <>
    <path fill={leaf} stroke="none" d="M3 23Q3 5 21 5Q41 4 41 24Q41 36 22 36T3 23Z" />
    <path d="M4 17Q6 7 16 6M19 5Q25 4 30 6M33 8Q39 10 40 17M41 22Q41 30 34 33M30 35Q21 38 13 35M10 34Q4 32 3 24" />
    <path d="M16 11 17 10M21 10 23 9M27 11 28 12" strokeWidth="2" />
    <g transform="translate(22 19)">
      <path d="M-20-2H20" />
      <path fill="#ddf3ad" d="M-17-3.5H-2L-3 4Q-9 5-16 4ZM2-3.5 17-4 16 4Q10 5 3 4Z" />
      <g className="companion-eyes" fill={ink} stroke="none">
        <circle cx="-8" r="1.85" />
        <circle cx="10" r="1.85" />
      </g>
      <path d="M-4 9Q1 12 6 8" strokeWidth="2.2" />
    </g>
  </>;
}

function Paws({ back = false, short = false, color = back ? '#e5e0dc' : 'white' }) {
  const x = (short ? 25 : 22) + (back ? 5 : 0);
  const paw = short ? 'M-4 0V7Q-4 11 4 10Q8 8 4 5L4 0' : 'M-4 0Q-5 5-4 11Q-4 15 4 14Q8 13 4 9L4 0';
  return <g transform={`translate(${x} ${short ? 40 : 36})`} fill={color}>
    <path className={back ? 'paw paw--opposite' : 'paw'} d={paw} />
    <g transform={short ? 'translate(20 0)' : 'translate(18 0)'}>
      <path className={back ? 'paw' : 'paw paw--opposite'} d={paw} />
    </g>
  </g>;
}

function Cat() {
  return <>
    <Paws back />
    <g className="companion-body">
      <g className="companion-tail">
        <path fill={ginger} d="M20 39C5 40-2 19 8 13C14 9 19 16 13 20C8 24 14 32 21 31Z" />
        <path d="M6 20 10 22M6 27 11 26" strokeWidth="2.2" />
      </g>
      <path fill="white" d="M15 36Q14 29 20 26Q25 23 30 24L45 22Q56 25 51 37Q48 45 34 45C23 45 15 43 15 35" />
      <path fill={ginger} stroke="none" d="M17 37Q16 25 29 25L40 25Q34 34 30 31Q25 37 17 37" />
      <path d="M22 26 24 31M27 25 29 29" strokeWidth="2.1" />
    </g>
    <Paws />
    <g className="companion-head">
      <path fill={red} d="M36 28Q29 36 41 39Q51 40 56 33Z" />
      <g transform="translate(28 0)"><CatFace /></g>
    </g>
  </>;
}

function Dachshund() {
  return <>
    <Paws back short />
    <g className="companion-body">
      <path className="companion-tail" fill="white" d="M20 36C7 33 2 24 3 19L6 21Q4 14 9 17Q12 26 23 30" />
      <path fill="white" stroke="none" d="M16 36Q16 26 28 26L44 27 53 18Q66 25 56 41Q52 46 39 45L24 45Q16 44 16 36Z" />
      <path d="M16 39Q14 27 26 26M30 26Q37 27 41 26L48 23M58 31Q62 37 56 42M52 44Q44 47 32 45" />
      <path d="M20 33 23 30M23 35 26 32M36 42 38 42" strokeWidth="1.9" />
    </g>
    <Paws short />
    <g className="companion-head">
      <g transform="translate(34 2)"><DachshundFace /></g>
    </g>
  </>;
}

function Turtle() {
  return <>
    <Paws back color="#83b764" />
    <g className="companion-body">
      <path fill={leaf} d="M15 33 3 32Q6 40 15 40Q33 49 53 40L55 29 38 33Z" />
      <g className="companion-head">
        <g transform="translate(37 10) scale(.8)" strokeWidth="3.3"><TurtleFace /></g>
      </g>
      <path fill={shell} stroke="none" d="M9 34Q10 10 30 10Q46 10 48 34Z" />
      <path d="M9 34Q10 19 18 15M21 13Q27 9 34 11M37 12Q47 15 48 34" />
      <path fill="#73bc77" d="M20 19 28 15 37 20 34 30H23ZM28 15V11M20 19 15 18M37 20 43 18M23 30 18 35M34 30 39 35" strokeWidth="2.3" />
    </g>
    <Paws color={leaf} />
    <path fill="#ffe19c" d="M10 33Q29 36 48 33Q54 33 50 39Q32 45 9 39Q4 36 10 33Z" />
  </>;
}

const friends = [
  { name: 'cat', Face: CatFace, Walker: Cat },
  { name: 'dog', Face: DachshundFace, Walker: Dachshund },
  { name: 'turtle', Face: TurtleFace, Walker: Turtle },
];

export default function TripCompanions({ portraits = false }) {
  return <span aria-hidden="true" className={portraits ? 'companion-portraits' : 'companion-walk'}>
    {friends.map(({ name, Face, Walker }) => portraits
      ? <svg key={name} viewBox="0 0 44 40" {...outline}><Face /></svg>
      : <span key={name} className={`companion-lane companion-lane--${name}`}>
        <span className="companion-stride">
          <svg viewBox={name === 'dog' ? '-6 0 90 52' : '-9 0 90 52'} {...outline}>
            <g className="companion-pass"><Walker /></g>
          </svg>
        </span>
      </span>)}
  </span>;
}

import { Computer } from '../computer';

let computer: Computer;
beforeEach(() => {
  computer = new Computer();
});

const people = [
  'jr',
  'mr',
  'mrs',
  'ms',
  'dr',
  'prof',
  'sr',
  'sens?',
  'reps?',
  'gov',
  'attys?',
  'supt',
  'det',
  'rev',
];

const army = ['col', 'gen', 'lt', 'cmdr', 'adm', 'capt', 'sgt', 'cpl', 'maj'];
const institutes = ['dept', 'univ', 'assn', 'bros'];
const companies = ['inc', 'ltd', 'co', 'corp'];
const places = [
  'arc',
  'al',
  'ave',
  'blv?d',
  'cl',
  'ct',
  'cres',
  'dr',
  'expy?',
  'dist',
  'mt',
  'ft',
  'fw?y',
  'hwa?y',
  'la',
  'pde?',
  'pl',
  'plz',
  'rd',
  'st',
  'tce',
  'ala',
  'ariz',
  'ark',
  'cal',
  'calif',
  'col',
  'colo',
  'conn',
  'del',
  'fed',
  'fla',
  'ga',
  'ida',
  'id',
  'ill',
  'ind',
  'ia',
  'kan',
  'kans',
  'ken',
  'ky',
  'la',
  'me',
  'md',
  'is',
  'mass',
  'mich',
  'minn',
  'miss',
  'mo',
  'mont',
  'neb',
  'nebr',
  'nev',
  'mex',
  'okla',
  'ok',
  'ore',
  'penna',
  'penn',
  'pa',
  'dak',
  'tenn',
  'tex',
  'ut',
  'vt',
  'va',
  'wash',
  'wis',
  'wisc',
  'wy',
  'wyo',
  'usafa',
  'alta',
  'man',
  'ont',
  'qué',
  'sask',
  'yuk',
];
const months = [
  'jan',
  'feb',
  'mar',
  'apr',
  'may',
  'jun',
  'jul',
  'aug',
  'sep',
  'oct',
  'nov',
  'dec',
  'sept',
];
const misc = ['vs', 'etc', 'no', 'esp'];


const abbrv = [...people, ...army, ...institutes, ...companies, ...places, ...misc, ...months].join('|');


const splitSentences = (text: string) => {
  //return text.split(/[.!?]/).filter((s) => !!s);
  //return text.split(superRE).filter((s) => !!s);
  const superRE = /?.!(?:\s|$)/gi;
  let lastIndex = 0;
  console.log(superRE)
  const sents = [];
  for(const match of text.matchAll(superRE)){
    const start = lastIndex+1;
    const end = match.index;
    offsets.push({
      start, 
      end, 
      text: text.slice(start, end)
    })
  }
  return offsets;
};

it('Split super basic period ended sentences', () => {
  expect(splitSentences('Hello world! Boring shit.')).toMatchInlineSnapshot(`
    Array [
      "Hello world",
      " Boring shit",
    ]
  `);
});

it.todo('multiline strings work')


// expect.addSnapshotSerializer[{
//   test: [] => // is result from thing
//   serialize: [] => // result from string as readable snapshot
// }]

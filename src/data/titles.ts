import type { CastMember, Genre, Title } from './types';

const cast = (names: [string, string][]): CastMember[] =>
  names.map(([name, role], i) => ({
    id: `c${i}-${name.toLowerCase().replace(/\s+/g, '-')}`,
    name,
    role,
    photo: CAST_PHOTOS[i % CAST_PHOTOS.length],
  }));

const CAST_PHOTOS = [
  'https://images.pexels.com/photos/32349722/pexels-photo-32349722.jpeg?auto=compress&cs=tinysrgb&w=300&h=375&fit=crop',
  'https://images.pexels.com/photos/9098728/pexels-photo-9098728.jpeg?auto=compress&cs=tinysrgb&w=300&h=375&fit=crop',
  'https://images.pexels.com/photos/38720465/pexels-photo-38720465.jpeg?auto=compress&cs=tinysrgb&w=300&h=375&fit=crop',
  'https://images.pexels.com/photos/40439720/pexels-photo-40439720.jpeg?auto=compress&cs=tinysrgb&w=300&h=375&fit=crop',
  'https://images.pexels.com/photos/771742/pexels-photo-771742.jpeg?auto=compress&cs=tinysrgb&w=300&h=375&fit=crop',
  'https://images.pexels.com/photos/14189656/pexels-photo-14189656.jpeg?auto=compress&cs=tinysrgb&w=300&h=375&fit=crop',
  'https://images.pexels.com/photos/16954481/pexels-photo-16954481.jpeg?auto=compress&cs=tinysrgb&w=300&h=375&fit=crop',
  'https://images.pexels.com/photos/19552264/pexels-photo-19552264.jpeg?auto=compress&cs=tinysrgb&w=300&h=375&fit=crop',
];

const POSTERS = [
  'https://images.pexels.com/photos/30390894/pexels-photo-30390894.jpeg?auto=compress&cs=tinysrgb&w=500&h=750&fit=crop',
  'https://images.pexels.com/photos/35295844/pexels-photo-35295844.jpeg?auto=compress&cs=tinysrgb&w=500&h=750&fit=crop',
  'https://images.pexels.com/photos/5479425/pexels-photo-5479425.jpeg?auto=compress&cs=tinysrgb&w=500&h=750&fit=crop',
  'https://images.pexels.com/photos/33006404/pexels-photo-33006404.jpeg?auto=compress&cs=tinysrgb&w=500&h=750&fit=crop',
  'https://images.pexels.com/photos/41537840/pexels-photo-41537840.jpeg?auto=compress&cs=tinysrgb&w=500&h=750&fit=crop',
  'https://images.pexels.com/photos/16332939/pexels-photo-16332939.jpeg?auto=compress&cs=tinysrgb&w=500&h=750&fit=crop',
  'https://images.pexels.com/photos/9098728/pexels-photo-9098728.jpeg?auto=compress&cs=tinysrgb&w=500&h=750&fit=crop',
  'https://images.pexels.com/photos/27698097/pexels-photo-27698097.jpeg?auto=compress&cs=tinysrgb&w=500&h=750&fit=crop',
  'https://images.pexels.com/photos/21365995/pexels-photo-21365995.jpeg?auto=compress&cs=tinysrgb&w=500&h=750&fit=crop',
  'https://images.pexels.com/photos/32930795/pexels-photo-32930795.jpeg?auto=compress&cs=tinysrgb&w=500&h=750&fit=crop',
  'https://images.pexels.com/photos/32624072/pexels-photo-32624072.jpeg?auto=compress&cs=tinysrgb&w=500&h=750&fit=crop',
  'https://images.pexels.com/photos/13374555/pexels-photo-13374555.jpeg?auto=compress&cs=tinysrgb&w=500&h=750&fit=crop',
];

const BACKDROPS = [
  'https://images.pexels.com/photos/17195067/pexels-photo-17195067.jpeg?auto=compress&cs=tinysrgb&w=1600&h=900&fit=crop',
  'https://images.pexels.com/photos/23384428/pexels-photo-23384428.jpeg?auto=compress&cs=tinysrgb&w=1600&h=900&fit=crop',
  'https://images.pexels.com/photos/8108316/pexels-photo-8108316.jpeg?auto=compress&cs=tinysrgb&w=1600&h=900&fit=crop',
  'https://images.pexels.com/photos/41464886/pexels-photo-41464886.jpeg?auto=compress&cs=tinysrgb&w=1600&h=900&fit=crop',
  'https://images.pexels.com/photos/35161171/pexels-photo-35161171.jpeg?auto=compress&cs=tinysrgb&w=1600&h=900&fit=crop',
  'https://images.pexels.com/photos/28122495/pexels-photo-28122495.jpeg?auto=compress&cs=tinysrgb&w=1600&h=900&fit=crop',
  'https://images.pexels.com/photos/39587241/pexels-photo-39587241.jpeg?auto=compress&cs=tinysrgb&w=1600&h=900&fit=crop',
  'https://images.pexels.com/photos/30179307/pexels-photo-30179307.jpeg?auto=compress&cs=tinysrgb&w=1600&h=900&fit=crop',
  'https://images.pexels.com/photos/29326301/pexels-photo-29326301.jpeg?auto=compress&cs=tinysrgb&w=1600&h=900&fit=crop',
  'https://images.pexels.com/photos/18545010/pexels-photo-18545010.jpeg?auto=compress&cs=tinysrgb&w=1600&h=900&fit=crop',
  'https://images.pexels.com/photos/31002100/pexels-photo-31002100.jpeg?auto=compress&cs=tinysrgb&w=1600&h=900&fit=crop',
  'https://images.pexels.com/photos/7317342/pexels-photo-7317342.jpeg?auto=compress&cs=tinysrgb&w=1600&h=900&fit=crop',
];

let n = 0;
const build = (t: Omit<Title, 'id' | 'poster' | 'backdrop'>): Title => {
  const id = `t${++n}`;
  return { id, poster: POSTERS[(n - 1) % POSTERS.length], backdrop: BACKDROPS[(n - 1) % BACKDROPS.length], ...t };
};

export const TITLES: Title[] = [
  build({
    title: 'Neon Horizon',
    year: 2025,
    type: 'movie',
    rating: 8.7,
    runtime: '2h 24m',
    genres: ['Sci-Fi', 'Thriller'],
    tagline: 'The future leaves no witnesses.',
    overview:
      'In a rain-drenched megacity where memories are currency, a burnt-out courier discovers a stolen fragment that could unravel the corporation that owns her past. Hunted through the neon underbelly, she must decide whether the truth is worth a life she barely remembers.',
    director: 'Mara Ellison',
    cast: cast([
      ['Dana Voss', 'Iris Kade'],
      ['Elias Thorne', 'The Broker'],
      ['Yuna Sato', 'Detective Rhee'],
      ['Marcus Hale', 'Cass'],
    ]),
    trailerUrl: '#',
  }),
  build({
    title: 'The Silent Ledger',
    year: 2024,
    type: 'movie',
    rating: 8.1,
    runtime: '2h 02m',
    genres: ['Crime', 'Drama'],
    tagline: 'Every debt comes due.',
    overview:
      'A meticulous forensic accountant stumbles into a web of laundering that runs deeper than any cartel — straight into the institutions meant to stop it. As allies turn, her only weapon is the numbers.',
    director: 'Anton Reyes',
    cast: cast([
      ['Greta Lindqvist', 'Ada Vane'],
      ['Robert Ndiaye', 'Sullivan'],
      ['Priya Raman', 'Detective Okafor'],
    ]),
    trailerUrl: '#',
  }),
  build({
    title: 'Ashfall',
    year: 2025,
    type: 'movie',
    rating: 7.9,
    runtime: '1h 58m',
    genres: ['Action', 'Adventure'],
    tagline: 'When the sky burns, run.',
    overview:
      'A volcanologist ignored for years finally sees her warnings come true when a dormant giant erupts without precedent. Guiding a convoy of survivors across ash-choked highways, she races the pyroclastic wall swallowing the valley.',
    director: 'Jonah Brandt',
    cast: cast([
      ['Simone Achterberg', 'Dr. Lucia Reyes'],
      ['Tomás Ferreira', 'Hank'],
      ['Nadia Osei', 'Mila'],
      ['Victor Salomé', 'Colonel Greer'],
    ]),
    trailerUrl: '#',
  }),
  build({
    title: 'Glass Orchard',
    year: 2023,
    type: 'movie',
    rating: 8.4,
    runtime: '2h 11m',
    genres: ['Mystery', 'Drama'],
    tagline: 'Nothing grows here by accident.',
    overview:
      'When a family estate is inherited by a estranged granddaughter, the orchard behind the manor hides what the town has whispered about for forty years. A slow unraveling of grief, guilt and inheritance.',
    director: 'Helena Márkus',
    cast: cast([
      ['Ingrid Solheim', 'Vera Lund'],
      ['Owen Baptiste', 'The Groundskeeper'],
      ['Camille Duarte', 'Detective Aro'],
    ]),
    trailerUrl: '#',
  }),
  build({
    title: 'Vector',
    year: 2025,
    type: 'movie',
    rating: 7.6,
    runtime: '1h 47m',
    genres: ['Thriller', 'Sci-Fi'],
    tagline: 'Six minutes ahead of everyone.',
    overview:
      'A quant trader discovers her model predicts more than markets — it predicts deaths. Each correction she makes bends the market and the world in ways she cannot undo.',
    director: 'Kofi Mensah',
    cast: cast([
      ['Leila Haddad', 'Noor'],
      ['Dmitri Volkov', 'Archer'],
      ['Sana Iqbal', 'Regulator Wren'],
    ]),
    trailerUrl: '#',
  }),
  build({
    title: 'The Last Cartographer',
    year: 2022,
    type: 'movie',
    rating: 8.9,
    runtime: '2h 38m',
    genres: ['Adventure', 'Drama'],
    tagline: 'Some places refuse to be found.',
    overview:
      'In 1920s Turkestan, a disgraced mapmaker joins an expedition to chart a valley every guide refuses to name. What they find rewrites borders, and the men who drew them.',
    director: 'Isabelle Fontaine',
    cast: cast([
      ['Henrik Oswald', 'Emil Brandt'],
      ['Zara Kaminski', 'Amina'],
      ['Baptiste Roy', 'Colonel Hart'],
      ['Mei Nakagawa', 'Dr. Lin'],
    ]),
    trailerUrl: '#',
  }),
  build({
    title: 'Static Bloom',
    year: 2024,
    type: 'movie',
    rating: 7.2,
    runtime: '1h 39m',
    genres: ['Horror', 'Mystery'],
    tagline: 'The signal is listening.',
    overview:
      'A community radio host in a dying mill town starts receiving calls from listeners who all describe the same impossible dream. The town wakes up — and something wakes with it.',
    director: 'Declan Moore',
    cast: cast([
      ['Rosa Delgado', 'Margaret "Mags" Cole'],
      ['Aaron Blake', 'Sheriff Vance'],
      ['Fiona Wright', 'June'],
    ]),
    trailerUrl: '#',
  }),
  build({
    title: 'Ember & Iron',
    year: 2023,
    type: 'movie',
    rating: 8.2,
    runtime: '2h 29m',
    genres: ['Fantasy', 'Action'],
    tagline: 'Forged to end the age.',
    overview:
      'A blacksmith conscripted into a war of empires discovers the blade she is ordered to forge decides the succession of gods. She has one chance to choose who holds it.',
    director: 'Rurik Andersen',
    cast: cast([
      ['Briar Thornwood', 'Kaela'],
      ['Godfrey Marsh', 'Warden Slynt'],
      ['Amara Diallo', 'The Ash Oracle'],
      ['Cyrus Vance', 'Prince Ilan'],
    ]),
    trailerUrl: '#',
  }),
  build({
    title: 'Midnight Cartography',
    year: 2025,
    type: 'movie',
    rating: 7.8,
    runtime: '1h 52m',
    genres: ['Romance', 'Drama'],
    tagline: 'Two strangers, one wrong turn.',
    overview:
      'Two travelers stranded by a rail strike share a taxi across a country neither of them calls home. Over one night of detours, they map the route they didn\'t plan to take.',
    director: 'Lucía Ortega',
    cast: cast([
      ['Mateo Guerrero', 'Sam'],
      ['Anna Kovač', 'Iris'],
      ['Paulo Mendes', 'The Driver'],
    ]),
    trailerUrl: '#',
  }),
  build({
    title: 'Cold Harbor',
    year: 2024,
    type: 'movie',
    rating: 7.4,
    runtime: '2h 05m',
    genres: ['Crime', 'Thriller'],
    tagline: 'The tide keeps its secrets.',
    overview:
      'A harbor pilot with debts to the syndicate that owns the docks is forced to guide a ship that officially never arrived. What\'s in the hold changes who she owes.',
    director: 'Nils Kovač',
    cast: cast([
      ['Signe Aalto', 'Captain Brenner'],
      ['Jack Mulcahy', 'Tommy Quinn'],
      ['Rita Alvarez', 'ASAC Flores'],
    ]),
    trailerUrl: '#',
  }),
  build({
    title: 'The Gravity Between Us',
    year: 2023,
    type: 'movie',
    rating: 8.0,
    runtime: '2h 14m',
    genres: ['Sci-Fi', 'Romance'],
    tagline: 'Light takes eight minutes. Love takes longer.',
    overview:
      'An astronomer on a Mars orbital and a seismologist in Reykjavik fall in love across a sixteen-minute light delay. Their relationship becomes an experiment in distance, patience and physics.',
    director: 'Yuki Tanaka',
    cast: cast([
      ['Astrid Lindgren', 'Dr.Signe Hall'],
      ['Miles Okafor', 'Dr. Jonas Vance'],
      ['Hana Yoshida', 'Mission Control'],
    ]),
    trailerUrl: '#',
  }),
  build({
    title: 'Paper Tigers',
    year: 2022,
    type: 'movie',
    rating: 6.9,
    runtime: '1h 44m',
    genres: ['Comedy', 'Drama'],
    tagline: 'Fake it till the enclosure.',
    overview:
      'Three minimum-wage zoo workers stage an elaborate cover-up when the beloved — and secretly deceased — tiger is due for a televised inspection.',
    director: 'Grace Liu',
    cast: cast([
      ['Omar Farouk', 'Dev'],
      ['Bella Chen', 'Kat'],
      ['Harry Stadler', 'Gus'],
    ]),
    trailerUrl: '#',
  }),

  // TV SERIES
  build({
    title: 'Ashes of the Realm',
    year: 2024,
    endYear: undefined,
    type: 'tv',
    rating: 9.1,
    runtime: '58m / ep',
    genres: ['Fantasy', 'Drama'],
    tagline: 'Every throne is an altar.',
    overview:
      'Nine noble houses, one dying empire, and a young cartographer who discovers the realm\'s borders were drawn to hide something older than any crown. A sprawling political fantasy across two seasons.',
    director: 'Various (showrunners: E. Varga & T. Onyango)',
    cast: cast([
      ['Astrid Bergström', 'Lady Cassia Vale'],
      ['Idris Kane', 'The Warden'],
      ['Sofia Marchetti', 'Queen Isolde'],
      ['Rune Halvorsen', 'Prince Aldric'],
      ['Temperance Owusu', 'Wren'],
    ]),
    trailerUrl: '#',
  }),
  build({
    title: 'Dead Frequency',
    year: 2025,
    type: 'tv',
    rating: 8.3,
    runtime: '47m / ep',
    genres: ['Thriller', 'Mystery'],
    tagline: 'Everyone can hear you.',
    overview:
      'A 911 dispatcher in a city that just lost its grid starts receiving calls from tomorrow. Each call saves a life and unravels the conspiracy that engineered the blackout.',
    director: 'Various (showrunner: N. Ferreira)',
    cast: cast([
      ['Naomi Clarke', 'Dana Whitlock'],
      ['Julian Reyes', 'Sgt. Marco Vega'],
      ['Esther Bloom', 'Commissioner Hale'],
    ]),
    trailerUrl: '#',
  }),
  build({
    title: 'The Understudy',
    year: 2023,
    type: 'tv',
    rating: 8.6,
    runtime: '52m / ep',
    genres: ['Drama'],
    tagline: 'Every star has a shadow.',
    overview:
      'In London\'s West End, a perpetual understudy finally goes on stage — and the lead actress is found dead by intermission. A season-long meditation on ambition, art and appetite.',
    director: 'Various (showrunner: P. Chandra)',
    cast: cast([
      ['Vivienne Laurent', 'Margot Shaw'],
      ['Adaobi Nwosu', 'Ruth Okonkwo'],
      ['Charles Egan', 'Director Michaelle'],
    ]),
    trailerUrl: '#',
  }),
  build({
    title: 'Solar Drift',
    year: 2024,
    endYear: 2025,
    type: 'tv',
    rating: 8.8,
    runtime: '44m / ep',
    genres: ['Sci-Fi', 'Adventure'],
    tagline: 'Home is a heading.',
    overview:
      'The crew of a generation ship wakes to find their destination no longer exists. Two seasons of hard choices, harder physics, and a captain who never wanted the chair.',
    director: 'Various (showrunners: K. Adeyemi & L. Straand)',
    cast: cast([
      ['Imani Rahim', 'Captain Ijeoma'],
      ['Lars Bergman', 'Engineer Søren'],
      ['Maya Petrov', 'Dr. Chen'],
      ['Caleb Stone', 'Navigator Del'],
    ]),
    trailerUrl: '#',
  }),
  build({
    title: 'Hollow Creek',
    year: 2025,
    type: 'tv',
    rating: 7.7,
    runtime: '49m / ep',
    genres: ['Mystery', 'Horror'],
    tagline: 'The town remembers everything.',
    overview:
      'A federal agent returns to the hometown she fled twenty years ago to investigate a disappearance that mirrors her sister\'s. The creek, the town, and the past all refuse to stay buried.',
    director: 'Various (showrunner: J. Whitfield)',
    cast: cast([
      ['Delilah Cruz', 'Agent Mara Vance'],
      ['Wyatt Calloway', 'Sheriff Boyd'],
      ['Tess Harrington', 'Aunt Jean'],
    ]),
    trailerUrl: '#',
  }),
  build({
    title: 'Velvet Ledger',
    year: 2023,
    endYear: 2025,
    type: 'tv',
    rating: 8.5,
    runtime: '55m / ep',
    genres: ['Crime', 'Drama'],
    tagline: 'Fortune favors the discreet.',
    overview:
      'A jazz-age hotel maid rises to run the most discreet bank for the underworld — where deposits are secrets and withdrawal can be fatal. Three seasons of wit, style and betrayal.',
    director: 'Various (showrunner: A. Moreau)',
    cast: cast([
      ['Colette Béranger', 'Odette Marchand'],
      ['Silas Grant', 'Mr. Ashby'],
      ['Ines Duarte', 'Lucille'],
    ]),
    trailerUrl: '#',
  }),
  build({
    title: 'Terminal Velocity',
    year: 2024,
    type: 'tv',
    rating: 7.5,
    runtime: '42m / ep',
    genres: ['Action', 'Thriller'],
    tagline: 'No runway. No rules.',
    overview:
      'A disgraced stunt pilot is recruited by an agency that exists between borders to fly missions that officially never happened. Eight episodes of aviation mayhem and double-crosses.',
    director: 'Various (showrunner: D. Cruz)',
    cast: cast([
      ['Skyler Marsh', 'Captain Jamie Reese'],
      ['Franz Keller', 'Colonel Weber'],
      ['Aisha Bello', 'Quartermaster Nia'],
    ]),
    trailerUrl: '#',
  }),
  build({
    title: 'The Quiet Kitchen',
    year: 2025,
    type: 'tv',
    rating: 8.4,
    runtime: '38m / ep',
    genres: ['Drama', 'Comedy'],
    tagline: 'Every plate tells the truth.',
    overview:
      'In a tiny Copenhagen restaurant with no menu and no reservations, a perfectionist chef and her chaotic new sous confront grief, ambition and the perfect daikon.',
    director: 'Various (showrunner: M. Sørensen)',
    cast: cast([
      ['Freja Dahl', 'Chef Katrine'],
      ['Jonah Ampah', 'Sous Chef Kojo'],
      ['Britt Holm', 'Mette'],
    ]),
    trailerUrl: '#',
  }),
  build({
    title: 'Iron Homestead',
    year: 2022,
    endYear: 2024,
    type: 'tv',
    rating: 8.9,
    runtime: '61m / ep',
    genres: ['Western', 'Drama'],
    tagline: 'The land doesn\'t forgive.',
    overview:
      'A matriarch fights to hold her family\'s ranch against a railroad baron, a drought, and her own children in a plains saga spanning three brutal seasons.',
    director: 'Various (showrunners: S. Blackwood & R. Toma)',
    cast: cast([
      ['Josephine Cutler', 'Ada Reddick'],
      ['Hiram Boone', 'Silas Reddick'],
      ['Marisol Vega', 'Rosa'],
    ]),
    trailerUrl: '#',
  }),
  build({
    title: 'Phantom Circuit',
    year: 2025,
    type: 'tv',
    rating: 8.0,
    runtime: '46m / ep',
    genres: ['Sci-Fi', 'Thriller'],
    tagline: 'Your reflection is running late.',
    overview:
      'When a global firmware update gives every smart mirror a half-second delay, users start seeing themselves act independently. A techno-thriller about identity in the age of the algorithm.',
    director: 'Various (showrunner: H. Yamamoto)',
    cast: cast([
      ['Kenji Watanabe', 'Dr. Sho Higa'],
      ['Elena Marin', 'Detective Cole'],
      ['Theo Blake', 'Marcus'],
    ]),
    trailerUrl: '#',
  }),
];

export const GENRES: Genre[] = [
  { id: 'g1', name: 'Action', backdrop: BACKDROPS[1], count: 1240 },
  { id: 'g2', name: 'Sci-Fi', backdrop: BACKDROPS[0], count: 862 },
  { id: 'g3', name: 'Thriller', backdrop: BACKDROPS[4], count: 1034 },
  { id: 'g4', name: 'Drama', backdrop: BACKDROPS[6], count: 2187 },
  { id: 'g5', name: 'Horror', backdrop: BACKDROPS[5], count: 745 },
  { id: 'g6', name: 'Fantasy', backdrop: BACKDROPS[9], count: 612 },
  { id: 'g7', name: 'Crime', backdrop: BACKDROPS[7], count: 981 },
  { id: 'g8', name: 'Romance', backdrop: BACKDROPS[11], count: 1104 },
];

const byGenre = (g: string) => TITLES.filter((t) => t.genres.includes(g));
const byType = (type: Title['type']) => TITLES.filter((t) => t.type === type);

// Deterministic pseudo "lists" — Phase 1 placeholders for future API queries.
export const trending = TITLES.slice(0, 10);
export const popular = [...byGenre('Sci-Fi'), ...byGenre('Action'), ...byGenre('Fantasy')].slice(0, 10);
export const latestReleases = [...TITLES].sort((a, b) => b.year - a.year).slice(0, 10);
export const topRated = [...TITLES].sort((a, b) => b.rating - a.rating).slice(0, 10);
export const popularTV = byType('tv').slice(0, 10);
export const heroTitle: Title = trending[0];

export const findTitle = (id: string) => TITLES.find((t) => t.id === id);
export const similarTitles = (title: Title) =>
  TITLES.filter((t) => t.id !== title.id && t.genres.some((g) => title.genres.includes(g))).slice(0, 8);

export function searchTitles(query: string): Title[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return TITLES.filter(
    (t) =>
      t.title.toLowerCase().includes(q) ||
      t.genres.some((g) => g.toLowerCase().includes(q)) ||
      t.cast.some((c) => c.name.toLowerCase().includes(q)) ||
      t.director.toLowerCase().includes(q)
  );
}

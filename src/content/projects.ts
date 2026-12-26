import type { Weapon } from '../shiba/weapons';

export interface Project {
  /** Its address: the page opens on it with #id. */
  id: string;
  name: string;
  /** What the shiba holds next to it. */
  weapon: Weapon;
  /** Pictures are names of .webp files in public/img. */
  cover: string;
  /** Behind the title on its own page: a photo without words. The cover, unless there is one. */
  backdrop?: string;
  gallery: string[];
  line: string;
  result: string;
  resultText: string;
  problem: string;
  decision: string;
  part: string;
  builtWith: string;
  /** The first link is the main one. Left empty when there is nothing to open yet. */
  links: { text: string; url: string }[];
  /** Small print, for example about someone else's trademark. */
  note?: string;
}

const repo = (name: string) => `https://github.com/CrowZF01/${name}`;

/** In the order they hang on the wall. A new project needs a block here, its pictures, and a weapon in shiba/weapons.ts. */
export const PROJECTS: Project[] = [
  {
    id: 'vlr-agent',
    name: 'VLR Agent',
    weapon: 'shard',
    cover: 'p-vlr',
    backdrop: 'b-vlr',
    gallery: ['p-vlr', 'd-vlr'],
    line: 'Pick a Valorant map, and it recommends the agents pro teams would take next.',
    result: '91.1%',
    resultText: 'of the time, the real pro pick is in its top three. Guessing the most-picked agents gets 78.6%.',
    problem: 'The game changes every few months, so older matches teach a model the wrong habits.',
    decision: 'Recent matches count for more, and every test uses a tournament the model has never seen.',
    part: 'All of it: data, model, design and site.',
    builtWith: 'Python, scikit-learn, Next.js',
    links: [
      { text: 'Open VLR Agent', url: 'https://vlr-agent.vercel.app' },
      { text: 'Read the code', url: repo('ValorantAgent_Recomender') },
    ],
    note: "VLR Agent isn't endorsed by Riot Games.",
  },
  {
    id: 'finlix',
    name: 'FinLix',
    weapon: 'coin',
    cover: 'p-fin',
    gallery: ['d-fin'],
    line: 'A money tracker that lives with a shiba inu. Its mood follows how your month is going.',
    result: 'v1.2',
    resultText: 'on Android and web, in English and Indonesian. Your data stays on your device.',
    problem: "A balance alone doesn't tell you if you can afford lunch today.",
    decision:
      'One number up front, safe to spend today: the budget left, minus coming bills, split over the days that remain.',
    part: 'All of it, down to the shiba, which the app draws in code.',
    builtWith: 'Flutter and Dart',
    links: [
      { text: 'Open FinLix', url: 'https://finlix-three.vercel.app' },
      { text: 'Read the code', url: repo('selfProject_personalFinance') },
    ],
  },
  {
    id: 'passura',
    name: 'Passura',
    weapon: 'staff',
    cover: 'p-passura',
    backdrop: 'b-passura',
    gallery: ['d-passura', 'd-passura2', 'd-passura3', 'd-passura4'],
    line: 'A 3D game that runs in your browser. Mix four elements into spells and beat the Carved King.',
    result: '34',
    resultText: 'spells from four elements, in ten minutes against four bosses. Nothing to install.',
    problem: 'Four elements alone get dull fast, and a long list of spells is hard to remember.',
    decision: 'One rule makes every spell: add up to three elements, in any order, then cast.',
    part: 'It began as a 2D game made with my group. I rebuilt it in 3D on my own.',
    builtWith: 'JavaScript and three.js, with patterns after the carvings of Toraja',
    links: [
      { text: 'Play Passura', url: 'https://passura-phi.vercel.app' },
      { text: 'Read the code', url: repo('Grafga_Passura') },
    ],
    note: 'You need a computer with a keyboard and mouse to play.',
  },
  {
    id: 'acrolia',
    name: 'Acrolia Homestay',
    weapon: 'key',
    cover: 'p-home',
    backdrop: 'b-home',
    gallery: ['p-home', 'd-home', 'd-home2', 'd-home3'],
    line: 'The website of a real family homestay, one minute on foot from Malioboro.',
    result: 'Live',
    resultText: 'and used by a real client: one house, three bedrooms, six to eight guests.',
    problem: 'It is one house, not a hotel, so guests want to see every room and then ask a person.',
    decision: "No booking form. The site leads to the owner's WhatsApp with the first message already written.",
    part: 'All of it: design, build and launch.',
    builtWith: 'HTML, CSS, JavaScript, Supabase',
    links: [
      { text: 'Visit the site', url: 'https://acrolia-homestay.vercel.app' },
      { text: 'Read the code', url: repo('Homestay_1_Simple_Web') },
    ],
  },
  {
    id: 'imar',
    name: 'Imar Salon',
    weapon: 'scissors',
    cover: 'p-imar',
    backdrop: 'b-imar',
    gallery: ['p-imar', 'd-imar'],
    line: 'A salon website with an assistant that knows the price list.',
    result: 'Live',
    resultText: 'for a real salon in Yogyakarta, with prices, reviews and a chat assistant.',
    problem: 'A chatbot that invents a price is worse than having no chatbot.',
    decision: "It answers only from the salon's own services, prices and FAQs, then hands bookings to WhatsApp.",
    part: 'All of it: design, site, database and assistant.',
    builtWith: 'JavaScript, Supabase, GPT-4o mini',
    links: [
      { text: 'Visit the site', url: 'https://imar-saloon.vercel.app' },
      { text: 'Read the code', url: repo('Saloon_1_Simple_Web') },
    ],
  },
  {
    id: 'aitrad',
    name: 'AiTrad',
    weapon: 'candle',
    cover: 'p-ai',
    gallery: ['d-ai'],
    line: 'Can a model beat simply holding the stock? In my tests, only when prices fall.',
    result: '10',
    resultText: 'Indonesian stocks, tested on every half-year window from 2018 to 2026.',
    problem: 'One backtest can look good by luck, and it is tempting to stop there.',
    decision: 'Retrain and test on every window, then report the losses as well as the wins.',
    part: 'Most of it: the pipeline, the tests and the charts, with one teammate.',
    builtWith: 'Python, scikit-learn, vectorbt',
    links: [{ text: 'Read the research', url: repo('Artikel_AiTrad') }],
  },
  {
    id: 'nutrify',
    name: 'Nutrify',
    weapon: 'fork',
    cover: 'p-nutri',
    backdrop: 'b-nutri',
    gallery: ['p-nutri', 'd-nutri'],
    line: 'A team project: a food planner you can talk to. I made the interface.',
    result: '1 tap',
    resultText: 'puts a meal from the chat on your plan, and it warns you when that goes over your calories.',
    problem: 'A good menu in plain text still has to be typed into the plan by hand.',
    decision: 'The AI answers with cards and buttons, so a suggested meal is added right from the chat.',
    part: 'The interface of the app. Teammates made the food recognition and the server.',
    builtWith: 'Flutter for my part, FastAPI and PyTorch for the rest',
    links: [{ text: 'Read the code', url: 'https://github.com/leutenantKiya/Nutrify-Food-Recognition-And-Daily-Food-Scheduler' }],
  },
];

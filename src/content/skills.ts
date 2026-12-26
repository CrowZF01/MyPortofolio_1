interface Proof {
  /** The id of a project in projects.ts, and in a few words why it belongs here. */
  project: string;
  text: string;
  /** For the open box: what was made, seen from this skill, and with which tools. */
  made: string;
  tools: string;
}

export interface Skill {
  name: string;
  line: string;
  tools: string[];
  /** Work that shows it. */
  proof: Proof[];
  /** What else belongs here but has no page of its own. */
  also?: string;
  /** Its world on the tree and its isle: pictures wd-<world>.webp and x-i-<world>.webp in public/img, and its colour. */
  world: 'web' | 'data' | 'mobile' | 'back' | 'ui';
  colour: string;
}

/** One world per branch, from left to right around the tree as the branches in scenes/skills/branches.ts. */
export const SKILLS: Skill[] = [
  {
    name: 'Web',
    line: 'Sites and web apps that people actually use.',
    tools: ['JavaScript', 'TypeScript', 'React', 'Next.js', 'three.js'],
    proof: [
      {
        project: 'acrolia',
        text: 'Live for a real client',
        made: 'Designed, built and launched by me. Guests see every room, then WhatsApp opens with the first message already written.',
        tools: 'HTML, CSS, JavaScript',
      },
      {
        project: 'imar',
        text: 'Live, with a chat assistant',
        made: 'Services, prices and reviews on one site, with a chat that hands bookings to WhatsApp.',
        tools: 'JavaScript',
      },
      {
        project: 'passura',
        text: '3D game in the browser',
        made: '34 spells and four bosses, with nothing to install. A 2D group game that I rebuilt in 3D on my own.',
        tools: 'JavaScript, three.js',
      },
    ],
    also: 'Also a crowdfunding site in PHP and MySQL, built in a team.',
    world: 'web',
    colour: '#8FE4FF',
  },
  {
    name: 'Data and AI',
    line: 'Models tested on data they have not seen.',
    tools: ['Python', 'scikit-learn', 'RAG', 'Gemini'],
    proof: [
      {
        project: 'vlr-agent',
        text: 'Top three is right 91.1% of the time',
        made: 'Recent matches count for more, and every test uses a tournament the model has never seen.',
        tools: 'Python, scikit-learn',
      },
      {
        project: 'aitrad',
        text: 'Ten stocks, 2018 to 2026',
        made: 'Trained again and tested on every half-year window, with the losses shown next to the wins.',
        tools: 'Python, scikit-learn, vectorbt',
      },
      {
        project: 'imar',
        text: 'Assistant that knows the price list',
        made: "It answers only from the salon's own services, prices and FAQs, so it never invents a price.",
        tools: 'GPT-4o mini',
      },
    ],
    also: 'Also VulnCopilot, a chat that answers security questions from the OWASP documents, with RAG and Gemini.',
    world: 'data',
    colour: '#FF9FC4',
  },
  {
    name: 'Mobile and desktop',
    line: 'Apps that work on your own device.',
    tools: ['Flutter', 'Dart', 'Java', 'JavaFX'],
    proof: [
      {
        project: 'finlix',
        text: 'On Android and web, version 1.2',
        made: 'One number up front: what is safe to spend today. It is the budget left, minus coming bills, split over the days that remain. Your data stays on your device, in English or Indonesian.',
        tools: 'Flutter, Dart',
      },
      {
        project: 'nutrify',
        text: 'Food planner, built in a team',
        made: 'Calories, a meal plan, a photo of your food and a chat, one tap apart. I made the interface.',
        tools: 'Flutter, Dart',
      },
    ],
    also: 'Also a café app and a recipe app in JavaFX, built in teams.',
    world: 'mobile',
    colour: '#B8A2FF',
  },
  {
    name: 'Backend',
    line: 'Databases, APIs and getting it online.',
    tools: ['Supabase', 'MySQL', 'FastAPI', 'Docker'],
    proof: [
      {
        project: 'imar',
        text: 'Supabase and GPT-4o mini',
        made: 'The database of services, prices and FAQs that the site shows and the assistant reads.',
        tools: 'Supabase',
      },
      {
        project: 'acrolia',
        text: 'Supabase',
        made: "The database behind the homestay's site, online and used by a real client.",
        tools: 'Supabase',
      },
    ],
    also: 'Also FastAPI behind VulnCopilot, and MySQL in Docker for a crowdfunding site.',
    world: 'back',
    colour: '#8FF0D4',
  },
  {
    name: 'Interface design',
    line: 'Layouts, flows and the small details.',
    tools: ['Web', 'Mobile'],
    proof: [
      {
        project: 'finlix',
        text: 'A mood you can see, drawn in code',
        made: 'A shiba drawn in code. Its mood follows how your month is going.',
        tools: 'Flutter',
      },
      {
        project: 'vlr-agent',
        text: 'A draft board for five agents',
        made: 'A map, five agents, and one clear answer on one board.',
        tools: 'Next.js',
      },
      {
        project: 'nutrify',
        text: 'A chat that answers with cards',
        made: 'My part in a team. A menu from the AI is a card with buttons, and one tap puts it on the plan.',
        tools: 'Flutter',
      },
    ],
    world: 'ui',
    colour: '#FFB98F',
  },
];

export interface Skill {
  name: string;
  line: string;
  tools: string[];
  /** Work that shows it: the id of a project in projects.ts, and why it belongs here. */
  proof: { project: string; text: string }[];
  /** Its world on the tree: a picture wd-<world>.webp in public/img, and its colour. */
  world: string;
  colour: string;
}

/** One world per branch, from left to right around the tree as the branches in scenes/skills/branches.ts. */
export const SKILLS: Skill[] = [
  {
    name: 'Web',
    line: 'Sites and web apps that people actually use.',
    tools: ['JavaScript', 'TypeScript', 'React', 'Next.js', 'PHP'],
    proof: [
      { project: 'acrolia', text: 'Live for a real client' },
      { project: 'imar', text: 'Live, with a chat assistant' },
      { project: 'vlr-agent', text: 'Next.js site, live' },
    ],
    world: 'web',
    colour: '#8FE4FF',
  },
  {
    name: 'Data and AI',
    line: 'Models tested on data they have not seen.',
    tools: ['Python', 'scikit-learn', 'RAG', 'Gemini'],
    proof: [
      { project: 'vlr-agent', text: 'Top three is right 91.1% of the time' },
      { project: 'aitrad', text: 'Ten stocks, 2018 to 2026' },
      { project: 'imar', text: 'Assistant that knows the price list' },
    ],
    world: 'data',
    colour: '#FF9FC4',
  },
  {
    name: 'Mobile and desktop',
    line: 'Apps that work on your own device.',
    tools: ['Flutter', 'Dart', 'Java', 'JavaFX'],
    proof: [{ project: 'finlix', text: 'On Android and web, version 1.2' }],
    world: 'mobile',
    colour: '#B8A2FF',
  },
  {
    name: 'Backend',
    line: 'Databases, APIs and getting it online.',
    tools: ['Supabase', 'MySQL', 'FastAPI', 'Docker'],
    proof: [
      { project: 'imar', text: 'Supabase and GPT-4o mini' },
      { project: 'acrolia', text: 'Supabase' },
    ],
    world: 'back',
    colour: '#8FF0D4',
  },
  {
    name: 'Interface design',
    line: 'Layouts, flows and the small details.',
    tools: ['Web', 'Mobile'],
    proof: [
      { project: 'finlix', text: 'A mood you can see, drawn in code' },
      { project: 'vlr-agent', text: 'A draft board for five agents' },
      { project: 'acrolia', text: 'Leads guests straight to WhatsApp' },
    ],
    world: 'ui',
    colour: '#FFB98F',
  },
];

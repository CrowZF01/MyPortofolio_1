import type { Thing } from '../engine/things';

export interface Step {
  when: string;
  title: string;
  text: string;
  /** What stands beside it: a picture x-<name>.webp in public/img. A weapon is planted with its point in the rock. */
  beside: Thing;
}

/** From the oldest to the newest, the way the road runs. Add new steps at the end. */
export const ROAD: Step[] = [
  { when: '2024', title: 'Started Informatics', text: 'At Universitas Kristen Duta Wacana, Yogyakarta.', beside: 'r-campus' },
  { when: 'February 2025', title: 'First algorithms', text: 'A semester of programming exercises, one repository.', beside: 'r-book' },
  {
    when: 'Spring 2026',
    title: 'Building in teams',
    text: 'A crowdfunding site, a café chatbot, a recipe app, and the UI for Nutrify.',
    beside: 'r-team',
  },
  {
    when: 'July 2026',
    title: 'First real client',
    text: "Imar Salon's website, then an assistant that knows its prices.",
    beside: 'w-scissors',
  },
  { when: 'August 2026', title: 'Second real client', text: 'Acrolia Homestay goes online.', beside: 'w-key' },
  { when: 'September 2026', title: 'FinLix', text: 'A money tracker for my own phone, with a shiba in it.', beside: 'w-coin' },
  { when: 'November 2026', title: 'VLR Agent', text: 'My first model that other people can open and use.', beside: 'w-shard' },
  {
    when: 'December 2026',
    title: 'AiTrad, and this page',
    text: 'Research on ten stocks, and a place to keep all of it.',
    beside: 'w-candle',
  },
];

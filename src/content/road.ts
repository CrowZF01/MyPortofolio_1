export interface Step {
  when: string;
  title: string;
  text: string;
}

/** From the oldest to the newest. The page shows the newest on top. Add new steps at the end. */
export const ROAD: Step[] = [
  { when: '2024', title: 'Started Informatics', text: 'At Universitas Kristen Duta Wacana, Yogyakarta.' },
  { when: 'February 2025', title: 'First algorithms', text: 'A semester of programming exercises, one repository.' },
  {
    when: 'Spring 2026',
    title: 'Building in teams',
    text: 'A crowdfunding site, a café chatbot, a recipe app, and the UI for Nutrify.',
  },
  {
    when: 'July 2026',
    title: 'First real client',
    text: "Imar Salon's website, then an assistant that knows its prices.",
  },
  { when: 'August 2026', title: 'Second real client', text: 'Acrolia Homestay goes online.' },
  { when: 'September 2026', title: 'FinLix', text: 'A money tracker for my own phone, with a shiba in it.' },
  { when: 'November 2026', title: 'VLR Agent', text: 'My first model that other people can open and use.' },
  {
    when: 'December 2026',
    title: 'AiTrad, and this page',
    text: 'Research on ten stocks, and a place to keep all of it.',
  },
];

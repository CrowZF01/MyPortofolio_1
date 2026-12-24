export interface Photo {
  title: string;
  /** Under the title: your role and the date, or the year of a certificate. */
  when: string;
  /** Read when the photo is opened. */
  text: string;
  /** Name of the file in public/img/album, for example 'hackathon.jpg'. Left out, a blank photo is shown. */
  photo?: string;
}

/*
 * To add something: put the picture in public/img/album, then add one line here, like
 *   { title: 'Hackathon', when: 'Frontend, May 2026', text: 'What I did.', photo: 'hackathon.jpg' },
 */

/** Left page. The first one is shown large. */
export const EVENTS: Photo[] = [
  {
    title: 'Your event',
    when: 'Role, month and year',
    text: 'One or two sentences: what it was, what you did there, and how it turned out.',
  },
  { title: 'Your event', when: 'Role, month and year', text: 'What you did there.' },
  { title: 'Your event', when: 'Role, month and year', text: 'What you did there.' },
];

/** Right page. */
export const CERTIFICATES: Photo[] = [
  { title: 'Google Gemini', when: 'Certificate, year', text: 'What the course or exam covered.' },
  { title: 'Azure AI', when: 'Certificate, year', text: 'What the course or exam covered.' },
];

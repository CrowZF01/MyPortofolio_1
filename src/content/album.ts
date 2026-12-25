export interface Photo {
  title: string;
  /** Under the title: your role and the date, or the year of a certificate. */
  when: string;
  /** Under it on the page. A long one is cut there and can be read whole when the photo is opened. */
  text: string;
  /** Name of the file in public/img/album, for example 'hackathon.jpg'. Left out, a blank photo is shown. */
  photo?: string;
}

/*
 * To add something: put the picture in public/img/album, then add one line here, like
 *   { title: 'Hackathon', when: 'Frontend, May 2026', text: 'What I did.', photo: 'hackathon.jpg' },
 */

/** Every page of the album holds one of these, all in the same size. Photos of 4:3 fit best; others are cut to it. */
export const EVENTS: Photo[] = [
  {
    title: 'Your event',
    when: 'Role, month and year',
    text: 'One or two sentences: what it was, what you did there, and how it turned out.',
  },
  { title: 'Your event', when: 'Role, month and year', text: 'What you did there.' },
  { title: 'Your event', when: 'Role, month and year', text: 'What you did there.' },
];

/** These come after the events. */
export const CERTIFICATES: Photo[] = [
  { title: 'Google Gemini', when: 'Certificate, year', text: 'What the course or exam covered.' },
  { title: 'Azure AI', when: 'Certificate, year', text: 'What the course or exam covered.' },
];

/** Who I am and where to find me. Every name, link and contact detail on the site comes from here. */
export const site = {
  name: 'Aarush Penmetsa',
  title: 'Software Engineer',
  school: { short: 'UVA', classOf: 2028 },
  /** Hero status line, next to the green dot. TODO: confirm the final wording. */
  status: 'Open to Summer 2027 internships',
  /** Hero one-liner (DESIGN.md 4.2, option 1). */
  oneLiner:
    'Computer science student at UVA who builds full-stack web apps and ML projects end to end.',
  /** Meta description. */
  description:
    'Aarush Penmetsa, Software Engineer. Computer science student at UVA who builds full-stack web apps and ML projects end to end.',
  /** 72 px in the hero. alt is empty because the name sits right next to it. TODO: real photo. */
  avatar: { src: '/placeholders/avatar.svg', alt: '' },
  email: 'penmetsa.aarush@gmail.com',
  /** The line under "Let's talk" in Contact. TODO: confirm the wording. */
  contact: 'Hiring an intern, or building something interesting? Email is the fastest way to reach me.',
  /** Opens in a new tab from the header and the hero. TODO: add public/resume.pdf. */
  resume: '/resume.pdf',
  github: {
    username: 'Aarush-Pen',
    url: 'https://github.com/Aarush-Pen',
    /** "All repos on GitHub" at the end of the projects section. */
    repos: 'https://github.com/Aarush-Pen?tab=repositories',
  },
  linkedin: {
    url: 'https://www.linkedin.com/in/aarushpen/',
  },
  /** Footer credits: the reference sites the design adapts (docs/BRIEF.md). */
  credits: [
    { label: 'prasoon-mahawar.dev', url: 'https://prasoon-mahawar.dev/' },
    { label: 'andrijaweb.vercel.app', url: 'https://andrijaweb.vercel.app/' },
    { label: 'thegr8binil.me', url: 'https://www.thegr8binil.me/' },
  ],
  /** Header and menu links, in page order. Each id is a section id in src/pages/index.astro. The
      GitHub activity section (#activity) has no link (M9). */
  nav: [
    { id: 'experience', label: 'Experience' },
    { id: 'projects', label: 'Projects' },
    { id: 'stack', label: 'Stack' },
    { id: 'contact', label: 'Contact' },
  ],
} as const;

/** "Software Engineer · UVA '28" */
export const roleLine = `${site.title} · ${site.school.short} '${String(site.school.classOf).slice(-2)}`;

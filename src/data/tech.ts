/**
 * Tech stack (DESIGN.md 4.5). Groups show in the order of `techCategories`, cards in file order.
 * Every technology here should appear in a project or role (hireability item 6).
 *
 * TODO: placeholder set. It mirrors the placeholder project and role tags, plus Astro and Tailwind
 * CSS (this site) and Git (the GitHub section).
 */
export const techCategories = ['Languages', 'Frontend', 'Backend', 'Tools'] as const;

export type TechCategory = (typeof techCategories)[number];

export interface Tech {
  name: string;
  /** 2-4 words on what I use it for. The build fails outside that range. */
  descriptor: string;
  category: TechCategory;
  /**
   * Simple Icons slug, the last part of the icon's URL on https://simpleicons.org (e.g. "python"),
   * or "devicon:<name>" for the logos Simple Icons doesn't have (listed in src/lib/tech.ts).
   */
  icon: string;
}

export const tech: readonly Tech[] = [
  { name: 'Python', descriptor: 'ML and scripting', category: 'Languages', icon: 'python' },
  { name: 'TypeScript', descriptor: 'Typed JavaScript', category: 'Languages', icon: 'typescript' },
  { name: 'Java', descriptor: 'Algorithms and OOP', category: 'Languages', icon: 'devicon:java' },

  { name: 'React', descriptor: 'Component UIs', category: 'Frontend', icon: 'react' },
  { name: 'Astro', descriptor: 'Static sites', category: 'Frontend', icon: 'astro' },
  { name: 'Tailwind CSS', descriptor: 'Utility-first CSS', category: 'Frontend', icon: 'tailwindcss' },

  { name: 'FastAPI', descriptor: 'Python REST APIs', category: 'Backend', icon: 'fastapi' },
  { name: 'Spring Boot', descriptor: 'Java web services', category: 'Backend', icon: 'springboot' },
  { name: 'PostgreSQL', descriptor: 'Relational data', category: 'Backend', icon: 'postgresql' },

  { name: 'Git', descriptor: 'Source control', category: 'Tools', icon: 'git' },
  { name: 'Docker', descriptor: 'Container builds', category: 'Tools', icon: 'docker' },
  { name: 'PyTorch', descriptor: 'Model training', category: 'Tools', icon: 'pytorch' },
];

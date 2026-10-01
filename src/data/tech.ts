/**
 * Tech stack (DESIGN.md 4.5). Groups show in the order of `techCategories`, chips in file order.
 * Every technology here should appear in a project or role (hireability item 6).
 *
 * TODO: placeholder set. It mirrors the placeholder project and role tags, plus Astro and Tailwind
 * CSS (this site) and Git (the GitHub section).
 */
export const techCategories = ['Languages', 'Frameworks', 'Tools'] as const;

export type TechCategory = (typeof techCategories)[number];

export interface Tech {
  name: string;
  category: TechCategory;
  /**
   * Logo file in src/assets/tech/, without ".svg". Use Devicon's full-color "original" SVG: find
   * the tech on https://devicon.dev, or download
   * https://cdn.jsdelivr.net/gh/devicons/devicon/icons/<name>/<name>-original.svg
   */
  icon: string;
}

export const tech: readonly Tech[] = [
  { name: 'Python', category: 'Languages', icon: 'python' },
  { name: 'TypeScript', category: 'Languages', icon: 'typescript' },
  { name: 'Java', category: 'Languages', icon: 'java' },

  { name: 'React', category: 'Frameworks', icon: 'react' },
  { name: 'Astro', category: 'Frameworks', icon: 'astro' },
  { name: 'Tailwind CSS', category: 'Frameworks', icon: 'tailwindcss' },
  { name: 'FastAPI', category: 'Frameworks', icon: 'fastapi' },
  { name: 'Spring Boot', category: 'Frameworks', icon: 'spring' },
  { name: 'PyTorch', category: 'Frameworks', icon: 'pytorch' },

  { name: 'PostgreSQL', category: 'Tools', icon: 'postgresql' },
  { name: 'Git', category: 'Tools', icon: 'git' },
  { name: 'Docker', category: 'Tools', icon: 'docker' },
];

export const SECTIONS = ["work", "experience", "about", "contact"] as const;
export type Section = (typeof SECTIONS)[number];

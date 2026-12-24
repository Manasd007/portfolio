/** The link preview for a page. The files are photographs of the real opening sheets: see scripts/previews.mjs. */
export const preview = (name: string, alt: string) => ({
  url: `/og/${name}.jpg`,
  width: 1200,
  height: 630,
  alt,
});

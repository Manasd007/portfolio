export const preview = (name: string, alt: string) => ({
  url: `/og/${name}.jpg`,
  width: 1200,
  height: 630,
  alt,
});

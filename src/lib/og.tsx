import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const ogSize = { width: 1200, height: 630 };

const font = (weight: 600 | 700) =>
  readFile(join(process.cwd(), `src/assets/BricolageGrotesque-${weight}.ttf`));

export async function ogOptions() {
  const [semibold, bold] = await Promise.all([font(600), font(700)]);
  return {
    ...ogSize,
    fonts: [
      { name: "Bricolage", data: semibold, weight: 600 as const, style: "normal" as const },
      { name: "Bricolage", data: bold, weight: 700 as const, style: "normal" as const },
    ],
  };
}

export async function ogShot(path: string) {
  const data = await readFile(join(process.cwd(), "public", path), "base64");
  return `data:image/jpeg;base64,${data}`;
}

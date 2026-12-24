import type { NextConfig } from "next";
import { SECTIONS } from "./src/data/sections";

const nextConfig: NextConfig = {
  rewrites: async () => SECTIONS.map((s) => ({ source: `/${s}`, destination: "/" })),
};

export default nextConfig;

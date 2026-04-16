import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  output: "export",
  basePath: "/lucky-day-finder",
  turbopack: {
    root: path.resolve(__dirname),
  },
};

export default nextConfig;

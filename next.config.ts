import type { NextConfig } from "next";
const config: NextConfig = {
  devIndicators: false,
  experimental: { serverActions: { bodySizeLimit: "9mb" } },
};
export default config;

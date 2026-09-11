import type { NextConfig } from "next";

function pagesBasePath(): string {
  if (process.env.GITHUB_PAGES !== "true") return "";
  const repo = process.env.GITHUB_REPOSITORY ?? "";
  const [owner, name] = repo.split("/");
  if (!name || name === `${owner}.github.io`) return "";
  return `/${name}`;
}

const basePath = pagesBasePath();

const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  trailingSlash: true,
  basePath,
  assetPrefix: basePath ? `${basePath}/` : undefined,
};

export default nextConfig;

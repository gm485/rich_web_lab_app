import type { NextConfig } from "next";

const bunnyPullZoneHost = process.env.BUNNY_PULL_ZONE_HOST
  ?.replace(/^https?:\/\//, "")
  .split("/")[0]
  .split(":")[0];

const imageRemotePatterns: NonNullable<NextConfig["images"]>["remotePatterns"] = [
  {
    protocol: "https",
    hostname: "tudublin12.b-cdn.net",
  },
];

if (bunnyPullZoneHost && bunnyPullZoneHost !== "tudublin12.b-cdn.net") {
  imageRemotePatterns.push({
    protocol: "https",
    hostname: bunnyPullZoneHost,
  });
}

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    serverActions: {
      bodySizeLimit: "11mb",
    },
  },
  images: {
    remotePatterns: imageRemotePatterns,
  }
};


module.exports = nextConfig;

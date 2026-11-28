import "server-only";

import { authenticate } from "@/lib/database";
import { getRedisClient } from "@/lib/redis";

const HOME_CONTENT_CACHE_KEY = "homepage:content:v1";
const HOME_CONTENT_CACHE_TTL_SECONDS = 300;

export type HomePageContent = {
  eyebrow: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  storyTitle: string;
  storyText: string;
  missionText: string;
  stats: { title: string; text: string }[];
  visionTitle: string;
  visionText: string;
};

export type HomeContentResult = {
  content: HomePageContent;
  cacheStatus: "HIT" | "MISS" | "BYPASS";
};

export async function getHomePageContent(): Promise<HomeContentResult> {
  let redis;

  try {
    redis = await getRedisClient();
    const cachedContent = await redis?.get(HOME_CONTENT_CACHE_KEY);

    if (cachedContent) {
      return {
        content: JSON.parse(cachedContent) as HomePageContent,
        cacheStatus: "HIT",
      };
    }
  } catch (error) {
    console.error("Could not read the home page cache:", error);
    redis = undefined;
  }

  const db = await authenticate();
  const record = await db.collection("HomeContent").getFirstListItem('slug = "home"');

  const content: HomePageContent = {
    eyebrow: record.eyebrow,
    title: record.title,
    subtitle: record.subtitle,
    imageUrl: record.imageUrl,
    storyTitle: record.storyTitle,
    storyText: record.storyText,
    missionText: record.missionText,
    stats: record.stats,
    visionTitle: record.visionTitle,
    visionText: record.visionText,
  };

  if (redis) {
    try {
      await redis.set(HOME_CONTENT_CACHE_KEY, JSON.stringify(content), {
        expiration: { type: "EX", value: HOME_CONTENT_CACHE_TTL_SECONDS },
      });
      return { content, cacheStatus: "MISS" };
    } catch (error) {
      console.error("Could not write the home page cache:", error);
    }
  }

  return { content, cacheStatus: "BYPASS" };
}

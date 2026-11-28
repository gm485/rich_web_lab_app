import Image from "next/image";
import { getHomePageContent } from "@/lib/home-content";

export const dynamic = "force-dynamic";

export default async function Home() {
  const { content, cacheStatus } = await getHomePageContent();

  return (
    <div className="printForgeHome">
      <section className="printForgeIntro" aria-labelledby="home-title">
        <div className="printForgeTitleBlock">
          <p className="printForgeEyebrow">{content.eyebrow}</p>
          <h1 id="home-title">{content.title}</h1>
          <p className="printForgeSubtitle">{content.subtitle}</p>
        </div>

        <div className="printForgeStory">
          <div className="printForgeImageFrame">
            <Image
              className="printForgeImage"
              src={content.imageUrl}
              alt="Laptop product catalog with a laptop and inventory details"
              width={900}
              height={640}
              priority
            />
          </div>

          <div className="printForgeStoryCopy">
            <p className="printForgeEyebrow">Laptop catalog</p>
            <h2>{content.storyTitle}</h2>
            <p>{content.storyText}</p>
            <p>{content.missionText}</p>
            <span className={`redisCacheBadge redisCacheBadge${cacheStatus}`}>
              Redis cache: <strong>{cacheStatus}</strong>
            </span>
          </div>
        </div>
      </section>

      <section className="printForgeStats" aria-label="Laptop management features">
        <div className="printForgeStatsInner">
          {content.stats.map((stat) => (
            <article className="printForgeStat" key={stat.title}>
              <h2>{stat.title}</h2>
              <p>{stat.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="printForgeVision" aria-labelledby="vision-title">
        <div>
          <p className="printForgeEyebrow">Looking ahead</p>
          <h2 id="vision-title">{content.visionTitle}</h2>
          <p>{content.visionText}</p>
        </div>
      </section>
    </div>
  );
}

import { readFile } from "node:fs/promises";
import { join } from "node:path";
import * as BunnyStorageSDK from "@bunny.net/storage-sdk";
import PocketBase from "pocketbase";

const products = [
  { brand: "Dell", model: "XPS 13", slug: "dell-xps-13" },
  { brand: "Dell", model: "Inspiron 15", slug: "dell-inspiron-15" },
  { brand: "Dell", model: "Latitude 5440", slug: "dell-latitude-5440" },
  { brand: "Dell", model: "G15 Gaming", slug: "dell-g15-gaming" },
  { brand: "Lenovo", model: "ThinkPad X1 Carbon", slug: "lenovo-thinkpad-x1-carbon" },
  { brand: "Lenovo", model: "IdeaPad Slim 5", slug: "lenovo-ideapad-slim-5" },
  { brand: "Lenovo", model: "Yoga 7", slug: "lenovo-yoga-7" },
  { brand: "Lenovo", model: "Legion 5", slug: "lenovo-legion-5" },
  { brand: "Acer", model: "Swift Go 14", slug: "acer-swift-go-14" },
  { brand: "Acer", model: "Aspire 5", slug: "acer-aspire-5" },
];

const requiredEnvironment = [
  "POCKETBASE_URL",
  "POCKETBASE_SUPERUSER_EMAIL",
  "POCKETBASE_SUPERUSER_PASSWORD",
  "BUNNY_STORAGE_ZONE",
  "BUNNY_STORAGE_PASSWORD",
  "BUNNY_PULL_ZONE_HOST",
];

const missingEnvironment = requiredEnvironment.filter((key) => !process.env[key]);
if (missingEnvironment.length) {
  throw new Error(`Missing required environment settings: ${missingEnvironment.join(", ")}`);
}

const regionName = process.env.BUNNY_STORAGE_REGION ?? "Falkenstein";
const region = BunnyStorageSDK.regions.StorageRegion[regionName];
if (!region) throw new Error(`Unsupported Bunny Storage region: ${regionName}`);

const rawPullZoneHost = process.env.BUNNY_PULL_ZONE_HOST;
const pullZoneHost = rawPullZoneHost
  .replace(/^https?:\/\//, "")
  .split("/")[0]
  .split(":")[0];

const bunnyZone = BunnyStorageSDK.zone.connect_with_accesskey(
  region,
  process.env.BUNNY_STORAGE_ZONE,
  process.env.BUNNY_STORAGE_PASSWORD,
);

const pocketbase = new PocketBase(process.env.POCKETBASE_URL);
await pocketbase.collection("_superusers").authWithPassword(
  process.env.POCKETBASE_SUPERUSER_EMAIL,
  process.env.POCKETBASE_SUPERUSER_PASSWORD,
);

const productRecords = await pocketbase.collection("Products").getFullList();
const uploads = [];

for (const product of products) {
  const record = productRecords.find(
    (candidate) => candidate.brand === product.brand && candidate.model === product.model,
  );
  if (!record) throw new Error(`PocketBase record not found for ${product.brand} ${product.model}`);

  const fileName = `${product.slug}.svg`;
  const localPath = join(process.cwd(), "public", "products", fileName);
  const bytes = await readFile(localPath);
  const path = `/products/${fileName}`;
  const uploaded = await BunnyStorageSDK.file.upload(
    bunnyZone,
    path,
    new Blob([bytes], { type: "image/svg+xml" }).stream(),
    { contentType: "image/svg+xml" },
  );

  if (!uploaded) throw new Error(`Bunny Storage did not confirm ${fileName}`);

  uploads.push({ record, url: `https://${pullZoneHost}/products/${fileName}` });
}

for (const { record, url } of uploads) {
  await pocketbase.collection("Products").update(record.id, { imageUrl: url });
}

console.log(`Uploaded ${uploads.length} illustrations to Bunny Storage and updated PocketBase image URLs.`);

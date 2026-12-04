import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const products = [
  { brand: "Dell", model: "XPS 13", slug: "dell-xps-13", accent: "#60a5fa", glow: "#dbeafe" },
  { brand: "Dell", model: "Inspiron 15", slug: "dell-inspiron-15", accent: "#8b5cf6", glow: "#ede9fe" },
  { brand: "Dell", model: "Latitude 5440", slug: "dell-latitude-5440", accent: "#0ea5e9", glow: "#e0f2fe" },
  { brand: "Dell", model: "G15 Gaming", slug: "dell-g15-gaming", accent: "#22c55e", glow: "#dcfce7" },
  { brand: "Lenovo", model: "ThinkPad X1 Carbon", slug: "lenovo-thinkpad-x1-carbon", accent: "#ef4444", glow: "#fee2e2" },
  { brand: "Lenovo", model: "IdeaPad Slim 5", slug: "lenovo-ideapad-slim-5", accent: "#f97316", glow: "#ffedd5" },
  { brand: "Lenovo", model: "Yoga 7", slug: "lenovo-yoga-7", accent: "#a855f7", glow: "#f3e8ff" },
  { brand: "Lenovo", model: "Legion 5", slug: "lenovo-legion-5", accent: "#14b8a6", glow: "#ccfbf1" },
  { brand: "Acer", model: "Swift Go 14", slug: "acer-swift-go-14", accent: "#06b6d4", glow: "#cffafe" },
  { brand: "Acer", model: "Aspire 5", slug: "acer-aspire-5", accent: "#f59e0b", glow: "#fef3c7" },
];

function escapeXml(value) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function illustration({ brand, model, accent, glow }) {
  const safeBrand = escapeXml(brand);
  const safeModel = escapeXml(model);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="480" viewBox="0 0 720 480" fill="none">
  <defs>
    <linearGradient id="surface" x1="90" y1="24" x2="630" y2="450" gradientUnits="userSpaceOnUse">
      <stop stop-color="#fff"/><stop offset="1" stop-color="${glow}"/>
    </linearGradient>
    <linearGradient id="screen" x1="190" y1="116" x2="530" y2="312" gradientUnits="userSpaceOnUse">
      <stop stop-color="${accent}"/><stop offset="1" stop-color="#172554"/>
    </linearGradient>
    <linearGradient id="deck" x1="165" y1="322" x2="555" y2="375" gradientUnits="userSpaceOnUse">
      <stop stop-color="#e2e8f0"/><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="#cbd5e1"/>
    </linearGradient>
    <filter id="shadow" x="102" y="78" width="516" height="342" color-interpolation-filters="sRGB" filterUnits="userSpaceOnUse">
      <feGaussianBlur stdDeviation="13"/>
    </filter>
    <clipPath id="screen-clip"><rect x="184" y="111" width="352" height="203" rx="8"/></clipPath>
  </defs>
  <rect width="720" height="480" rx="28" fill="url(#surface)"/>
  <circle cx="572" cy="92" r="68" fill="${accent}" fill-opacity=".10"/>
  <circle cx="128" cy="364" r="82" fill="${accent}" fill-opacity=".08"/>
  <text x="44" y="55" fill="#52627a" font-family="Arial,Helvetica,sans-serif" font-size="14" font-weight="700" letter-spacing="2">${safeBrand.toUpperCase()} LAPTOP</text>
  <text x="44" y="88" fill="#172033" font-family="Arial,Helvetica,sans-serif" font-size="24" font-weight="700">${safeModel}</text>
  <ellipse cx="360" cy="377" rx="224" ry="20" fill="#0f172a" fill-opacity=".13" filter="url(#shadow)"/>
  <path d="M169 108c0-11 9-20 20-20h342c11 0 20 9 20 20v219H169V108Z" fill="#172033"/>
  <rect x="184" y="111" width="352" height="203" rx="8" fill="url(#screen)"/>
  <g clip-path="url(#screen-clip)">
    <circle cx="468" cy="151" r="92" fill="#fff" fill-opacity=".15"/>
    <path d="M165 280c84-65 155-69 222-25 46 30 88 30 149-1v70H165v-44Z" fill="#fff" fill-opacity=".16"/>
    <path d="M184 251c78-45 126-40 183 3 48 36 96 39 169-7v67H184v-63Z" fill="${accent}" fill-opacity=".78"/>
    <rect x="208" y="136" width="70" height="5" rx="2.5" fill="#fff" fill-opacity=".52"/>
    <rect x="208" y="150" width="45" height="4" rx="2" fill="#fff" fill-opacity=".3"/>
  </g>
  <circle cx="360" cy="101" r="2" fill="#64748b"/>
  <path d="m151 327 418 0 45 34c5 4 2 12-5 12H111c-7 0-10-8-5-12l45-34Z" fill="url(#deck)" stroke="#94a3b8" stroke-width="2"/>
  <path d="m172 336 375 0 22 17H150l22-17Z" fill="#cbd5e1"/>
  <path d="M286 358h148l-12 8H298l-12-8Z" fill="#94a3b8" fill-opacity=".75"/>
  <rect x="221" y="339" width="278" height="2" rx="1" fill="#fff" fill-opacity=".9"/>
  <g fill="#94a3b8" fill-opacity=".5">
    <rect x="216" y="343" width="12" height="3" rx="1"/><rect x="234" y="343" width="12" height="3" rx="1"/><rect x="252" y="343" width="12" height="3" rx="1"/><rect x="270" y="343" width="12" height="3" rx="1"/><rect x="288" y="343" width="12" height="3" rx="1"/><rect x="306" y="343" width="12" height="3" rx="1"/><rect x="324" y="343" width="12" height="3" rx="1"/><rect x="342" y="343" width="12" height="3" rx="1"/><rect x="360" y="343" width="12" height="3" rx="1"/><rect x="378" y="343" width="12" height="3" rx="1"/><rect x="396" y="343" width="12" height="3" rx="1"/><rect x="414" y="343" width="12" height="3" rx="1"/><rect x="432" y="343" width="12" height="3" rx="1"/><rect x="450" y="343" width="12" height="3" rx="1"/><rect x="468" y="343" width="12" height="3" rx="1"/><rect x="486" y="343" width="12" height="3" rx="1"/>
  </g>
  <rect x="45" y="423" width="8" height="8" rx="4" fill="${accent}"/>
  <text x="60" y="431" fill="#64748b" font-family="Arial,Helvetica,sans-serif" font-size="12">Laptop product illustration</text>
</svg>`;
}

const outputDirectory = join(process.cwd(), "public", "products");
await mkdir(outputDirectory, { recursive: true });

for (const product of products) {
  await writeFile(join(outputDirectory, `${product.slug}.svg`), illustration(product), "utf8");
}

console.log(`Generated ${products.length} laptop illustrations in public/products/.`);

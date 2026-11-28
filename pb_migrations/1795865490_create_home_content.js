/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = new Collection({
    type: "base",
    name: "HomeContent",
    listRule: null,
    viewRule: null,
    createRule: null,
    updateRule: null,
    deleteRule: null,
    fields: [
      { type: "text", name: "slug", required: true, max: 40 },
      { type: "text", name: "eyebrow", required: true },
      { type: "text", name: "title", required: true },
      { type: "text", name: "subtitle", required: true },
      { type: "text", name: "imageUrl", required: true },
      { type: "text", name: "storyTitle", required: true },
      { type: "text", name: "storyText", required: true },
      { type: "text", name: "missionText", required: true },
      { type: "json", name: "stats", required: true },
      { type: "text", name: "visionTitle", required: true },
      { type: "text", name: "visionText", required: true },
    ],
    indexes: ["CREATE UNIQUE INDEX idx_home_content_slug ON HomeContent (slug)"],
  });

  app.save(collection);

  const record = new Record(collection);
  record.set("slug", "home");
  record.set("eyebrow", "Laptop inventory management");
  record.set("title", "Every laptop, in one place");
  record.set("subtitle", "Manage your laptop catalog, monitor stock, and keep product details up to date.");
  record.set("imageUrl", "/laptop-catalog-hero.svg");
  record.set("storyTitle", "A clearer view of your laptop inventory");
  record.set(
    "storyText",
    "Keep laptop models, specifications, prices, and availability together in one organized catalog.",
  );
  record.set(
    "missionText",
    "Add and update listings, track stock levels, and quickly find the details your team needs to manage products confidently.",
  );
  record.set("stats", [
    {
      title: "Organized catalog",
      text: "Keep laptop models, prices, and product details together in one searchable place.",
    },
    {
      title: "Stock visibility",
      text: "See what is available and spot low-stock products before they become a problem.",
    },
    {
      title: "Specs at a glance",
      text: "Compare processor, memory, storage, screen, and price without searching multiple records.",
    },
  ]);
  record.set("visionTitle", "Make product management simpler");
  record.set(
    "visionText",
    "From new arrivals to low-stock models, keep your laptop inventory accurate, easy to browse, and ready for your next decision.",
  );
  app.save(record);
}, (app) => {
  const collection = app.findCollectionByNameOrId("HomeContent");
  app.delete(collection);
});

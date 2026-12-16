require("dotenv").config();

const mongoose = require("mongoose");
const Section = require("../models/Section");

const slugify = (value) => value.normalize("NFKC").toLocaleLowerCase()
  .replace(/[^\p{L}\p{N}]+/gu, "-")
  .replace(/^-+|-+$/g, "");

// Menu copied from the Arabic navigation at https://palmera-adv.com/ar.
// `children` may contain further children so the hierarchy is preserved.
const sectionTree = [
  {
    name: "الدروع تذكارية",
    children: [
      "دروع كريستال",
      "دروع التكريم الفاخرة",
      "دروع خشبية",
      "دروع زجاج",
      "دروع فاخرة مطلية",
      "دروع اكريلك",
      "دروع جلدية فاخرة",
      "دروع التوفير",
    ],
  },
  {
    name: "الهدايا الخاصة وهدايا الحفر الداخلي",
    children: [
      "هدايا الحفر الداخلي",
      "هدايا حصرية فاخرة متنوعة",
      "مكعبات وثقالات كريستال",
      "هـــدايــا بـريـميـوم",
      "مجسمات",
      "سيوف تذكارية",
    ],
  },
  { name: "كؤوس وميداليات رياضية" },
  {
    name: "هدايا مكتبية",
    children: [
      "اطقم مكتبية",
      {
        name: "لوحات مكتبية",
        children: ["لوحات مكتبية كريستال", "لوحات مكتبية خشبية", "لوحات مكتبية اكريليك"],
      },
    ],
  },
  {
    name: "الهدايا الدعائية",
    children: [
      "أقلام معدن",
      "أكياس قماش",
      "أقلام بلاستيك",
      "أكواب ومغات",
      "أجندات",
      "شنط",
      "فولدرات",
      "اغلفة شهادات",
      "هدايا جلدية",
      "فولدرات توقيع",
    ],
  },
];

const normalizeNode = (node) => typeof node === "string" ? { name: node } : node;

const seedTree = async (nodes, parentSection = null, parentPath = "", order = { value: 0 }) => {
  for (const rawNode of nodes) {
    const node = normalizeNode(rawNode);
    const slug = slugify(node.name);
    const pathKey = parentPath ? `${parentPath}/${slug}` : slug;
    order.value += 1;

    const section = await Section.findOneAndUpdate(
      { slug },
      {
        $set: {
          name: node.name,
          parentSection,
          sortOrder: order.value,
          isActive: true,
        },
        $setOnInsert: {
          slug,
          banner: { src: "", alt: "", link: "" },
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );

    if (node.children?.length) {
      await seedTree(node.children, section._id, pathKey, order);
    }
  }
};

const main = async () => {
  if (!process.env.MONGO_URI) throw new Error("MONGO_URI is required");
  await mongoose.connect(process.env.MONGO_URI);
  await seedTree(sectionTree);
  console.log("Palmera sections seeded successfully.");
};

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });

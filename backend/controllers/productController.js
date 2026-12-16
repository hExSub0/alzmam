const fs = require("node:fs/promises");
const path = require("node:path");
const Product = require("../models/Product");
const AppError = require("../utils/AppError");
const Section = require("../models/Section");

const UPLOADS_DIRECTORY = path.join(__dirname, "../uploads/products");
const PUBLIC_PRODUCT_FIELDS = "name price description images options section isActive createdAt updatedAt";

const createProductSlug = (name) => name
  .normalize("NFKC")
  .toLocaleLowerCase()
  .replace(/[^\p{L}\p{N}]+/gu, "-")
  .replace(/^-+|-+$/g, "");

const formatProduct = (product) => {
  const productData = typeof product.toObject === "function"
    ? product.toObject()
    : product;
  const productId = String(productData._id || productData.id);
  const images = productData.images || [];

  return {
    ...productData,
    id: productId,
    slug: createProductSlug(productData.name) || productId,
    image: images[0] || "",
    gallery: images,
  };
};

const getUploadedImagePaths = (files = []) => files.map(
  (file) => `/uploads/products/${file.filename}`,
);

const removeProductImages = async (imagePaths = []) => {
  const fileRemovalTasks = imagePaths
    .filter((imagePath) => imagePath.startsWith("/uploads/products/"))
    .map((imagePath) => {
      const fileName = path.basename(imagePath);
      const filePath = path.join(UPLOADS_DIRECTORY, fileName);
      return fs.unlink(filePath).catch(() => {});
    });

  await Promise.all(fileRemovalTasks);
};

const validateUniqueOptions = (options) => {
  const optionLabels = options.map((option) => option.label.toLocaleLowerCase());
  const labelsAreUnique = new Set(optionLabels).size === optionLabels.length;

  if (!labelsAreUnique) {
    throw new AppError(400, "يجب أن يكون لكل قائمة منسدلة اسم مختلف.", "DUPLICATE_OPTION_LABEL");
  }

  for (const option of options) {
    const normalizedValues = option.values.map((value) => value.toLocaleLowerCase());
    const valuesAreUnique = new Set(normalizedValues).size === normalizedValues.length;

    if (!valuesAreUnique) {
      throw new AppError(400, "لا يمكن تكرار القيم داخل القائمة المنسدلة.", "DUPLICATE_OPTION_VALUE");
    }
  }
};

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const normalizeSearch = (value) => value
  .normalize("NFKC")
  .replace(/[\u064B-\u065F\u0670]/g, "")
  .replace(/[\u0623\u0625\u0622\u0671]/g, "\u0627")
  .replace(/\u0649/g, "\u064A")
  .replace(/\u0629/g, "\u0647")
  .toLocaleLowerCase("ar");

const searchPattern = (value) => [...value].map((character) => {
  if (character === "ا") return "[اأإآٱ]";
  if (character === "ي") return "[يى]";
  if (character === "ه") return "[هة]";
  return escapeRegex(character);
}).join("");

const listPublicProducts = async (req, res) => {
  const requestedPage = Math.max(1, Math.min(100000, Number.parseInt(req.query.page, 10) || 1));
  const limit = Math.max(1, Math.min(48, Number.parseInt(req.query.limit, 10) || 24));
  const queryText = String(req.query.q || "").trim().slice(0, 100);
  const sortBy = String(req.query.sort || "recommended");
  const sortOptions = {
    recommended: { createdAt: -1, _id: -1 },
    "price-asc": { price: 1, _id: 1 },
    "price-desc": { price: -1, _id: -1 },
    name: { name: 1, _id: 1 },
  };
  const filter = { isActive: true };

  if (req.query.section) {
    const requestedSection = String(req.query.section).trim();
    const selectedSection = await Section.findOne({
      $or: [
        { slug: requestedSection },
        { name: requestedSection },
        ...( /^[a-f\\d]{24}$/i.test(requestedSection) ? [{ _id: requestedSection }] : []),
      ],
      isActive: true,
    }).select("_id").lean();
    if (!selectedSection) {
      return res.json({ products: [], pagination: { page: 1, limit, total: 0, pages: 0 } });
    }
    const children = await Section.find({ parentSection: selectedSection._id, isActive: true }).distinct("_id");
    filter.section = { $in: [selectedSection._id, ...children] };
  }

  if (queryText) {
    const words = normalizeSearch(queryText).split(/\\s+/).filter(Boolean).slice(0, 8);
    const matchingSections = await Section.find({
      isActive: true,
      name: { $regex: searchPattern(normalizeSearch(queryText)), $options: "i" },
    }).distinct("_id");
    const textFilters = words.map((word) => {
      const expression = { $regex: searchPattern(word), $options: "i" };
      return { $or: [{ name: expression }, { description: expression }] };
    });
    filter.$and = [{ $or: [{ $and: textFilters }, ...(matchingSections.length ? [{ section: { $in: matchingSections } }] : [])] }];
  }

  const total = await Product.countDocuments(filter).maxTimeMS(5000);
  const pages = Math.ceil(total / limit);
  const page = Math.min(requestedPage, Math.max(pages, 1));
  const products = await Product.find(filter).select(PUBLIC_PRODUCT_FIELDS)
    .sort(sortOptions[sortBy] || sortOptions.recommended)
    .skip((page - 1) * limit).limit(limit).maxTimeMS(5000).lean();
  res.json({
    products: products.map(formatProduct),
    pagination: { page, limit, total, pages },
  });
};

const getPublicProduct = async (req, res) => {
  const productIdentifier = req.params.id;
  let product = null;

  if (/^[a-f\d]{24}$/i.test(productIdentifier)) {
    product = await Product.findOne({ _id: productIdentifier, isActive: true })
      .select(PUBLIC_PRODUCT_FIELDS)
      .lean();
  }

  if (!product) {
    const activeProducts = await Product.find({ isActive: true })
      .select(PUBLIC_PRODUCT_FIELDS)
      .lean();
    product = activeProducts.find(
      (activeProduct) => createProductSlug(activeProduct.name) === productIdentifier,
    );
  }

  if (!product) {
    throw new AppError(404, "لم يتم العثور على المنتج.", "PRODUCT_NOT_FOUND");
  }

  const section = await Section.findById(product.section).select("_id name slug").lean();
  res.json({
    product: {
      ...formatProduct(product),
      sectionDetails: section ? { id: String(section._id), name: section.name, slug: section.slug } : null,
    },
  });
};

const listAdminProducts = async (_req, res) => {
  const productsQuery = Product.find()
    .select(PUBLIC_PRODUCT_FIELDS)
    .sort({ createdAt: -1 })
    .limit(500)
    .lean();
  const products = await productsQuery;

  res.json({ products: products.map(formatProduct) });
};

const createProduct = async (req, res) => {
  const productData = req.body;
  const uploadedImages = req.files || [];
  const imagePositions = req.productImagePositions || uploadedImages.map((_image, index) => index);

  if (uploadedImages.length === 0 || !imagePositions.includes(0)) {
    throw new AppError(400, "الصورة الأولى مطلوبة لإضافة المنتج.", "PRODUCT_IMAGE_REQUIRED");
  }

  validateUniqueOptions(productData.options);
  const section = await Section.findOne({ _id: productData.sectionId, isActive: true }).select("_id");
  if (!section) throw new AppError(400, "Choose an active section for this product.", "INVALID_PRODUCT_SECTION");

  const imagePaths = getUploadedImagePaths(uploadedImages);
  const product = await Product.create({
    name: productData.name,
    price: productData.price,
    description: productData.description,
    section: section._id,
    images: imagePaths,
    options: productData.options,
    isActive: productData.isActive,
  });

  res.status(201).json({ product: formatProduct(product) });
};

const updateProduct = async (req, res) => {
  const productId = req.params.id;
  const productData = req.body;
  const uploadedImages = req.files || [];
  const imagePositions = req.productImagePositions || uploadedImages.map((_image, index) => index);
  const product = await Product.findById(productId);

  if (!product) {
    throw new AppError(404, "لم يتم العثور على المنتج.", "PRODUCT_NOT_FOUND");
  }

  validateUniqueOptions(productData.options);
  const section = await Section.findOne({ _id: productData.sectionId, isActive: true }).select("_id");
  if (!section) throw new AppError(400, "Choose an active section for this product.", "INVALID_PRODUCT_SECTION");

  const replacedImages = [];
  const hasReplacementImages = uploadedImages.length > 0;

  product.name = productData.name;
  product.price = productData.price;
  product.description = productData.description;
  product.isActive = productData.isActive;
  product.section = section._id;
  product.options = productData.options;

  if (hasReplacementImages) {
    const updatedImages = [...product.images];
    const uploadedImagePaths = getUploadedImagePaths(uploadedImages);

    uploadedImagePaths.forEach((imagePath, uploadedImageIndex) => {
      const imagePosition = imagePositions[uploadedImageIndex];

      if (imagePosition < updatedImages.length) {
        replacedImages.push(updatedImages[imagePosition]);
        updatedImages[imagePosition] = imagePath;
        return;
      }

      updatedImages.push(imagePath);
    });

    product.images = updatedImages;
  }

  await product.save();

  if (hasReplacementImages) {
    await removeProductImages(replacedImages);
  }

  res.json({ product: formatProduct(product) });
};

const deleteProduct = async (req, res) => {
  const productId = req.params.id;
  const product = await Product.findByIdAndDelete(productId);

  if (!product) {
    throw new AppError(404, "لم يتم العثور على المنتج.", "PRODUCT_NOT_FOUND");
  }

  await removeProductImages(product.images);
  res.status(204).end();
};

module.exports = {
  listPublicProducts,
  getPublicProduct,
  listAdminProducts,
  createProduct,
  updateProduct,
  deleteProduct,
};

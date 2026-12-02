import dotenv from "dotenv";
import mongoose from "mongoose";
import Product from "../src/models/Product.js";

dotenv.config({ path: new URL("../.env", import.meta.url) });

const categories = [
  {
    category: "Grocery",
    names: [
      "Ponni Rice 5kg", "Sona Masoori Rice 5kg", "Idli Rice 5kg",
      "Toor Dal 1kg", "Urad Dal 1kg", "Chana Dal 1kg",
      "Wheat Flour 2kg", "Ragi Flour 1kg", "Sugar 1kg",
      "Cooking Oil 1L"
    ],
    basePrice: 55,
    image: "photo-1542838132-92c53300491e"
  },
  {
    category: "Fruits",
    names: [
      "Banana 1kg", "Apple 1kg", "Orange 1kg", "Mango 1kg",
      "Grapes 1kg", "Papaya 1kg", "Guava 1kg", "Pomegranate 1kg",
      "Watermelon 1pc", "Pineapple 1pc"
    ],
    basePrice: 45,
    image: "photo-1570913149827-d2ac84ab3f9a"
  },
  {
    category: "Vegetables",
    names: [
      "Tomato 1kg", "Onion 1kg", "Potato 1kg", "Carrot 1kg",
      "Beans 1kg", "Brinjal 1kg", "Cabbage 1pc", "Cauliflower 1pc",
      "Drumstick 500g", "Green Chilli 250g"
    ],
    basePrice: 25,
    image: "photo-1518843875459-f738682238a6"
  },
  {
    category: "Dairy",
    names: [
      "Full Cream Milk 1L", "Toned Milk 1L", "Curd 500g",
      "Butter 100g", "Paneer 200g", "Cheese 200g",
      "Ghee 500ml", "Buttermilk 500ml", "Yogurt 400g",
      "Fresh Cream 200ml"
    ],
    basePrice: 35,
    image: "photo-1550583724-b2692b85b150"
  },
  {
    category: "Snacks",
    names: [
      "Potato Chips Pack", "Mixture 200g", "Murukku 200g",
      "Biscuit Family Pack", "Peanut Candy Pack", "Popcorn Pack",
      "Chocolate Bar", "Cookies 250g", "Banana Chips 200g",
      "Roasted Peanuts 200g"
    ],
    basePrice: 20,
    image: "photo-1621939514649-280e2aa59f3b"
  },
  {
    category: "Household",
    names: [
      "Dishwash Liquid 500ml", "Floor Cleaner 1L",
      "Laundry Detergent 1kg", "Cleaning Brush",
      "Garbage Bags Pack", "Scrub Pad Pack",
      "Toilet Cleaner 500ml", "Tissue Roll Pack",
      "Mop Set", "Bucket 15L"
    ],
    basePrice: 40,
    image: "photo-1583947581924-860bda6a26df"
  },
  {
    category: "Personal Care",
    names: [
      "Bath Soap Pack", "Shampoo 180ml", "Toothpaste 150g",
      "Toothbrush Pack", "Hair Oil 200ml", "Face Wash 100ml",
      "Body Lotion 200ml", "Handwash 250ml", "Comb",
      "Sanitary Napkin Pack"
    ],
    basePrice: 30,
    image: "photo-1608248543803-ba4f8c70ae0b"
  },
  {
    category: "Stationery",
    names: [
      "Notebook 200 Pages", "Ball Pen Pack", "Pencil Pack",
      "A4 Paper 500 Sheets", "Marker Set", "Eraser Pack",
      "Geometry Box", "Sticky Notes Pack", "File Folder Pack",
      "Color Pencils Set"
    ],
    basePrice: 15,
    image: "photo-1455390582262-044cdead277a"
  },
  {
    category: "Kitchen",
    names: [
      "Steel Plate Set", "Steel Tumbler Set", "Storage Container Set",
      "Lunch Box", "Water Bottle 1L", "Kitchen Knife",
      "Cutting Board", "Tea Filter", "Spice Box",
      "Cooking Spoon Set"
    ],
    basePrice: 60,
    image: "photo-1556911220-e15b29be8c8f"
  },
  {
    category: "Textiles",
    names: [
      "Cotton Towel", "Cotton Bedsheet", "Pillow Cover Set",
      "Kitchen Towel Set", "Cotton Handkerchief Pack",
      "Reusable Shopping Bag", "Apron", "Cotton Socks Pack",
      "Plain T-Shirt", "Cotton Nightwear"
    ],
    basePrice: 70,
    image: "photo-1523381210434-271e8be1f52b"
  }
];

const imageParams = "auto=format&fit=crop&w=800&q=80";

async function seed() {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is missing in server/.env");
  }

  await mongoose.connect(process.env.MONGO_URI);

  let added = 0;
  let skipped = 0;

  for (let c = 0; c < categories.length; c++) {
    const group = categories[c];

    for (let i = 0; i < group.names.length; i++) {
      const name = `Demo - ${group.names[i]}`;
      const exists = await Product.exists({ name });

      if (exists) {
        skipped++;
        continue;
      }

      await Product.create({
        name,
        description: `Demo marketplace listing for ${group.names[i]}. Sample data for ShopIntel testing.`,
        imageUrl: `https://images.unsplash.com/${group.image}?${imageParams}`,
        category: group.category,
        price: group.basePrice + (i * 7) + (c * 3),
        quantity: 20 + ((i * 3) % 31),
        supplier: null,
        status: "active"
      });

      added++;
    }
  }

  console.log(`Demo products added: ${added}`);
  console.log(`Already existed/skipped: ${skipped}`);
  console.log(`Total demo products: ${await Product.countDocuments({ name: /^Demo - / })}`);

  await mongoose.disconnect();
}

seed().catch(async (error) => {
  console.error("Seed failed:", error.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});

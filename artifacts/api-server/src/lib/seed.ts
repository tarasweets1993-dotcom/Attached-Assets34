import { db, adminsTable, sweetsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { logger } from "./logger";

const ADMIN_EMAIL = "itsshabana.hamid@gmail.com";
const ADMIN_PASSWORD = "TARADMIN@786";

const INITIAL_SWEETS = [
  {
    name: "Kaju Katli",
    description: "Silky smooth diamond-shaped sweets made from finest cashews and sugar, topped with edible silver leaf. Our most beloved classic.",
    price: 650,
    category: "Dry Fruit Sweets",
    imageUrl: "https://images.unsplash.com/photo-1666411422093-db0bd2c4d27b?w=500&q=80",
    inStock: true,
    featured: true,
  },
  {
    name: "Gulab Jamun",
    description: "Soft, spongy milk-solid dumplings soaked in fragrant rose-cardamom sugar syrup. Served warm or chilled.",
    price: 280,
    category: "Milk Sweets",
    imageUrl: "https://images.unsplash.com/photo-1600891964599-f61ba0e24092?w=500&q=80",
    inStock: true,
    featured: true,
  },
  {
    name: "Motichoor Ladoo",
    description: "Delicate saffron-hued ladoos made from tiny chickpea flour pearls bound with ghee and cardamom. A festive favourite.",
    price: 320,
    category: "Ladoos",
    imageUrl: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=500&q=80",
    inStock: true,
    featured: true,
  },
  {
    name: "Besan Barfi",
    description: "Rich, dense barfi crafted from roasted gram flour, ghee, and sugar. Fragrant with cardamom and garnished with pistachios.",
    price: 380,
    category: "Barfi",
    imageUrl: "https://images.unsplash.com/photo-1666411467000-a898e96b0a90?w=500&q=80",
    inStock: true,
    featured: false,
  },
  {
    name: "Rasgulla",
    description: "Pillowy soft chhena balls cooked in light sugar syrup. Delicately flavoured with rose water. A Bengali classic.",
    price: 240,
    category: "Milk Sweets",
    imageUrl: "https://images.unsplash.com/photo-1593268906706-14699411cfed?w=500&q=80",
    inStock: true,
    featured: true,
  },
  {
    name: "Pista Barfi",
    description: "Vibrant green barfi packed with finely ground pistachios and khoya. Garnished with whole pistachios and silver varq.",
    price: 720,
    category: "Barfi",
    imageUrl: "https://images.unsplash.com/photo-1666411467016-db02b15024e9?w=500&q=80",
    inStock: true,
    featured: true,
  },
  {
    name: "Boondi Ladoo",
    description: "Classic ladoos made from crispy boondi pearls flavoured with cardamom and packed with cashews and raisins.",
    price: 260,
    category: "Ladoos",
    imageUrl: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=500&q=80",
    inStock: true,
    featured: false,
  },
  {
    name: "Chocolate Barfi",
    description: "A modern Tara Sweets original — silky milk barfi infused with premium cocoa and topped with dark chocolate drizzle.",
    price: 450,
    category: "Fusion Sweets",
    imageUrl: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=500&q=80",
    inStock: true,
    featured: true,
  },
  {
    name: "Coconut Ladoo",
    description: "Melt-in-the-mouth ladoos made from fresh grated coconut and condensed milk, rolled in desiccated coconut.",
    price: 220,
    category: "Ladoos",
    imageUrl: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=500&q=80",
    inStock: true,
    featured: false,
  },
  {
    name: "Gajar Halwa",
    description: "Slow-cooked carrot pudding with milk, ghee and khoya. Rich, warming, and best enjoyed in every season.",
    price: 300,
    category: "Halwa",
    imageUrl: "https://images.unsplash.com/photo-1666411468961-1e76d73b3754?w=500&q=80",
    inStock: true,
    featured: false,
  },
];

export async function seed(): Promise<void> {
  // Create admin if not exists
  const existing = await db.select().from(adminsTable).where(eq(adminsTable.email, ADMIN_EMAIL));
  if (existing.length === 0) {
    const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
    await db.insert(adminsTable).values({
      email: ADMIN_EMAIL,
      passwordHash,
      role: "admin",
    });
    logger.info({ email: ADMIN_EMAIL }, "Admin account created");
  }

  // Seed sweets if table is empty
  const existingSweets = await db.select().from(sweetsTable).limit(1);
  if (existingSweets.length === 0) {
    await db.insert(sweetsTable).values(INITIAL_SWEETS);
    logger.info({ count: INITIAL_SWEETS.length }, "Initial sweets seeded");
  }
}

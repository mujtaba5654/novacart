import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const slugify = (value: string) =>
  value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

async function main() {
  const adminEmail = (process.env.SEED_ADMIN_EMAIL ?? "admin@novacart.local").toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? "admin12345";
  const adminName = process.env.SEED_ADMIN_NAME ?? "NovaCart Admin";
  const seedDemoManagers = (process.env.SEED_DEMO_MANAGERS ?? "true").toLowerCase() !== "false";

  const categoryNames = ["Electronics", "Home", "Outdoors", "Fashion"];
  const categoryRecords: Record<string, { id: string; slug: string }> = {};

  for (const name of categoryNames) {
    const slug = slugify(name);
    const category = await prisma.category.upsert({
      where: { slug },
      update: { name },
      create: { name, slug },
    });
    categoryRecords[name] = { id: category.id, slug: category.slug };
  }

  const products = [
    { name: "Aurora Wireless Headphones", priceCents: 12900, category: "Electronics", featured: true, stockQuantity: 24, lowStockThreshold: 5, description: "Comfortable over-ear headphones with clear sound and all-day battery life.", imageUrl: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80" },
    { name: "Nova Smart Watch", priceCents: 19900, category: "Electronics", featured: true, stockQuantity: 18, lowStockThreshold: 5, description: "A lightweight smart watch for fitness tracking, notifications, and daily routines.", imageUrl: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80" },
    { name: "Terra Ceramic Mug", priceCents: 1800, category: "Home", featured: false, stockQuantity: 42, lowStockThreshold: 5, description: "A simple ceramic mug with a comfortable handle for everyday drinks.", imageUrl: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=800&q=80" },
    { name: "Harbor Throw Blanket", priceCents: 4500, category: "Home", featured: true, stockQuantity: 12, lowStockThreshold: 5, description: "Soft, breathable throw blanket for couches, beds, and cool evenings.", imageUrl: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=800&q=80" },
    { name: "Trailhead Daypack", priceCents: 7900, category: "Outdoors", featured: true, stockQuantity: 16, lowStockThreshold: 5, description: "Compact daypack with room for water, layers, and trail essentials.", imageUrl: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80" },
    { name: "Summit Water Bottle", priceCents: 2500, category: "Outdoors", featured: false, stockQuantity: 4, lowStockThreshold: 5, description: "Reusable insulated bottle that keeps drinks cold or warm for hours.", imageUrl: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=80" },
    { name: "Everyday Canvas Tote", priceCents: 3200, category: "Fashion", featured: false, stockQuantity: 30, lowStockThreshold: 5, description: "Sturdy canvas tote with an inner pocket for daily errands.", imageUrl: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=80" },
    { name: "Ridge Knit Beanie", priceCents: 2200, category: "Fashion", featured: false, stockQuantity: 21, lowStockThreshold: 5, description: "Warm knit beanie with a comfortable ribbed fit.", imageUrl: "https://images.unsplash.com/photo-1576871337622-98d48d1cf531?auto=format&fit=crop&w=800&q=80" },
  ];

  for (const product of products) {
    const slug = slugify(product.name);
    await prisma.product.upsert({
      where: { slug },
      update: {
        name: product.name,
        description: product.description,
        priceCents: product.priceCents,
        imageUrl: product.imageUrl,
        categoryId: categoryRecords[product.category].id,
        isFeatured: product.featured,
        isAvailable: true,
        stockQuantity: product.stockQuantity,
        lowStockThreshold: product.lowStockThreshold,
      },
      create: {
        name: product.name,
        slug,
        description: product.description,
        priceCents: product.priceCents,
        imageUrl: product.imageUrl,
        categoryId: categoryRecords[product.category].id,
        isFeatured: product.featured,
        isAvailable: true,
        stockQuantity: product.stockQuantity,
        lowStockThreshold: product.lowStockThreshold,
      },
    });
  }

  const passwordHash = await bcrypt.hash(adminPassword, 10);
  await prisma.user.upsert({
    where: { email: adminEmail },
    update: { name: adminName, passwordHash, role: "SUPER_ADMIN", isActive: true },
    create: { name: adminName, email: adminEmail, passwordHash, role: "SUPER_ADMIN", isActive: true },
  });

  if (seedDemoManagers) {
    const demoManagers = [
      { email: "product-manager@novacart.local", name: "NovaCart Product Manager", role: "PRODUCT_MANAGER" },
      { email: "order-manager@novacart.local", name: "NovaCart Order Manager", role: "ORDER_MANAGER" },
      { email: "inventory-manager@novacart.local", name: "NovaCart Inventory Manager", role: "INVENTORY_MANAGER" },
    ];
    for (const manager of demoManagers) {
      await prisma.user.upsert({
        where: { email: manager.email },
        update: { name: manager.name, passwordHash, role: manager.role, isActive: true },
        create: { name: manager.name, email: manager.email, passwordHash, role: manager.role, isActive: true },
      });
    }
  }

  console.log("Seed complete: categories, products with stock, and admin accounts ready.");
}

void main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

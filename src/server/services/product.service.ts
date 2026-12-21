import { findCategories, findProductBySlug, findProducts, type ProductQuery } from "../repositories/product.repository";

export async function listProducts(query: ProductQuery = {}) {
  return findProducts(query);
}

export async function getFeaturedProducts(limit = 4) {
  return (await findProducts({ featured: true, limit })).items;
}

export async function getProductBySlug(slug: string) {
  return findProductBySlug(slug);
}

export async function getCategories() {
  return findCategories();
}

import { db } from "@/lib/db"

export async function getAllCategories() {
  return db.techCategory.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      components: {
        where: { isActive: true },
        orderBy: { name: "asc" },
      },
    },
  })
}

export async function getCategoryBySlug(slug: string) {
  return db.techCategory.findUnique({
    where: { slug },
    include: {
      components: {
        where: { isActive: true },
        orderBy: { name: "asc" },
      },
    },
  })
}

export async function getComponentsByCategory(categoryId: string) {
  return db.techComponent.findMany({
    where: { categoryId, isActive: true },
    orderBy: { name: "asc" },
  })
}

export async function getRecommendedComponents() {
  return db.techComponent.findMany({
    where: { isRecommended: true, isActive: true },
    include: { category: true },
    orderBy: { name: "asc" },
  })
}

export async function getAllComponents() {
  return db.techComponent.findMany({
    where: { isActive: true },
    include: { category: true },
    orderBy: [{ category: { sortOrder: "asc" } }, { name: "asc" }],
  })
}

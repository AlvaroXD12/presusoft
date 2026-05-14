import { db } from "@/lib/db"

export async function getAllTemplates() {
  return db.template.findMany({
    where: { isActive: true },
    orderBy: { useCount: "desc" },
  })
}

export async function getTemplateBySlug(slug: string) {
  return db.template.findUnique({
    where: { slug },
  })
}

export async function getTemplateById(id: string) {
  return db.template.findUnique({
    where: { id },
  })
}

export async function incrementTemplateUseCount(id: string) {
  return db.template.update({
    where: { id },
    data: { useCount: { increment: 1 } },
  })
}

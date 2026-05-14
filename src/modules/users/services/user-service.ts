import { db } from "@/lib/db"
import bcrypt from "bcryptjs"

export async function createUser(data: {
  name: string
  email: string
  password: string
}) {
  const passwordHash = await bcrypt.hash(data.password, 12)
  
  return db.user.create({
    data: {
      name: data.name,
      email: data.email,
      passwordHash,
    },
  })
}

export async function getUserByEmail(email: string) {
  return db.user.findUnique({
    where: { email },
  })
}

export async function getUserById(id: string) {
  return db.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      createdAt: true,
      updatedAt: true,
    },
  })
}

export async function updateUser(id: string, data: {
  name?: string
  image?: string
}) {
  return db.user.update({
    where: { id },
    data,
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      createdAt: true,
      updatedAt: true,
    },
  })
}

export async function updateUserPassword(id: string, newPassword: string) {
  const passwordHash = await bcrypt.hash(newPassword, 12)
  
  return db.user.update({
    where: { id },
    data: { passwordHash },
  })
}

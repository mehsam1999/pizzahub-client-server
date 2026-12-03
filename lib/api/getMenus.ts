
"use server"

import type { MenuItem } from "@/lib/types/menu"
import { authFetch } from "../core/server"

const BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000"

// Get all approved menus
export const getMenus = async (query = ""): Promise<MenuItem[]> => {
  const api = `${BASE_URL}/menus?${query}`

  const res = await fetch(api, {
    cache: "no-store",
  })

  if (!res.ok) {
    throw new Error("Failed to fetch menus")
  }

  return res.json()
}

// Get menu by ID - Authenticated users only
export const getMenusById = async (menuId: string): Promise<MenuItem> => {
  const res = await authFetch(`${BASE_URL}/menus/${menuId}`)

  if (!res.ok) {
    const data = await res.json().catch(() => ({}))

    throw new Error(data.message || "Failed to fetch menu details")
  }

  return res.json()
}

// Get authenticated vendor menu count
export const getVendorMenuCount = async (): Promise<number> => {
  const res = await authFetch(`${BASE_URL}/menus/my-menus/count`)

  if (!res.ok) {
    const data = await res.json()
    throw new Error(data.message || "Failed to fetch vendor menu count")
  }

  const data: { count: number } = await res.json()

  return data.count
}

// Get authenticated vendor's menus
export const getMyMenus = async (): Promise<MenuItem[]> => {
  const res = await authFetch(`${BASE_URL}/menus/my-menus`)

  const data = await res.json()

  if (!res.ok) {
    console.log("My Menus API Error:", res.status, data)
    throw new Error(data.message || "Failed to fetch your menus")
  }

  return data
}

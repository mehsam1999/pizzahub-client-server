
"use server"

import { revalidatePath } from "next/cache"
import { headers } from "next/headers"
import { auth } from "@/lib/auth"

const BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000"

export type OrderStatus =
  | "Pending"
  | "Accepted"
  | "Rejected"
  | "Cancelled"

export type OrderForm = {
  userId: string
  email: string
  customerName: string
  menuId: string
  itemName: string
  imageUrl: string
  itemCategory: string
  vendorId: string
  vendorName: string
  deliveryDate: string
  deliveryAddress: string
  message?: string
  status: OrderStatus
  createdAt: string
}

export type Order = OrderForm & {
  _id: string
}

// Get JWT Token
const getAuthToken = async () => {
  const jwtToken = await auth.api.getToken({
    headers: await headers(),
  })

  if (!jwtToken?.token) {
    throw new Error("Unauthorized: JWT token not found")
  }

  return jwtToken.token
}

// Customer places an order
export const proccedItemOrder = async (data: OrderForm) => {
  const session = await auth.api.getSession({
    headers: await headers(),
  })

  if (!session?.user || session.user.role !== "customer") {
    throw new Error("Only customers can place orders.")
  }

  if (data.userId !== session.user.id) {
    throw new Error("You can only place orders for your own account.")
  }

  const token = await getAuthToken()

  const res = await fetch(`${BASE_URL}/orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  })

  const result = await res.json()

  if (!res.ok) {
    throw new Error(result.message || "Failed to place order")
  }

  return result
}

// Get customer orders
export const getCustomerOrders = async (
  userId: string
): Promise<Order[]> => {
  const session = await auth.api.getSession({
    headers: await headers(),
  })

  if (!session?.user || session.user.role !== "customer") {
    throw new Error("Only customers can view their orders.")
  }

  if (userId !== session.user.id) {
    throw new Error("You can only view your own orders.")
  }

  const token = await getAuthToken()

  const res = await fetch(`${BASE_URL}/orders`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  })

  if (!res.ok) {
    const result = await res.json()
    throw new Error(result.message || "Failed to fetch customer orders")
  }

  return res.json()
}

// Cancel customer order
export const cancelCustomerOrder = async (
  orderId: string,
  userId: string
) => {
  const session = await auth.api.getSession({
    headers: await headers(),
  })

  if (!session?.user || session.user.role !== "customer") {
    throw new Error("Only customers can cancel orders.")
  }

  if (userId !== session.user.id) {
    throw new Error("You can only cancel your own orders.")
  }

  const token = await getAuthToken()

  const res = await fetch(`${BASE_URL}/orders/${orderId}/cancel`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  const result = await res.json()

  if (!res.ok) {
    throw new Error(result.message || "Failed to cancel order")
  }

  return result
}

// Get orders belonging to the logged-in vendor
export const getVendorOrders = async (): Promise<Order[]> => {
  const session = await auth.api.getSession({
    headers: await headers(),
  })

  if (!session?.user || session.user.role !== "vendor") {
    throw new Error("Only vendors can view customer orders")
  }

  const token = await getAuthToken()

  const res = await fetch(
    `${BASE_URL}/orders/vendor/${encodeURIComponent(session.user.id)}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    }
  )

  const result = await res.json()

  if (!res.ok) {
    throw new Error(result.message || "Failed to fetch vendor orders")
  }

  return result
}

// Vendor accepts or rejects a pending order
export const updateVendorOrderStatus = async (
  orderId: string,
  status: "Accepted" | "Rejected"
) => {
  const session = await auth.api.getSession({
    headers: await headers(),
  })

  if (!session?.user || session.user.role !== "vendor") {
    throw new Error("Only vendors can update customer orders")
  }

  const token = await getAuthToken()

  const res = await fetch(
    `${BASE_URL}/orders/${orderId}/vendor-status`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        status,
      }),
    }
  )

  const result = await res.json()

  if (!res.ok) {
    throw new Error(result.message || "Unable to update order")
  }

  revalidatePath("/dashboard/vendor/customer-orders")

  return result
}


"use server"

import { headers } from "next/headers"
import { auth } from "@/lib/auth"

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000"

// Verify checkout payment
export const verifyCheckoutPayment = async (sessionId: string) => {
  if (!sessionId) {
    throw new Error("Checkout session ID is required")
  }

  const requestHeaders = await headers()

  const userSession = await auth.api.getSession({
    headers: requestHeaders,
  })

  if (!userSession?.user || userSession.user.role !== "vendor") {
    throw new Error("Only vendors can verify their payment")
  }

  const jwtToken = await auth.api.getToken({
    headers: requestHeaders,
  })

  if (!jwtToken?.token) {
    throw new Error("JWT token not found")
  }

  const response = await fetch(`${BASE_URL}/payments/checkout-verify`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${jwtToken.token}`,
    },
    body: JSON.stringify({
      sessionId,
      userId: userSession.user.id,
    }),
    cache: "no-store",
  })

  const result = await response.json()

  if (!response.ok) {
    throw new Error(
      result.message || result.error || "Payment verification failed"
    )
  }

  return result
}

// Check subscription status
export const getSubscriptionStatus = async () => {
  const requestHeaders = await headers()

  const userSession = await auth.api.getSession({
    headers: requestHeaders,
  })

  if (!userSession?.user) {
    throw new Error("Please login to check subscription")
  }

  const jwtToken = await auth.api.getToken({
    headers: requestHeaders,
  })

  if (!jwtToken?.token) {
    throw new Error("JWT token not found")
  }

  const response = await fetch(`${BASE_URL}/users/subscription/status`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${jwtToken.token}`,
    },
    cache: "no-store",
  })

  const result = await response.json()

  if (!response.ok) {
    throw new Error(result.message || "Failed to check subscription")
  }

  return result
}

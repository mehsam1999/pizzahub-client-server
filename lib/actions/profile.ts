"use server"

import { authFetch } from "@/lib/core/server"

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000"

export type UserProfile = {
  name: string
  email: string
  image?: string
  role: "customer" | "vendor"
}

type ProfileResponse = {
  success?: boolean
  message?: string
  profile?: UserProfile
}

// Get logged-in user's profile
export const getMyProfile = async (): Promise<UserProfile> => {
  const res = await authFetch(`${BASE_URL}/users/profile`)

  const data = await res.json()

  if (!res.ok) {
    throw new Error(data.message || "Failed to fetch profile")
  }

  return data as UserProfile
}

// Update logged-in user's profile
export const updateMyProfile = async (profile: {
  name: string
  image: string
}): Promise<ProfileResponse> => {
  const res = await authFetch(`${BASE_URL}/users/profile`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(profile),
  })

  const data = await res.json()

  if (!res.ok) {
    throw new Error(data.message || "Failed to update profile")
  }

  return data as ProfileResponse
}

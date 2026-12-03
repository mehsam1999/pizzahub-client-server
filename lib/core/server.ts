import { auth } from "@/lib/auth"
import { headers } from "next/headers"
import { redirect } from "next/navigation"

export const getSession = async () => {
  "use server"

  const session = await auth.api.getSession({
    headers: await headers(),
  })

  return session
}

export const getToken = async () => {
  const jwtToken = await auth.api.getToken({
    headers: await headers(),
  })

  if (!jwtToken?.token) {
    redirect("/unauthorized")
  }

  console.log("JWT Token:", jwtToken?.token)

  return jwtToken?.token
}

export const authFetch = async (api: string, options: RequestInit = {}) => {
  const token = await getToken()

  const res = await fetch(api, {
    ...options,
    headers: {
      ...options.headers,
      authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  })

  return res
}

export const requireRole = async (role: string) => {
  const session = await getSession()

  if (!session || session?.user.role !== role) {
    redirect("/unauthorized")
  }

  return session
}

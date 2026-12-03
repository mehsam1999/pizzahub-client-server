import { notFound, redirect } from "next/navigation"

import { getMenusById } from "@/lib/api/getMenus"
import { MenuDetailsView } from "@/app/components/MenuDetailsView"
import { getSession } from "@/lib/core/server"

const MenuDetailsPage = async ({
  params,
}: {
  params: Promise<{ id: string }>
}) => {
  const { id } = await params

  // Check user session
  const session = await getSession()

  // Redirect unauthenticated users to Sign In
  if (!session) {
    redirect(`/sign-in?redirectTo=${encodeURIComponent(`/browse-menus/${id}`)}`)
  }

  // Fetch menu details using authenticated JWT
  const menu = await getMenusById(id)

  if (!menu) {
    notFound()
  }

  return <MenuDetailsView menu={menu} />
}

export default MenuDetailsPage

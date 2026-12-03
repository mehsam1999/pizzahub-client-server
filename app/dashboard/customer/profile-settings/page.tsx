
import { redirect } from "next/navigation"

import { getSession } from "@/lib/core/server"
import { getMyProfile } from "@/lib/actions/profile"
import ProfileSettingsForm from "@/app/components/ProfileSettingsForm"

const CustomerProfileSettingsPage = async () => {
  const session = await getSession()

  if (!session) {
    redirect("/sign-in?redirectTo=/dashboard/customer/profile-settings")
  }

  if (session.user.role !== "customer") {
    redirect("/unauthorized")
  }

  const profile = await getMyProfile()

  return <ProfileSettingsForm profile={profile} />
}

export default CustomerProfileSettingsPage

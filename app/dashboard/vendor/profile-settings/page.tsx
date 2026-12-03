
import { redirect } from "next/navigation"

import { getSession } from "@/lib/core/server"
import { getMyProfile } from "@/lib/actions/profile"
import ProfileSettingsForm from "@/app/components/ProfileSettingsForm"

const VendorProfileSettingsPage = async () => {
  const session = await getSession()

  if (!session) {
    redirect("/sign-in?redirectTo=/dashboard/vendor/profile-settings")
  }

  if (session.user.role !== "vendor") {
    redirect("/unauthorized")
  }

  const profile = await getMyProfile()

  return <ProfileSettingsForm profile={profile} />
}

export default VendorProfileSettingsPage

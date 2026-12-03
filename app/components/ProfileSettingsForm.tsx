"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { UserRound, Mail, Save, RotateCcw, ShieldCheck } from "lucide-react"

import type { UserProfile } from "@/lib/actions/profile"
import { updateMyProfile } from "@/lib/actions/profile"
import { useSession } from "@/lib/auth-client"
import ProfileImageUpload from "@/components/shared/ProfileImageUpload"
import { toast } from "@/components/ui/toast"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

type ProfileSettingsFormProps = {
  profile: UserProfile
}

export default function ProfileSettingsForm({
  profile,
}: ProfileSettingsFormProps) {
  const router = useRouter()
  const { refetch } = useSession()

  const [originalProfile, setOriginalProfile] = useState<UserProfile>(profile)

  const [name, setName] = useState(profile.name || "")
  const [image, setImage] = useState(profile.image || "")

  const [isUploading, setIsUploading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  // Check whether any profile information has changed
  const isDirty =
    name.trim() !== (originalProfile.name || "") ||
    image !== (originalProfile.image || "")

  // Disable buttons when there are no changes or an operation is in progress
  const isDisabled = !isDirty || isSaving || isUploading

  // Discard unsaved changes
  const handleDiscard = () => {
    setName(originalProfile.name || "")
    setImage(originalProfile.image || "")

    toast.add({
      title: "Changes discarded",
      description: "Your unsaved changes have been discarded.",
      type: "info",
    })
  }

  // Save profile changes
  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!name.trim()) {
      toast.add({
        title: "Name required",
        description: "Please enter your full name.",
        type: "error",
      })
      return
    }

    if (isUploading) {
      toast.add({
        title: "Image uploading",
        description: "Please wait until your profile image finishes uploading.",
        type: "error",
      })
      return
    }

    if (!isDirty) return

    try {
      setIsSaving(true)

      const result = await updateMyProfile({
        name: name.trim(),
        image,
      })

      if (result.success && result.profile) {
        const updatedProfile = result.profile

        // Update local form state
        setOriginalProfile(updatedProfile)
        setName(updatedProfile.name || "")
        setImage(updatedProfile.image || "")

        // Update Navbar immediately
        window.dispatchEvent(
          new CustomEvent("pizzahub:profile-updated", {
            detail: {
              name: updatedProfile.name,
              image: updatedProfile.image || "",
            },
          })
        )

        // Refresh Better Auth session and server components
        await refetch()
        router.refresh()

        toast.add({
          title: "Profile updated",
          description: "Your profile changes have been saved successfully.",
          type: "success",
        })
      } else {
        toast.add({
          title: "Update failed",
          description: result.message || "Unable to update your profile.",
          type: "error",
        })
      }
    } catch (error) {
      console.error("Profile update error:", error)

      toast.add({
        title: "Update failed",
        description:
          error instanceof Error
            ? error.message
            : "Something went wrong. Please try again.",
        type: "error",
      })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#fffaf4] px-4 py-8 text-[#421d0d] sm:px-6 sm:py-12">
      <div className="mx-auto max-w-5xl">
        {/* Page Heading */}
        <div className="mb-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f8ead8] px-3 py-1 text-[10px] font-semibold tracking-wide text-[#806000]">
            <ShieldCheck className="size-3" />
            Account & Profile Preferences
          </span>

          <h1 className="mt-3 font-serif text-3xl font-bold tracking-tight sm:text-4xl">
            Profile Settings
          </h1>

          <p className="mt-2 max-w-xl text-xs leading-relaxed text-[#78675d] sm:text-sm">
            Manage your personal information and profile photo across the
            PizzaHub network.
          </p>
        </div>

        <form onSubmit={handleSave} className="max-w-2xl space-y-6">
          {/* Personal Information */}
          <section className="overflow-hidden rounded-2xl border-t-[3px] border-t-[#c99a3f] bg-white p-5 shadow-sm sm:p-8">
            <div className="mb-7">
              <h2 className="font-serif text-xl font-bold">
                Personal Information
              </h2>

              <p className="mt-1 text-xs text-[#78675d]">
                Your registered account information
              </p>
            </div>

            {/* Profile Image */}
            <div className="mb-6 rounded-xl bg-[#fff1e4] p-3 sm:p-4">
              <ProfileImageUpload
                value={image}
                onChange={setImage}
                onUploadingChange={setIsUploading}
              />
            </div>

            {/* Full Name */}
            <div className="mb-5 space-y-2">
              <Label
                htmlFor="profile-name"
                className="text-xs font-semibold text-[#421d0d]"
              >
                Full Name
              </Label>

              <div className="relative">
                <UserRound className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#806000]" />

                <Input
                  id="profile-name"
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Enter your full name"
                  maxLength={80}
                  required
                  className="h-11 rounded-lg border-[#ead9cc] bg-[#fff5eb] pl-10 text-sm text-[#421d0d] focus-visible:border-[#c99a3f] focus-visible:ring-[#f6c445]/30"
                />
              </div>
            </div>

            {/* Email */}
            <div className="space-y-2">
              <Label
                htmlFor="profile-email"
                className="text-xs font-semibold text-[#421d0d]"
              >
                Email Address
              </Label>

              <div className="relative">
                <Mail className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#806000]" />

                <Input
                  id="profile-email"
                  type="email"
                  value={profile.email}
                  readOnly
                  disabled
                  className="h-11 rounded-lg border-[#ead9cc] bg-[#fff5eb] pl-10 text-sm text-[#78675d] opacity-100"
                />
              </div>

              <p className="text-[10px] text-[#a8907c]">
                Your registered email address cannot be changed here.
              </p>
            </div>
          </section>

          {/* Account Information */}
          <section className="rounded-2xl bg-white p-5 shadow-sm sm:p-8">
            <h2 className="font-serif text-xl font-bold">
              Account Information
            </h2>

            <p className="mt-1 text-xs text-[#78675d]">
              Your PizzaHub account details
            </p>

            <div className="mt-5 flex items-center justify-between rounded-xl bg-[#fff1e4] p-4">
              <div>
                <p className="text-[10px] font-medium tracking-wide text-[#806000] uppercase">
                  Account Type
                </p>

                <p className="mt-1 text-sm font-bold capitalize">
                  {profile.role}
                </p>
              </div>

              <span className="rounded-full bg-white px-3 py-1.5 text-[10px] font-semibold text-[#806000] capitalize">
                {profile.role}
              </span>
            </div>
          </section>

          {/* Action Buttons */}
          <div className="flex flex-col-reverse justify-end gap-3 pb-8 sm:flex-row">
            <Button
              type="button"
              variant="outline"
              onClick={handleDiscard}
              disabled={isDisabled}
              className="h-11 rounded-lg border-[#ead9cc] bg-[#fff1e4] px-5 text-xs font-semibold text-[#421d0d] hover:bg-[#f8e5d3] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RotateCcw className="mr-2 size-4" />
              Discard Changes
            </Button>

            <Button
              type="submit"
              disabled={isDisabled}
              className="h-11 rounded-lg bg-[#ffcc42] px-6 text-xs font-bold text-[#421d0d] hover:bg-[#f4bb28] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Save className="mr-2 size-4" />

              {isUploading
                ? "Uploading Image..."
                : isSaving
                  ? "Saving Changes..."
                  : "Save Profile Changes"}
            </Button>
          </div>
        </form>
      </div>
    </main>
  )
}

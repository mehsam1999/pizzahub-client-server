"use client"

import { useRef, useState } from "react"
import { ImagePlus, Loader2, User, X } from "lucide-react"

import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"

type ProfileImageUploadProps = {
  value: string
  onChange: (imageUrl: string) => void
  onUploadingChange: (uploading: boolean) => void
}

export default function ProfileImageUpload({
  value,
  onChange,
  onUploadingChange,
}: ProfileImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0]

    if (!file) return

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.")
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5MB.")
      return
    }

    const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY

    if (!apiKey) {
      setError("ImgBB API key is not configured.")
      return
    }

    setError(null)
    setIsUploading(true)
    onUploadingChange(true)

    const localPreview = URL.createObjectURL(file)
    setPreview(localPreview)

    try {
      const formData = new FormData()
      formData.append("image", file)

      const apiUrl = `https://api.imgbb.com/1/upload?key=${apiKey}`

      const response = await fetch(apiUrl, {
        method: "POST",
        body: formData,
      })

      const responseText = await response.text()

      let result

      try {
        result = JSON.parse(responseText)
      } catch {
        console.error("ImgBB non-JSON response:", responseText)
        throw new Error("ImgBB returned an invalid response.")
      }

      if (!response.ok || !result.success || !result.data?.url) {
        console.error("ImgBB upload failed:", result)

        throw new Error(
          result.error?.message || "Failed to upload profile image."
        )
      }

      onChange(result.data.url)
      setPreview(result.data.url)
    } catch (err) {
      console.error("Profile image upload error:", err)

      setPreview(null)
      onChange("")

      setError(
        err instanceof Error
          ? err.message
          : "Unable to upload image. Please try again."
      )
    } finally {
      setIsUploading(false)
      onUploadingChange(false)

      if (inputRef.current) {
        inputRef.current.value = ""
      }
    }
  }

  const handleRemoveImage = () => {
    setPreview(null)
    onChange("")
    setError(null)

    if (inputRef.current) {
      inputRef.current.value = ""
    }
  }

  return (
    <div className="space-y-2">
      <Label htmlFor="profile-image" className="text-[#3d2010]">
        Profile image <span className="text-[#a8907c]">(Optional)</span>
      </Label>

      <div className="flex items-center gap-4 rounded-xl border border-[#e2d2bf] bg-[#fdfaf6] p-3">
        <div className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#e2d2bf] bg-[#f5ecdf]">
          {preview || value ? (
            <img
              src={preview || value}
              alt="Profile preview"
              className="size-full object-cover"
            />
          ) : (
            <User className="size-7 text-[#a2743a]" />
          )}

          {isUploading && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/40">
              <Loader2 className="size-5 animate-spin text-white" />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <input
            ref={inputRef}
            id="profile-image"
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            disabled={isUploading}
            className="hidden"
          />

          <Button
            type="button"
            variant="outline"
            disabled={isUploading}
            onClick={() => inputRef.current?.click()}
            className="h-9 rounded-full border-[#e2d2bf] bg-white text-xs text-[#3d2010] hover:bg-[#f5ecdf]"
          >
            {isUploading ? (
              <>
                <Loader2 className="mr-2 size-4 animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <ImagePlus className="mr-2 size-4" />
                Upload image
              </>
            )}
          </Button>

          <p className="mt-1.5 text-[11px] text-[#a8907c]">
            JPG, PNG or WEBP · Maximum 5MB
          </p>
        </div>

        {(preview || value) && !isUploading && (
          <button
            type="button"
            onClick={handleRemoveImage}
            aria-label="Remove profile image"
            className="flex size-8 shrink-0 items-center justify-center rounded-full text-[#a2743a] transition-colors hover:bg-[#f5ecdf]"
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      {error && (
        <p role="alert" className="text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  )
}

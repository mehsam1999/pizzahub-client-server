"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  Menu,
  X,
  ChevronDown,
  LayoutDashboard,
  UserRound,
  LogOut,
} from "lucide-react"

import { cn } from "@/lib/utils"
import Image from "next/image"
import { authClient, useSession } from "@/lib/auth-client"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false)

  const { data: session, refetch } = useSession()
  const pathname = usePathname()
  const router = useRouter()

  const user = session?.user

  const userRole = (user as typeof user & { role?: string })?.role || "customer"

  // Store profile updates received from Profile Settings
  const [updatedProfile, setUpdatedProfile] = useState<{
    name: string
    image: string
  } | null>(null)

  // Use updated profile data first, otherwise use session data
  const profileName = updatedProfile?.name ?? user?.name ?? ""
  const profileImage = updatedProfile?.image ?? user?.image ?? ""

  // Listen for profile updates from Profile Settings
  useEffect(() => {
    const handleProfileUpdate = (event: Event) => {
      const customEvent = event as CustomEvent<{
        name: string
        image: string
      }>

      setUpdatedProfile({
        name: customEvent.detail.name,
        image: customEvent.detail.image,
      })
    }

    window.addEventListener("pizzahub:profile-updated", handleProfileUpdate)

    return () => {
      window.removeEventListener(
        "pizzahub:profile-updated",
        handleProfileUpdate
      )
    }
  }, [])

  const dashboardHref = `/dashboard/${userRole}`

  const profileSettingsHref =
    userRole === "customer" || userRole === "vendor"
      ? `/dashboard/${userRole}/profile-settings`
      : "/unauthorized"

  const links = [
    { label: "Home", href: "/" },
    { label: "Browse Menu", href: "/browse-menus" },
    ...(user ? [{ label: "Dashboard", href: dashboardHref }] : []),
  ]

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href)

  // Sign out
  const handleSignOut = async () => {
    const { error } = await authClient.signOut()

    if (!error) {
      setUpdatedProfile(null)
      await refetch()
      setIsOpen(false)
      router.replace("/")
    }
  }

  // User Dropdown
  const userDropdown = (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex items-center gap-2 rounded-full p-1.5 transition-colors hover:bg-[#2f1a0d]/6 focus-visible:ring-2 focus-visible:ring-[#f6c445]/50 focus-visible:outline-none">
        <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#f6e5d2] font-semibold text-[#421d0d]">
          {profileImage ? (
            <img
              src={profileImage}
              alt={`${profileName || "User"} profile`}
              className="size-full object-cover"
            />
          ) : (
            profileName?.charAt(0).toUpperCase() || "U"
          )}
        </span>

        <span className="max-w-28 truncate text-sm font-semibold text-[#2a1509]">
          {profileName}
        </span>

        <ChevronDown className="size-4 text-[#3a2416]" />
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        className="w-72 rounded-2xl border-[#e2d2bf] bg-[#fcf8ee] p-2 shadow-xl"
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel className="px-3 py-3 font-normal">
            <p className="text-base font-bold text-[#2a1509]">{profileName}</p>

            <p className="mt-1 truncate text-sm text-[#8a7565]">
              {user?.email} · {userRole}
            </p>
          </DropdownMenuLabel>

          <DropdownMenuSeparator className="bg-[#e2d2bf]" />

          <DropdownMenuItem>
            <Link
              href={dashboardHref}
              className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2"
            >
              <LayoutDashboard className="size-4" />
              Dashboard
            </Link>
          </DropdownMenuItem>

          <DropdownMenuItem>
            <Link
              href={profileSettingsHref}
              className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2"
            >
              <UserRound className="size-4" />
              Profile settings
            </Link>
          </DropdownMenuItem>

          <DropdownMenuSeparator className="bg-[#e2d2bf]" />

          <DropdownMenuItem
            onClick={handleSignOut}
            className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-red-600 focus:bg-red-50 focus:text-red-600"
          >
            <LogOut className="size-4" />
            Sign out
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )

  return (
    <header className="sticky top-0 z-50 border-b border-[#2f1a0d]/10 bg-[#fcf8ee]/95 backdrop-blur-md">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:h-20 lg:px-10"
      >
        <Link
          href="/"
          onClick={() => setIsOpen(false)}
          className="flex items-center gap-2 text-[1.35rem] leading-none font-extrabold tracking-[-0.03em] text-[#2a1509] transition-opacity hover:opacity-80 md:text-2xl"
        >
          <Image
            src="/logo.png"
            alt="PizzaHub Logo"
            width={40}
            height={40}
            priority
            className="h-16 w-16 object-contain"
          />
          Pizzahub
        </Link>

        {/* Desktop links */}
        <div className="hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive(link.href) ? "page" : undefined}
              className={cn(
                "rounded-full px-5 py-2.5 text-sm font-semibold transition-colors",
                isActive(link.href)
                  ? "bg-[#421d0d] text-[#fdf6e3] shadow-sm"
                  : "text-[#3a2416] hover:bg-[#2f1a0d]/6 hover:text-[#2a1509]"
              )}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Desktop auth actions */}
        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            userDropdown
          ) : (
            <>
              <Link
                href="/sign-in"
                aria-current={pathname === "/sign-in" ? "page" : undefined}
                className={cn(
                  "rounded-full px-4 py-2.5 text-sm font-semibold transition-colors",
                  pathname === "/sign-in"
                    ? "bg-[#f6c445] text-[#2a1509]"
                    : "text-[#3a2416] hover:bg-[#2f1a0d]/6 hover:text-[#2a1509]"
                )}
              >
                Sign In
              </Link>

              <Link
                href="/sign-up"
                aria-current={pathname === "/sign-up" ? "page" : undefined}
                className={cn(
                  "rounded-full px-5 py-2.5 text-sm font-semibold transition-colors",
                  pathname === "/sign-up"
                    ? "bg-[#f6c445] text-[#2a1509]"
                    : "text-[#3a2416] hover:bg-[#2f1a0d]/6 hover:text-[#2a1509]"
                )}
              >
                Sign Up
              </Link>
            </>
          )}
        </div>

        {/* Mobile toggle */}
        <button
          type="button"
          onClick={() => setIsOpen((open) => !open)}
          aria-expanded={isOpen}
          aria-controls="mobile-menu"
          aria-label={isOpen ? "Close menu" : "Open menu"}
          className="-mr-1 inline-flex size-10 items-center justify-center rounded-full text-[#2a1509] transition-colors hover:bg-[#2f1a0d]/6 focus-visible:ring-3 focus-visible:ring-[#f6c445]/50 focus-visible:outline-none md:hidden"
        >
          {isOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </nav>

      {/* Mobile menu */}
      <div
        id="mobile-menu"
        inert={!isOpen}
        className={cn(
          "overflow-hidden border-t border-[#2f1a0d]/10 bg-[#fcf8ee] transition-[max-height,opacity] duration-300 ease-out md:hidden",
          isOpen ? "max-h-96 opacity-100" : "max-h-0 border-t-0 opacity-0"
        )}
      >
        <div className="mx-auto max-w-7xl space-y-1 px-4 pt-3 pb-5 sm:px-6">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setIsOpen(false)}
              aria-current={isActive(link.href) ? "page" : undefined}
              className={cn(
                "block rounded-xl px-4 py-3 text-sm font-semibold transition-colors",
                isActive(link.href)
                  ? "bg-[#421d0d] text-[#fdf6e3]"
                  : "text-[#3a2416] hover:bg-[#2f1a0d]/6"
              )}
            >
              {link.label}
            </Link>
          ))}

          <div className="mt-3 flex items-center gap-2 border-t border-[#2f1a0d]/10 pt-4">
            {user ? (
              <div className="flex w-full items-center">{userDropdown}</div>
            ) : (
              <>
                <Link
                  href="/sign-in"
                  onClick={() => setIsOpen(false)}
                  aria-current={pathname === "/sign-in" ? "page" : undefined}
                  className={cn(
                    "flex-1 rounded-full border px-4 py-2.5 text-center text-sm font-semibold transition-colors",
                    pathname === "/sign-in"
                      ? "border-[#f6c445] bg-[#f6c445] text-[#2a1509]"
                      : "border-[#2f1a0d]/15 text-[#3a2416] hover:bg-[#2f1a0d]/6"
                  )}
                >
                  Sign In
                </Link>

                <Link
                  href="/sign-up"
                  onClick={() => setIsOpen(false)}
                  aria-current={pathname === "/sign-up" ? "page" : undefined}
                  className={cn(
                    "flex-1 rounded-full px-4 py-2.5 text-center text-sm font-semibold transition-colors",
                    pathname === "/sign-up"
                      ? "bg-[#f6c445] text-[#2a1509]"
                      : "text-[#3a2416] hover:bg-[#2f1a0d]/6"
                  )}
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}

export default Navbar

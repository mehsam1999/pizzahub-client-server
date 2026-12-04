"use client"

import { Suspense, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { Check, Eye, EyeOff } from "lucide-react"

import { cn } from "@/lib/utils"
import { authClient } from "@/lib/auth-client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const tabs = [
  { label: "Sign In", href: "/sign-in" },
  { label: "Sign Up", href: "/sign-up" },
] as const

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className}>
      <path
        fill="#4285F4"
        d="M23.52 12.27c0-.85-.08-1.67-.22-2.45H12v4.63h6.45a5.52 5.52 0 0 1-2.39 3.62v3.01h3.87c2.26-2.09 3.59-5.17 3.59-8.81Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.96-1.08 7.94-2.92l-3.87-3.01c-1.08.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.28v3.11A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.26a7.2 7.2 0 0 1 0-4.52V6.63H1.28a12 12 0 0 0 0 10.74l3.99-3.11Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.77c1.76 0 3.34.61 4.58 1.8l3.43-3.43C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.63l3.99 3.11C6.22 6.89 8.87 4.77 12 4.77Z"
      />
    </svg>
  )
}

const googleButtonClass =
  "flex h-11 w-full items-center justify-center gap-2.5 rounded-full border border-[#e2d2bf] bg-white text-sm font-semibold text-[#3d2010] transition-colors hover:bg-[#fdfaf6] focus-visible:ring-2 focus-visible:ring-[#f6c445]/60 focus-visible:outline-none"

// Sign In Form
function SignInForm() {
  const searchParams = useSearchParams()
  const pathname = usePathname()
  const router = useRouter()

  // Allow only internal redirect paths
  const requestedRedirect = searchParams.get("redirectTo")

  const redirectTo =
    requestedRedirect?.startsWith("/") && !requestedRedirect.startsWith("//")
      ? requestedRedirect
      : "/"

  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isGoogleLoading, setIsGoogleLoading] = useState(false)

  // Form values
  const [values, setValues] = useState({
    email: "",
    password: "",
    remember: true,
  })

  // Handle input changes
  const setField =
    (field: keyof typeof values) =>
    (event: React.ChangeEvent<HTMLInputElement>) => {
      if (field === "remember") {
        setValues((prev) => ({
          ...prev,
          remember: event.target.checked,
        }))
      } else {
        setValues((prev) => ({
          ...prev,
          [field]: event.target.value,
        }))
      }
    }

  // Email and password sign in
  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)

    if (values.password.length < 6) {
      setError("Password must be at least 6 characters.")
      return
    }

    try {
      setIsLoading(true)

      const { data, error } = await authClient.signIn.email({
        email: values.email,
        password: values.password,
        rememberMe: values.remember,
        callbackURL: redirectTo,
      })

      if (error) {
        setError(error.message || "Invalid email or password.")
        return
      }

      if (data) {
        router.replace(redirectTo)
        router.refresh()
      }
    } catch (err) {
      console.error("Sign in error:", err)
      setError("Something went wrong. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  // Google sign in
  const handleGoogleSignup = async () => {
    try {
      setError(null)
      setIsGoogleLoading(true)

      await authClient.signIn.social({
        provider: "google",
        callbackURL: redirectTo,
      })
    } catch (err) {
      console.error("Google sign in error:", err)
      setError("Unable to sign in with Google. Please try again.")
      setIsGoogleLoading(false)
    }
  }

  return (
    <section className="bg-gradient-to-b from-[#fdf6ec] via-[#fdf9f4] to-[#fbeee4] px-3 py-7 sm:px-6 sm:py-16 lg:py-20">
      <div className="mx-auto w-full max-w-md">
        <div className="rounded-2xl bg-white px-4 py-6 shadow-[0_28px_60px_-40px_rgba(61,32,16,0.5)] ring-1 ring-[#3d2010]/8 min-[380px]:px-6 sm:rounded-3xl sm:px-8 sm:py-9">
          <Link
            href="/"
            className="block text-center font-serif text-xl font-bold tracking-tight text-[#3d2010] transition-opacity hover:opacity-80"
          >
            Pizzahub
          </Link>

          {/* Sign In / Sign Up toggle */}
          <nav
            aria-label="Account access"
            className="mt-6 grid grid-cols-2 gap-1 rounded-full bg-[#f5ecdf] p-1"
          >
            {tabs.map((tab) => {
              const isActive = pathname === tab.href

              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "rounded-full px-4 py-2 text-center text-[13px] font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-[#f6c445]/60 focus-visible:outline-none sm:text-sm",
                    isActive
                      ? "bg-[#3d2010] text-[#fdf6e3] shadow-sm"
                      : "text-[#6b5a4e] hover:text-[#3d2010]"
                  )}
                >
                  {tab.label}
                </Link>
              )
            })}
          </nav>

          <div className="mt-7 text-center">
            <h1 className="font-serif text-2xl leading-tight font-bold text-[#3d2010] sm:text-[1.75rem]">
              Welcome back
            </h1>

            <p className="mx-auto mt-2 max-w-sm text-[13px] leading-relaxed text-[#6b5a4e] sm:text-sm">
              Sign in to track orders, save favorites, and reorder your go-to
              pizza in seconds.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            {/* Email */}
            <div className="space-y-2">
              <Label htmlFor="sign-in-email" className="text-[#3d2010]">
                Email address
              </Label>

              <Input
                id="sign-in-email"
                name="email"
                value={values.email}
                onChange={setField("email")}
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                required
                className="h-11 rounded-xl border-[#e2d2bf] bg-[#fdfaf6] px-3.5 text-[#3d2010] placeholder:text-[#a8907c] focus-visible:border-[#c99a3f] focus-visible:ring-[#f6c445]/40"
              />
            </div>

            {/* Password */}
            <div className="space-y-2">
              <div className="flex items-baseline justify-between gap-3">
                <Label htmlFor="sign-in-password" className="text-[#3d2010]">
                  Password
                </Label>

                <button
                  type="button"
                  className="text-[12px] font-semibold text-[#a2743a] transition-colors hover:text-[#7d5524] focus-visible:rounded-sm focus-visible:ring-2 focus-visible:ring-[#f6c445]/60 focus-visible:outline-none"
                >
                  Forgot password?
                </button>
              </div>

              <div className="relative">
                <Input
                  id="sign-in-password"
                  name="password"
                  value={values.password}
                  onChange={setField("password")}
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  required
                  className="h-11 rounded-xl border-[#e2d2bf] bg-[#fdfaf6] pr-11 pl-3.5 text-[#3d2010] placeholder:text-[#a8907c] focus-visible:border-[#c99a3f] focus-visible:ring-[#f6c445]/40"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-[#a2743a] transition-colors hover:text-[#7d5524] focus-visible:ring-2 focus-visible:ring-[#f6c445]/60 focus-visible:outline-none"
                >
                  {showPassword ? (
                    <EyeOff className="size-4" aria-hidden />
                  ) : (
                    <Eye className="size-4" aria-hidden />
                  )}
                </button>
              </div>
            </div>

            {/* Remember Me */}
            <label className="flex cursor-pointer items-center gap-2.5 text-[13px] text-[#6b5a4e]">
              <input
                type="checkbox"
                name="remember"
                checked={values.remember}
                onChange={setField("remember")}
                className="peer sr-only"
              />
              <span
                aria-hidden
                className="flex size-4 shrink-0 items-center justify-center rounded-[4px] border border-[#d8c4ae] bg-white transition-colors peer-checked:border-[#3d2010] peer-checked:bg-[#3d2010] peer-focus-visible:ring-2 peer-focus-visible:ring-[#f6c445]/60 peer-focus-visible:ring-offset-1 [&>svg]:opacity-0 peer-checked:[&>svg]:opacity-100"
              >
                <Check className="size-3 text-white" strokeWidth={3} />
              </span>
              Keep me signed in
            </label>

            {/* Error Message */}
            {error && (
              <p className="text-sm text-red-600" role="alert">
                {error}
              </p>
            )}

            {/* Sign In Button */}
            <Button
              type="submit"
              disabled={isLoading || isGoogleLoading}
              className="h-11 w-full rounded-full bg-[#f6c445] text-sm font-semibold text-[#2a1509] transition-colors hover:bg-[#ffd45e] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isLoading ? "Signing in..." : "Sign In"}
            </Button>
          </form>

          {/* OR separator */}
          <div className="my-6 flex items-center gap-3" aria-hidden>
            <span className="h-px flex-1 bg-[#eadfd2]" />

            <span className="text-[11px] font-semibold tracking-[0.12em] text-[#a8907c] uppercase">
              or
            </span>

            <span className="h-px flex-1 bg-[#eadfd2]" />
          </div>

          {/* Continue with Google */}
          <button
            type="button"
            onClick={handleGoogleSignup}
            disabled={isLoading || isGoogleLoading}
            className={`${googleButtonClass} disabled:cursor-not-allowed disabled:opacity-70`}
          >
            <GoogleIcon className="size-[18px]" />
            {isGoogleLoading
              ? "Connecting to Google..."
              : "Continue with Google"}
          </button>

          <p className="mt-6 text-center text-[13px] text-[#6b5a4e]">
            New to PizzaHub?{" "}
            <Link
              href="/sign-up"
              className="font-semibold text-[#a2743a] underline-offset-4 transition-colors hover:text-[#7d5524] hover:underline"
            >
              Create an account
            </Link>
          </p>
        </div>

        <p className="mt-6 text-center text-xs text-[#8a7565]">
          Protected by PizzaHub. We never share your details.
        </p>
      </div>
    </section>
  )
}

// Main page with Suspense boundary
export default function SignInPage() {
  return (
    <Suspense
      fallback={
        <section className="flex min-h-screen items-center justify-center bg-gradient-to-b from-[#fdf6ec] to-[#fbeee4]">
          <p className="text-sm font-medium text-[#6b5a4e]">
            Loading sign in page...
          </p>
        </section>
      }
    >
      <SignInForm />
    </Suspense>
  )
}

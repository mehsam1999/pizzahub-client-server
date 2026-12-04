"use client"

import { Suspense, useEffect, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { verifyCheckoutPayment } from "@/lib/actions/payments"

function CheckoutSuccessContent() {
  const searchParams = useSearchParams()
  const sessionId = searchParams.get("session_id")

  const [status, setStatus] = useState<"loading" | "success" | "error">(
    "loading"
  )

  const [message, setMessage] = useState(
    "Please wait while we verify your payment."
  )

  useEffect(() => {
    let isMounted = true

    const verifyPayment = async () => {
      if (!sessionId) {
        setStatus("error")
        setMessage("Checkout session ID is missing.")
        return
      }

      try {
        const result = await verifyCheckoutPayment(sessionId)

        if (!isMounted) return

        if (result.success) {
          setStatus("success")
          setMessage(
            "Your payment was successful. Your Premium subscription is being activated."
          )
        } else {
          throw new Error("Payment verification failed.")
        }
      } catch (error) {
        if (!isMounted) return

        console.error("Payment verification error:", error)

        setStatus("error")
        setMessage(
          error instanceof Error
            ? error.message
            : "Unable to verify your payment. Please contact support."
        )
      }
    }

    verifyPayment()

    return () => {
      isMounted = false
    }
  }, [sessionId])

  return (
    <section className="flex min-h-[70vh] items-center justify-center px-4">
      <div className="w-full max-w-xl rounded-xl bg-white p-8 text-center shadow-lg">
        {status === "loading" && (
          <>
            <div className="mx-auto mb-5 size-12 animate-spin rounded-full border-4 border-gray-200 border-t-green-600" />

            <h1 className="text-3xl font-bold text-gray-800">
              Verifying Payment...
            </h1>

            <p className="mt-4 text-gray-600">{message}</p>
          </>
        )}

        {status === "success" && (
          <>
            <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-full bg-green-100 text-3xl text-green-600">
              ✓
            </div>

            <h1 className="text-3xl font-bold text-green-600">
              Payment Successful!
            </h1>

            <p className="mt-4 text-gray-600">{message}</p>

            <p className="mt-3 text-gray-600">
              Thank you for subscribing to PizzaHub Premium.
            </p>

            <Link
              href="/dashboard/vendor/subscription"
              className="mt-6 inline-block rounded-lg bg-green-600 px-6 py-3 font-semibold text-white hover:bg-green-700"
            >
              Go to Subscription
            </Link>
          </>
        )}

        {status === "error" && (
          <>
            <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-full bg-red-100 text-3xl text-red-600">
              !
            </div>

            <h1 className="text-3xl font-bold text-red-600">
              Payment Verification Failed
            </h1>

            <p className="mt-4 text-gray-600">{message}</p>

            <Link
              href="/dashboard/vendor/subscription"
              className="mt-6 inline-block rounded-lg bg-[#421d0d] px-6 py-3 font-semibold text-white hover:bg-[#60351f]"
            >
              Back to Subscription
            </Link>
          </>
        )}
      </div>
    </section>
  )
}

// Main page with Suspense boundary
export default function CheckoutSuccessPage() {
  return (
    <Suspense
      fallback={
        <section className="flex min-h-[70vh] items-center justify-center px-4">
          <div className="text-center">
            <div className="mx-auto mb-5 size-12 animate-spin rounded-full border-4 border-gray-200 border-t-green-600" />

            <h1 className="text-xl font-bold text-gray-800">
              Loading Payment Details...
            </h1>

            <p className="mt-3 text-sm text-gray-600">
              Please wait while we load your checkout information.
            </p>
          </div>
        </section>
      }
    >
      <CheckoutSuccessContent />
    </Suspense>
  )
}

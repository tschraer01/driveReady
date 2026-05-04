"use client"

import { useActionState, useState } from "react"
import Link from "next/link"
import { Loader2, CheckCircle } from "lucide-react"
import { sendResetEmail, type ResetState } from "./actions"
import { cn } from "@/lib/utils"

const initialState: ResetState = {}

export default function ResetPasswordForm() {
  const [state, formAction, isPending] = useActionState(sendResetEmail, initialState)

  return (
    <div className="flex min-h-svh items-center justify-center bg-secondary p-4">
      <div className="w-full max-w-[480px]">
        <div className="rounded-2xl border border-border bg-card px-8 py-10 shadow-sm">
          <div className="mb-8 text-center">
            <h1 className="text-xl font-semibold text-foreground">Reset your password</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Enter your email and we will send you a reset link.
            </p>
          </div>

          {state.success ? (
            <div className="flex flex-col items-center gap-3 text-center">
              <CheckCircle className="size-10 text-green-500" />
              <p className="text-sm text-foreground font-medium">Check your inbox</p>
              <p className="text-sm text-muted-foreground">
                If an account exists for <strong>{state.email}</strong>, you will receive a
                password reset email shortly.
              </p>
            </div>
          ) : (
            <form action={formAction} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="email" className="block text-sm font-medium text-foreground">
                  Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  disabled={isPending}
                  placeholder="you@school.com"
                  className={cn(
                    "w-full rounded-lg border border-input bg-background px-3 py-2 text-sm",
                    "placeholder:text-muted-foreground",
                    "focus:outline-none focus:ring-2 focus:ring-ring/50 focus:border-ring",
                    "disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  )}
                />
              </div>

              {state.error && (
                <p className="text-sm text-destructive" role="alert">
                  {state.error}
                </p>
              )}

              <button
                type="submit"
                disabled={isPending}
                className={cn(
                  "w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground",
                  "flex items-center justify-center gap-2",
                  "hover:opacity-90 active:opacity-80 transition-opacity",
                  "focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-ring",
                  "disabled:opacity-60 disabled:cursor-not-allowed"
                )}
              >
                {isPending ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Sending…
                  </>
                ) : (
                  "Send reset link"
                )}
              </button>
            </form>
          )}

          <div className="mt-6 text-center">
            <Link
              href="/login"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Back to sign in
            </Link>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          Powered by{" "}
          <a
            href="https://driveready.app"
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 hover:text-foreground transition-colors"
          >
            DriveReady
          </a>
        </p>
      </div>
    </div>
  )
}

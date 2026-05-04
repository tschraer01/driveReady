"use client"

import { useActionState, useState } from "react"
import Link from "next/link"
import { Eye, EyeOff, Loader2 } from "lucide-react"
import { acceptInvitation, type InviteState } from "./actions"
import { cn } from "@/lib/utils"

type Invitation = {
  email: string
  role: string
  orgId: string
} | null

interface Props {
  token: string
  invitation: Invitation
  errorMessage: string | null
}

const initialState: InviteState = {}

export default function InviteForm({ token, invitation, errorMessage }: Props) {
  const [state, formAction, isPending] = useActionState(acceptInvitation, initialState)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  const error = state.error ?? errorMessage

  return (
    <div className="flex min-h-svh items-center justify-center bg-secondary p-4">
      <div className="w-full max-w-[480px]">
        <div className="rounded-2xl border border-border bg-card px-8 py-10 shadow-sm">
          <div className="mb-8 text-center">
            <h1 className="text-xl font-semibold text-foreground">Create your account</h1>
            {invitation && (
              <p className="mt-1 text-sm text-muted-foreground">
                You have been invited as a{" "}
                <span className="font-medium capitalize">{invitation.role}</span>.
              </p>
            )}
          </div>

          {/* Terminal error state (expired / used) */}
          {!invitation && errorMessage ? (
            <div className="space-y-4">
              <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4">
                <p className="text-sm text-destructive">{errorMessage}</p>
              </div>
              <div className="text-center">
                <Link
                  href="/login"
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  Back to sign in
                </Link>
              </div>
            </div>
          ) : (
            <form action={formAction} className="space-y-4">
              <input type="hidden" name="token" value={token} />

              {/* Name row */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label htmlFor="firstName" className="block text-sm font-medium text-foreground">
                    First name
                  </label>
                  <input
                    id="firstName"
                    name="firstName"
                    type="text"
                    required
                    disabled={isPending}
                    placeholder="Jane"
                    className={cn(
                      "w-full rounded-lg border border-input bg-background px-3 py-2 text-sm",
                      "placeholder:text-muted-foreground",
                      "focus:outline-none focus:ring-2 focus:ring-ring/50 focus:border-ring",
                      "disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    )}
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="lastName" className="block text-sm font-medium text-foreground">
                    Last name
                  </label>
                  <input
                    id="lastName"
                    name="lastName"
                    type="text"
                    required
                    disabled={isPending}
                    placeholder="Doe"
                    className={cn(
                      "w-full rounded-lg border border-input bg-background px-3 py-2 text-sm",
                      "placeholder:text-muted-foreground",
                      "focus:outline-none focus:ring-2 focus:ring-ring/50 focus:border-ring",
                      "disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    )}
                  />
                </div>
              </div>

              {/* Email (read-only) */}
              <div className="space-y-1.5">
                <label htmlFor="email" className="block text-sm font-medium text-foreground">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  value={invitation?.email ?? ""}
                  readOnly
                  className={cn(
                    "w-full rounded-lg border border-input bg-muted px-3 py-2 text-sm",
                    "text-muted-foreground cursor-not-allowed"
                  )}
                />
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <label htmlFor="password" className="block text-sm font-medium text-foreground">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={8}
                    disabled={isPending}
                    placeholder="Min 8 chars, 1 number, 1 special"
                    className={cn(
                      "w-full rounded-lg border border-input bg-background px-3 py-2 pr-10 text-sm",
                      "placeholder:text-muted-foreground",
                      "focus:outline-none focus:ring-2 focus:ring-ring/50 focus:border-ring",
                      "disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    )}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div className="space-y-1.5">
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-foreground">
                  Confirm password
                </label>
                <div className="relative">
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirm ? "text" : "password"}
                    required
                    disabled={isPending}
                    placeholder="Repeat password"
                    className={cn(
                      "w-full rounded-lg border border-input bg-background px-3 py-2 pr-10 text-sm",
                      "placeholder:text-muted-foreground",
                      "focus:outline-none focus:ring-2 focus:ring-ring/50 focus:border-ring",
                      "disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    )}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    tabIndex={-1}
                  >
                    {showConfirm ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <p className="text-sm text-destructive" role="alert">
                  {error}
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
                    Creating account…
                  </>
                ) : (
                  "Create account"
                )}
              </button>
            </form>
          )}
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

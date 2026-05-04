"use client"

import { useActionState, useTransition, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Eye, EyeOff, Loader2 } from "lucide-react"
import { signInWithPassword, getOAuthUrl, type LoginState } from "./actions"
import { cn } from "@/lib/utils"

type Branding = {
  primaryColor: string
  orgName: string
  logoUrl: string | null
  hideBranding: boolean
}

const initialState: LoginState = {}

export default function LoginForm({ branding }: { branding: Branding }) {
  const [state, formAction, isPending] = useActionState(signInWithPassword, initialState)
  const [showPassword, setShowPassword] = useState(false)
  const [oauthError, setOauthError] = useState<string | null>(null)
  const [oauthLoading, setOauthLoading] = useState<"google" | "azure" | null>(null)
  const router = useRouter()
  const [, startTransition] = useTransition()

  const error = state.error ?? oauthError
  const anyLoading = isPending || oauthLoading !== null

  async function handleOAuth(provider: "google" | "azure") {
    setOauthError(null)
    setOauthLoading(provider)
    try {
      const result = await getOAuthUrl(provider)
      if ("error" in result) {
        setOauthError(result.error ?? "OAuth sign-in failed.")
      } else {
        router.push(result.url)
      }
    } catch {
      setOauthError("OAuth sign-in failed. Please try again.")
    } finally {
      setOauthLoading(null)
    }
  }

  return (
    <div className="w-full max-w-[480px]">
      {/* Card */}
      <div className="rounded-2xl border border-border bg-card px-8 py-10 shadow-sm">

        {/* Logo / Branding */}
        <div className="mb-8 flex flex-col items-center gap-3 text-center">
          {branding.logoUrl ? (
            <img src={branding.logoUrl} alt={branding.orgName} className="h-12 w-auto object-contain" />
          ) : (
            <div
              className="flex h-12 w-12 items-center justify-center rounded-xl text-white text-xl font-bold"
              style={{ backgroundColor: branding.primaryColor }}
            >
              D
            </div>
          )}
          <div>
            <h1 className="text-xl font-semibold text-foreground">{branding.orgName}</h1>
            <p className="mt-1 text-sm text-muted-foreground">Sign in to your account</p>
          </div>
        </div>

        {/* Form */}
        <form action={formAction} className="space-y-4">
          {/* Email */}
          <div className="space-y-1.5">
            <label htmlFor="email" className="block text-sm font-medium text-foreground">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              disabled={anyLoading}
              placeholder="you@school.com"
              className={cn(
                "w-full rounded-lg border border-input bg-background px-3 py-2 text-sm",
                "placeholder:text-muted-foreground",
                "focus:outline-none focus:ring-2 focus:ring-ring/50 focus:border-ring",
                "disabled:opacity-50 disabled:cursor-not-allowed",
                "transition-colors"
              )}
            />
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="password" className="block text-sm font-medium text-foreground">
                Password
              </label>
              <Link
                href="/auth/reset-password"
                className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                tabIndex={-1}
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                disabled={anyLoading}
                placeholder="••••••••"
                className={cn(
                  "w-full rounded-lg border border-input bg-background px-3 py-2 pr-10 text-sm",
                  "placeholder:text-muted-foreground",
                  "focus:outline-none focus:ring-2 focus:ring-ring/50 focus:border-ring",
                  "disabled:opacity-50 disabled:cursor-not-allowed",
                  "transition-colors"
                )}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                tabIndex={-1}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
          </div>

          {/* Inline error */}
          {error && (
            <p className="text-sm text-destructive" role="alert">
              {error}
            </p>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={anyLoading}
            className={cn(
              "w-full rounded-lg px-4 py-2.5 text-sm font-medium text-white transition-all",
              "flex items-center justify-center gap-2",
              "focus:outline-none focus:ring-2 focus:ring-offset-2",
              "disabled:opacity-60 disabled:cursor-not-allowed",
              "hover:opacity-90 active:opacity-80"
            )}
            style={{ backgroundColor: branding.primaryColor }}
          >
            {isPending ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Signing in…
              </>
            ) : (
              "Sign in"
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="my-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-border" />
          <span className="text-xs text-muted-foreground">or continue with</span>
          <div className="h-px flex-1 bg-border" />
        </div>

        {/* OAuth buttons */}
        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={() => handleOAuth("google")}
            disabled={anyLoading}
            className={cn(
              "flex w-full items-center justify-center gap-3 rounded-lg border border-border",
              "bg-background px-4 py-2.5 text-sm font-medium text-foreground",
              "hover:bg-muted transition-colors",
              "focus:outline-none focus:ring-2 focus:ring-ring/50",
              "disabled:opacity-50 disabled:cursor-not-allowed"
            )}
          >
            {oauthLoading === "google" ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <GoogleIcon />
            )}
            Sign in with Google
          </button>

          <button
            type="button"
            onClick={() => handleOAuth("azure")}
            disabled={anyLoading}
            className={cn(
              "flex w-full items-center justify-center gap-3 rounded-lg border border-border",
              "bg-background px-4 py-2.5 text-sm font-medium text-foreground",
              "hover:bg-muted transition-colors",
              "focus:outline-none focus:ring-2 focus:ring-ring/50",
              "disabled:opacity-50 disabled:cursor-not-allowed"
            )}
          >
            {oauthLoading === "azure" ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <MicrosoftIcon />
            )}
            Sign in with Microsoft
          </button>
        </div>
      </div>

      {/* Footer */}
      {!branding.hideBranding && (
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
      )}
    </div>
  )
}

function GoogleIcon() {
  return (
    <svg className="size-4" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </svg>
  )
}

function MicrosoftIcon() {
  return (
    <svg className="size-4" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M11.4 2H2v9.4h9.4V2z" fill="#F25022" />
      <path d="M22 2h-9.4v9.4H22V2z" fill="#7FBA00" />
      <path d="M11.4 12.6H2V22h9.4v-9.4z" fill="#00A4EF" />
      <path d="M22 12.6h-9.4V22H22v-9.4z" fill="#FFB900" />
    </svg>
  )
}

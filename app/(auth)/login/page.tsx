import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import LoginForm from "./login-form"

export const metadata = { title: "Sign in — DriveReady" }

export default async function LoginPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (user) redirect("/dashboard")

  // Fetch org branding if subdomain present (placeholder — middleware will enrich this later)
  const branding = {
    primaryColor: "#185FA5",
    orgName: "DriveReady",
    logoUrl: null as string | null,
    hideBranding: false,
  }

  return <LoginForm branding={branding} />
}

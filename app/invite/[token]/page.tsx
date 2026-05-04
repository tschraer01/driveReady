import { createServiceClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import InviteForm from "./invite-form"

interface Props {
  params: Promise<{ token: string }>
}

export default async function InvitePage({ params }: Props) {
  const { token } = await params
  // Use service client so unauthenticated users can look up their invite by token
  const supabase = await createServiceClient()

  const { data: invitation, error } = await supabase
    .from("invitations")
    .select("id, email, role, expires_at, accepted_at, org_id")
    .eq("token", token)
    .single()

  if (error || !invitation) notFound()

  if (invitation.accepted_at) {
    return (
      <InviteForm
        token={token}
        invitation={null}
        errorMessage="This invitation has already been used."
      />
    )
  }

  if (new Date(invitation.expires_at) < new Date()) {
    return (
      <InviteForm
        token={token}
        invitation={null}
        errorMessage="This invitation has expired. Please ask your administrator to send a new one."
      />
    )
  }

  return (
    <InviteForm
      token={token}
      invitation={{
        email: invitation.email,
        role: invitation.role,
        orgId: invitation.org_id,
      }}
      errorMessage={null}
    />
  )
}

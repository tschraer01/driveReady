// Stripe integration — configure STRIPE_SECRET_KEY in .env.local to enable
const stripeSecretKey = process.env.STRIPE_SECRET_KEY

let stripeClient: import("stripe").default | null = null

export async function getStripe() {
  if (!stripeSecretKey) return null
  if (!stripeClient) {
    const Stripe = (await import("stripe")).default
    stripeClient = new Stripe(stripeSecretKey, { apiVersion: "2026-04-22.dahlia" })
  }
  return stripeClient
}

export const STRIPE_WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET ?? ""

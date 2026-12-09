// Demo stand-ins for Tachy's server actions. Nothing is written anywhere.
export async function deleteInvoice(_id: string) {
  return { success: true }
}

export async function getProfile() {
  return { plan: "pro", currency: "GBP", stripe_subscription_id: "demo" }
}

import Stripe from "stripe";

let stripeClient = null;

export function getStripe() {
  const secretKey = (process.env.STRIPE_SECRET_KEY || "").trim();
  if (!secretKey) {
    throw new Error("STRIPE_SECRET_KEY não configurada no ambiente.");
  }
  if (!stripeClient) {
    stripeClient = new Stripe(secretKey, {
      apiVersion: "2023-10-16",
    });
  }
  return stripeClient;
}

import type { PaymentMethod } from "@prisma/client";

export interface GatewayInitResult {
  method: PaymentMethod;
  configured: boolean;
  mode: "cod" | "gateway_ready" | "gateway_unconfigured";
  message: string;
  redirectUrl?: string;
}

export function checkGatewayConfiguration(method: PaymentMethod): GatewayInitResult {
  if (method === "COD") {
    return {
      method,
      configured: true,
      mode: "cod",
      message: "Cash on Delivery selected. Payment will be collected upon delivery.",
    };
  }

  if (method === "SSLCOMMERZ") {
    const configured = Boolean(
      process.env.SSLCOMMERZ_STORE_ID && process.env.SSLCOMMERZ_STORE_PASSWD
    );
    return {
      method,
      configured,
      mode: configured ? "gateway_ready" : "gateway_unconfigured",
      message: configured
        ? "SSLCommerz gateway credentials detected. Ready for live/sandbox session initialization."
        : "SSLCommerz gateway credentials are not configured on the server yet. Order is saved with Pending Gateway Payment status — no simulated payment was processed.",
    };
  }

  if (method === "BKASH") {
    const configured = Boolean(
      process.env.BKASH_APP_KEY &&
        process.env.BKASH_APP_SECRET &&
        process.env.BKASH_USERNAME &&
        process.env.BKASH_PASSWORD
    );
    return {
      method,
      configured,
      mode: configured ? "gateway_ready" : "gateway_unconfigured",
      message: configured
        ? "bKash Tokenized Checkout credentials detected. Ready to create payment session."
        : "bKash merchant credentials are not configured on the server yet. Order is saved with Pending Gateway Payment status — no simulated payment was processed.",
    };
  }

  if (method === "NAGAD") {
    const configured = Boolean(
      process.env.NAGAD_MERCHANT_ID && process.env.NAGAD_PRIVATE_KEY
    );
    return {
      method,
      configured,
      mode: configured ? "gateway_ready" : "gateway_unconfigured",
      message: configured
        ? "Nagad merchant credentials detected. Ready to initialize Nagad checkout."
        : "Nagad merchant credentials are not configured on the server yet. Order is saved with Pending Gateway Payment status — no simulated payment was processed.",
    };
  }

  // ROCKET
  const configured = Boolean(
    process.env.ROCKET_MERCHANT_ID && process.env.ROCKET_API_KEY
  );
  return {
    method,
    configured,
    mode: configured ? "gateway_ready" : "gateway_unconfigured",
    message: configured
      ? "Rocket merchant credentials detected. Ready to initialize payment."
      : "Rocket merchant credentials are not configured on the server yet. Order is saved with Pending Gateway Payment status — no simulated payment was processed.",
  };
}

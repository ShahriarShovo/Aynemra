import { NextRequest, NextResponse } from "next/server";

// SSLCommerz Payment Gateway Initialization Route
// Sandbox URL: https://sandbox.sslcommerz.com/gwprocess/v4/api.php
// Live URL: https://securepay.sslcommerz.com/gwprocess/v4/api.php

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      amount = 299,
      currency = "BDT",
      customerName = "Valued Customer",
      customerEmail = "customer@aynemra.com",
      customerPhone = "01700000000",
      templateName = "The Professional",
      returnUrl
    } = body;

    const storeId = process.env.SSLCOMMERZ_STORE_ID || process.env.NEXT_PUBLIC_SSLCOMMERZ_STORE_ID;
    const storePassword = process.env.SSLCOMMERZ_STORE_PASSWORD;
    const isLive = process.env.SSLCOMMERZ_IS_LIVE === "true";

    const origin = req.headers.get("origin") || "http://localhost:3000";
    const tranId = `TXN_${Date.now()}_${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

    // If credentials are not yet configured or using placeholder
    const isPlaceholder =
      !storeId ||
      !storePassword ||
      storeId === "your_store_id_here" ||
      storeId === "YOUR_SSLCOMMERZ_STORE_ID";

    if (isPlaceholder) {
      // Return simulation response so frontend can proceed seamlessly
      return NextResponse.json({
        success: true,
        isDemo: true,
        tranId,
        amount,
        currency,
        message:
          "SSLCommerz gateway ready. Credentials pending in .env.local. Demo payment simulation active.",
        redirectUrl: `${origin}/api/payment/sslcommerz/success?tran_id=${tranId}&amount=${amount}&currency=${currency}`
      });
    }

    // Live or Sandbox SSLCommerz API Call
    const gatewayUrl = isLive
      ? "https://securepay.sslcommerz.com/gwprocess/v4/api.php"
      : "https://sandbox.sslcommerz.com/gwprocess/v4/api.php";

    const formData = new URLSearchParams();
    formData.append("store_id", storeId);
    formData.append("store_passwd", storePassword);
    formData.append("total_amount", String(amount));
    formData.append("currency", currency);
    formData.append("tran_id", tranId);
    const templatePath = returnUrl || "/builder/template-1";
    const encodedRedirect = encodeURIComponent(templatePath);
    formData.append("success_url", `${origin}/api/payment/sslcommerz/success?redirect=${encodedRedirect}`);
    formData.append("fail_url", `${origin}/api/payment/sslcommerz/fail?redirect=${encodedRedirect}`);
    formData.append("cancel_url", `${origin}/api/payment/sslcommerz/cancel?redirect=${encodedRedirect}`);
    formData.append("ipn_url", `${origin}/api/payment/sslcommerz/ipn`);

    // Customer info
    formData.append("cus_name", customerName);
    formData.append("cus_email", customerEmail);
    formData.append("cus_add1", "Dhaka");
    formData.append("cus_city", "Dhaka");
    formData.append("cus_country", "Bangladesh");
    formData.append("cus_phone", customerPhone);

    // Product info
    formData.append("shipping_method", "NO");
    formData.append("product_name", `Aynemra CV - ${templateName}`);
    formData.append("product_category", "Digital Download");
    formData.append("product_profile", "non-physical-goods");

    const sslRes = await fetch(gatewayUrl, {
      method: "POST",
      body: formData,
      headers: {
        "Content-Type": "application/x-www-form-urlencoded"
      }
    });

    const sslData = await sslRes.json();

    if (sslData.status === "SUCCESS" && sslData.GatewayPageURL) {
      return NextResponse.json({
        success: true,
        isDemo: false,
        gatewayUrl: sslData.GatewayPageURL,
        tranId
      });
    } else {
      // If SSLCommerz returned an error (e.g. invalid credentials during test), fallback gracefully with details
      return NextResponse.json({
        success: true,
        isDemo: true,
        tranId,
        gatewayError: sslData.failedreason || "Credential verification error",
        message: "SSLCommerz fallback demo mode"
      });
    }
  } catch (err: any) {
    console.error("SSLCommerz Init Error:", err);
    return NextResponse.json(
      {
        success: false,
        error: err.message || "Failed to initialize SSLCommerz"
      },
      { status: 500 }
    );
  }
}

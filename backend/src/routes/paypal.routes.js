const express = require("express");
const router = express.Router();
const paypal = require("@paypal/checkout-server-sdk");

function paypalClient() {
  const isLive = process.env.PAYPAL_ENV === "live";
  const env = isLive
    ? new paypal.core.LiveEnvironment(process.env.PAYPAL_CLIENT_ID, process.env.PAYPAL_CLIENT_SECRET)
    : new paypal.core.SandboxEnvironment(process.env.PAYPAL_CLIENT_ID, process.env.PAYPAL_CLIENT_SECRET);

  return new paypal.core.PayPalHttpClient(env);
}

// Create order
router.post("/create-order", async (req, res) => {
  try {
    const { total, currency = "GBP" } = req.body || {};
    if (!total) return res.status(400).json({ message: "Missing total" });

    const request = new paypal.orders.OrdersCreateRequest();
    request.prefer("return=representation");
    request.requestBody({
      intent: "CAPTURE",
      purchase_units: [
        {
          amount: {
            currency_code: currency,
            value: String(total),
          },
        },
      ],
    });

    const client = paypalClient();
    const order = await client.execute(request);

    return res.json({ orderID: order.result.id });
  } catch (e) {
    console.error("PAYPAL CREATE ERROR:", e?.message || e);
    return res.status(500).json({ message: "PAYPAL_CREATE_ORDER_FAILED" });
  }
});

// Capture order
router.post("/capture-order", async (req, res) => {
  try {
    const { orderID } = req.body || {};
    if (!orderID) return res.status(400).json({ message: "Missing orderID" });

    const request = new paypal.orders.OrdersCaptureRequest(orderID);
    request.requestBody({});

    const client = paypalClient();
    const capture = await client.execute(request);

    return res.json({
      status: capture.result.status, // COMPLETED
      capture: capture.result,
    });
  } catch (e) {
    console.error("PAYPAL CAPTURE ERROR:", e?.message || e);
    return res.status(500).json({ message: "PAYPAL_CAPTURE_FAILED" });
  }
});

module.exports = router;

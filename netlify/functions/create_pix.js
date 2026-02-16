exports.handler = async (event) => {
  try {
    if (event.httpMethod !== "POST") {
      return { statusCode: 405, body: JSON.stringify({ error: "Method not allowed" }) };
    }

    const API_KEY = process.env.EVOPAY_API_KEY;
    if (!API_KEY) {
      return { statusCode: 500, body: JSON.stringify({ error: "EVOPAY_API_KEY não configurada no Netlify" }) };
    }

    // Preços fixos (fonte de verdade)
    const PRICE_TABLE = {
      brasil: 6.0,
      portugal: 6.0
    };

    const payload = JSON.parse(event.body || "{}");
    const items = Array.isArray(payload.items) ? payload.items : [];
    const customer = payload.customer || {};

    if (!items.length) {
      return { statusCode: 400, body: JSON.stringify({ error: "Carrinho vazio" }) };
    }

    // Calcula total no backend (seguro)
    let amount = 0;

    for (const i of items) {
      const productId = String(i.productId || "");
      const qty = Math.max(1, Number(i.qty || 1));
      const price = PRICE_TABLE[productId];

      if (typeof price !== "number") {
        return { statusCode: 400, body: JSON.stringify({ error: `Produto inválido: ${productId}` }) };
      }

      amount += price * qty;
    }

    amount = Number(amount.toFixed(2));

    // URL do webhook (callback) - pode ser opcional, mas vamos usar (mesmo que você não implemente agora)
    const callbackUrl = `${process.env.URL}/.netlify/functions/evopay_callback`;

    // Payload conforme docs: amount obrigatório, callbackUrl opcional, payerName/email/document opcionais
    const bodyToEvoPay = {
      amount,
      callbackUrl,
      payerName: (customer.name || "").toString(),
      payerEmail: (customer.email || "").toString(),
    };

    const resp = await fetch("https://pix.evopay.cash/v1/pix", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "API-Key": API_KEY
      },
      body: JSON.stringify(bodyToEvoPay)
    });

    const data = await resp.json().catch(() => ({}));

    if (!resp.ok) {
      return { statusCode: resp.status, body: JSON.stringify({ error: data?.message || "Erro EvoPay", raw: data }) };
    }

    // Retorna exatamente o que o frontend precisa
    return {
      statusCode: 200,
      body: JSON.stringify({
        id: data.id,
        status: data.status,
        amount: data.amount,
        qrCodeText: data.qrCodeText,
        qrCodeBase64: data.qrCodeBase64,
        qrCodeUrl: data.qrCodeUrl
      })
    };
  } catch (e) {
    return { statusCode: 500, body: JSON.stringify({ error: e.message }) };
  }
};

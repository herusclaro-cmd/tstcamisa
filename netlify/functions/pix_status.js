exports.handler = async (event) = {
  try {
    const API_KEY = process.env.EVOPAY_API_KEY;
    if (!API_KEY) {
      return { statusCode 500, body JSON.stringify({ error EVOPAY_API_KEY não configurada no Netlify }) };
    }

    const id = event.queryStringParameters.id;
    if (!id) {
      return { statusCode 400, body JSON.stringify({ error id é obrigatório }) };
    }

     Docs GET httpspix.evopay.cashv1pixid=TRANSACTION_ID
    const url = `httpspix.evopay.cashv1pixid=${encodeURIComponent(id)}`;

    const resp = await fetch(url, {
      method GET,
      headers {
        API-Key API_KEY
      }
    });

    const data = await resp.json().catch(() = ({}));

    if (!resp.ok) {
      return { statusCode resp.status, body JSON.stringify({ error data.message  Erro EvoPay, raw data }) };
    }

    return {
      statusCode 200,
      body JSON.stringify({
        id data.id,
        status data.status,
        amount data.amount
      })
    };
  } catch (e) {
    return { statusCode 500, body JSON.stringify({ error e.message }) };
  }
};

// Função-ponte: recebe o prompt do front-end, chama a API da Claude
// usando a chave guardada em segredo no servidor (nunca no navegador),
// e devolve a resposta para o site.
exports.handler = async function (event) {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: JSON.stringify({ error: "Método não permitido" }) };
  }

  let prompt;
  try {
    ({ prompt } = JSON.parse(event.body || "{}"));
  } catch {
    return { statusCode: 400, body: JSON.stringify({ error: "JSON inválido no corpo da requisição" }) };
  }
  if (!prompt) {
    return { statusCode: 400, body: JSON.stringify({ error: "Campo 'prompt' é obrigatório" }) };
  }

  try {
    const resposta = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-6",
        max_tokens: 1000,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    const corpo = await resposta.text();
    return {
      statusCode: resposta.status,
      headers: { "content-type": "application/json" },
      body: corpo,
    };
  } catch (erro) {
    return {
      statusCode: 502,
      body: JSON.stringify({ error: "Falha ao contatar a API da Claude", detalhe: String(erro) }),
    };
  }
};

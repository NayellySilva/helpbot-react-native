export async function sendToChatGPT(message, history = []) {
  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer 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"
      },
      body: JSON.stringify({
        model: "gpt-4.1-mini",
        max_tokens: 200,
        messages: [
          { role: "system", content: "Você é um assistente de suporte técnico para um aplicativo. Responda de forma clara, educada e sempre tente entender melhor o problema do usuário antes de dar uma solução." },
          ...history,
          { role: "user", content: message }
        ]
      })
    });

    const data = await response.json();

    console.log("STATUS:", response.status);
    console.log("RESPOSTA:", data);

    if (!response.ok) {
      return "Erro: " + (data.error?.message || "Erro desconhecido");
    }

    return data.choices[0].message.content;

  } catch (error) {
    console.log("ERRO FETCH:", error);
    return "Erro ao conectar com o servidor";
  }
}
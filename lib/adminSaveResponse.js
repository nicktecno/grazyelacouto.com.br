export async function readAdminSaveResponse(response) {
  if (response.status === 413) {
    return {
      success: false,
      error: "O molde excede o limite de envio. Verifique as imagens e configure o upload direto dos arquivos para o R2.",
    };
  }

  const text = await response.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch (error) {
    console.error("Resposta inválida ao salvar molde:", response.status, error);
    return {
      success: false,
      error: `Resposta inválida do servidor ao salvar (HTTP ${response.status}).`,
    };
  }

  if (!response.ok || !data?.success) {
    return {
      success: false,
      error: data?.error || `Erro ao salvar molde (HTTP ${response.status}).`,
    };
  }

  return data;
}

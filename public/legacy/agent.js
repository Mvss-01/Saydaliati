window.identifierMedicament = async function identifierMedicament(photo) {
  const response = await fetch("/api/medicaments/identify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ image: photo.base64, mediaType: photo.mediaType }),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || "Erreur lors de l'identification de la photo.");
  return result;
};

export type PhotoResponse =
  | { ok: true; data: { image: string | null } }
  | { ok: false; error: { message: string } };

export async function sendPhoto(
  endpoint: string,
  file: File | null,
): Promise<PhotoResponse> {
  try {
    const body = file ? new FormData() : undefined;
    if (file) body?.set("file", file);
    const response = await fetch(endpoint, {
      method: file ? "POST" : "DELETE",
      body,
    });
    return (await response.json()) as PhotoResponse;
  } catch {
    return {
      ok: false,
      error: { message: "Check your connection and try again." },
    };
  }
}

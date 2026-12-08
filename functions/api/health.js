
export async function onRequest() {
  return Response.json({
    success: true,
    name: "AI Documentary Studio",
    backend: "online",
    version: "1.0.0",
    message: "Documentary production backend is ready."
  });
}

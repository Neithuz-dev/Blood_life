export async function apiRequest(path, options = {}) {
  const token = sessionStorage.getItem("bloodlife-token");
  let response;
  try {
    response = await fetch(`/api${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new Error("Cannot reach the BloodLife API. Make sure the API server is running, then try again.");
  }

  const responseText = await response.text();
  let data;
  try {
    data = responseText ? JSON.parse(responseText) : null;
  } catch {
    throw new Error(`The API returned an unreadable response (HTTP ${response.status}). Restart the API server and try again.`);
  }
  if (!response.ok) {
    throw new Error(data?.message || `The API request failed (HTTP ${response.status}). Please try again.`);
  }
  if (!data) throw new Error("The API returned an empty response. Restart the API server and try again.");
  return data;
}

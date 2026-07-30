const API_URL = "http://localhost:5000/api/cricket";

export async function getLiveMatches() {
  const response = await fetch(`${API_URL}/live`);

  if (!response.ok) {
    throw new Error("Failed to fetch live matches");
  }

  return response.json();
}
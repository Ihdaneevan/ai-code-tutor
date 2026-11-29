const API = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\\/$/, '');

export async function tutorRequest(payload) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 90000);

  try {
    const response = await fetch(`${API}/api/tutor`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.error || `The tutor request failed (${response.status}).`);
    }
    return data;
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error('The AI took too long to respond. Please try again.');
    }
    if (error instanceof TypeError) {
      throw new Error('Cannot connect to the AI backend. Check that the Render service is live and VITE_API_URL points to it.');
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

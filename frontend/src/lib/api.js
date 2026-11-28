const API = import.meta.env.VITE_API_URL || 'http://localhost:5000';
export async function tutorRequest(payload) {
  const response = await fetch(`${API}/api/tutor`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'The tutor could not complete that request.');
  return data;
}

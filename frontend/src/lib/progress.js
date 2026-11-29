export function readProgressSnapshot() {
  const read = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback)); }
    catch { return fallback; }
  };
  return {
    lessons: read('codebuddyCompletedLessons', []),
    practice: read('codebuddyPracticeProgress', { completed: [], xp: 0 }),
    sessions: Number(localStorage.getItem('codebuddyCodingSessions') || 0),
    activity: read('codebuddyActivityDates', [])
  };
}
export function notifyProgressChange() {
  window.dispatchEvent(new Event('codebuddy:progress'));
}
export function recordActivity(countSession = false) {
  const today = new Date();
  const dateKey = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`;
  let dates = [];
  try { dates = JSON.parse(localStorage.getItem('codebuddyActivityDates') || '[]'); } catch {}
  if (!dates.includes(dateKey)) dates = [...dates, dateKey];
  localStorage.setItem('codebuddyActivityDates', JSON.stringify(dates));
  if (countSession) {
    const sessions = Number(localStorage.getItem('codebuddyCodingSessions') || 0) + 1;
    localStorage.setItem('codebuddyCodingSessions', String(sessions));
  }
  notifyProgressChange();
}
export function getStreak(dates = []) {
  const set = new Set(dates);
  const now = new Date();
  const keyFor = (date) => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
  let cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (!set.has(keyFor(cursor))) cursor.setDate(cursor.getDate()-1);
  let streak = 0;
  while (set.has(keyFor(cursor))) { streak += 1; cursor.setDate(cursor.getDate()-1); }
  return streak;
}

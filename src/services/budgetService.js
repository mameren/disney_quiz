export const saveBudgetRecord = async (userId, data) => {
  const res = await fetch('/api/budget', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, ...data }),
  });
  if (!res.ok) throw new Error('Failed to save budget record');
  return await res.json();
};

export const getBudgetHistory = async (userId, limit = 20) => {
  const res = await fetch(`/api/budget?userId=${encodeURIComponent(userId)}&limit=${limit}`);
  if (!res.ok) throw new Error('Failed to fetch budget history');
  return await res.json();
};

export const deleteBudgetRecord = async (id, userId) => {
  const res = await fetch(`/api/budget?id=${id}&userId=${encodeURIComponent(userId)}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error('Failed to delete budget record');
  return await res.json();
};

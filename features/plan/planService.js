export const savePlanHistory = async (userId, inputs, slots) => {
  const res = await fetch('/api/plan/history', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      userId,
      park:      inputs.park,
      groupType: inputs.groupType,
      groupSize: inputs.groupSize,
      purpose:   inputs.purpose,
      pace:      inputs.pace,
      duration:  inputs.duration,
      slots,
    }),
  });
  if (!res.ok) throw new Error('Failed to save plan history');
  return await res.json();
};

export const getPlanHistory = async (userId, limit = 20) => {
  const res = await fetch(`/api/plan/history?userId=${encodeURIComponent(userId)}&limit=${limit}`);
  if (!res.ok) throw new Error('Failed to fetch plan history');
  return await res.json();
};

export const deletePlanHistory = async (id, userId) => {
  const res = await fetch(`/api/plan/history?id=${id}&userId=${encodeURIComponent(userId)}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error('Failed to delete plan history');
  return await res.json();
};

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const handleResponse = async (res) => {
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
};

export const analyzeUser = async (formData) => {
  const res = await fetch(`${API_URL}/api/users/analyze`, { method: 'POST', body: formData });
  return handleResponse(res);
};

export const uploadGarment = async (formData) => {
  const res = await fetch(`${API_URL}/api/wardrobe/upload`, { method: 'POST', body: formData });
  return handleResponse(res);
};

export const getWardrobe = async (userId) => {
  const res = await fetch(`${API_URL}/api/wardrobe/${userId}`);
  return handleResponse(res);
};

export const recommendOutfit = async (userId, occasion) => {
  const res = await fetch(`${API_URL}/api/wardrobe/recommend`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, occasion }),
  });
  return handleResponse(res);
};
export async function createSession(quizId: string, token: string) {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/sessions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({ quizId }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || 'Не удалось создать сессию');
  }

  const result = await res.json();
  return result.data.session;
}

export async function getSession(id: string, token: string) {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/sessions/${id}`, {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    throw new Error('Failed to fetch session');
  }

  const result = await res.json();
  return result.data;
}

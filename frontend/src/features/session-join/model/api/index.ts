import axiosInstance from '@/shared/api/axios-instance';

export async function joinSession(code: string) {
  const res = await axiosInstance.get(`/sessions/join/${code}`);
  return res.data.data;
}

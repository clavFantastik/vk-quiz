import axiosInstance from '@/shared/api/axios-instance';

export async function registerUser(data: {
  email: string;
  password: string;
  name: string;
  role: string;
}) {
  try {
    const res = await axiosInstance.post('/auth/register', data);
    return res.data.data;
  } catch (error: any) {
    if (error.response?.data?.message) {
      throw new Error(error.response.data.message);
    }
    throw error;
  }
}

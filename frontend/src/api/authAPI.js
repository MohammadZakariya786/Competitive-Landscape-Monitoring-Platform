import api from './axiosConfig';

export async function register(payload) {
  try {
    const r = await api.post('/auth/register', payload);
    return r.data;
  } catch (err) {
    return { success: false, message: err?.response?.data?.message || err.message };
  }
}

export async function login(payload) {
  try {
    const r = await api.post('/auth/login', payload);
    return r.data;
  } catch (err) {
    return { success: false, message: err?.response?.data?.message || err.message };
  }
}

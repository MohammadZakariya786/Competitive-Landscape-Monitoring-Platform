import api from './axiosConfig';

export async function addCompetitor(payload) {
  try {
    const r = await api.post('/competitors', payload);
    return r.data;
  } catch (err) {
    return { success:false, message: err?.response?.data?.message || err.message };
  }
}

export async function listCompetitors() {
  try {
    const r = await api.get('/competitors');
    return r.data;
  } catch (err) {
    return { success:false, message: err?.response?.data?.message || err.message };
  }
}

export async function deleteCompetitor(id) {
  try {
    const r = await api.delete(`/competitors/${id}`);
    return r.data;
  } catch (err) {
    return { success:false, message: err?.response?.data?.message || err.message };
  }
}

// small wrapper using existing updateAPI or axiosConfig
import api from './axiosConfig';

export async function fetchRecentUpdates(limit = 200) {
  try {
    // use the existing endpoint /updates/recent which returns latest 50 by default.
    // For more coverage, backend could add ?limit param; here we call recent and fallback
    const r = await api.get('/updates/recent');
    return r.data;
  } catch (err) {
    return { success: false, message: err?.response?.data?.message || err.message };
  }
}

import api from './axiosConfig';


// Paginated + competitor filter
export async function listUpdates({ impact = '', competitor = '', page = 1, limit = 20 }) {
  try {
    const params = new URLSearchParams({ impact, competitor, page, limit });
    const r = await api.get(`/updates?${params.toString()}`);
    return r.data;
  } catch (err) {
    return { success: false, message: err?.response?.data?.message || err.message };
  }
}


export async function listRecentUpdates() {
  try {
    const r = await api.get('/updates/recent');
    return r.data;
  } catch (err) {
    return { success:false, message: err?.response?.data?.message || err.message };
  }
}


export async function listUpdatesByImpact(impact) {
  try {
    const r = await api.get(`/updates/impact?impact=${impact}`);
    return r.data;
  } catch (err) {
    return { success:false, message: err?.response?.data?.message || err.message };
  }
}

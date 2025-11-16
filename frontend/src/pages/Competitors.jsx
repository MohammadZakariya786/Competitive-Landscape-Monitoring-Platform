import React, { useEffect, useState } from "react";
import {
  listCompetitors,
  addCompetitor,
  deleteCompetitor,
} from "../api/competitorAPI";
import CompetitorCard from "../components/CompetitorCard";

import { toast } from "react-toastify";
import Swal from "sweetalert2";

export default function Competitors() {
  const [list, setList] = useState([]);
  const [form, setForm] = useState({ name: "", website: "", rss: "" });
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    fetchList();
  }, []);

  // Fetch Competitors
  async function fetchList() {
    setInitialLoading(true);
    const res = await listCompetitors();
    if (res.success) setList(res.data.competitors);
    setInitialLoading(false);
  }

  // Add Competitor
  async function submit(e) {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await addCompetitor(form);

      if (res.success) {
        setForm({ name: "", website: "", rss: "" });

        await fetchList();
        toast.success("Competitor added & updates fetched!");
      } else {
        toast.error(res.message || "Failed to add competitor");
      }
    } catch (err) {
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  // Delete Competitor with SweetAlert
  async function handleDelete(id) {
    const confirm = await Swal.fire({
      title: "Are you sure?",
      text: "This competitor will be removed.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, delete it!",
    });

    if (!confirm.isConfirmed) return;

    const res = await deleteCompetitor(id);
    if (res.success) {
      toast.success("Competitor removed!");
      fetchList();
    } else {
      toast.error(res.message || "Error removing competitor");
    }
  }

  return (
    <div className="space-y-6">

      {/* Add Competitor Form Card */}
      <div className="p-5 bg-white rounded-xl shadow border">
        <h3 className="text-lg font-semibold mb-3">Add Competitor</h3>

        <form
          onSubmit={submit}
          className="grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          <input
            required
            placeholder="Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="border p-2 rounded"
          />

          <input
            required
            placeholder="Website (https://...)"
            value={form.website}
            onChange={(e) => setForm({ ...form, website: e.target.value })}
            className="border p-2 rounded"
          />

          <input
            placeholder="RSS (optional)"
            value={form.rss}
            onChange={(e) => setForm({ ...form, rss: e.target.value })}
            className="border p-2 rounded"
          />

          <div className="md:col-span-3">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition shadow"
            >
              {loading ? "Adding..." : "Add Competitor"}
            </button>
          </div>
        </form>
      </div>

      {/* Competitors List */}
      <div>
        <h3 className="text-lg font-semibold mb-3">Your Competitors</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

          {/* Skeleton Loader */}
          {initialLoading &&
            [...Array(4)].map((_, i) => (
              <div
                key={i}
                className="h-32 bg-slate-200 animate-pulse rounded-xl shadow"
              ></div>
            ))}

          {/* Data List */}
          {!initialLoading &&
            list.map((c) => (
              <CompetitorCard
                key={c._id}
                comp={c}
                onDelete={handleDelete}
              />
            ))}

          {/* No Competitors */}
          {!initialLoading && list.length === 0 && (
            <div className="p-5 bg-white text-center text-slate-600 rounded-xl shadow border">
              No competitors added yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}










//backup

// import React, { useEffect, useState } from 'react';
// import { listCompetitors, addCompetitor, deleteCompetitor } from '../api/competitorAPI';
// import CompetitorCard from '../components/CompetitorCard';

// export default function Competitors() {
//   const [list, setList] = useState([]);
//   const [form, setForm] = useState({ name:'', website:'', rss:'' });
//   const [loading, setLoading] = useState(false);

//   useEffect(() => { fetch(); }, []);

//   async function fetch() {
//     setLoading(true);
//     const res = await listCompetitors();
//     if (res.success) setList(res.data.competitors);
//     setLoading(false);
//   }

//   async function submit(e) {
//   e.preventDefault();
//   setLoading(true); // show loading spinner
//   try {
//     const res = await addCompetitor(form);
//     if (res.success) {
//       setForm({ name:'', website:'', rss:'' });

//       // Immediately fetch the updates for this new competitor
//       // Since backend now runs instant scan, this will show data instantly
//       await fetch();

//       alert('Competitor added & latest updates fetched!');
//     } else {
//       alert(res.message || 'Failed');
//     }
//   } catch (err) {
//     console.error(err);
//     alert('Something went wrong');
//   } finally {
//     setLoading(false);
//   }
// }


//   async function handleDelete(id) {
//     if (!confirm('Delete this competitor?')) return;
//     const res = await deleteCompetitor(id);
//     if (res.success) fetch(); else alert(res.message || 'Error');
//   }

//   return (
//     <div className="space-y-4">
//       <div className="card">
//         <h3 className="text-lg font-semibold">Add Competitor</h3>
//         <form onSubmit={submit} className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3">
//           <input required placeholder="Name" value={form.name} onChange={e=>setForm({...form, name:e.target.value})} className="border p-2 rounded" />
//           <input required placeholder="Website (https://...)" value={form.website} onChange={e=>setForm({...form, website:e.target.value})} className="border p-2 rounded" />
//           <input placeholder="RSS (optional)" value={form.rss} onChange={e=>setForm({...form, rss:e.target.value})} className="border p-2 rounded" />
//           <div className="md:col-span-3">
//             <button type="submit" className="btn">Add Competitor</button>
//           </div>
//         </form>
//       </div>

//       <div>
//         <h3 className="text-lg font-semibold mb-3">Your Competitors</h3>
//         <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
//           {loading && <div className="card small-muted">Loading...</div>}
//           {list.map(c => <CompetitorCard key={c._id} comp={c} onDelete={handleDelete} />)}
//         </div>
//       </div>
//     </div>
//   );
// }

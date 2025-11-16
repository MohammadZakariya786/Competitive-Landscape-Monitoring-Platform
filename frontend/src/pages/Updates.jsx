import React, { useEffect, useState } from "react";
import { listUpdates } from "../api/updateAPI";
import UpdateCard from "../components/UpdateCard";
import { listCompetitors } from "../api/competitorAPI";

export default function Updates() {
  const [updates, setUpdates] = useState([]);
  const [impact, setImpact] = useState("");
  const [competitor, setCompetitor] = useState("");
  const [competitors, setCompetitors] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);

  // Fetch competitor list
  useEffect(() => {
    async function fetchCompetitors() {
      const res = await listCompetitors();
      if (res.success) setCompetitors(res.data.competitors);
    }
    fetchCompetitors();
  }, []);

  // Fetch updates when filters or page change
  useEffect(() => {
    fetchUpdates();
  }, [impact, competitor, page]);

  async function fetchUpdates() {
    setLoading(true);
    const res = await listUpdates({ impact, competitor, page, limit: 20 });
    if (res.success) {
      setUpdates(res.data.updates);
      setTotalPages(res.data.totalPages);
    }
    setLoading(false);
  }

  const handleImpactChange = (e) => {
    setImpact(e.target.value);
    setPage(1);
  };

  const handleCompetitorChange = (e) => {
    setCompetitor(e.target.value);
    setPage(1);
  };

  const handlePageChange = (p) => {
    if (p < 1 || p > totalPages) return;
    setPage(p);
  };

  return (
    <div className="w-full px-3 sm:px-4 md:px-6 lg:px-10">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-4">
        <h2 className="text-2xl md:text-3xl font-bold bg-linear-to-r from-sky-600 to-blue-500 bg-clip-text text-transparent">
          All Updates
        </h2>

        {/* Filters */}
        <div className="flex flex-col xs:flex-row sm:flex-row md:flex-row gap-3 w-full sm:w-auto">
          
          <select
            value={impact}
            onChange={handleImpactChange}
            className="px-4 py-2 bg-white border border-slate-300 rounded-xl shadow-sm focus:ring-2 focus:ring-sky-400 w-full sm:w-auto"
          >
            <option value="">All impacts</option>
            <option value="high">High Impact</option>
            <option value="medium">Medium Impact</option>
            <option value="low">Low Impact</option>
          </select>

          <select
            value={competitor}
            onChange={handleCompetitorChange}
            className="px-4 py-2 bg-white border border-slate-300 rounded-xl shadow-sm focus:ring-2 focus:ring-sky-400 w-full sm:w-auto"
          >
            <option value="">All competitors</option>
            {competitors.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>

        </div>
      </div>

      {/* Updates List */}
      <div className="space-y-4">
        {loading && (
          <div className="p-6 text-center rounded-xl bg-slate-50 text-slate-500 border border-slate-200">
            Loading...
          </div>
        )}

        {!loading && updates.length === 0 && (
          <div className="p-6 text-center rounded-xl bg-slate-50 text-slate-500 border border-slate-200">
            No updates found.
          </div>
        )}

        {!loading &&
          updates.map((u) => (
            <div
              key={u._id}
              className="transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
            >
              <UpdateCard update={u} />
            </div>
          ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex flex-wrap justify-center items-center gap-2 mt-6">

          {/* Prev */}
          <button
            onClick={() => handlePageChange(page - 1)}
            className="px-3 py-1 bg-white border rounded disabled:opacity-50"
            disabled={page === 1}
          >
            Prev
          </button>

          {/* Page Numbers */}
          {(() => {
            const pageWindow = 10;
            let startPage = Math.floor((page - 1) / pageWindow) * pageWindow + 1;
            let endPage = Math.min(startPage + pageWindow - 1, totalPages);

            const pages = [];
            for (let p = startPage; p <= endPage; p++) pages.push(p);

            return pages.map((p) => (
              <button
                key={p}
                onClick={() => handlePageChange(p)}
                className={`px-3 py-1 border rounded ${
                  p === page ? "bg-sky-500 text-white" : "bg-white"
                }`}
              >
                {p}
              </button>
            ));
          })()}

          {/* Next */}
          <button
            onClick={() => handlePageChange(page + 1)}
            className="px-3 py-1 bg-white border rounded disabled:opacity-50"
            disabled={page === totalPages}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}



//(backup:-)
// import React, { useEffect, useState } from "react";
// import { listUpdates } from "../api/updateAPI";
// import UpdateCard from "../components/UpdateCard";
// import { listCompetitors } from "../api/competitorAPI";

// export default function Updates() {
//   const [updates, setUpdates] = useState([]);
//   const [impact, setImpact] = useState("");
//   const [competitor, setCompetitor] = useState("");
//   const [competitors, setCompetitors] = useState([]);
//   const [page, setPage] = useState(1);
//   const [totalPages, setTotalPages] = useState(1);
//   const [loading, setLoading] = useState(false);

//   // Fetch competitor list for filter dropdown
//   useEffect(() => {
//     async function fetchCompetitors() {
//       const res = await listCompetitors();
//       if (res.success) setCompetitors(res.data.competitors);
//     }
//     fetchCompetitors();
//   }, []);

//   // Fetch updates whenever filters or page change
//   useEffect(() => {
//     fetchUpdates();
//   }, [impact, competitor, page]);

//   async function fetchUpdates() {
//     setLoading(true);
//     const res = await listUpdates({ impact, competitor, page, limit: 20 });
//     if (res.success) {
//       setUpdates(res.data.updates);
//       setTotalPages(res.data.totalPages);
//     }
//     setLoading(false);
//   }

//   const handleImpactChange = (e) => {
//     setImpact(e.target.value);
//     setPage(1); // reset to page 1
//   };

//   const handleCompetitorChange = (e) => {
//     setCompetitor(e.target.value);
//     setPage(1); // reset to page 1
//   };

//   const handlePageChange = (p) => {
//     if (p < 1 || p > totalPages) return;
//     setPage(p);
//   };

//   return (
//     <div className="w-full">
//       {/* Page Header */}
//       <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-3">
//         <h2 className="text-2xl font-bold bg-linear-to-r from-sky-600 to-blue-500 bg-clip-text text-transparent">
//           All Updates
//         </h2>

//         <div className="flex flex-col sm:flex-row gap-3">
//           <select
//             value={impact}
//             onChange={handleImpactChange}
//             className="px-4 py-2 bg-white border border-slate-300 rounded-xl shadow-sm focus:ring-2 focus:ring-sky-400"
//           >
//             <option value="">All impacts</option>
//             <option value="high">High Impact</option>
//             <option value="medium">Medium Impact</option>
//             <option value="low">Low Impact</option>
//           </select>

//           <select
//             value={competitor}
//             onChange={handleCompetitorChange}
//             className="px-4 py-2 bg-white border border-slate-300 rounded-xl shadow-sm focus:ring-2 focus:ring-sky-400"
//           >
//             <option value="">All competitors</option>
//             {competitors.map((c) => (
//               <option key={c._id} value={c._id}>
//                 {c.name}
//               </option>
//             ))}
//           </select>
//         </div>
//       </div>

//       {/* Updates List */}
//       <div className="space-y-4">
//         {loading && (
//           <div className="p-6 text-center rounded-xl bg-slate-50 text-slate-500 border border-slate-200">
//             Loading...
//           </div>
//         )}

//         {!loading && updates.length === 0 && (
//           <div className="p-6 text-center rounded-xl bg-slate-50 text-slate-500 border border-slate-200">
//             No updates found.
//           </div>
//         )}

//         {!loading &&
//           updates.map((u) => (
//             <div
//               key={u._id}
//               className="transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
//             >
//               <UpdateCard update={u} />
//             </div>
//           ))}
//       </div>

//       {/* Pagination */}
//       {totalPages > 1 && (
//         <div className="flex justify-center items-center gap-2 mt-6">
//           <button
//             onClick={() => handlePageChange(page - 1)}
//             className="px-3 py-1 bg-white border rounded"
//             disabled={page === 1}
//           >
//             Prev
//           </button>

//           {(() => {
//       const pageWindow = 10; // max 10 pages displayed at once
//       let startPage = Math.floor((page - 1) / pageWindow) * pageWindow + 1;
//       let endPage = Math.min(startPage + pageWindow - 1, totalPages);
//       const pages = [];
//       for (let p = startPage; p <= endPage; p++) pages.push(p);
//       return pages.map((p) => (
//         <button
//           key={p}
//           onClick={() => handlePageChange(p)}
//           className={`px-3 py-1 border rounded ${
//             p === page ? "bg-sky-500 text-white" : "bg-white"
//           }`}
//         >
//           {p}
//         </button>
//       ));
//     })()}

//           <button
//             onClick={() => handlePageChange(page + 1)}
//             className="px-3 py-1 bg-white border rounded"
//             disabled={page === totalPages}
//           >
//             Next
//           </button>
//         </div>
//       )}
//     </div>  
//   );
// }


// past code

// import React, { useEffect, useState } from "react";
// import { listUpdatesByImpact } from "../api/updateAPI";
// import UpdateCard from "../components/UpdateCard";

// export default function Updates() {
//   const [impact, setImpact] = useState("");
//   const [updates, setUpdates] = useState([]);

//   useEffect(() => {
//     fetch();
//   }, [impact]);

//   async function fetch() {
//     const res = await listUpdatesByImpact(impact);
//     if (res.success) setUpdates(res.data.updates);
//   }

//   return (
//     <div className="w-full">
//       {/* Page Header */}
//       <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
//         <h2 className="text-2xl font-bold bg-linear-to-r from-sky-600 to-blue-500 bg-clip-text text-transparent">
//           All Updates
//         </h2>

//         <select
//           value={impact}
//           onChange={(e) => setImpact(e.target.value)}
//           className="mt-3 sm:mt-0 px-4 py-2 bg-white border border-slate-300 rounded-xl shadow-sm focus:ring-2 focus:ring-sky-400"
//         >
//           <option value="">All impacts</option>
//           <option value="high">High Impact</option>
//           <option value="medium">Medium Impact</option>
//           <option value="low">Low Impact</option>
//         </select>
//       </div>

//       {/* Updates List */}
//       <div className="space-y-4">
//         {updates.length === 0 && (
//           <div className="p-6 text-center rounded-xl bg-slate-50 text-slate-500 border border-slate-200">
//             No updates found.
//           </div>
//         )}

//         {updates.map((u) => (
//           <div
//             key={u._id}
//             className="transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
//           >
//             <UpdateCard update={u} />
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// }

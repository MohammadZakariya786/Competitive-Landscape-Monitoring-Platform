import React, { useState } from 'react';

function impactClass(impact) {
  if (impact === 'high') return 'border-l-4 border-red-500';
  if (impact === 'medium') return 'border-l-4 border-yellow-400';
  return 'border-l-4 border-green-400';
}

export default function UpdateCard({ update }) {
  const [imageError, setImageError] = useState(false);

  return (
    <div className={`card ${impactClass(update.impact)} p-4`}>
      <div className="flex flex-col sm:flex-row items-start justify-between gap-4">

        {/* Image */}
        {update.image && !imageError && (
          <div className="shrink-0 sm:w-24 sm:h-24 w-full">
            <img
              src={update.image}
              alt={update.title}
              className="w-full sm:w-24 sm:h-24 h-40 object-cover rounded-lg"
              onError={() => setImageError(true)}
              loading="lazy"
            />
          </div>
        )}

        {/* Middle Content */}
        <div className="flex-1 w-full">
          <div className="text-md font-semibold wrap-break-word">{update.title}</div>
          <div className="small-muted text-sm mt-1">
            {update.competitor?.name} • {new Date(update.detectedAt).toLocaleString()}
          </div>

          <div className="mt-2 line-clamp-2 wrap-break-word">{update.summary}</div>

          <a
            href={update.url}
            target="_blank"
            rel="noreferrer"
            className="text-sm text-sky-600 underline mt-2 inline-block"
          >
            View Source
          </a>
        </div>

        {/* Right Section */}
        <div className="text-left sm:text-right shrink-0 w-full sm:w-auto mt-3 sm:mt-0">
          <div className="small-muted text-sm">Type</div>
          <div className="font-medium wrap-break-word">{update.type}</div>

          <div className="small-muted text-sm mt-3">Impact</div>
          <div className="font-medium wrap-break-word">{update.impact}</div>
        </div>

      </div>
    </div>
  );
}




// backup
// import React, { useState } from 'react';

// function impactClass(impact) {
//   if (impact === 'high') return 'border-l-4 border-red-500';
//   if (impact === 'medium') return 'border-l-4 border-yellow-400';
//   return 'border-l-4 border-green-400';
// }

// export default function UpdateCard({ update }) {
//   const [imageError, setImageError] = useState(false);
  
//   return (
//     <div className={`card ${impactClass(update.impact)}`}>
//       <div className="flex items-start justify-between gap-4">
//         {/* Image if available and not errored */}
//         {update.image && !imageError && (
//           <div className="shrink-0">
//             <img 
//               src={update.image} 
//               alt={update.title}
//               className="w-24 h-24 object-cover rounded-lg"
//               onError={() => setImageError(true)}
//               loading="lazy"
//             />
//           </div>
//         )}
        
//         <div className="flex-1">
//           <div className="text-md font-semibold">{update.title}</div>
//           <div className="small-muted">{update.competitor?.name} • {new Date(update.detectedAt).toLocaleString()}</div>
//           <div className="mt-2 line-clamp-2">{update.summary}</div>
//           <a href={update.url} target="_blank" rel="noreferrer" className="text-sm text-sky-600 underline mt-2 inline-block">View Source</a>
//         </div>
        
//         <div className="text-right shrink-0">
//           <div className="small-muted">Type</div>
//           <div className="font-medium">{update.type}</div>
//           <div className="small-muted mt-3">Impact</div>
//           <div className="font-medium">{update.impact}</div>
//         </div>
//       </div>
//     </div>
//   );
// }

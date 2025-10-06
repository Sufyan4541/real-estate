"use client";

import React, { useState } from "react";
import axios from "axios";

interface SearchBoxProps {
  onSelectLocation: (lat: number, lng: number, address: string) => void;
}

export default function SearchBox({ onSelectLocation }: SearchBoxProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any[]>([]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    const res = await axios.get(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}`
    );

    setResults(res.data);
  };

  return (
    <div className="mb-4">
      <form onSubmit={handleSearch} className="flex gap-2">
        <input
          type="text"
          placeholder="Search address or place"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="flex-1 border border-gray-300 p-3 rounded-lg text-black"
        />
        <button
          type="submit"
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-all"
        >
          Search
        </button>
      </form>

      {results.length > 0 && (
        <ul className="mt-2 bg-white border border-gray-200 rounded-lg shadow-md max-h-60 overflow-auto">
          {results.map((place) => (
            <li
              key={place.place_id}
              onClick={() => {
                onSelectLocation(parseFloat(place.lat), parseFloat(place.lon), place.display_name);
                setResults([]);
                setQuery(place.display_name);
              }}
              className="p-2 hover:bg-indigo-100 cursor-pointer text-sm text-gray-700"
            >
              {place.display_name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}































// "use client";

// import React, { useEffect, useRef, useState } from "react";

// type Suggestion = {
//   place_id: number;
//   display_name: string;
//   lat: string;
//   lon: string;
// };

// interface Props {
//   placeholder?: string;
//   onSelect: (lat: number, lng: number, display_name?: string) => void;
//   // optional: initial query text
//   initialQuery?: string;
// }

// export default function SearchBox({ placeholder = "Search location...", onSelect, initialQuery = "" }: Props) {
//   const [query, setQuery] = useState(initialQuery);
//   const [results, setResults] = useState<Suggestion[]>([]);
//   const [loading, setLoading] = useState(false);
//   const abortRef = useRef<AbortController | null>(null);
//   const debounceRef = useRef<number | null>(null);

//   useEffect(() => {
//     // cleanup on unmount
//     return () => {
//       if (abortRef.current) abortRef.current.abort();
//       if (debounceRef.current) clearTimeout(debounceRef.current);
//     };
//   }, []);

//   function fetchSuggestions(q: string) {
//     if (!q) {
//       setResults([]);
//       return;
//     }
//     if (abortRef.current) abortRef.current.abort();
//     abortRef.current = new AbortController();
//     setLoading(true);

//     // Nominatim search endpoint (free). Add &limit=5
//     const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=6&q=${encodeURIComponent(
//       q
//     )}`;

//     // Nominatim asks for identification in headers (User-Agent/email). Browser can't set UA reliably.
//     // For heavy usage use your own proxy or a paid geocoding service (Mapbox/OpenCage).
//     fetch(url, { signal: abortRef.current.signal })
//       .then((r) => r.json())
//       .then((data: Suggestion[]) => {
//         setResults(data || []);
//       })
//       .catch((err) => {
//         if (err.name !== "AbortError") {
//           console.error("Search error", err);
//         }
//       })
//       .finally(() => setLoading(false));
//   }

//   const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const v = e.target.value;
//     setQuery(v);
//     if (debounceRef.current) clearTimeout(debounceRef.current);
//     debounceRef.current = window.setTimeout(() => fetchSuggestions(v), 300); // 300ms debounce
//   };

//   const choose = (s: Suggestion) => {
//     setQuery(s.display_name);
//     setResults([]);
//     onSelect(parseFloat(s.lat), parseFloat(s.lon), s.display_name);
//   };

//   return (
//     <div className="relative">
//       <input
//         value={query}
//         onChange={onChange}
//         placeholder={placeholder}
//         className="w-full border p-2 rounded"
//       />
//       {loading && <div className="absolute right-2 top-2">...</div>}
//       {results.length > 0 && (
//         <ul className="absolute z-50 left-0 right-0 mt-1 bg-white border rounded max-h-56 overflow-auto">
//           {results.map((r) => (
//             <li
//               key={r.place_id}
//               className="p-2 hover:bg-gray-100 cursor-pointer"
//               onClick={() => choose(r)}
//             >
//               {r.display_name}
//             </li>
//           ))}
//         </ul>
//       )}
//     </div>
//   );
// }

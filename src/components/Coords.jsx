import React from "react";

export default function CoordinatesOverlay({ col, row }) {
  if (col === null || row === null) return null; // hide if not hovering

  return (
    <div className="absolute bottom-2 left-2 bg-gray-800 text-white px-3 py-1 rounded shadow-md text-sm select-none pointer-events-none">
      ({col}, {row})
    </div>
  );
}

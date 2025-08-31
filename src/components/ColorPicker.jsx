import { useState, useEffect } from "react";

export default function ColorPicker({ currentColor, setCurrentColor }) {
  const [customColor, setCustomColor] = useState("#000000");
  const [alpha, setAlpha] = useState(1);
  const [savedColors, setSavedColors] = useState(() => {
    // Initialize from localStorage
    const stored = localStorage.getItem("pixelArtCustomColors");
    return stored ? JSON.parse(stored) : [];
  });

  // Save colors to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem("pixelArtCustomColors", JSON.stringify(savedColors));
  }, [savedColors]);

  const addCustomColor = () => {
    if (!customColor) return;

    // Create rgba string
    const r = parseInt(customColor.slice(1, 3), 16);
    const g = parseInt(customColor.slice(3, 5), 16);
    const b = parseInt(customColor.slice(5, 7), 16);
    const rgbaColor = `rgba(${r},${g},${b},${alpha})`;

    if (!savedColors.includes(rgbaColor)) {
      setSavedColors([...savedColors, rgbaColor]);
    }

    setCurrentColor(rgbaColor);
    setCustomColor("#000000");
    setAlpha(1);
  };

  const deleteColor = (color) => {
    setSavedColors(savedColors.filter((c) => c !== color));
    if (currentColor === color) setCurrentColor("black");
  };

  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-sm font-semibold">Pick Color</h3>

      {/* Default colors */}
      <div className="grid grid-cols-6 gap-1">
        {["black", "white"].map((color) => (
          <button
            key={color}
            onClick={() => setCurrentColor(color)}
            style={{ backgroundColor: color }}
            className={`w-7 h-7 rounded border-2 ${
              currentColor === color ? "border-yellow-400" : "border-gray-300"
            }`}
          />
        ))}
      </div>

      {/* Saved custom colors */}
      {savedColors.length > 0 && (
        <div className="grid grid-cols-6 gap-1">
          {savedColors.map((color) => (
            <div key={color} className="relative">
              <button
                onClick={() => setCurrentColor(color)}
                style={{ backgroundColor: color }}
                className={`w-7 h-7 rounded border-2 ${
                  currentColor === color ? "border-yellow-400" : "border-gray-300"
                }`}
              />
              <button
                onClick={() => deleteColor(color)}
                className="absolute -top-1 -right-1 w-4 h-4 text-xs text-white bg-red-500 rounded-full flex items-center justify-center hover:bg-red-600"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Add new color with alpha */}
      <div className="flex flex-col gap-1 mt-2">
        <div className="flex gap-1">
          <input
            type="color"
            value={customColor}
            onChange={(e) => setCustomColor(e.target.value)}
            className="flex-1 h-8 p-0 border-2 border-gray-300 rounded cursor-pointer"
          />
          <button
            onClick={addCustomColor}
            className="px-2 py-1 bg-yellow-500 text-white rounded hover:bg-yellow-600"
          >
            Add
          </button>
        </div>
        <label className="flex items-center gap-2 text-sm">
          Alpha:
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={alpha}
            onChange={(e) => setAlpha(parseFloat(e.target.value))}
            className="h-4 w-24"
          />
          <span className="w-10 text-right">{Math.round(alpha * 100)}%</span>
        </label>
      </div>
    </div>
  );
}

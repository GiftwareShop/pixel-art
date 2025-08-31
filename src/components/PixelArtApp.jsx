import { useState, useRef, useEffect } from "react";

import Coords from "./Coords"
import ColorPicker from "./ColorPicker"

export default function PixelArtCanvas() {
  const [rows, setRows] = useState(32);
  const [cols, setCols] = useState(32);
  const [cellSize, setCellSize] = useState(20);
  const [showGrid, setShowGrid] = useState(true);

  const [tempRows, setTempRows] = useState(rows);
  const [tempCols, setTempCols] = useState(cols);
  const [tempCellSize, setTempCellSize] = useState(cellSize);

  const [targetCol, setTargetCol] = useState(null);
  const [targetRow, setTargetRow] = useState(null);

  const [currentColor, setCurrentColor] = useState("black");


  const canvasRef = useRef(null);
  const gridRef = useRef(
    Array.from({ length: rows }, () => Array(cols).fill(false))
  );

  const mouseDownRef = useRef(false); // use ref instead of state

const drawGrid = () => {
  const canvas = canvasRef.current;
  const ctx = canvas.getContext("2d");
  canvas.width = cols * cellSize;
  canvas.height = rows * cellSize;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      // Fill with the stored color, default to white
      const cellColor = gridRef.current[r][c] || "white";
      ctx.fillStyle = cellColor;
      ctx.fillRect(c * cellSize, r * cellSize, cellSize, cellSize);

      // Draw grid lines if enabled
      if (showGrid) {
        ctx.strokeStyle = "#ccc";
        ctx.strokeRect(c * cellSize, r * cellSize, cellSize, cellSize);
      }
    }
  }
};


  useEffect(() => {
    drawGrid();
  }, [rows, cols, cellSize, showGrid]);

  const getCellFromMouse = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const col = Math.floor(x / cellSize);
    const row = Math.floor(y / cellSize);
    return { row, col };
  };

const handleDraw = (e) => {
  if (!mouseDownRef.current) return;
  const { row, col } = getCellFromMouse(e);
  if (row >= 0 && row < rows && col >= 0 && col < cols) {
    // Store the selected color instead of `true`
    gridRef.current[row][col] = currentColor;
    drawGrid();
  }
};

  const canvasMouseDown = (e) => {
    mouseDownRef.current = true;
    handleDraw(e);
  };

  const canvasMouseUp = () => {
    mouseDownRef.current = false;
  };

  const canvasMouseMove = (e) => {
    const { row, col } = getCellFromMouse(e);
    setTargetCol(col);
    setTargetRow(row);
    handleDraw(e);
  };

const applySettings = () => {
  const newRows = Math.max(1, parseInt(tempRows));
  const newCols = Math.max(1, parseInt(tempCols));
  const newSize = Math.max(1, parseInt(tempCellSize));

  // Create a new grid preserving old colors where possible
  const newGrid = Array.from({ length: newRows }, (_, r) =>
    Array.from({ length: newCols }, (_, c) => {
      if (r < rows && c < cols) {
        return gridRef.current[r][c]; // keep old color
      }
      return false; // new cells are empty
    })
  );

  setRows(newRows);
  setCols(newCols);
  setCellSize(newSize);
  gridRef.current = newGrid;

  drawGrid();
};


  const clearCanvas = () => {
    gridRef.current = Array.from({ length: rows }, () => Array(cols).fill(false));
    drawGrid();
  };

  const downloadPNG = () => {
    const canvas = canvasRef.current;
    const link = document.createElement("a");
    link.download = "pixel-art.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  return (
    <div className="flex h-screen">
      {/* Sidebar */}
      <div className="w-56 bg-gray-800 text-white p-4 flex flex-col gap-4">
        <h2 className="text-xl font-mono">Pixel Art</h2>
        <hr />
        <h3 className="font-bold">Tools</h3>

        <label className="flex flex-col text-sm">
          Rows:
          <input
            type="number"
            min="1"
            value={tempRows}
            onChange={(e) => setTempRows(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && applySettings()}
            className="mt-1 px-2 py-1 rounded bg-gray-200 text-black focus:outline-none focus:ring-2 focus:ring-yellow-400"
          />
        </label>

        <label className="flex flex-col text-sm">
          Columns:
          <input
            type="number"
            min="1"
            value={tempCols}
            onChange={(e) => setTempCols(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && applySettings()}
            className="mt-1 px-2 py-1 rounded bg-gray-200 text-black focus:outline-none focus:ring-2 focus:ring-yellow-400"
          />
        </label>

        <label className="flex flex-col text-sm">
          Cell Size:
          <input
            type="number"
            min="1"
            value={tempCellSize}
            onChange={(e) => setTempCellSize(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && applySettings()}
            className="mt-1 px-2 py-1 rounded bg-gray-200 text-black focus:outline-none focus:ring-2 focus:ring-yellow-400"
          />
        </label>

        <button
          onClick={applySettings}
          className="w-full rounded-lg bg-yellow-500 px-3 py-2 font-medium hover:bg-yellow-600"
        >
          Apply Settings
        </button>

        <button
          onClick={clearCanvas}
          className="w-full rounded-lg bg-red-500 px-3 py-2 font-medium hover:bg-red-600"
        >
          Clear
        </button>

        <button
          onClick={() => setShowGrid(!showGrid)}
          className="w-full rounded-lg bg-blue-500 px-3 py-2 font-medium hover:bg-blue-600"
        >
          {showGrid ? "Hide Grid" : "Show Grid"}
        </button>

        <button
          onClick={downloadPNG}
          className="w-full rounded-lg bg-green-500 px-3 py-2 font-medium hover:bg-green-600"
        >
          Download PNG
        </button>

        <ColorPicker currentColor={currentColor} setCurrentColor={setCurrentColor} />
      </div>

      {/* Canvas */}
      <div className="flex-1 flex items-center justify-center bg-gray-100 overflow-auto relative">
        <canvas
          ref={canvasRef}
          onMouseDown={canvasMouseDown}
          onMouseUp={canvasMouseUp}
          onMouseLeave={canvasMouseUp}
          onMouseMove={canvasMouseMove}
          className="border border-gray-400 cursor-crosshair"
        />

        {/* Coordinates overlay */}
        <Coords col={targetCol} row={targetRow} />
      </div>
    </div>
  );
}

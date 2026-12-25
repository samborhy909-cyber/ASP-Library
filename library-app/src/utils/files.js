// Shrinks an image so it fits in browser storage.
export const shrink = async (file) => {
  const img = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  canvas.width = 240; canvas.height = 360;
  const k = Math.max(240 / img.width, 360 / img.height);
  canvas.getContext("2d").drawImage(img, (240 - img.width * k) / 2, (360 - img.height * k) / 2, img.width * k, img.height * k);
  return canvas.toDataURL("image/jpeg", 0.75);
};

export const downloadCsv = (file, rows) => {
  // Quote every cell and neutralise spreadsheet formulas; the BOM keeps Khmer readable in Excel.
  const cell = (v) => `"${String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob(["\ufeff" + rows.map((r) => r.map(cell).join(",")).join("\r\n")], { type: "text/csv" }));
  link.download = file;
  link.click();
  URL.revokeObjectURL(link.href);
};

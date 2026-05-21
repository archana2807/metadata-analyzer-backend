const pdfParse = require("pdf-parse");

function parseDate(pdfDate) {
  if (!pdfDate || !pdfDate.startsWith("D:")) return null;

  const y = pdfDate.slice(2, 6);
  const m = pdfDate.slice(6, 8);
  const d = pdfDate.slice(8, 10);
  const h = pdfDate.slice(10, 12);
  const min = pdfDate.slice(12, 14);
  const s = pdfDate.slice(14, 16);

  return new Date(`${y}-${m}-${d}T${h}:${min}:${s}`);
}

module.exports = async function extractPdf(buffer) {
  const data = await pdfParse(buffer);

  return {
    title: data.info?.Title || null,
    author: data.info?.Author || null,
    creator: data.info?.Creator || null,
    producer: data.info?.Producer || null,
    created_date: parseDate(data.info?.CreationDate),
    modified_date: parseDate(data.info?.ModDate),
    page_count: data.numpages || null,
    file_size: buffer.length
  };
};
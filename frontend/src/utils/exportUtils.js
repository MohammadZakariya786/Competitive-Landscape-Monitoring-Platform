import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export function exportCSV(scores) {
  if (!scores || scores.length === 0) {
    alert("No data available!");
    return;
  }

  const header = "Competitor,Score,Updates,High,Medium,Low\n";
  const rows = scores
    .map(s => `${s.name},${s.score},${s.count},${s.high},${s.medium},${s.low}`)
    .join("\n");

  const csv = header + rows;

  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "competitor_report.csv";
  a.click();
  URL.revokeObjectURL(url);
}

export function exportPDF(scores) {
  if (!scores || scores.length === 0) {
    alert("No data available!");
    return;
  }

  const pdf = new jsPDF();

  pdf.setFontSize(18);
  pdf.text("Competitor Activity Report", 14, 20);

  pdf.setFontSize(11);
  pdf.text(`Generated On: ${new Date().toLocaleString()}`, 14, 28);

  const tableData = scores.map((s, i) => [
    i + 1,
    s.name,
    s.score,
    s.count,
    s.high,
    s.medium,
    s.low
  ]);

  autoTable(pdf, {
    startY: 40,
    head: [["#", "Competitor", "Score", "Updates", "High", "Medium", "Low"]],
    body: tableData
  });

  pdf.save("competitor_report.pdf");
}

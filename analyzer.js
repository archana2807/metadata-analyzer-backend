const extractPdf = require("./extractPdf");
const crypto = require("crypto");

module.exports = async function analyzeFile(file) {
  const hash = crypto.createHash("sha256").update(file.buffer).digest("hex");

  const metadata = await extractPdf(file.buffer);

  const findings = analyzeMetadata(metadata);
  const risk = calculateRisk(findings);

  return {
    document_name: file.originalname,
    file_type: "application/pdf",

    metadata_risk_score: risk.score,
    metadata_risk_level: risk.level,

    summary:
      "The document contains metadata patterns that may indicate post-creation modification. These signals should be reviewed but do not confirm tampering.",

    extracted_metadata: {
      created_date: metadata.created_date,
      modified_date: metadata.modified_date,
      creator: metadata.creator,
      producer: metadata.producer,
      author: metadata.author,
      page_count: metadata.page_count
    },

    findings,
    recommended_action:
      "Review the document manually if it is part of a high-value or sensitive process.",

    sha256: hash
  };
};

function analyzeMetadata(meta) {
  const findings = [];

  if (!meta.created_date && !meta.modified_date) {
    findings.push({
      title: "Missing creation and modification dates",
      severity: "High",
      confidence: 0.8,
      explanation: "Both created and modified timestamps are missing."
    });
  }

  if (
    meta.created_date &&
    meta.modified_date &&
    meta.modified_date < meta.created_date
  ) {
    findings.push({
      title: "Modified date earlier than creation date",
      severity: "High",
      confidence: 0.9,
      explanation: "Modification timestamp occurs before creation timestamp."
    });
  }

  if (!meta.author) {
    findings.push({
      title: "Missing author metadata",
      severity: "Low",
      confidence: 0.4,
      explanation: "Author field is empty, common in many PDF tools."
    });
  }

  if (
    meta.creator &&
    meta.producer &&
    meta.creator !== meta.producer
  ) {
    findings.push({
      title: "Creator and producer mismatch",
      severity: "Low",
      confidence: 0.6,
      explanation: "Different tools used for creation and export."
    });
  }

  if (meta.file_size > 5 * 1024 * 1024) {
    findings.push({
      title: "Large file size detected",
      severity: "Low",
      confidence: 0.3,
      explanation: "Large PDFs may indicate embedded content."
    });
  }

 if (findings.length === 0) {
  findings.push({
    title: "Metadata appears consistent",
    severity: "Info",
    confidence: 1.0,
    explanation:
      "No suspicious patterns detected. However, metadata consistency alone does not guarantee document authenticity."
  });
}

  return findings;
}

function calculateRisk(findings) {
  let score = 0;

  for (const f of findings) {
    if (f.severity === "Info") continue;

    if (f.severity === "Low") score += 5;
    if (f.severity === "Medium") score += 10;
    if (f.severity === "High") score += 20;

    score += f.confidence * 10;
  }

  if (score > 100) score = 100;

  let level = "Low";
  if (score > 65) level = "High";
  else if (score > 30) level = "Medium";

  return { score, level };
}
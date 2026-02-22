import jsPDF from "jspdf";

interface ResumeSection {
  title: string;
  content: string;
}

function parseTailoredResume(text: string): ResumeSection[] {
  const sections: ResumeSection[] = [];
  const lines = text.split("\n");
  let currentSection: ResumeSection | null = null;
  let contentLines: string[] = [];

  for (const line of lines) {
    // Detect section headers (lines in ALL CAPS or with common header patterns)
    const trimmed = line.trim();
    if (
      trimmed.length > 0 &&
      (trimmed === trimmed.toUpperCase() && trimmed.length > 2 && trimmed.length < 60 && /[A-Z]/.test(trimmed)) ||
      /^(#{1,3})\s+/.test(trimmed)
    ) {
      // Save previous section
      if (currentSection) {
        currentSection.content = contentLines.join("\n").trim();
        sections.push(currentSection);
      }
      currentSection = {
        title: trimmed.replace(/^#{1,3}\s+/, "").replace(/[*_]/g, ""),
        content: "",
      };
      contentLines = [];
    } else {
      contentLines.push(trimmed);
    }
  }

  // Push last section
  if (currentSection) {
    currentSection.content = contentLines.join("\n").trim();
    sections.push(currentSection);
  }

  // If no sections were detected, create a single section
  if (sections.length === 0) {
    sections.push({ title: "", content: text.trim() });
  }

  return sections;
}

export function generateResumePDF(
  tailoredText: string,
  candidateName: string = "Resume"
): jsPDF {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  const contentWidth = pageWidth - margin * 2;
  let yPos = 20;

  const checkPageBreak = (needed: number) => {
    const pageHeight = doc.internal.pageSize.getHeight();
    if (yPos + needed > pageHeight - 20) {
      doc.addPage();
      yPos = 20;
    }
  };

  // Title / Name
  if (candidateName && candidateName !== "Resume") {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.text(candidateName.toUpperCase(), pageWidth / 2, yPos, {
      align: "center",
    });
    yPos += 10;

    // Divider line
    doc.setDrawColor(59, 130, 246);
    doc.setLineWidth(0.5);
    doc.line(margin, yPos, pageWidth - margin, yPos);
    yPos += 8;
  }

  const sections = parseTailoredResume(tailoredText);

  for (const section of sections) {
    checkPageBreak(15);

    // Section header
    if (section.title) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.setTextColor(30, 64, 175);
      doc.text(section.title.toUpperCase(), margin, yPos);
      yPos += 1;

      // Underline
      doc.setDrawColor(30, 64, 175);
      doc.setLineWidth(0.3);
      doc.line(margin, yPos, margin + doc.getTextWidth(section.title.toUpperCase()), yPos);
      yPos += 5;
    }

    // Section content
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(55, 65, 81);

    const contentLines = section.content.split("\n");
    for (const line of contentLines) {
      if (line.trim() === "") {
        yPos += 3;
        continue;
      }

      checkPageBreak(8);

      // Handle bullet points
      const cleanLine = line
        .replace(/^[-•*]\s*/, "")
        .replace(/\*\*/g, "")
        .replace(/\*/g, "")
        .trim();

      if (line.match(/^[-•*]\s/)) {
        doc.setFont("helvetica", "normal");
        doc.text("•", margin + 2, yPos);
        const wrappedLines = doc.splitTextToSize(cleanLine, contentWidth - 8);
        for (const wLine of wrappedLines) {
          checkPageBreak(6);
          doc.text(wLine, margin + 7, yPos);
          yPos += 5;
        }
      } else if (line.match(/^\*\*/) || line === line.toUpperCase()) {
        doc.setFont("helvetica", "bold");
        doc.setFontSize(10);
        doc.setTextColor(55, 65, 81);
        const wrappedLines = doc.splitTextToSize(cleanLine, contentWidth);
        for (const wLine of wrappedLines) {
          checkPageBreak(6);
          doc.text(wLine, margin, yPos);
          yPos += 5;
        }
        doc.setFont("helvetica", "normal");
      } else {
        const wrappedLines = doc.splitTextToSize(cleanLine, contentWidth);
        for (const wLine of wrappedLines) {
          checkPageBreak(6);
          doc.text(wLine, margin, yPos);
          yPos += 5;
        }
      }
    }

    yPos += 4;
  }

  return doc;
}

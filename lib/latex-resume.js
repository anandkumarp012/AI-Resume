
function escapeLatex(value = "") {
  return String(value)
    .replace(/\\/g, "\\textbackslash{}")
    .replace(/([{}#$%&_])/g, "\\$1")
    .replace(/\^/g, "\\textasciicircum{}")
    .replace(/~/g, "\\textasciitilde{}");
}

export function renderLatexResume(data, templateId = "modern") {
  const name = escapeLatex(data.name || "Your Name");
  const email = escapeLatex(data.email || "");
  const phone = escapeLatex(data.phone || "");
  const summary = escapeLatex(data.summary || "");

  const skills = (data.skills || [])
    .map((skill) => escapeLatex(skill))
    .join(", ");

  const experience = (data.experience || [])
    .map((item) => `
\\textbf{${escapeLatex(item.role || "")}} 
\\hfill ${escapeLatex(item.duration || "")}\\\\
${escapeLatex(item.company || "")}\\\\
${escapeLatex(item.description || "")}\\\\[6pt]
`)
    .join("\n");

  const education = (data.education || [])
    .map((item) => `
\\textbf{${escapeLatex(item.degree || "")}}\\\\
${escapeLatex(item.institution || "")}
\\hfill ${escapeLatex(item.year || "")}\\\\[6pt]
`)
    .join("\n");

  const projects = (data.projects || [])
    .map((item) => `
\\textbf{${escapeLatex(item.name || "")}}\\\\
${escapeLatex(item.description || "")}\\\\[6pt]
`)
    .join("\n");

  const section = (heading, content) =>
    content ? `\\section*{${heading}}\n${content}\n` : "";

  const styles = {
    modern: "\\usepackage[margin=0.7in]{geometry}\\usepackage{titlesec}\\titleformat{\\section}{\\large\\bfseries}{}{0em}{}",
    classic: "\\usepackage[margin=1in]{geometry}\\usepackage{titlesec}",
    compact: "\\usepackage[margin=0.5in]{geometry}\\usepackage{titlesec}",
  };

  const style = styles[templateId] || styles.modern;

  return String.raw`\documentclass[10pt]{article}
${style}
\pagestyle{empty}
\setlength{\parindent}{0pt}
\begin{document}

\begin{center}
{\LARGE\textbf{${name}}}\\[4pt]
${email}${phone ? `\\quad | \\quad ${phone}` : ""}
\end{center}

${section("Professional Summary", summary)}
${section("Technical Skills", skills)}
${section("Experience", experience)}
${section("Projects", projects)}
${section("Education", education)}

\end{document}
`;
}

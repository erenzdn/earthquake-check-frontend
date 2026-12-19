import React from "react";
import { GRADES, normalizeGrade } from "../data/grades";

// Emaye kapı numarası levhası biçiminde harf notu.
function GradePlate({ grade, size = "md" }) {
  const letter = normalizeGrade(grade);
  const { color, ink } = GRADES[letter];
  return (
    <span className={`plate plate-${size}`} style={{ "--plate": color, "--plate-ink": ink }}>
      {letter}
    </span>
  );
}

export default GradePlate;

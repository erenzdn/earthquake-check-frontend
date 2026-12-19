// ink: levha renginin üstünde okunabilir harf rengi.
// Öneriler backend'deki EvaluationServiceImpl.buildRiskMessage ile aynı tutulur.
export const GRADES = {
  A: {
    color: "#1C7348",
    ink: "#FFFFFF",
    text: "Çok düşük risk",
    recommendation:
      "Yapım yılı, kat sayısı ve konum birlikte çok düşük riske işaret ediyor. Taşıyıcı sisteme dokunulmadığından emin olun."
  },
  B: {
    color: "#4C7F2E",
    ink: "#FFFFFF",
    text: "Düşük risk",
    recommendation:
      "Yapım yılı, kat sayısı ve konum birlikte düşük riske işaret ediyor. Çatlak ya da tadilat gibi değişiklikleri izleyin."
  },
  C: {
    color: "#F4C63D",
    ink: "#14264F",
    text: "Orta risk",
    recommendation: "Orta düzeyde risk görünüyor. Bir inşaat mühendisinin binayı yerinde görmesi iyi olur."
  },
  D: {
    color: "#EE9A3A",
    ink: "#14264F",
    text: "Ortanın üstünde risk",
    recommendation: "Risk ortanın üstünde. Bir inşaat mühendisinden yerinde inceleme isteyin."
  },
  E: {
    color: "#C93A22",
    ink: "#FFFFFF",
    text: "Yüksek risk",
    recommendation: "Yüksek risk görünüyor. Lisanslı bir kuruluştan resmi risk tespiti isteyin."
  },
  F: {
    color: "#7E1717",
    ink: "#FFFFFF",
    text: "Çok yüksek risk",
    recommendation: "Çok yüksek risk görünüyor. Resmi risk tespiti için bekletmeden başvurun."
  }
};

export const GRADE_LETTERS = Object.keys(GRADES);

export const normalizeGrade = (grade) => (GRADES[grade] ? grade : "C");

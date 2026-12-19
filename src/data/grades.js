// ink: levha renginin üstünde okunabilir harf rengi.
export const GRADES = {
  A: {
    color: "#1C7348",
    ink: "#FFFFFF",
    text: "Çok Yüksek Güvenlik",
    recommendation:
      "Binanız çok yüksek güvenlik seviyesine sahip. Rutin kontroller dışında özel bir işleme gerek yoktur."
  },
  B: {
    color: "#4C7F2E",
    ink: "#FFFFFF",
    text: "Yüksek Güvenlik",
    recommendation:
      "Binanız yüksek güvenlik seviyesine sahip. Düzenli bakımlarla bu seviyeyi koruyabilirsiniz."
  },
  C: {
    color: "#F4C63D",
    ink: "#14264F",
    text: "İyi Güvenlik",
    recommendation:
      "Binanız iyi güvenlik seviyesinde. Bazı küçük iyileştirmeler yapılması tavsiye edilir."
  },
  D: {
    color: "#EE9A3A",
    ink: "#14264F",
    text: "Orta Güvenlik",
    recommendation:
      "Binanız orta güvenlik seviyesinde. Bir mühendis tarafından değerlendirilmesi önerilir."
  },
  E: {
    color: "#C93A22",
    ink: "#FFFFFF",
    text: "Düşük Güvenlik",
    recommendation:
      "Binanız düşük güvenlik seviyesinde. En kısa sürede bir yapı mühendisi ile iletişime geçmeniz tavsiye edilir."
  },
  F: {
    color: "#7E1717",
    ink: "#FFFFFF",
    text: "Çok Düşük Güvenlik",
    recommendation:
      "Binanız çok düşük güvenlik seviyesinde. Acil olarak bir yapı mühendisi ile görüşmelisiniz."
  }
};

export const GRADE_LETTERS = Object.keys(GRADES);

export const normalizeGrade = (grade) => (GRADES[grade] ? grade : "C");

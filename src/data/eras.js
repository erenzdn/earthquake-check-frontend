// Türkiye deprem yönetmeliklerinin yürürlük dönemleri.
export const ERAS = [
  {
    id: "oncesi",
    from: 1800,
    to: 1974,
    sample: 1968,
    years: "1975 öncesi",
    code: "1975 yönetmeliğinden önce",
    text: "Kolon ve kirişleri sarsıntıda bir arada tutan sık etriye düzeni henüz yerleşmemişti."
  },
  {
    id: "y1975",
    from: 1975,
    to: 1997,
    sample: 1987,
    years: "1975–1997",
    code: "1975 yönetmeliği",
    text: "Kolon uçlarında etriye sıklaştırması istendi. Kâğıttaki kural, şantiyede her zaman uygulanmadı."
  },
  {
    id: "y1998",
    from: 1998,
    to: 2006,
    sample: 2002,
    years: "1998–2006",
    code: "1998 yönetmeliği",
    text: "Kolonların kirişlerden güçlü olması kural haline geldi. Yapı denetimi yasası 2001’de çıktı."
  },
  {
    id: "y2007",
    from: 2007,
    to: 2018,
    sample: 2012,
    years: "2007–2018",
    code: "2007 yönetmeliği",
    text: "Mevcut binaların incelenmesi ve güçlendirilmesi için ayrı bir bölüm eklendi."
  },
  {
    id: "y2018",
    from: 2019,
    to: Infinity,
    sample: 2022,
    years: "2019 ve sonrası",
    code: "2018 yönetmeliği",
    text: "Deprem yükü, geniş bölgelere göre değil binanın bulunduğu koordinata göre hesaplanıyor."
  }
];

export function getEra(year) {
  const value = Number(year);
  return ERAS.find((era) => value <= era.to) || ERAS[ERAS.length - 1];
}

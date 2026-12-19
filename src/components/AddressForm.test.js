import React from "react";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import AddressForm from "./AddressForm";
import { fetchEvaluation } from "../Api";

jest.mock("../Api", () => ({
  fetchEvaluation: jest.fn()
}));

jest.mock("./Map", () => () => <div data-testid="mock-map">Mock Map</div>);

function goToBuildingStep() {
  fireEvent.change(screen.getByLabelText("Adres"), { target: { value: "Moda Caddesi 12, Kadıköy" } });
  fireEvent.click(screen.getByRole("button", { name: "Devam et" }));
}

describe("AddressForm validation and API errors", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("yearBuilt boşken submit request atmadan alan hatası gösterir", async () => {
    render(<AddressForm />);

    goToBuildingStep();
    fireEvent.change(screen.getByLabelText("Kat sayısı"), { target: { value: "5" } });
    fireEvent.click(screen.getByRole("button", { name: "Binamı değerlendir" }));

    expect(fetchEvaluation).not.toHaveBeenCalled();
    expect(await screen.findByText("Yapım yılını girin. Emin değilseniz yaklaşık bir yıl yazın.")).toBeInTheDocument();
  });

  test("backend 400 details buildingAge geldiginde yearBuilt alanina baglanir", async () => {
    fetchEvaluation.mockRejectedValue({
      status: 400,
      details: {
        buildingAge: "zorunludur."
      }
    });

    render(<AddressForm />);

    goToBuildingStep();
    fireEvent.change(screen.getByLabelText("Yapım yılı"), { target: { value: "2000" } });
    fireEvent.change(screen.getByLabelText("Kat sayısı"), { target: { value: "7" } });
    fireEvent.click(screen.getByRole("button", { name: "Binamı değerlendir" }));

    expect(await screen.findByText("Yapım Yılı: zorunludur.")).toBeInTheDocument();
    expect(
      screen.getByText("Gönderilen bilgiler doğrulanamadı. Alanları kontrol edip yeniden deneyin.")
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(fetchEvaluation).toHaveBeenCalledTimes(1);
    });
  });

  test("başarılı değerlendirme harf notunu ve öneriyi gösterir", async () => {
    fetchEvaluation.mockResolvedValue({
      safetyGrade: "D",
      safetyGradePercentage: 46,
      evaluationNotes: "Bir mühendise danışın.",
      yearPoints: -40,
      floorPoints: -8,
      locationPoints: -6,
      peakGroundAcceleration: 0.43
    });

    const { container } = render(<AddressForm initialYearBuilt="1987" initialFloorCount="6" />);
    goToBuildingStep();
    fireEvent.click(screen.getByRole("button", { name: "Binamı değerlendir" }));

    expect(await screen.findByRole("heading", { name: "Ortanın üstünde risk" })).toBeInTheDocument();
    expect(screen.getByText("Güvenlik puanı 100 üzerinden 46")).toBeInTheDocument();
    expect(within(container).getByText("−40")).toBeInTheDocument();
    expect(within(container).getByText("Beklenen yer ivmesi 0,43 g, yüksek.")).toBeInTheDocument();
    expect(within(container).getByText("Bir mühendise danışın.")).toBeInTheDocument();
    expect(fetchEvaluation).toHaveBeenCalledWith(expect.objectContaining({ yearBuilt: 1987, floorCount: 6 }));
  });

  test("backend riskClass alanındaki not sonuçta ve raporda gösterilir", async () => {
    fetchEvaluation.mockResolvedValue({ id: 42, riskClass: "F", message: "Cok riskli profil.", safetyGradePercentage: 0 });

    const { container, rerender } = render(<AddressForm initialYearBuilt="1987" initialFloorCount="12" />);
    goToBuildingStep();
    fireEvent.click(screen.getByRole("button", { name: "Binamı değerlendir" }));

    expect(await within(container).findByRole("heading", { name: "Çok yüksek risk" })).toBeInTheDocument();

    // Üstteki çizimde yıl değişse de rapor, notun hesaplandığı yılı gösterir.
    rerender(<AddressForm initialYearBuilt="2022" initialFloorCount="12" />);
    const report = within(screen.getByRole("article"));
    expect(report.getByText("Çok yüksek risk")).toBeInTheDocument();
    expect(report.getByText("0")).toBeInTheDocument();
    expect(report.getByText("1987")).toBeInTheDocument();
    expect(report.getByText("Moda Caddesi 12, Kadıköy")).toBeInTheDocument();
    expect(report.getByText("Resmi risk tespiti için başvurun")).toBeInTheDocument();
  });

  test("not okunamazsa varsayılan harf yerine hata gösterilir", async () => {
    fetchEvaluation.mockResolvedValue({ safetyGradePercentage: 20 });

    render(<AddressForm initialYearBuilt="1987" initialFloorCount="6" />);
    goToBuildingStep();
    fireEvent.click(screen.getByRole("button", { name: "Binamı değerlendir" }));

    expect(await screen.findByText(/Sunucuda geçici bir sorun var/)).toBeInTheDocument();
    expect(screen.queryByRole("article")).not.toBeInTheDocument();
  });

  test("adres bulunamazsa hata haritayla birlikte konum adımında gösterilir", async () => {
    fetchEvaluation.mockRejectedValue({ status: 422, details: "Bu adresi haritada bulamadık." });

    render(<AddressForm initialYearBuilt="1987" initialFloorCount="6" />);
    goToBuildingStep();
    fireEvent.click(screen.getByRole("button", { name: "Binamı değerlendir" }));

    expect(await screen.findByText("Bu adresi haritada bulamadık.")).toBeInTheDocument();
    expect(screen.getByTestId("mock-map")).toBeInTheDocument();
  });

  test("konum girilmeden ikinci adıma geçilmez", () => {
    render(<AddressForm />);
    fireEvent.click(screen.getByRole("button", { name: "Devam et" }));
    expect(screen.getByText("Devam etmek için adres yazın ya da haritadan konum seçin.")).toBeInTheDocument();
  });
});

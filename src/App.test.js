import { render, screen } from "@testing-library/react";
import App from "./App";

jest.mock("./components/Map", () => () => <div data-testid="mock-map" />);

const quake = {
  earthquake_id: "q1",
  title: "SOGUTALANI-KIRKAGAC (MANISA)",
  mag: 4.2,
  depth: 8,
  date_time: "2026-12-19 15:13:51",
  geojson: { type: "Point", coordinates: [27.7, 39.1] },
  location_properties: { closestCity: { name: "Manisa", distance: 57000 }, epiCenter: { name: "Manisa" } }
};

beforeEach(() => {
  window.scrollTo = jest.fn();
});

afterEach(() => {
  delete global.fetch;
});

test("ana sayfa başlığı ve API'den gelen deprem görünür", async () => {
  global.fetch = jest.fn().mockResolvedValue({ json: async () => ({ status: true, result: [quake] }) });
  render(<App />);

  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Binanızı depremden önce tanıyın.");
  expect(await screen.findByText("4,2")).toBeInTheDocument();
  expect(screen.getByText("Manisa merkezine 57 km")).toBeInTheDocument();
});

test("deprem servisi yanıt vermezse uydurma veri yerine hata gösterilir", async () => {
  global.fetch = jest.fn().mockRejectedValue(new Error("offline"));
  render(<App />);

  expect(await screen.findByText(/Son depremlere şu an ulaşılamıyor/)).toBeInTheDocument();
  expect(screen.queryByText("En büyük beşi")).not.toBeInTheDocument();
});

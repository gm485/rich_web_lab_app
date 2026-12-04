/** @jest-environment jsdom */

import { render, screen } from "@testing-library/react";
import { beforeAll, expect, jest, test, describe } from "@jest/globals";
import { aggregateBrandStock } from "../lib/admin-stats";

jest.doMock("recharts", () => {
  const React = jest.requireActual<typeof import("react")>("react");
  const emptyChartPart = () => null;

  return {
    ResponsiveContainer: ({ children }: { children: React.ReactNode }) =>
      React.createElement("div", null, children),
    BarChart: ({ data, children }: { data: unknown[]; children: React.ReactNode }) =>
      React.createElement(
        "div",
        { "data-testid": "recharts-bar-chart", "data-series": JSON.stringify(data) },
        children,
      ),
    Bar: emptyChartPart,
    CartesianGrid: emptyChartPart,
    Tooltip: emptyChartPart,
    XAxis: emptyChartPart,
    YAxis: emptyChartPart,
  };
});

jest.doMock("react-chartjs-2", () => {
  const React = jest.requireActual<typeof import("react")>("react");

  return {
    Line: ({ data }: { data: unknown }) =>
      React.createElement("div", {
        "data-testid": "chartjs-line-chart",
        "data-series": JSON.stringify(data),
      }),
  };
});

let AdminBrandBarChart: typeof import("../app/admin/AdminBrandBarChart").default;
let AdminBrandLineChart: typeof import("../app/admin/AdminBrandLineChart").default;

beforeAll(async () => {
  AdminBrandBarChart = (await import("../app/admin/AdminBrandBarChart")).default;
  AdminBrandLineChart = (await import("../app/admin/AdminBrandLineChart")).default;
});

describe("admin brand charts", () => {
  const tenLaptops = [
    ...Array.from({ length: 4 }, () => ({ brand: "Dell" })),
    ...Array.from({ length: 4 }, () => ({ brand: "Lenovo" })),
    ...Array.from({ length: 2 }, () => ({ brand: "Acer" })),
  ];

  test("aggregates laptop records by brand and retains zero-count required brands", () => {
    expect(aggregateBrandStock(tenLaptops)).toEqual([
      { brand: "Acer", count: 2 },
      { brand: "Dell", count: 4 },
      { brand: "Lenovo", count: 4 },
    ]);

    expect(aggregateBrandStock([{ brand: "Dell" }])).toEqual([
      { brand: "Acer", count: 0 },
      { brand: "Dell", count: 1 },
      { brand: "Lenovo", count: 0 },
    ]);
  });

  test("renders the Recharts bar chart with the supplied brand totals", () => {
    const data = [
      { brand: "Acer", count: 2 },
      { brand: "Dell", count: 4 },
      { brand: "Lenovo", count: 4 },
    ];

    render(<AdminBrandBarChart data={data} />);

    expect(screen.getByRole("img", { name: /bar chart showing laptop quantities/i })).not.toBeNull();
    expect(screen.getByTestId("recharts-bar-chart").getAttribute("data-series")).toBe(
      JSON.stringify(data),
    );
  });

  test("renders the Chart.js line chart with brand labels and counts", () => {
    render(
      <AdminBrandLineChart
        data={[
          { brand: "Acer", count: 2 },
          { brand: "Dell", count: 4 },
          { brand: "Lenovo", count: 4 },
        ]}
      />,
    );

    expect(screen.getByRole("img", { name: /line chart showing laptop quantities/i })).not.toBeNull();
    expect(JSON.parse(screen.getByTestId("chartjs-line-chart").getAttribute("data-series")!)).toEqual({
      labels: ["Acer", "Dell", "Lenovo"],
      datasets: [
        expect.objectContaining({
          label: "Laptops in stock",
          data: [2, 4, 4],
        }),
      ],
    });
  });
});

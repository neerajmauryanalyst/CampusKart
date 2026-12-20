import { test, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Catalog from "../pages/Catalog";
vi.mock("../hooks/useData", () => ({
  useData: () => ({
    data: [
      {
        id: 1,
        title: "Algebra",
        category: "Books",
        price: 1250,
        status: "available",
        condition: "Good",
      },
    ],
  }),
}));
vi.mock("../context/Market", () => ({ useMarket: () => ({}) }));
test("shows rupees and filters by category", () => {
  render(
    <MemoryRouter>
      <Catalog path="/items" />
    </MemoryRouter>,
  );
  expect(screen.getByText("₹1,250")).toBeTruthy();
  fireEvent.click(screen.getByText("Cycles"));
  expect(screen.queryByText("Algebra")).toBeNull();
  fireEvent.click(screen.getByText("Books"));
  expect(screen.getByText("Algebra")).toBeTruthy();
});

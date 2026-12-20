import { expect, test } from "vitest";
import { estimate } from "../utils/estimate";
const books = [500, 700, 9000].map((price) => ({
  title: "Calculus textbook",
  condition: "Good",
  category: "Books",
  price,
  status: "available",
}));
test("uses the median of close neighbours", () =>
  expect(estimate("Calculus", "Books", "Good", books).price).toBe(700));
test("abstains for unrelated items and categories", () => {
  expect(estimate("Piano", "Books", "Good", books)).toBeNull();
  expect(estimate("Calculus", "Other", "Good", books)).toBeNull();
});

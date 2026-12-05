import { describe, expect, it } from "vitest";
import { NAV_ITEMS } from "@/lib/nav";

describe("NAV_ITEMS", () => {
  it("has the 8 approved items in order", () => {
    expect(NAV_ITEMS.map((i) => i.label)).toEqual([
      "Dashboard",
      "Customers",
      "Loans",
      "Daily Collections",
      "Payments",
      "Expenses",
      "Reports",
      "Settings",
    ]);
  });
});

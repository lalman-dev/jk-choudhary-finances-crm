import { describe, expect, it } from "vitest";
import { escapeLike, firstParam } from "@/lib/search";

describe("search helpers", () => {
  it("escapes LIKE wildcards", () => {
    expect(escapeLike(" 50%_off\\ ")).toBe("50\\%\\_off\\\\");
  });

  it("reads the first query param", () => {
    expect(firstParam(["a", "b"])).toBe("a");
    expect(firstParam(undefined)).toBe("");
  });
});

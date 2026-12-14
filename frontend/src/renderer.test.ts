import { version as reactVersion } from "react";
import { version as rendererVersion } from "react-dom";
import { createRoot } from "react-dom/client";

test("the client renderer loads with the installed React version", () => {
  expect(rendererVersion).toBe(reactVersion);
  expect(typeof createRoot).toBe("function");
});

import assert from "node:assert/strict";
import test from "node:test";
import { releaseId } from "./release-id.mjs";

test("release id is a twelve-character commit prefix", () => {
  assert.match(releaseId(), /^[0-9a-f]{12}$/);
});

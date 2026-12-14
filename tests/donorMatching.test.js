import assert from "node:assert/strict";
import { test } from "node:test";
import { createDonorMatchFilter } from "../src/donorMatching.js";

test("blood-request email matching is limited to matching, opted-in available donors in Kollam", () => {
  assert.deepEqual(
    createDonorMatchFilter({ bloodGroup: "O+", district: "Kollam" }),
    {
      bloodGroup: "O+",
      district: "Kollam",
      availabilityStatus: "Available",
      emailNotificationsEnabled: true,
      email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
  );
  assert.equal(createDonorMatchFilter({ bloodGroup: "O+", district: "Kochi" }), null);
});

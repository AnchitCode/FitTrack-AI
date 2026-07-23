const mongoose = require("mongoose");
const AIProposal = require("../models/AIProposal");

describe("AIProposal Schema Pre-Save Hook", () => {
  it("clears activeGenerationKey on terminal states", async () => {
    const terminalStates = [
      "approved",
      "rejected",
      "expired",
      "stale",
      "failed_generation",
      "failed_validation",
      "superseded"
    ];

    for (const state of terminalStates) {
      const doc = {
        status: state,
        activeGenerationKey: "some-key",
        isModified: jest.fn().mockReturnValue(true)
      };

      const pres = AIProposal.schema.s.hooks._pres.get('save');
      const customPreSave = pres.map(p => p.fn).find(fn => fn.toString().includes('terminalStates'));
      await customPreSave.call(doc, jest.fn());

      expect(doc.activeGenerationKey).toBeNull();
    }
  });
});

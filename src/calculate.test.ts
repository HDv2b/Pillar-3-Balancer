import assert from "node:assert/strict";
import { describe, it } from "node:test";

import distributeAmount from "./calculate";

describe("distributeAmount", () => {
  it("balance all the available injection when the injection covers all accounts", () => {
    const accounts = [30, 20, 10, 40, 70]; // 60 + 50 + 40 + 30 = 180
    const injection = 180;
    const expectedResult = [
      { originalValue: 30, originalIndex: 0, newValue: 70 },
      { originalValue: 20, originalIndex: 1, newValue: 70 },
      { originalValue: 10, originalIndex: 2, newValue: 70 },
      { originalValue: 40, originalIndex: 3, newValue: 70 },
      { originalValue: 70, originalIndex: 4, newValue: 70 },
    ];

    assert.deepStrictEqual(distributeAmount(accounts, injection), expectedResult);
  });

  it("balance all the available injection when the injection covers all accounts with leftover", () => {
    const accounts = [10, 20, 30, 40, 70]; // 60 + 50 + 40 + 30 = 180
    const injection = 280;
    const expectedResult = [
      { originalValue: 10, originalIndex: 0, newValue: 90 }, // 80
      { originalValue: 20, originalIndex: 1, newValue: 90 }, // 70
      { originalValue: 30, originalIndex: 2, newValue: 90 }, // 60
      { originalValue: 40, originalIndex: 3, newValue: 90 }, // 50
      { originalValue: 70, originalIndex: 4, newValue: 90 }, // 20
    ];

    assert.deepStrictEqual(distributeAmount(accounts, injection), expectedResult);
  });

  it("balance all the available injection when the injection covers all accounts with uneven leftover", () => {
    const accounts = [10, 20, 30, 40, 70]; // 60 + 50 + 40 + 30 = 180
    const injection = 282;
    const expectedResult = [
      { originalValue: 10, originalIndex: 0, newValue: 91 },
      { originalValue: 20, originalIndex: 1, newValue: 91 },
      { originalValue: 30, originalIndex: 2, newValue: 90 },
      { originalValue: 40, originalIndex: 3, newValue: 90 },
      { originalValue: 70, originalIndex: 4, newValue: 90 },
    ];

    assert.deepStrictEqual(distributeAmount(accounts, injection), expectedResult);
  });
  it("balance all the available injection when the injection covers just some accounts exactly", () => {
    const accounts = [10, 20, 30, 40, 70]; // 60 + 50 + 40 + 30 = 180
    const injection = 60;
    const expectedResult = [
      { originalValue: 10, originalIndex: 0, newValue: 40 }, // 30
      { originalValue: 20, originalIndex: 1, newValue: 40 }, // 20
      { originalValue: 30, originalIndex: 2, newValue: 40 }, // 10
      { originalValue: 40, originalIndex: 3, newValue: 40 },
      { originalValue: 70, originalIndex: 4, newValue: 70 },
    ];

    assert.deepStrictEqual(distributeAmount(accounts, injection), expectedResult);
  });
  it("balance all the available injection when the injection covers just some accounts with even leftover", () => {
    const accounts = [10, 20, 30, 40, 70]; // 60 + 50 + 40 + 30 = 180
    const injection = 64;
    const expectedResult = [
      { originalValue: 10, originalIndex: 0, newValue: 41 }, // 31
      { originalValue: 20, originalIndex: 1, newValue: 41 }, // 21
      { originalValue: 30, originalIndex: 2, newValue: 41 }, // 11
      { originalValue: 40, originalIndex: 3, newValue: 41 }, // 1
      { originalValue: 70, originalIndex: 4, newValue: 70 },
    ];

    assert.deepStrictEqual(distributeAmount(accounts, injection), expectedResult);
  });
});

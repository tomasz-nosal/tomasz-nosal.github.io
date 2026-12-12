(function (root) {
  "use strict";

  const levels = {
    add: {
      easy: { min: 10, max: 49, description: "Dwie cyfry, bez przenoszenia." },
      medium: { min: 10, max: 99, description: "Dwie cyfry, z przenoszeniem." },
      hard: { min: 100, max: 9999, description: "Trzy lub cztery cyfry, z przenoszeniem." },
    },
    subtract: {
      easy: { min: 10, max: 99, description: "Dwie cyfry, bez pożyczania." },
      medium: { min: 10, max: 99, description: "Dwie cyfry, z pożyczaniem." },
      hard: { min: 100, max: 9999, description: "Trzy lub cztery cyfry, z pożyczaniem." },
    },
    multiply: {
      easy: { min: 2, max: 9, multiplierMin: 2, multiplierMax: 9, description: "Tabliczka mnożenia: cyfry od 2 do 9." },
      medium: { min: 12, max: 99, multiplierMin: 2, multiplierMax: 9, description: "Liczba dwucyfrowa razy jednocyfrowa." },
      hard: { min: 100, max: 999, multiplierMin: 12, multiplierMax: 99, description: "Liczba trzycyfrowa razy dwucyfrowa." },
    },
  };
  const symbols = { add: "+", subtract: "−", multiply: "×" };
  const randomInt = (min, max) => min + Math.floor(Math.random() * (max - min + 1));

  function needsRegrouping(a, b, operation) {
    while (a > 0 || b > 0) {
      if (operation === "add" ? a % 10 + b % 10 >= 10 : a % 10 < b % 10) return true;
      a = Math.floor(a / 10);
      b = Math.floor(b / 10);
    }
    return false;
  }

  function generate(operation, level, previousKey) {
    const config = levels[operation]?.[level];
    if (!config) throw new Error("Nieznane działanie lub poziom.");
    let a, b, key;
    do {
      a = randomInt(config.min, config.max);
      b = randomInt(config.multiplierMin ?? config.min, config.multiplierMax ?? config.max);
      if (operation === "subtract" && b > a) [a, b] = [b, a];
      key = `${operation}:${a}:${b}`;
    } while (
      key === previousKey ||
      (operation !== "multiply" && needsRegrouping(a, b, operation) !== (level !== "easy"))
    );
    const result = operation === "add" ? a + b : operation === "subtract" ? a - b : a * b;
    return { a, b, result, key, symbol: symbols[operation] };
  }

  const api = { levels, generate };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.ColumnMath = api;
})(typeof window === "undefined" ? globalThis : window);

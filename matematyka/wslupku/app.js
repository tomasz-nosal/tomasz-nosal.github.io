(function () {
  "use strict";

  const get = (id) => document.getElementById(id);
  const operation = get("operation");
  const level = get("level");
  const answer = get("answer");
  const feedback = get("feedback");
  let exercise;
  let revealed = false;
  let rows = [];
  let activeRow = 0;
  let active = 0;
  let cells = [];
  let notes = [];
  const places = ["jedności", "dziesiątki", "setki", "tysiące", "dziesiątki tysięcy"];

  function selectColumn(rowIndex, index) {
    activeRow = rowIndex;
    active = index;
    updateColumns();
  }

  function updateColumns() {
    const selected = rows[activeRow];
    cells.forEach((row) => row.forEach((cell, index) => {
      cell.classList.toggle("active", !revealed && index === active);
    }));
    rows.forEach((row, rowIndex) => row.buttons.forEach((button, index) => {
      button.textContent = row.values[index] || "·";
      button.classList.toggle("empty", !row.values[index]);
      button.setAttribute("aria-label", `${row.label}, ${places[row.values.length - index - 1]}: ${row.values[index] || "puste"}`);
      button.setAttribute("aria-pressed", String(!revealed && rowIndex === activeRow && index === active));
      button.disabled = revealed;
      button.parentElement.classList.toggle("selected", !revealed && rowIndex === activeRow && index === active);
    }));
    get("active-column").textContent = revealed
      ? "Wynik pokazany."
      : `Teraz: ${selected.label.toLowerCase()}, ${places[selected.values.length - active - 1]}.`;
  }

  function renderTable() {
    notes.forEach((note) => note.dispose());
    notes = [];
    cells = [];
    get("column-headings").replaceChildren();
    const headings = document.createElement("tr");
    const label = document.createElement("th");
    label.scope = "col";
    label.textContent = "Działanie";
    headings.append(label);
    const headerCells = [];
    const digitsCount = rows[0].values.length;
    for (let index = 0; index < digitsCount; index++) {
      const heading = document.createElement("th");
      heading.scope = "col";
      heading.textContent = places[digitsCount - index - 1];
      headings.append(heading);
      headerCells.push(heading);
    }
    cells.push(headerCells);
    get("column-headings").append(headings);
    const operands = [get("first"), get("second")];
    operands.forEach((row, rowIndex) => {
      row.replaceChildren();
      const heading = document.createElement("th");
      heading.scope = "row";
      heading.textContent = rowIndex === 0 ? "Liczba" : exercise.symbol;
      row.append(heading);
      const digits = String(rowIndex === 0 ? exercise.a : exercise.b).padStart(digitsCount, " ");
      const rowCells = [];
      for (let index = 0; index < digitsCount; index++) {
        const cell = document.createElement("td");
        if (rowIndex === 0) {
          const work = document.createElement("div");
          work.className = "digit-work";
          const noteBox = document.createElement("div");
          noteBox.className = "note-box";
          noteBox.setAttribute("aria-hidden", "true");
          const number = document.createElement("div");
          number.className = "original-digit";
          number.textContent = digits[index].trim();
          const canvas = document.createElement("canvas");
          canvas.className = "ink-layer";
          canvas.setAttribute("role", "img");
          canvas.setAttribute("aria-label", `Notatki rysikiem: ${places[digitsCount - index - 1]}, cyfra ${digits[index].trim() || "pusta"}`);
          canvas.textContent = "Miejsce na odręczne skreślenia i notatki.";
          work.append(noteBox, number, canvas);
          cell.append(work);
          notes.push(ColumnInk.attach(canvas));
        } else {
          cell.textContent = digits[index].trim();
        }
        row.append(cell);
        rowCells.push(cell);
      }
      cells.push(rowCells);
    });
    [get("partial-units"), get("partial-tens"), answer].forEach((element) => {
      element.replaceChildren();
      const rowIndex = rows.findIndex((row) => row.element === element);
      element.hidden = rowIndex === -1;
      if (rowIndex === -1) return;
      const row = rows[rowIndex];
      const heading = document.createElement("th");
      heading.scope = "row";
      heading.textContent = row.label;
      element.append(heading);
      const rowCells = [];
      row.values.forEach((_, index) => {
        const cell = document.createElement("td");
        const button = document.createElement("button");
        button.type = "button";
        button.setAttribute("aria-describedby", "hint feedback");
        button.addEventListener("click", () => selectColumn(rowIndex, index));
        button.addEventListener("focus", () => selectColumn(rowIndex, index));
        cell.append(button);
        element.append(cell);
        row.buttons.push(button);
        rowCells.push(cell);
      });
      cells.push(rowCells);
    });
    updateColumns();
  }

  function message(text, state = "") {
    feedback.textContent = text;
    feedback.dataset.state = state;
  }

  function next() {
    exercise = ColumnMath.generate(operation.value, level.value, exercise?.key);
    revealed = false;
    get("problem-caption").textContent = `${exercise.a} ${exercise.symbol} ${exercise.b} — wpisz wynik w kratki`;
    get("level-description").textContent = ColumnMath.levels[operation.value][level.value].description;
    const digits = Math.max(String(exercise.a).length, String(exercise.b).length, String(exercise.result).length);
    document.querySelector(".board").style.setProperty("--digits", digits);
    const partials = operation.value === "multiply" && String(exercise.b).length === 2;
    document.querySelector(".board").classList.toggle("has-partials", partials);
    get("hint").textContent = partials
      ? "Wpisz iloczyn przez jedności, potem przez dziesiątki (przesuń o jedno miejsce w lewo) i dodaj je. Dotknij kratki, aby ją wybrać."
      : "Wpisuj cyfry od prawej. Dotknij kratki, aby ją wybrać.";
    const rowDefinitions = partials
      ? [[get("partial-units"), "× jedności"], [get("partial-tens"), "× dziesiątki"], [answer, "Wynik"]]
      : [[answer, "Wynik"]];
    rows = rowDefinitions.map(([element, label]) => ({
      element, label, values: Array(digits).fill(""), buttons: [], history: [],
    }));
    activeRow = 0;
    active = digits - 1;
    renderTable();
    message("");
  }

  function edit(digit) {
    if (revealed) {
      message("Wynik jest już pokazany. Wylosuj nowy przykład.");
      return;
    }
    const row = rows[activeRow];
    if (digit === "clear") {
      row.values.fill("");
      row.history = [];
      active = row.values.length - 1;
    } else if (digit === "erase") {
      const index = row.history.pop();
      if (index !== undefined) {
        row.values[index] = "";
        active = index;
      }
    } else {
      row.values[active] = digit;
      row.history = row.history.filter((index) => index !== active);
      row.history.push(active);
      active = Math.max(0, active - 1);
    }
    updateColumns();
    message("");
  }

  function check() {
    const values = rows[rows.length - 1].values;
    if (revealed) {
      message("Wynik jest już pokazany. Spróbuj samodzielnie z nowym przykładem.");
    } else if (values.every((value) => value === "")) {
      message("Najpierw wpisz wynik.");
    } else if (values.slice(values.findIndex((value) => value !== "")).includes("")) {
      message("Uzupełnij puste kratki od jedności do pierwszej wpisanej cyfry.");
    } else if (Number(values.join("")) === exercise.result) {
      message("Brawo! Dobry wynik. Możesz wylosować kolejny przykład.", "correct");
    } else {
      message("Jeszcze nie. Sprawdź każdą kolumnę i spróbuj ponownie.", "retry");
    }
  }

  operation.addEventListener("change", next);
  level.addEventListener("change", next);
  get("next").addEventListener("click", next);
  get("check").addEventListener("click", check);
  get("clear").addEventListener("click", () => edit("clear"));
  get("erase").addEventListener("click", () => edit("erase"));
  get("clear-notes").addEventListener("click", () => notes.forEach((note) => note.clear()));
  document.querySelectorAll("[data-digit]").forEach((button) => {
    button.addEventListener("click", () => edit(button.dataset.digit));
  });
  get("reveal").addEventListener("click", () => {
    revealed = true;
    const resultRow = rows[rows.length - 1];
    resultRow.values = String(exercise.result).padStart(resultRow.values.length, " ").split("").map((digit) => digit.trim());
    updateColumns();
    message(`${exercise.a} ${exercise.symbol} ${exercise.b} = ${exercise.result}. Wylosuj nowe zadanie i spróbuj samodzielnie.`);
  });
  document.addEventListener("keydown", (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.target.tagName === "SELECT") return;
    if (/^[0-9]$/.test(event.key)) {
      event.preventDefault();
      edit(event.key);
    } else if (event.key === "Backspace" || event.key === "Delete") {
      event.preventDefault();
      edit(event.key === "Delete" ? "clear" : "erase");
    } else if ((event.key === "ArrowLeft" || event.key === "ArrowRight") && rows.some((row) => row.element.contains(event.target)) && !revealed) {
      event.preventDefault();
      selectColumn(activeRow, Math.max(0, Math.min(rows[activeRow].values.length - 1, active + (event.key === "ArrowLeft" ? -1 : 1))));
      rows[activeRow].buttons[active].focus();
    } else if (event.key === "Enter" && rows.some((row) => row.element.contains(event.target))) {
      event.preventDefault();
      check();
    }
  });
  next();
})();

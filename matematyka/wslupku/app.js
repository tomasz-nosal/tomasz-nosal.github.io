(function () {
  "use strict";

  const get = (id) => document.getElementById(id);
  const operation = get("operation");
  const level = get("level");
  const answer = get("answer");
  const feedback = get("feedback");
  let exercise;
  let revealed = false;
  let values = [];
  let active = 0;
  let history = [];
  let cells = [];
  let answerButtons = [];
  let notes = [];
  const places = ["jedności", "dziesiątki", "setki", "tysiące", "dziesiątki tysięcy"];

  function selectColumn(index) {
    active = index;
    updateColumns();
  }

  function updateColumns() {
    cells.forEach((row) => row.forEach((cell, index) => {
      cell.classList.toggle("active", !revealed && index === active);
    }));
    answerButtons.forEach((button, index) => {
      button.textContent = values[index] || "·";
      button.classList.toggle("empty", !values[index]);
      button.setAttribute("aria-label", `${places[values.length - index - 1]}: ${values[index] || "puste"}`);
      button.setAttribute("aria-pressed", String(!revealed && index === active));
      button.disabled = revealed;
    });
    get("active-column").textContent = revealed
      ? "Wynik pokazany."
      : `Teraz: ${places[values.length - active - 1]}.`;
  }

  function renderTable() {
    notes.forEach((note) => note.dispose());
    notes = [];
    cells = [];
    answerButtons = [];
    get("column-headings").replaceChildren();
    const headings = document.createElement("tr");
    const label = document.createElement("th");
    label.scope = "col";
    label.textContent = "Działanie";
    headings.append(label);
    const headerCells = [];
    for (let index = 0; index < values.length; index++) {
      const heading = document.createElement("th");
      heading.scope = "col";
      heading.textContent = places[values.length - index - 1];
      headings.append(heading);
      headerCells.push(heading);
    }
    cells.push(headerCells);
    get("column-headings").append(headings);
    [get("first"), get("second"), answer].forEach((row, rowIndex) => {
      row.replaceChildren();
      const heading = document.createElement("th");
      heading.scope = "row";
      heading.textContent = rowIndex === 0 ? "Liczba" : rowIndex === 1 ? exercise.symbol : "Wynik";
      row.append(heading);
      const digits = String(rowIndex === 0 ? exercise.a : exercise.b).padStart(values.length, " ");
      const rowCells = [];
      for (let index = 0; index < values.length; index++) {
        const cell = document.createElement("td");
        if (rowIndex === 2) {
          const button = document.createElement("button");
          button.type = "button";
          button.setAttribute("aria-describedby", "hint feedback");
          button.addEventListener("click", () => selectColumn(index));
          cell.append(button);
          answerButtons.push(button);
        } else if (rowIndex === 0) {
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
          canvas.setAttribute("aria-label", `Notatki rysikiem: ${places[values.length - index - 1]}, cyfra ${digits[index].trim() || "pusta"}`);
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
    values = Array(digits).fill("");
    active = digits - 1;
    history = [];
    renderTable();
    message("");
  }

  function edit(digit) {
    if (revealed) {
      message("Wynik jest już pokazany. Wylosuj nowy przykład.");
      return;
    }
    if (digit === "clear") {
      values.fill("");
      history = [];
      active = values.length - 1;
    } else if (digit === "erase") {
      const index = history.pop();
      if (index !== undefined) {
        values[index] = "";
        active = index;
      }
    } else {
      values[active] = digit;
      history = history.filter((index) => index !== active);
      history.push(active);
      active = Math.max(0, active - 1);
    }
    updateColumns();
    message("");
  }

  function check() {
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
    values = String(exercise.result).padStart(values.length, " ").split("").map((digit) => digit.trim());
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
    } else if ((event.key === "ArrowLeft" || event.key === "ArrowRight") && answer.contains(event.target) && !revealed) {
      event.preventDefault();
      selectColumn(Math.max(0, Math.min(values.length - 1, active + (event.key === "ArrowLeft" ? -1 : 1))));
      answerButtons[active].focus();
    } else if (event.key === "Enter" && answer.contains(event.target)) {
      event.preventDefault();
      check();
    }
  });
  next();
})();

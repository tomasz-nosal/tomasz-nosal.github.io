(function (root) {
  "use strict";

  function attach(canvas) {
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Przeglądarka nie obsługuje odręcznych notatek.");
    let strokes = [];
    let pointer = null;
    let stroke = null;

    function redraw() {
      const rect = canvas.getBoundingClientRect();
      const scale = root.devicePixelRatio || 1;
      canvas.width = Math.max(1, Math.round(rect.width * scale));
      canvas.height = Math.max(1, Math.round(rect.height * scale));
      context.setTransform(scale, 0, 0, scale, 0, 0);
      const ink = (root.getComputedStyle && root.getComputedStyle(canvas).color) || "#fb7185";
      context.strokeStyle = ink;
      context.fillStyle = ink;
      context.lineWidth = 3;
      context.lineCap = "round";
      context.lineJoin = "round";
      for (const points of strokes) {
        context.beginPath();
        if (points.length === 1) {
          context.arc(points[0].x * rect.width, points[0].y * rect.height, 1.5, 0, Math.PI * 2);
          context.fill();
        } else {
          context.moveTo(points[0].x * rect.width, points[0].y * rect.height);
          for (const point of points.slice(1)) context.lineTo(point.x * rect.width, point.y * rect.height);
          context.stroke();
        }
      }
    }

    function point(event) {
      const rect = canvas.getBoundingClientRect();
      return {
        x: Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)),
        y: Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height)),
      };
    }

    canvas.addEventListener("pointerdown", (event) => {
      if (pointer !== null || !event.isPrimary || event.button !== 0) return;
      event.preventDefault();
      pointer = event.pointerId;
      canvas.setPointerCapture(pointer);
      stroke = [point(event)];
      strokes.push(stroke);
      redraw();
    });
    canvas.addEventListener("pointermove", (event) => {
      if (event.pointerId !== pointer) return;
      event.preventDefault();
      stroke.push(point(event));
      redraw();
    });
    function finish(event) {
      if (event.pointerId !== pointer) return;
      pointer = null;
      stroke = null;
      if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
    }
    canvas.addEventListener("pointerup", finish);
    canvas.addEventListener("pointercancel", finish);
    canvas.addEventListener("lostpointercapture", finish);
    const observer = new ResizeObserver(redraw);
    observer.observe(canvas);

    return {
      clear() {
        if (pointer !== null) finish({ pointerId: pointer });
        strokes = [];
        redraw();
      },
      dispose() {
        if (pointer !== null) finish({ pointerId: pointer });
        observer.disconnect();
      },
    };
  }

  root.ColumnInk = { attach };
})(typeof window === "undefined" ? globalThis : window);

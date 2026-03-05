// Comprehensive site protection

export function initSecurity() {
  // 1. Disable right-click context menu
  document.addEventListener("contextmenu", (e) => {
    e.preventDefault();
    return false;
  });

  // 2. Disable keyboard shortcuts for DevTools & view source
  document.addEventListener("keydown", (e) => {
    // F12
    if (e.key === "F12") {
      e.preventDefault();
      return false;
    }
    // Ctrl+Shift+I / Cmd+Option+I (Inspector)
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === "I") {
      e.preventDefault();
      return false;
    }
    // Ctrl+Shift+J / Cmd+Option+J (Console)
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === "J") {
      e.preventDefault();
      return false;
    }
    // Ctrl+Shift+C / Cmd+Option+C (Element picker)
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === "C") {
      e.preventDefault();
      return false;
    }
    // Ctrl+U / Cmd+U (View source)
    if ((e.ctrlKey || e.metaKey) && e.key === "u") {
      e.preventDefault();
      return false;
    }
    // Ctrl+S / Cmd+S (Save page)
    if ((e.ctrlKey || e.metaKey) && e.key === "s") {
      e.preventDefault();
      return false;
    }
  });

  // 3. Disable text selection
  document.addEventListener("selectstart", (e) => {
    e.preventDefault();
    return false;
  });

  // 4. Disable copy
  document.addEventListener("copy", (e) => {
    e.preventDefault();
    return false;
  });

  // 5. Disable drag
  document.addEventListener("dragstart", (e) => {
    e.preventDefault();
    return false;
  });

  // 6. Anti-debugging: detect DevTools via debugger timing
  let devtoolsOpen = false;
  const threshold = 160;

  const checkDevTools = () => {
    const start = performance.now();
    // debugger detection - will pause if devtools is open
    (function () {})["constructor"]("debugger")();
    const end = performance.now();
    if (end - start > threshold) {
      if (!devtoolsOpen) {
        devtoolsOpen = true;
        document.body.innerHTML = "";
        document.title = "";
        window.location.href = "about:blank";
      }
    }
  };

  setInterval(checkDevTools, 1000);

  // 7. Disable console methods to prevent snooping
  const noop = () => {};
  if (typeof window !== "undefined") {
    const methods: (keyof Console)[] = ["log", "debug", "info", "warn", "error", "table", "trace", "dir", "dirxml", "group", "groupEnd", "time", "timeEnd", "assert", "profile", "profileEnd"];
    methods.forEach((method) => {
      try {
        (console as any)[method] = noop;
      } catch (_) {}
    });
  }
}

(() => {
  "use strict";

  const content = document.getElementById("artmug-protected");
  const gallery = document.getElementById("big_img");
  const template = content?.querySelector(":scope > template");
  const protectedAreas = [content, gallery].filter(Boolean);
  if (!protectedAreas.length) return;

  const listeners = new AbortController();
  const options = { capture: true, passive: false, signal: listeners.signal };
  const imagePath = /\.(?:apng|avif|bmp|gif|ico|jpe?g|png|svg|tiff?|webp)$/i;

  function isProtected(event) {
    const path = event.composedPath();
    return protectedAreas.some((area) => path.includes(area));
  }

  function emptyProtectedAreas() {
    listeners.abort();
    for (const area of protectedAreas) area.replaceChildren();
  }

  function block(event) {
    event.preventDefault();
    event.stopImmediatePropagation();
  }

  function blockImageLink(event) {
    if (!isProtected(event)) return;
    const link = event.composedPath().find((node) => node instanceof HTMLAnchorElement);
    if (!link) return;
    if (link.hasAttribute("download") || imagePath.test(link.pathname) ||
        link.href.startsWith("data:image/")) {
      block(event);
    }
  }

  const style = document.createElement("style");
  style.textContent = `
    #artmug-protected, #big_img { -webkit-touch-callout: none; }
    #artmug-protected img, #big_img img { pointer-events: none; -webkit-user-drag: none; }
  `;
  document.head.append(style);

  window.addEventListener("contextmenu", (event) => {
    if (!isProtected(event)) return;
    block(event);
    if (event.isTrusted && event.cancelable && !event.defaultPrevented) {
      emptyProtectedAreas();
    }
  }, options);

  window.addEventListener("dragstart", (event) => {
    if (isProtected(event)) block(event);
  }, options);

  for (const type of ["click", "auxclick"]) {
    window.addEventListener(type, blockImageLink, options);
  }

  window.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    const inspectionKey = ["i", "j", "c", "k"].includes(key);
    const developerShortcut = key === "f12" ||
      (event.ctrlKey && event.shiftKey && inspectionKey) ||
      (event.metaKey && event.altKey && inspectionKey) ||
      (event.ctrlKey && event.key === "u" && !event.shiftKey && !event.altKey);
    const saveShortcut = (event.ctrlKey || event.metaKey) &&
      !event.shiftKey && !event.altKey && key === "s";

    if (developerShortcut) {
      block(event);
      emptyProtectedAreas();
    } else if (saveShortcut) {
      block(event);
    }
  }, options);

  if (template) template.replaceWith(template.content);
})();

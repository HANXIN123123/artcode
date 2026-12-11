(() => {
  "use strict";

  // 브라우저가 이벤트를 페이지에 전달하고 자바스크립트를 실행할 때 적용됩니다.
  const capture = { capture: true, passive: false };
  const imagePath = /\.(?:apng|avif|bmp|gif|heic|heif|ico|jpe?g|png|svgz?|tiff?|webp)$/i;

  function block(event) {
    event.preventDefault();
    event.stopImmediatePropagation();
  }

  function clearPage() {
    document.documentElement?.replaceChildren();
  }

  function blockImageDownload(event) {
    const link = event.composedPath().find((node) => node instanceof HTMLAnchorElement);
    if (!link) return;

    if (link.hasAttribute("download") || imagePath.test(link.pathname) ||
        link.href.startsWith("data:image/")) {
      block(event);
    }
  }

  const style = document.createElement("style");
  style.textContent = `
    html { -webkit-touch-callout: none; }
    img { -webkit-user-drag: none; }
  `;
  document.head?.append(style);

  window.addEventListener("contextmenu", (event) => {
    block(event);
    if (event.isTrusted && event.cancelable && !event.defaultPrevented) {
      clearPage();
    }
  }, capture);

  window.addEventListener("dragstart", (event) => {
    if (event.composedPath().some((node) => node instanceof HTMLImageElement ||
        node instanceof HTMLAnchorElement)) {
      block(event);
    }
  }, capture);

  window.addEventListener("click", blockImageDownload, capture);
  window.addEventListener("auxclick", blockImageDownload, capture);

  window.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    const inspectionKey = ["i", "j", "c", "k"].includes(key);
    const windowsInspection = event.ctrlKey && event.shiftKey && !event.altKey && inspectionKey;
    const macInspection = event.metaKey && event.altKey && (inspectionKey || key === "u");
    const viewSource = event.ctrlKey && !event.shiftKey && !event.altKey && key === "u";

    if (key === "f12" || windowsInspection || macInspection || viewSource) {
      block(event);
      clearPage();
    } else if ((event.ctrlKey || event.metaKey) && !event.shiftKey && !event.altKey && key === "s") {
      block(event);
    }
  }, capture);
})();

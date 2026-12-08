/* deepsec-opsec: load the WebMCP tools only in browsers that expose document.modelContext
   (https://webmachinelearning.github.io/webmcp/). Everyone else downloads nothing more. MIT. */
(function () {
  if (!window.isSecureContext || !("modelContext" in document)) return;
  var mc = document.modelContext;
  var done = new Promise(function (resolve) {
    var s = document.createElement("script");
    s.src = "/js/webmcp.js";
    s.async = true;
    s.onload = s.onerror = resolve;
    document.head.appendChild(s);
  });
  if (mc && typeof mc.waitForToolsUntil === "function") mc.waitForToolsUntil(done);
})();

(function () {
  "use strict";
  const status = document.getElementById("status");
  if (!status) {
    console.error("Element #status fehlt.");
    return;
  }
  status.textContent = "Hello, UrlaubsMatch!";
})();

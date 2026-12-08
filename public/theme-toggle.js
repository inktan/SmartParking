(function () {
  var key = "garage-theme";
  var btn = document.createElement("button");
  btn.id = "theme-toggle";
  btn.type = "button";
  btn.innerHTML = '<span class="theme-toggle-mark" aria-hidden="true"></span><span class="theme-toggle-label"></span>';
  document.body.appendChild(btn);

  function paint() {
    var dark = document.documentElement.classList.contains("theme-dark");
    btn.setAttribute("aria-pressed", dark ? "true" : "false");
    btn.title = dark ? "切换到白天模式" : "切换到黑夜模式";
    btn.querySelector(".theme-toggle-label").textContent = dark ? "白天" : "黑夜";
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", dark ? "#0B0B0D" : "#F7F7F5");
  }

  btn.addEventListener("click", function () {
    var dark = !document.documentElement.classList.contains("theme-dark");
    document.documentElement.classList.toggle("theme-dark", dark);
    try {
      localStorage.setItem(key, dark ? "dark" : "light");
    } catch (e) {}
    paint();
  });
  paint();
})();

try {
  if (localStorage.getItem("garage-theme") === "dark") {
    document.documentElement.classList.add("theme-dark");
  }
} catch (e) {}

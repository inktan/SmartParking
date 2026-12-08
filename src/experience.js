let observer, timer;
function statusElement() {
  let el = document.getElementById("startup-status");
  if (!el) {
    el = document.createElement("div");
    el.id = "startup-status";
    el.setAttribute("role", "status");
    el.setAttribute("aria-live", "polite");
    document.body.append(el);
  }
  return el;
}
export function fatal(error) {
  observer?.disconnect();
  clearTimeout(timer);
  const el = statusElement();
  el.hidden = false;
  el.replaceChildren();
  el.setAttribute("role", "alert");
  const title = document.createElement("strong");
  title.textContent = "工作区暂时无法打开";
  const detail = document.createElement("p");
  detail.textContent = error?.message || "请检查本地服务是否已启动，然后重试。";
  const retry = document.createElement("button");
  retry.type = "button";
  retry.textContent = "重新载入";
  retry.onclick = () => location.reload();
  el.append(title, detail, retry);
}
export function boot() {
  const el = statusElement(),
    title = document.createElement("strong"),
    message = document.createElement("p");
  title.textContent = "地库智排";
  message.textContent = "正在打开项目与设计工作区…";
  el.append(title, message);
  const root = document.getElementById("root");
  const ready = () => {
    if (!root.querySelector("canvas")) return;
    el.hidden = true;
    clearTimeout(timer);
    observer.disconnect();
    for (const canvas of root.querySelectorAll("canvas")) {
      canvas.tabIndex = 0;
      canvas.setAttribute("aria-label", "停车方案设计画布");
    }
  };
  observer = new MutationObserver(ready);
  observer.observe(root, { childList: true, subtree: true });
  timer = setTimeout(
    () => fatal(new Error("加载时间较长。请确认本地服务可用后重新载入。")),
    30000,
  );
}
if (import.meta.hot)
  import.meta.hot.dispose(() => {
    observer?.disconnect();
    clearTimeout(timer);
    document.getElementById("startup-status")?.remove();
  });

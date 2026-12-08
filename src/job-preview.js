import { LayoutResultPreview } from "./layout-result-preview.js";
import { unpackJobResults } from "./job-result-codec.js";

export function NetworkPreview({ React, job, template, paint }) {
  const scheme = React.useMemo(
    () => unpackJobResults(job.networkPreview.packet).previewScheme,
    [job.id],
  );
  return React.createElement(
    "div",
    { className: "job-network-preview" },
    React.createElement(
      "strong",
      null,
      `路网已打通 · 候选 ${job.networkPreview.candidate} 骨架（未应用）`,
    ),
    job.networkPreview.simplified &&
      React.createElement("small", null, "此处仅显示边界和路网"),
    React.createElement(LayoutResultPreview, {
      React,
      scheme,
      template,
      paint,
      ariaLabel: "路网骨架预览",
    }),
  );
}

export function JobPreview({
  React,
  jobId,
  choiceId,
  scheme,
  request,
  template,
  paint,
}) {
  const h = React.createElement;
  const [loaded, setLoaded] = React.useState(null);
  const [error, setError] = React.useState("");
  const [retry, setRetry] = React.useState(0);
  const cache = React.useRef(new Map());
  const key = `${jobId}:${choiceId ?? "best"}`;
  React.useEffect(() => {
    if (scheme) return;
    let active = true;
    setError("");
    if (cache.current.has(key)) {
      setLoaded({ key, scheme: cache.current.get(key) });
      return;
    }
    request(
      `/jobs/${jobId}/preview${choiceId ? `?choice=${encodeURIComponent(choiceId)}` : ""}`,
    )
      .then((packet) => {
        if (!active) return;
        const preview = unpackJobResults(packet).previewScheme;
        cache.current.set(key, preview);
        if (cache.current.size > 2)
          cache.current.delete(cache.current.keys().next().value);
        setLoaded({ key, scheme: preview });
      })
      .catch((error) => {
        if (active) setError(error.message);
      });
    return () => {
      active = false;
    };
  }, [jobId, choiceId, key, retry, scheme]);
  const preview = scheme ?? (loaded?.key === key ? loaded.scheme : null);
  if (preview)
    return h(LayoutResultPreview, { React, scheme: preview, template, paint });
  return h(
    "div",
    { className: "job-preview-loading", role: "status" },
    error ? `预览加载失败：${error}` : "计算已完成，正在加载当前方案预览…",
    error &&
      h(
        "button",
        { type: "button", onClick: () => setRetry((value) => value + 1) },
        "重试加载预览",
      ),
  );
}

export function RouteFailureDetails({ React, candidates }) {
  const failed =
    candidates?.filter((candidate) => candidate.valid === false) ?? [];
  if (!failed.length) return null;
  const h = React.createElement;
  return h(
    "details",
    { className: "route-failure-details" },
    h("summary", null, `查看失败原因（${failed.length} 个候选）`),
    h(
      "ul",
      null,
      ...failed.map((candidate, index) =>
        h(
          "li",
          { key: index },
          h("strong", null, candidate.name),
          h("span", null, candidate.reason),
        ),
      ),
    ),
  );
}

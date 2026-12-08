export function IssueGroups({ React, issues, shapes, onLocate }) {
  const h = React.createElement;
  const groups = new Map();
  for (const issue of issues) {
    const key = issue.code || issue.message;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(issue);
  }
  const arrow = () =>
    h(
      "svg",
      {
        className: "issue-arrow",
        width: 14,
        height: 14,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 2,
        "aria-hidden": true,
      },
      h("path", { d: "m9 6 6 6-6 6" }),
    );
  return h(
    "div",
    { className: "issue-groups" },
    ...Array.from(groups, ([code, items]) =>
      h(
        "details",
        { className: "issue-group", key: code },
        h(
          "summary",
          {
            className: "issue",
            onKeyDown: (event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                event.stopPropagation();
                const details = event.currentTarget.parentElement;
                details.open = !details.open;
              }
            },
          },
          h(
            "span",
            { className: "issue-group-label" },
            items[0].message,
            h("small", null, items[0].code),
          ),
          h("b", { className: "issue-count" }, `${items.length} 项`),
          arrow(),
        ),
        h(
          "div",
          { className: "issue-details" },
          ...items.map((issue, index) =>
            h(
              "button",
              {
                className: "issue issue-detail",
                key: index,
                onClick: () => onLocate(issue),
              },
              h(
                "span",
                null,
                `${index + 1}. ${issue.message}`,
                h(
                  "small",
                  null,
                  (issue.shapeIds ?? [])
                    .map((id) => {
                      const shape = shapes.find((item) => item.id === id);
                      return shape?.label || shape?.layer || id;
                    })
                    .join("、"),
                ),
              ),
              arrow(),
            ),
          ),
        ),
      ),
    ),
  );
}

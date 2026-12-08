import {
  add,
  sub,
  mul,
  distance,
  uid,
  isArc,
  edges,
  nearestEdge,
  SnapIndex,
  updateShapes,
  validateShape,
  transformShape,
  scaleShape,
  translation,
  rotation,
  reflection,
  offsetShape,
  moveGrip,
  removeGrip,
  chamferShape,
  trimShape,
  extendShape,
  boxContains,
  selectBox,
} from "./cad-geometry.js";
import { toolIcon } from "./cad-tool-icons.js";
import { SCHEME_OBJECT_LIMIT, SCHEME_OBJECT_LIMIT_LABEL } from "./limits.js";

const tools = [
  ["select", "选择"],
  ["segment", "直线"],
  ["boundary", "定义功能边界"],
  ["line", "多段线"],
  ["circle", "圆"],
  ["arc", "圆弧"],
  ["move", "移动"],
  ["copy", "复制"],
  ["rotate", "旋转"],
  ["scale", "缩放"],
  ["mirror", "镜像"],
  ["offset", "偏移"],
  ["stretch", "拉伸"],
  ["trim", "修剪"],
  ["extend", "延伸"],
  ["chamfer", "倒角"],
  ["array", "矩形阵列"],
  ["polar", "环形阵列"],
  ["vertex", "夹点"],
];
const snapLabels = {
  endpoint: "端点",
  midpoint: "中点",
  intersection: "交点",
  perpendicular: "垂足",
  tangent: "切点",
  center: "圆心",
  grid: "网格",
};
const drawingTools = ["boundary", "region", "segment", "line", "circle", "arc"];
const toolLabels = Object.fromEntries(tools);
const toolGroups = [
  { name: "选择", large: ["select"], small: [] },
  {
    name: "绘图",
    large: ["segment", "line", "circle", "arc"],
    small: ["boundary"],
  },
  {
    name: "修改",
    large: ["move", "rotate", "scale", "copy", "mirror"],
    small: [
      "stretch",
      "trim",
      "extend",
      "offset",
      "chamfer",
      "vertex",
      "array",
      "polar",
    ],
  },
];
const transformTools = [
  "move",
  "copy",
  "rotate",
  "scale",
  "mirror",
  "stretch",
  "offset",
  "array",
  "polar",
];
const fresh = (mode = "select") => ({
  mode,
  points: [],
  cutter: null,
  vertices: null,
});
function inside(p, shape) {
  const ringContains = (ring) => {
    let result = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const a = ring[i],
        b = ring[j];
      if (
        a.y > p.y !== b.y > p.y &&
        p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x
      )
        result = !result;
    }
    return result;
  };
  return (
    shape.closed &&
    ringContains(shape.points) &&
    !(shape.holes ?? []).some(ringContains)
  );
}

export function useCadEditor(React, props, view, makeShape) {
  const h = React.createElement;
  const [session, setSession] = React.useState(fresh);
  const [options, setOptions] = React.useState({
    distance: 500,
    angle: 90,
    factor: 1,
    keep: true,
    columns: 3,
    rows: 1,
    stepX: 2500,
    stepY: 5000,
    count: 6,
    sweep: 360,
    ortho: false,
    grid: false,
    clockwise: false,
  });
  const [modes, setModes] = React.useState(
    Object.fromEntries(
      Object.keys(snapLabels)
        .filter((key) => key !== "grid")
        .map((key) => [key, true]),
    ),
  );
  const [cursor, setCursor] = React.useState(null);
  const [gesture, setGesture] = React.useState(null);
  const [pickedGrip, setPickedGrip] = React.useState(null);
  const [error, setError] = React.useState("");
  const [coordinates, setCoordinates] = React.useState({
    x: "",
    y: "",
    relative: false,
  });
  const [expanded, setExpanded] = React.useState(true);
  const [numericPreview, setNumericPreview] = React.useState(false);
  const [coordinateEditing, setCoordinateEditing] = React.useState(false);
  const coordinateInputs = React.useRef({});
  const scaleFactorInput = React.useRef(null);
  const [lengthValue, setLengthValue] = React.useState("");
  const lengthInput = React.useRef(null);
  const lengthDirection = React.useRef({ x: 1, y: 0 });
  const latestPointer = React.useRef(null);
  const floatingRef = React.useRef(null);
  const [floatingSize, setFloatingSize] = React.useState({
    width: 340,
    height: 180,
  });
  const [inputAnchor, setInputAnchor] = React.useState(null);
  const live = React.useRef(null);
  const visible = React.useMemo(
    () =>
      props.scheme.shapes.filter(
        (shape) => shape.visible && !props.hidden.has(shape.layer),
      ),
    [props.scheme.shapes, props.hidden],
  );
  const index = React.useMemo(() => new SnapIndex(visible), [visible]);
  const active = props.tool === "select";
  React.useEffect(() => {
    if (active && session.mode === "scale" && session.points.length) {
      const frame = requestAnimationFrame(() => {
        scaleFactorInput.current?.focus();
        scaleFactorInput.current?.select();
      });
      return () => cancelAnimationFrame(frame);
    }
  }, [active, session.mode, session.points[0]]);
  const selected = props.scheme.shapes.filter(
    (shape) =>
      props.selected.includes(shape.id) &&
      !shape.locked &&
      shape.visible &&
      !props.hidden.has(shape.layer),
  );
  const base = gesture?.base ?? session.points.at(-1);
  const constrained = (point, reference) => {
    if (!reference || !options.ortho) return point;
    return Math.abs(point.x - reference.x) >= Math.abs(point.y - reference.y)
      ? { x: point.x, y: reference.y }
      : { x: reference.x, y: point.y };
  };
  const resolve = (point, drawingBase) => {
    const reference = base ?? drawingBase;
    const result = constrained(point, reference);
    const exclude = new Set();
    if (gesture?.shape) exclude.add(gesture.shape.id);
    if (session.points.length && transformTools.includes(session.mode))
      selected.forEach((shape) => exclude.add(shape.id));
    return props.snap
      ? index.snap(result, {
          tolerance: 10 / view.s,
          base: reference,
          exclude,
          modes,
          grid: options.grid ? 100 : 0,
          ortho: options.ortho,
        })
      : { point: result, type: null };
  };
  const screen = (p) => ({
    x: view.x + p.x * view.s,
    y: view.y - p.y * view.s,
  });
  const hit = (p, edgeOnly = false) => {
    const candidates = visible
      .map((shape) => ({ shape, edge: nearestEdge(shape, p) }))
      .filter((item) => item.edge);
    const near = candidates
      .filter((item) => item.edge.distance <= 9 / view.s)
      .sort((a, b) => a.edge.distance - b.edge.distance);
    return (
      near[0] ??
      (!edgeOnly
        ? candidates
            .reverse()
            .find(({ shape }) => shape.kind !== "boundary" && inside(p, shape))
        : null)
    );
  };
  const grips = selected
    .filter((shape) => !isArc(shape))
    .flatMap((shape) =>
      [shape.points, ...(shape.holes ?? [])].flatMap((ring, ringIndex) => {
        const vertices = ring.map((point, index) => ({
          shape,
          ring: ringIndex - 1,
          index,
          point,
          insert: false,
        }));
        const midpoints = (shape.kind === "parking" ? [] : ring)
          .slice(0, shape.closed || ringIndex > 0 ? ring.length : -1)
          .map((point, index) => ({
            shape,
            ring: ringIndex - 1,
            index,
            point: mul(add(point, ring[(index + 1) % ring.length]), 0.5),
            insert: true,
          }));
        return [...vertices, ...midpoints];
      }),
    );
  const gripAt = (p, verticesOnly = false) =>
    grips
      .filter((grip) => !verticesOnly || !grip.insert)
      .map((grip) => ({ ...grip, distance: distance(grip.point, p) }))
      .filter((grip) => grip.distance <= 8 / view.s)
      .sort((a, b) => a.distance - b.distance)[0];
  const reset = () => {
    setLengthValue("");
    setCoordinateEditing(false);
    setInputAnchor(null);
    setSession(fresh());
    setGesture(null);
    setCursor(null);
    latestPointer.current = null;
    setPickedGrip(null);
    setError("");
  };
  React.useEffect(reset, [props.scheme.id]);
  React.useEffect(() => {
    if (props.tool !== "select") reset();
  }, [props.tool]);
  // An external edit, undo or redo must cancel an in-flight operation on its old snapshot.
  React.useEffect(() => {
    setLengthValue("");
    setGesture(null);
    setPickedGrip(null);
    setSession((previous) => fresh(previous.mode));
  }, [props.scheme.shapes]);
  React.useEffect(() => setPickedGrip(null), [props.selected]);
  const choose = (mode) => {
    setLengthValue("");
    setCoordinateEditing(false);
    setInputAnchor(null);
    if (!["select", "vertex"].includes(mode)) props.onCommand?.(mode);
    props.setTool("select");
    setSession(fresh(mode));
    setGesture(null);
    setPickedGrip(null);
    setError("");
    setExpanded(true);
    setNumericPreview(false);
  };
  const commit = (replacements, selectIds) => {
    const shapes = updateShapes(props.scheme.shapes, replacements);
    props.onChange(shapes);
    if (selectIds) props.onSelect(selectIds);
    setError("");
    setGesture(null);
    setPickedGrip(null);
    setSession(fresh());
  };
  const attempt = (action) => {
    try {
      action();
    } catch (err) {
      setError(err.message);
      setGesture(null);
    }
  };
  const number = (key) => {
    if (
      String(options[key]).trim() === "" ||
      !Number.isFinite(Number(options[key]))
    )
      throw Error("请输入有效数值");
    return Number(options[key]);
  };
  const replacements = (
    destination,
    numeric = numericPreview,
    previewOnly = false,
  ) => {
    const mode = session.mode,
      origin = session.points[0];
    if (!selected.length) throw Error("请先选择未锁定的对象");
    if (
      numeric &&
      origin &&
      ["move", "copy", "stretch", "mirror"].includes(mode)
    ) {
      const a = (number("angle") * Math.PI) / 180;
      destination = add(origin, {
        x: number("distance") * Math.cos(a),
        y: number("distance") * Math.sin(a),
      });
    }
    let radians = mode === "scale" ? 0 : (number("angle") * Math.PI) / 180;
    if (!numeric && destination && origin && mode === "rotate")
      radians = Math.atan2(destination.y - origin.y, destination.x - origin.x);
    const copy =
      mode === "copy" ||
      (mode === "mirror" && options.keep) ||
      (mode === "offset" && options.keep);
    let change;
    if (mode === "move" || mode === "copy")
      change = translation(origin, destination);
    if (mode === "rotate") change = rotation(origin, radians);
    if (mode === "mirror") change = reflection(origin, destination);
    const result = (previewOnly ? selected.slice(0, 500) : selected).map(
      (source) => {
        let shapes;
        if (mode === "offset")
          shapes = offsetShape(source, number("distance")).map((shape) => ({
            ...shape,
            id: copy ? uid() : shape.id,
            sourceHandle: copy ? "" : shape.sourceHandle,
          }));
        else if (mode === "scale")
          shapes = [scaleShape(source, origin, number("factor"))];
        else if (mode === "stretch") {
          if (isArc(source)) throw Error("圆弧请使用移动或偏移工具调整");
          const delta = sub(destination, origin),
            shape = structuredClone(source);
          shape.generated = false;
          shape.beforeChamfer = null;
          for (const grip of session.vertices.filter(
            (item) => item.id === source.id,
          )) {
            const ring = grip.ring < 0 ? shape.points : shape.holes[grip.ring];
            ring[grip.index] = add(ring[grip.index], delta);
          }
          shapes = [shape];
        } else if (mode === "array" || mode === "polar") {
          const columns = number("columns"),
            rows = number("rows"),
            count = mode === "array" ? columns * rows : number("count");
          if (
            !Number.isInteger(count) ||
            count < 2 ||
            count > 1000 ||
            count * selected.length +
              props.scheme.shapes.length -
              selected.length >
              SCHEME_OBJECT_LIMIT ||
            (mode === "array" &&
              ![columns, rows].every(
                (value) => Number.isInteger(value) && value >= 1,
              ))
          )
            throw Error(
              `阵列需 2～1000 个实例，单方案最多 ${SCHEME_OBJECT_LIMIT_LABEL} 个对象`,
            );
          if (
            mode === "array" &&
            ((columns > 1 && number("stepX") === 0) ||
              (rows > 1 && number("stepY") === 0))
          )
            throw Error("阵列间距不能为零，否则对象会重叠");
          shapes = [source];
          const limit = previewOnly
            ? Math.min(
                count,
                Math.max(2, Math.floor(500 / selected.length) + 1),
              )
            : count;
          for (let index = 1; index < limit; index++) {
            const sweep = number("sweep");
            const a =
              (((sweep * Math.PI) / 180) * index) /
              (Math.abs(sweep) === 360 ? count : count - 1);
            if (
              mode === "polar" &&
              (Math.abs(sweep) < 0.001 || Math.abs(sweep) > 360)
            )
              throw Error("阵列总角度需在 -360°～360° 之间且不为零");
            const transform =
              mode === "array"
                ? translation(
                    { x: 0, y: 0 },
                    {
                      x: (index % columns) * number("stepX"),
                      y: Math.floor(index / columns) * number("stepY"),
                    },
                  )
                : rotation(origin, a);
            shapes.push(
              transformShape(source, transform, {
                copy: true,
                rotation: mode === "polar" ? a : 0,
              }),
            );
          }
        } else
          shapes = [
            transformShape(source, change, {
              copy,
              rotation:
                mode === "rotate"
                  ? radians
                  : mode === "mirror"
                    ? 2 *
                      Math.atan2(
                        destination.y - origin.y,
                        destination.x - origin.x,
                      )
                    : 0,
              mirror: mode === "mirror",
            }),
          ];
        if (copy) shapes = [source, ...shapes];
        return { source, shapes };
      },
    );
    return result;
  };
  const apply = (destination, numeric = false) => {
    const result = replacements(destination, numeric);
    const ids = result.flatMap(({ source, shapes }) =>
      shapes.filter((shape) => shape !== source).map((shape) => shape.id),
    );
    commit(result, ids);
  };
  const createDrawing = (points, finish = false) => {
    const mode = session.mode;
    let shape;
    if (mode === "circle" || mode === "arc") {
      if (points.length < (mode === "circle" ? 2 : 3)) return false;
      const center = points[0],
        radius = distance(center, points[1]);
      if (radius < 0.01) throw Error("圆弧半径必须大于零");
      const start =
        mode === "circle"
          ? 0
          : Math.atan2(points[1].y - center.y, points[1].x - center.x);
      let sweep =
        mode === "circle"
          ? Math.PI * 2
          : (((Math.atan2(points[2].y - center.y, points[2].x - center.x) -
              start) %
              (Math.PI * 2)) +
              Math.PI * 2) %
            (Math.PI * 2);
      if (mode === "arc" && options.clockwise) sweep -= Math.PI * 2;
      if (Math.abs(sweep) < 1e-7) throw Error("圆弧的起点与终点方向不能相同");
      const count = Math.max(8, Math.ceil((Math.abs(sweep) * 90) / Math.PI));
      const sampled = Array.from(
        { length: mode === "circle" ? count : count + 1 },
        (_, i) =>
          add(center, {
            x: radius * Math.cos(start + (sweep * i) / count),
            y: radius * Math.sin(start + (sweep * i) / count),
          }),
      );
      shape = makeShape(mode === "arc" ? "road" : "roadmark", sampled, {
        closed: mode === "circle",
        width: mode === "arc" ? props.scheme.parameters.roadWidth : 0,
        arcCenter: center,
        arcRadius: radius,
        arcStart: start,
        arcSweep: sweep,
      });
    } else {
      if (!finish && (mode !== "segment" || points.length < 2)) return false;
      const open = mode === "line" || mode === "segment";
      if (points.length < (open ? 2 : 3))
        throw Error(open ? "线至少需要两个点" : "闭合边界至少需要三个点");
      shape = makeShape(open ? "road" : mode, points, {
        closed: !open,
        ...(open ? { width: props.scheme.parameters.roadWidth } : {}),
      });
    }
    validateShape(shape);
    if (props.scheme.shapes.length >= SCHEME_OBJECT_LIMIT)
      throw Error(`单方案最多 ${SCHEME_OBJECT_LIMIT_LABEL} 个对象`);
    props.onChange([...props.scheme.shapes, shape]);
    props.onSelect([shape.id]);
    setSession(fresh());
    setError("");
    return true;
  };
  const acceptPoint = (point, raw = point, precise = false) => {
    const mode = session.mode;
    if (drawingTools.includes(mode)) {
      if (
        session.points.length &&
        distance(point, session.points.at(-1)) < 1e-7
      )
        return;
      const points = [...session.points, point];
      if (
        !precise &&
        ["boundary", "region"].includes(mode) &&
        session.points.length >= 3 &&
        distance(point, session.points[0]) < 8 / view.s
      )
        createDrawing(session.points, true);
      else if (!createDrawing(points)) setSession({ ...session, points });
      return;
    }
    if (["trim", "extend"].includes(mode)) {
      const target = hit(raw, true);
      if (!target) throw Error("请点击一条图形边线");
      if (!session.cutter) {
        setSession({ ...session, cutter: target.edge });
        return;
      }
      if (target.shape.id === session.cutter.shape.id)
        throw Error("切割边与待编辑对象不能是同一个对象");
      const shapes =
        mode === "trim"
          ? trimShape(target.shape, session.cutter, raw)
          : [extendShape(target.shape, session.cutter, raw)];
      commit(
        [{ source: target.shape, shapes }],
        shapes.map((shape) => shape.id),
      );
      return;
    }
    if (mode === "chamfer") {
      const grip = gripAt(raw, true);
      if (!grip) throw Error("请先选择对象，再点击要倒角的顶点夹点");
      if (grip.shape.kind === "parking")
        throw Error("停车位角点仅用于选中，请通过类型属性调整车位尺寸");
      commit(
        [
          {
            source: grip.shape,
            shapes: [
              chamferShape(
                grip.shape,
                grip.ring,
                grip.index,
                number("distance"),
              ),
            ],
          },
        ],
        [grip.shape.id],
      );
      return;
    }
    if (mode === "offset" || mode === "array") {
      apply(point);
      return;
    }
    if (mode === "scale") {
      setSession({ ...session, points: [point] });
      setNumericPreview(true);
      setInputAnchor(screen(point));
      setCoordinateEditing(true);
      return;
    }
    if (session.points.length === 0)
      setSession({ ...session, points: [point] });
    else apply(point);
  };
  const pointerDown = (raw, event, snap) => {
    if (!active) return false;
    if (event.button !== 0) return true;
    latestPointer.current = snap.point;
    setLengthValue("");
    setCoordinateEditing(false);
    setError("");
    const point = snap.point,
      mode = session.mode;
    if (mode === "stretch" && !session.vertices) {
      setGesture({ type: "stretchBox", start: raw, end: raw, additive: false });
      return true;
    }
    if (["select", "vertex"].includes(mode)) {
      const grip = gripAt(raw);
      if (grip) {
        if (grip.shape.kind === "parking") {
          props.onSelect(
            event.shiftKey
              ? props.selected.filter((id) => id !== grip.shape.id)
              : [grip.shape.id],
          );
          setPickedGrip(null);
          setGesture(null);
          return true;
        }
        setPickedGrip(grip);
        setGesture({
          type: "grip",
          ...grip,
          base: grip.point,
          start: raw,
          end: grip.point,
        });
        return true;
      }
      const target = hit(raw);
      if (target) {
        const ids = event.shiftKey
          ? props.selected.includes(target.shape.id)
            ? props.selected.filter((id) => id !== target.shape.id)
            : [...props.selected, target.shape.id]
          : props.selected.includes(target.shape.id)
            ? props.selected
            : [target.shape.id];
        props.onSelect(ids);
        setPickedGrip(null);
        const parkingCorner =
          target.shape.kind === "parking" &&
          target.shape.points.some(
            (vertex) => distance(vertex, raw) * view.s <= 8,
          );
        if (
          mode === "select" &&
          !event.shiftKey &&
          !target.shape.locked &&
          !parkingCorner
        )
          setGesture({
            type: "move",
            start: raw,
            base: point,
            end: point,
            ids,
          });
      } else {
        if (!event.shiftKey) props.onSelect([]);
        setPickedGrip(null);
        setGesture({
          type: "box",
          start: raw,
          end: raw,
          additive: event.shiftKey,
        });
      }
      return true;
    }
    if (transformTools.includes(mode) && !selected.length) {
      const target = hit(raw);
      if (!target) {
        setError("请先点击选择要编辑的对象");
        return true;
      }
      if (target.shape.locked) {
        setError("请先解锁要编辑的对象");
        return true;
      }
      props.onSelect([target.shape.id]);
      return true;
    }
    if (mode === "chamfer" && !selected.length) {
      const target = hit(raw);
      if (target) props.onSelect([target.shape.id]);
      return true;
    }
    attempt(() => acceptPoint(point, raw));
    return true;
  };
  const pointerMove = (raw, snap) => {
    latestPointer.current = snap.point;
    setNumericPreview(false);
    setCursor(snap);
    if (!active || !gesture) return;
    setGesture({
      ...gesture,
      end: ["box", "stretchBox"].includes(gesture.type) ? raw : snap.point,
    });
  };
  const pointerUp = (raw, snap) => {
    if (!active || !gesture) return false;
    const current = gesture;
    setGesture(null);
    attempt(() => {
      if (current.type === "grip") {
        if (current.insert || distance(current.start, raw) * view.s > 3)
          commit(
            [
              {
                source: current.shape,
                shapes: [
                  moveGrip(
                    current.shape,
                    current.ring,
                    current.index,
                    snap.point,
                    current.insert,
                  ),
                ],
              },
            ],
            [current.shape.id],
          );
      } else if (current.type === "move") {
        if (distance(current.start, raw) * view.s <= 3) return;
        const changed = props.scheme.shapes
          .filter((shape) => current.ids.includes(shape.id) && !shape.locked)
          .map((source) => ({
            source,
            shapes: [
              transformShape(source, translation(current.base, snap.point)),
            ],
          }));
        commit(changed, current.ids);
      } else if (current.type === "box") {
        const ids = visible
          .filter((shape) =>
            selectBox(shape, current.start, raw, raw.x < current.start.x),
          )
          .map((shape) => shape.id);
        props.onSelect(
          current.additive ? [...new Set([...props.selected, ...ids])] : ids,
        );
      } else if (current.type === "stretchBox") {
        const vertices = visible
          .filter(
            (shape) =>
              !shape.locked &&
              shape.kind !== "parking" &&
              !isArc(shape) &&
              (!props.selected.length || props.selected.includes(shape.id)),
          )
          .flatMap((shape) =>
            [shape.points, ...(shape.holes ?? [])].flatMap((ring, ringIndex) =>
              ring.flatMap((point, index) =>
                boxContains(point, current.start, raw)
                  ? [{ id: shape.id, ring: ringIndex - 1, index }]
                  : [],
              ),
            ),
          );
        if (!vertices.length) throw Error("框内没有可拉伸顶点，请重新框选");
        props.onSelect([...new Set(vertices.map((vertex) => vertex.id))]);
        setSession({ ...session, vertices });
      }
    });
    return true;
  };
  const numericApply = () =>
    attempt(() => {
      if (session.mode === "array" || session.mode === "offset") {
        apply(null, true);
        return;
      }
      const origin = session.points[0];
      if (!origin) throw Error("请先在画布点取基点或中心点");
      if (["rotate", "polar", "scale"].includes(session.mode)) {
        apply(origin, true);
        return;
      }
      if (!Number.isFinite(number("distance"))) throw Error("请输入有效距离");
      const a = (number("angle") * Math.PI) / 180;
      apply(
        add(origin, {
          x: number("distance") * Math.cos(a),
          y: number("distance") * Math.sin(a),
        }),
        true,
      );
    });
  let preview = [],
    previewError = "";
  try {
    if (gesture?.type === "grip")
      preview = [
        moveGrip(
          gesture.shape,
          gesture.ring,
          gesture.index,
          gesture.end,
          gesture.insert,
        ),
      ];
    else if (gesture?.type === "move")
      preview = selected.map((shape) =>
        transformShape(shape, translation(gesture.base, gesture.end)),
      );
    else if (
      active &&
      transformTools.includes(session.mode) &&
      selected.length &&
      (session.mode === "offset" ||
        session.mode === "array" ||
        session.points.length > 0) &&
      (session.mode !== "stretch" || session.vertices)
    ) {
      preview = replacements(
        cursor?.point ?? session.points[0] ?? { x: 0, y: 0 },
        numericPreview,
        true,
      ).flatMap((result) =>
        result.shapes.filter((shape) => shape !== result.source),
      );
      if (session.mode === "stretch") preview.forEach(validateShape);
    }
  } catch (err) {
    previewError = err.message;
    preview = [];
  }
  const finish = () => attempt(() => createDrawing(session.points, true));
  const complete = () => {
    if (!active || session.mode === "select") return false;
    if (drawingTools.includes(session.mode)) finish();
    else if (transformTools.includes(session.mode)) numericApply();
    else reset();
    return true;
  };
  const allowsCoordinates =
    active &&
    session.mode !== "select" &&
    ![
      "trim",
      "extend",
      "chamfer",
      "vertex",
      "array",
      "offset",
      "scale",
    ].includes(session.mode);
  const coordinatePoint = cursor?.point ?? { x: 0, y: 0 };
  const coordinateBase = coordinates.relative ? session.points.at(-1) : null;
  const displayedCoordinates = coordinateEditing
    ? coordinates
    : {
        ...coordinates,
        x: String(
          Number((coordinatePoint.x - (coordinateBase?.x ?? 0)).toFixed(2)),
        ),
        y: String(
          Number((coordinatePoint.y - (coordinateBase?.y ?? 0)).toFixed(2)),
        ),
      };
  const beginCoordinateInput = () => {
    if (!coordinateEditing) {
      setCoordinates(displayedCoordinates);
      setInputAnchor(
        cursor ? screen(cursor.point) : { x: view.w / 2, y: view.h / 2 },
      );
      setCoordinateEditing(true);
    }
  };
  const allowsLength =
    active &&
    ["segment", "line", "boundary", "region"].includes(session.mode) &&
    session.points.length > 0;
  const beginLengthInput = () => {
    const origin = session.points.at(-1);
    if (!origin) return;
    const pointer = latestPointer.current ?? cursor?.point;
    let direction = pointer ? sub(pointer, origin) : { x: 0, y: 0 };
    if (Math.hypot(direction.x, direction.y) < 1e-7) {
      direction =
        session.points.length > 1
          ? sub(origin, session.points.at(-2))
          : { x: 1, y: 0 };
    }
    lengthDirection.current = direction;
    beginCoordinateInput();
  };
  const applyLength = () =>
    attempt(() => {
      const length = Number(lengthValue);
      if (
        !String(lengthValue).trim() ||
        !Number.isFinite(length) ||
        length <= 0
      )
        throw Error("请输入大于 0 的长度（mm）");
      const origin = session.points.at(-1);
      if (!origin) throw Error("请先点取起点");
      const direction = sub(
        constrained(add(origin, lengthDirection.current), origin),
        origin,
      );
      const magnitude = Math.hypot(direction.x, direction.y);
      const endpoint = add(origin, mul(direction, length / magnitude));
      acceptPoint(endpoint, endpoint, true);
      setLengthValue("");
      setCoordinateEditing(false);
      lengthInput.current?.blur();
      setError("");
    });
  React.useLayoutEffect(() => {
    if (!floatingRef.current) return;
    const observer = new ResizeObserver(([entry]) => {
      setFloatingSize({
        width: entry.borderBoxSize?.[0]?.inlineSize ?? entry.contentRect.width,
        height: entry.borderBoxSize?.[0]?.blockSize ?? entry.contentRect.height,
      });
    });
    observer.observe(floatingRef.current);
    return () => observer.disconnect();
  }, [active, session.mode]);
  live.current = {
    active,
    session,
    pickedGrip,
    reset,
    choose,
    finish,
    complete,
    numericApply,
    props,
    commit,
    attempt,
    allowsCoordinates,
    beginCoordinateInput,
    allowsLength,
    beginLengthInput,
  };
  React.useEffect(() => {
    const keydown = (event) => {
      const state = live.current;
      if (!state || document.querySelector(".modal-backdrop")) return;
      if (
        document.querySelector(".sheet-preview-dialog[open]") ||
        event.target.closest?.(".canvas-context-menu,.file-menu-container")
      )
        return;
      if (
        event.key === "Tab" &&
        !event.ctrlKey &&
        !event.altKey &&
        !event.metaKey &&
        state.allowsCoordinates &&
        !event.target.closest?.("input,textarea,select,[contenteditable=true]")
      ) {
        event.preventDefault();
        event.stopImmediatePropagation();
        state.beginCoordinateInput();
        coordinateInputs.current.x?.focus();
        coordinateInputs.current.x?.select();
        return;
      }
      // Function keys remain available while a checkbox or coordinate field has focus.
      if (
        (event.key === "F8" || event.code === "F8") &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey &&
        !event.shiftKey
      ) {
        event.preventDefault();
        event.stopImmediatePropagation();
        if (!event.repeat)
          setOptions((value) => ({ ...value, ortho: !value.ortho }));
        return;
      }
      if (
        state.allowsLength &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey &&
        /^[0-9.]$/.test(event.key) &&
        !event.target.closest?.("input,textarea,select,[contenteditable=true]")
      ) {
        event.preventDefault();
        event.stopImmediatePropagation();
        state.beginLengthInput();
        setLengthValue(event.key);
        lengthInput.current?.focus();
        return;
      }
      if (
        event.target.closest?.("input,textarea,select,[contenteditable=true]")
      )
        return;
      if (!state.active) return;
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopImmediatePropagation();
        if (state.session.mode === "select") state.props.onSelect([]);
        state.reset();
      }
      if (event.key === "Enter" && state.session.mode !== "select") {
        event.preventDefault();
        event.stopImmediatePropagation();
        state.complete();
      }
      if (event.key === "Delete" && state.pickedGrip) {
        event.preventDefault();
        event.stopImmediatePropagation();
        state.attempt(() =>
          state.commit(
            [
              {
                source: state.pickedGrip.shape,
                shapes: [
                  removeGrip(
                    state.pickedGrip.shape,
                    state.pickedGrip.ring,
                    state.pickedGrip.index,
                  ),
                ],
              },
            ],
            [state.pickedGrip.shape.id],
          ),
        );
      }
      if (
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey &&
        event.key.toLowerCase() === "m"
      ) {
        event.preventDefault();
        state.choose("move");
      }
    };
    const cancel = () => setGesture(null);
    window.addEventListener("keydown", keydown, true);
    window.addEventListener("blur", cancel);
    return () => {
      window.removeEventListener("keydown", keydown, true);
      window.removeEventListener("blur", cancel);
    };
  }, []);
  let hint =
    "点击选择；拖动夹点编辑；Shift 多选；左→右包含框选，右→左交叉框选；空格重复上次指令";
  const mode = session.mode;
  if (drawingTools.includes(mode))
    hint =
      mode === "circle"
        ? session.points.length
          ? "点取圆周点，或输入半径终点坐标"
          : "点取圆心"
        : mode === "arc"
          ? ["点取圆心", "点取圆弧起点", "点取终点方向（半径沿用起点）"][
              Math.min(2, session.points.length)
            ]
          : mode === "segment"
            ? session.points.length
              ? "移动鼠标定方向，输入长度并按 Enter；或点取终点，Esc 取消"
              : "点取直线起点"
            : `点取${mode === "line" ? "多段线" : "闭合区域"}顶点；Enter / 空格完成，Esc 取消`;
  else if (["trim", "extend"].includes(mode))
    hint = session.cutter
      ? mode === "trim"
        ? "点击要移除的线段；闭合区域点击要切除的一侧边界"
        : "点击待延伸的端部；闭合区域点击要延伸的边"
      : "先点击切割边或目标边，再点击要编辑的对象";
  else if (mode === "chamfer")
    hint = "选择对象后，点击顶点；两条相邻边按相同距离倒角";
  else if (mode === "vertex")
    hint = "方形夹点移动顶点；菱形夹点插入顶点；选中方形后 Delete 删除顶点";
  else if (mode === "stretch" && !session.vertices)
    hint = "拖框选择要拉伸的顶点，随后点取基点和目标点";
  else if (mode === "scale")
    hint = !selected.length
      ? "请先选择要缩放的未锁定图形"
      : session.points.length
        ? "第 2 步：输入缩放系数，按 Enter 缩放 · Esc 取消"
        : "第 1 步：在绘图区域点击缩放基准点 · Esc 取消";
  else if (transformTools.includes(mode))
    hint = !selected.length
      ? "先点击选择要编辑的对象"
      : ["array", "offset"].includes(mode)
        ? "调整参数，点击画布或“按数值应用”；偏移正值：区域向外／开放线向左"
        : session.points.length
          ? mode === "mirror"
            ? "点取镜像轴第二点，或输入第二点坐标"
            : "点取目标点，或按数值应用"
          : ["rotate", "polar"].includes(mode)
            ? "点取旋转中心"
            : mode === "mirror"
              ? "点取镜像轴第一点"
              : "点取操作基点";
  const field = (label, key, extra = {}) =>
    h(
      "label",
      { key },
      label,
      h("input", {
        type: "number",
        "aria-label": label,
        step: "any",
        value: options[key],
        onChange: (event) => {
          setOptions({ ...options, [key]: event.target.value });
          setNumericPreview(true);
        },
        onKeyDown: (event) => {
          if (mode === "scale" && event.key === "Escape") {
            event.preventDefault();
            event.stopPropagation();
            event.target.blur();
            reset();
            return;
          }
          if (event.key === "Enter") {
            event.preventDefault();
            event.stopPropagation();
            numericApply();
          }
        },
        ...extra,
      }),
    );
  const checkbox = (label, key) =>
    h(
      "label",
      { key },
      h("input", {
        type: "checkbox",
        checked: options[key],
        onChange: (event) =>
          setOptions({ ...options, [key]: event.target.checked }),
      }),
      label,
    );
  const showLengths =
    active && ["segment", "line", "boundary", "region"].includes(mode);
  const formatLength = (length) =>
    length.toLocaleString("zh-CN", { maximumFractionDigits: 2 }) + " mm";
  const currentLength =
    showLengths && session.points.length && cursor
      ? formatLength(distance(session.points.at(-1), cursor.point))
      : null;
  const commandButton = (tool, compact = false) =>
    h(
      "button",
      {
        key: tool,
        className:
          "cad-tool-button" +
          (compact ? " cad-tool-compact" : " cad-tool-large"),
        "aria-label": toolLabels[tool],
        "aria-pressed": active && mode === tool,
        title:
          tool === "boundary"
            ? "绘制闭合功能边界，默认用途为地库边界；绘制后可在属性中修改区域用途"
            : toolLabels[tool],
        onClick: () => choose(tool),
      },
      toolIcon(React, tool),
      h("span", null, toolLabels[tool]),
    );
  const toolbar = h(
    "div",
    {
      className: "cad-editor-ui cad-ribbon-ui",
      "aria-label": "CAD 编辑工具",
      onPointerDown: (event) => event.stopPropagation(),
    },
    h(
      "div",
      {
        className: "cad-tool-strip",
        role: "toolbar",
        "aria-label": "常用绘图与修改",
        onKeyDown: (event) => {
          if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key))
            return;
          const buttons = [...event.currentTarget.querySelectorAll("button")];
          const index = buttons.indexOf(event.target);
          if (index < 0) return;
          event.preventDefault();
          const next =
            event.key === "Home"
              ? 0
              : event.key === "End"
                ? buttons.length - 1
                : (index +
                    (event.key === "ArrowRight" ? 1 : -1) +
                    buttons.length) %
                  buttons.length;
          buttons[next].focus();
        },
      },
      h(
        "button",
        {
          className: "cad-collapse",
          title: expanded ? "收起编辑工具" : "展开编辑工具",
          "aria-expanded": expanded,
          onClick: () => setExpanded(!expanded),
        },
        h(
          "span",
          { className: "cad-collapse-symbol", "aria-hidden": "true" },
          expanded ? "▾" : "▸",
        ),
        h("span", null, "常用"),
      ),
      expanded &&
        toolGroups.map((group) =>
          h(
            "div",
            {
              key: group.name,
              className: "cad-ribbon-group",
              role: "group",
              "aria-label": group.name + "工具",
            },
            h(
              "div",
              { className: "cad-group-body" },
              ...group.large.map((tool) => commandButton(tool)),
              group.small.length > 0 &&
                h(
                  "div",
                  {
                    className:
                      "cad-small-tools" +
                      (group.small.length <= 3 ? " cad-small-tools-short" : ""),
                  },
                  ...group.small.map((tool) => commandButton(tool, true)),
                ),
            ),
            h(
              "span",
              { className: "cad-group-caption", "aria-hidden": "true" },
              group.name,
            ),
          ),
        ),
    ),
  );
  const panel = h(
    "div",
    {
      className: "cad-editor-ui",
      "aria-label": "CAD 编辑工具",
      onPointerDown: (event) => event.stopPropagation(),
    },
    props.renderToolbar ? props.renderToolbar(toolbar) : toolbar,
    expanded &&
      h(
        "div",
        { className: "cad-command-panel" },
        h(
          "div",
          { className: "cad-snap-options" },
          h("span", { className: "cad-assist-label" }, "绘图辅助"),
          checkbox("正交 F8", "ortho"),
          checkbox("网格捕捉", "grid"),
          Object.entries(modes).map(([key, checked]) =>
            h(
              "label",
              { key },
              h("input", {
                type: "checkbox",
                checked,
                onChange: (event) =>
                  setModes({ ...modes, [key]: event.target.checked }),
              }),
              snapLabels[key],
            ),
          ),
          !props.snap && h("span", null, "捕捉总开关已关闭"),
        ),
      ),
    active &&
      (mode !== "select" || error || previewError) &&
      h(
        "div",
        {
          ref: floatingRef,
          className:
            "cad-floating-command" +
            ((drawingTools.includes(mode) && !coordinateEditing) ||
            (mode === "scale" && !session.points.length)
              ? " cad-following-pointer"
              : ""),
          "aria-label": "浮动绘图输入",
          style: {
            left:
              Math.max(
                0,
                Math.min(
                  view.w - floatingSize.width - 16,
                  (coordinateEditing && inputAnchor
                    ? inputAnchor
                    : cursor
                      ? screen(cursor.point)
                      : { x: view.w / 2 }
                  ).x + 16,
                ),
              ) - 8,
            top:
              Math.max(
                0,
                Math.min(
                  view.h - floatingSize.height - 16,
                  (coordinateEditing && inputAnchor
                    ? inputAnchor
                    : cursor
                      ? screen(cursor.point)
                      : { y: view.h / 2 }
                  ).y + 20,
                ),
              ) - 8,
          },
        },
        active &&
          mode !== "select" &&
          mode !== "scale" &&
          h(
            "div",
            { className: "cad-operation-options" },
            ["move", "copy", "stretch", "offset", "chamfer", "mirror"].includes(
              mode,
            ) &&
              field(mode === "chamfer" ? "倒角距离 mm" : "距离 mm", "distance"),
            ["move", "copy", "stretch", "rotate", "mirror"].includes(mode) &&
              field("角度 °", "angle"),
            ["mirror", "offset"].includes(mode) &&
              checkbox("保留原对象", "keep"),
            mode === "arc" && checkbox("顺时针", "clockwise"),
            mode === "array" && [
              field("列数", "columns", { min: 1, max: 1000, step: 1 }),
              field("行数", "rows", { min: 1, max: 1000, step: 1 }),
              field("列间距 mm", "stepX"),
              field("行间距 mm", "stepY"),
            ],
            mode === "polar" && [
              field("总数量", "count", { min: 2, max: 1000, step: 1 }),
              field("总角度 °", "sweep"),
            ],
            transformTools.includes(mode) &&
              h(
                "button",
                { onClick: numericApply },
                "按数值应用",
              ),
            !drawingTools.includes(mode) &&
              h("button", { onClick: reset }, "取消操作"),
          ),
        h("p", { className: "cad-hint", role: "status" }, hint),
        mode === "scale" &&
          session.points.length > 0 &&
          field("缩放系数", "factor", { min: 0.000001, ref: scaleFactorInput }),
        currentLength &&
          h(
            "output",
            { className: "cad-floating-length", "aria-label": "当前线段长度" },
            currentLength,
          ),
        allowsLength &&
          h(
            "form",
            {
              className: "cad-length-input",
              onSubmit: (event) => {
                event.preventDefault();
                applyLength();
              },
            },
            h(
              "label",
              null,
              "长度 mm",
              h("input", {
                ref: lengthInput,
                type: "number",
                step: "any",
                min: "0",
                required: true,
                "aria-label": "精确长度 mm",
                placeholder: "如 3000",
                value: lengthValue,
                onFocus: beginLengthInput,
                onChange: (event) => setLengthValue(event.target.value),
                onKeyDown: (event) => {
                  if (event.key === "Escape") {
                    event.preventDefault();
                    event.stopPropagation();
                    setLengthValue("");
                    setCoordinateEditing(false);
                    event.target.blur();
                  }
                },
              }),
            ),
            h("button", { type: "submit" }, "按长度绘制"),
            h(
              "small",
              { className: "cad-input-tip" },
              "鼠标定方向 · 输入长度后 Enter 确认",
            ),
          ),
        allowsCoordinates &&
          h(
            "form",
            {
              className: "cad-coordinates",
              onFocus: beginCoordinateInput,
              onKeyDown: (event) => {
                if (event.key === "Tab") {
                  event.preventDefault();
                  const next =
                    event.target === coordinateInputs.current.x ? "y" : "x";
                  coordinateInputs.current[next]?.focus();
                  coordinateInputs.current[next]?.select();
                }
                if (event.key === "Escape") {
                  event.preventDefault();
                  event.stopPropagation();
                  setCoordinateEditing(false);
                  event.target.blur();
                }
              },
              onSubmit: (event) => {
                event.preventDefault();
                attempt(() => {
                  if (
                    [coordinates.x, coordinates.y].some(
                      (value) =>
                        String(value).trim() === "" ||
                        !Number.isFinite(Number(value)),
                    )
                  )
                    throw Error("请填写有效的 X、Y 坐标");
                  const reference = coordinates.relative
                    ? session.points.at(-1)
                    : { x: 0, y: 0 };
                  if (!reference) throw Error("相对坐标需要先点取一个基点");
                  acceptPoint(
                    add(reference, {
                      x: Number(coordinates.x),
                      y: Number(coordinates.y),
                    }),
                  );
                  setCoordinateEditing(false);
                  coordinateInputs.current.x?.blur();
                  coordinateInputs.current.y?.blur();
                });
              },
            },
            ...["x", "y"].map((key) =>
              h(
                "label",
                { key },
                key.toUpperCase() + " mm",
                h("input", {
                  type: "number",
                  step: "any",
                  ref: (input) => {
                    coordinateInputs.current[key] = input;
                  },
                  value: displayedCoordinates[key],
                  "aria-label": "精确坐标 " + key.toUpperCase(),
                  onChange: (event) =>
                    setCoordinates({
                      ...coordinates,
                      [key]: event.target.value,
                    }),
                }),
              ),
            ),
            h(
              "label",
              null,
              h("input", {
                type: "checkbox",
                checked: coordinates.relative,
                onChange: (event) =>
                  setCoordinates({
                    ...coordinates,
                    relative: event.target.checked,
                  }),
              }),
              "相对上一点",
            ),
            h(
              "button",
              { type: "submit" },
              "输入点",
            ),
            h(
              "small",
              { className: "cad-input-tip" },
              "点击定位 · Tab 输入 X / Y · Enter 确认",
            ),
          ),
        (error || previewError) &&
          h(
            "p",
            { role: "alert", className: "cad-error" },
            error || previewError,
          ),
      ),
  );
  const paint = (ctx) => {
    ctx.save();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "#f07800";
    ctx.setLineDash([6, 4]);
    const path = (points, closed) => {
      if (!points.length) return;
      const p = screen(points[0]);
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      points.slice(1).forEach((point) => {
        const p = screen(point);
        ctx.lineTo(p.x, p.y);
      });
      if (closed) ctx.closePath();
      ctx.stroke();
    };
    preview
      .slice(0, 500)
      .forEach((shape) =>
        [shape.points, ...(shape.holes ?? [])].forEach((ring, i) =>
          path(ring, i > 0 || shape.closed),
        ),
      );
    if (
      active &&
      session.points.length &&
      cursor &&
      drawingTools.includes(mode)
    ) {
      if (mode === "circle" || mode === "arc") {
        const center = session.points[0],
          p = screen(center),
          radius =
            distance(
              center,
              mode === "arc" && session.points[1]
                ? session.points[1]
                : cursor.point,
            ) * view.s;
        let start = 0,
          sweep = Math.PI * 2;
        if (mode === "arc" && session.points.length >= 2) {
          start = Math.atan2(
            session.points[1].y - center.y,
            session.points[1].x - center.x,
          );
          sweep =
            (((Math.atan2(
              cursor.point.y - center.y,
              cursor.point.x - center.x,
            ) -
              start) %
              (Math.PI * 2)) +
              Math.PI * 2) %
            (Math.PI * 2);
          if (options.clockwise) sweep -= Math.PI * 2;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius, -start, -start - sweep, sweep > 0);
        ctx.stroke();
        path([center, cursor.point], false);
      } else path([...session.points, cursor.point], false);
    }
    if (showLengths) {
      // Keep the lengths of already placed segments visible while drawing the next one.
      ctx.save();
      ctx.setLineDash([]);
      ctx.font = "12px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (let i = 1; i < session.points.length; i++) {
        const a = session.points[i - 1],
          b = session.points[i];
        const midpoint = screen(mul(add(a, b), 0.5));
        const text = formatLength(distance(a, b)),
          width = ctx.measureText(text).width + 10;
        ctx.fillStyle = props.dark ? "#242426" : "#ffffff";
        ctx.fillRect(midpoint.x - width / 2, midpoint.y - 24, width, 19);
        ctx.fillStyle = props.dark ? "#ffb16d" : "#a74c00";
        ctx.fillText(text, midpoint.x, midpoint.y - 14);
      }
      ctx.restore();
    }
    const selectedLines = visible.filter(
      (shape) =>
        props.selected.includes(shape.id) &&
        !shape.closed &&
        !["dimension", "grid"].includes(shape.kind),
    );
    if (selectedLines.length) {
      ctx.save();
      ctx.setLineDash([]);
      ctx.font = "12px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const label = (point, length) => {
        const midpoint = screen(point);
        const text = formatLength(length);
        const width = ctx.measureText(text).width + 12;
        ctx.fillStyle = props.dark ? "#242426" : "#ffffff";
        ctx.fillRect(midpoint.x - width / 2, midpoint.y - 25, width, 20);
        ctx.fillStyle = props.dark ? "#ffb16d" : "#a74c00";
        ctx.fillText(text, midpoint.x, midpoint.y - 15);
      };
      for (const original of selectedLines) {
        const shape =
          preview.find((item) => item.id === original.id) ?? original;
        if (isArc(shape)) {
          const angle = shape.arcStart + shape.arcSweep / 2;
          label(
            {
              x: shape.arcCenter.x + shape.arcRadius * Math.cos(angle),
              y: shape.arcCenter.y + shape.arcRadius * Math.sin(angle),
            },
            shape.arcRadius * Math.abs(shape.arcSweep),
          );
        } else {
          for (let i = 1; i < shape.points.length; i++) {
            const a = shape.points[i - 1],
              b = shape.points[i];
            label(mul(add(a, b), 0.5), distance(a, b));
          }
        }
      }
      ctx.restore();
    }
    if (session.cutter) {
      ctx.strokeStyle = "#cf35d6";
      if (session.cutter.arc)
        path(session.cutter.shape.points, session.cutter.shape.closed);
      else path([session.cutter.a, session.cutter.b], false);
    }
    if (active && gesture && ["box", "stretchBox"].includes(gesture.type)) {
      const a = screen(gesture.start),
        b = screen(gesture.end),
        crossing = b.x < a.x;
      ctx.strokeStyle =
        crossing || gesture.type === "stretchBox" ? "#16a05c" : "#287bd9";
      ctx.fillStyle =
        crossing || gesture.type === "stretchBox" ? "#16a05c18" : "#287bd918";
      ctx.setLineDash(crossing ? [5, 3] : []);
      ctx.fillRect(a.x, a.y, b.x - a.x, b.y - a.y);
      ctx.strokeRect(a.x, a.y, b.x - a.x, b.y - a.y);
    }
    if (active && ["select", "vertex", "chamfer"].includes(mode)) {
      ctx.setLineDash([]);
      for (const grip of grips) {
        const p = screen(grip.point);
        if (p.x < 0 || p.y < 0) continue;
        ctx.strokeStyle = grip.insert ? "#e78925" : "#1976d2";
        ctx.fillStyle = props.dark ? "#171719" : "#ffffff";
        if (grip.insert) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y - 4);
          ctx.lineTo(p.x + 4, p.y);
          ctx.lineTo(p.x, p.y + 4);
          ctx.lineTo(p.x - 4, p.y);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else {
          ctx.fillRect(p.x - 4, p.y - 4, 8, 8);
          ctx.strokeRect(p.x - 4, p.y - 4, 8, 8);
        }
      }
    }
    if (props.snap && cursor?.type) {
      const p = screen(cursor.point);
      ctx.setLineDash([]);
      ctx.strokeStyle = "#00a36c";
      ctx.fillStyle = props.dark ? "#101b17" : "#fff";
      ctx.fillRect(p.x - 5, p.y - 5, 10, 10);
      ctx.strokeRect(p.x - 5, p.y - 5, 10, 10);
      ctx.font = "12px sans-serif";
      const label = snapLabels[cursor.type];
      const width = ctx.measureText(label).width + 8;
      ctx.fillRect(p.x + 10, p.y - 24, width, 19);
      ctx.fillStyle = "#00a36c";
      ctx.fillText(label, p.x + 14, p.y - 10);
    }
    ctx.restore();
  };
  return {
    panel,
    resolve,
    hit,
    paint,
    pointerDown,
    pointerMove,
    pointerUp,
    cancel: () => setGesture(null),
    active: active && mode !== "select",
    drawing: drawingTools.includes(mode),
    choose,
    finish,
    complete,
    revision: [
      session,
      options,
      cursor,
      gesture,
      pickedGrip,
      props.selected,
      preview,
    ],
  };
}

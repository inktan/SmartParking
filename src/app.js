import { IssueGroups } from "./issue-groups.js";
import { useDraggablePanel } from "./draggable-panel.js";
import { CalculationMonitor } from "./calculation-monitor.js";
import { IssueMarkerTooltip } from "./issue-marker-tooltip.js";
import { LayoutResultPreview } from "./layout-result-preview.js";
import { JobPreview, NetworkPreview } from "./job-preview.js";
import { pollJob } from "./job-polling.js";
import { LayoutAlternatives } from "./layout-alternatives.js";
import { RouteFailureDetails } from "./route-failure-details.js";
import { MetricAdjustments } from "./metric-adjustments.js";
import { toolIcon } from "./cad-tool-icons.js";
import { DrawingPreview, applyDrawingFonts } from "./drawing-preview.js";
import { uniqueName } from "./names.js";
import { buildParkingArray } from "./parking-array.js";
import { CanvasContextMenu } from "./canvas-context-menu.js";
import { mapCadImport } from "./cad-import.js";
import { boundaryGroups } from "./boundary-groups.js";
import { RoutingOptionsDialog } from "./routing-options-dialog.js";
import { roadCenterlinePoints } from "./road-centerline.js";
import { ShapeFormatPanel } from "./shape-format-panel.js";
import { SelectionProperties } from "./selection-properties.js";
import {
  paintAppearanceFill,
  appearanceContext,
  svgAppearance,
} from "./shape-appearance.js";
import { useCadEditor } from "./cad-editor.js";
import "./cad-editor.css";
import {
  areaKinds,
  lineKinds,
  geometryGroup,
  geometryKinds,
  geometryTypeLabel,
  changeGeometryType,
  canConvertToArea,
  convertToArea,
  joinToArea,
  lineWidthLabel,
} from "./geometry-properties.js";

(function () {
  const d = document.createElement("link").relList;
  if (d && d.supports && d.supports("modulepreload")) return;
  for (const b of document.querySelectorAll('link[rel="modulepreload"]')) o(b);
  new MutationObserver((b) => {
    for (const N of b)
      if (N.type === "childList")
        for (const U of N.addedNodes)
          U.tagName === "LINK" && U.rel === "modulepreload" && o(U);
  }).observe(document, { childList: !0, subtree: !0 });
  function m(b) {
    const N = {};
    return (
      b.integrity && (N.integrity = b.integrity),
      b.referrerPolicy && (N.referrerPolicy = b.referrerPolicy),
      b.crossOrigin === "use-credentials"
        ? (N.credentials = "include")
        : b.crossOrigin === "anonymous"
          ? (N.credentials = "omit")
          : (N.credentials = "same-origin"),
      N
    );
  }
  function o(b) {
    if (b.ep) return;
    b.ep = !0;
    const N = m(b);
    fetch(b.href, N);
  }
})();
function og(s) {
  return s && s.__esModule && Object.prototype.hasOwnProperty.call(s, "default")
    ? s.default
    : s;
}
var jr = { exports: {} },
  ci = {};
var t0;
function dg() {
  if (t0) return ci;
  t0 = 1;
  var s = Symbol.for("react.transitional.element"),
    d = Symbol.for("react.fragment");
  function m(o, b, N) {
    var U = null;
    if (
      (N !== void 0 && (U = "" + N),
      b.key !== void 0 && (U = "" + b.key),
      "key" in b)
    ) {
      N = {};
      for (var D in b) D !== "key" && (N[D] = b[D]);
    } else N = b;
    return (
      (b = N.ref),
      { $$typeof: s, type: o, key: U, ref: b !== void 0 ? b : null, props: N }
    );
  }
  return ((ci.Fragment = d), (ci.jsx = m), (ci.jsxs = m), ci);
}
var e0;
function hg() {
  return (e0 || ((e0 = 1), (jr.exports = dg())), jr.exports);
}
var i = hg(),
  Tr = { exports: {} },
  si = {},
  Nr = { exports: {} },
  Er = {};
var l0;
function mg() {
  return (
    l0 ||
      ((l0 = 1),
      (function (s) {
        function d(J, y) {
          var q = J.length;
          J.push(y);
          t: for (; 0 < q;) {
            var ot = (q - 1) >>> 1,
              nt = J[ot];
            if (0 < b(nt, y)) ((J[ot] = y), (J[q] = nt), (q = ot));
            else break t;
          }
        }
        function m(J) {
          return J.length === 0 ? null : J[0];
        }
        function o(J) {
          if (J.length === 0) return null;
          var y = J[0],
            q = J.pop();
          if (q !== y) {
            J[0] = q;
            t: for (var ot = 0, nt = J.length, Ut = nt >>> 1; ot < Ut;) {
              var at = 2 * (ot + 1) - 1,
                gt = J[at],
                g = at + 1,
                G = J[g];
              if (0 > b(gt, q))
                g < nt && 0 > b(G, gt)
                  ? ((J[ot] = G), (J[g] = q), (ot = g))
                  : ((J[ot] = gt), (J[at] = q), (ot = at));
              else if (g < nt && 0 > b(G, q))
                ((J[ot] = G), (J[g] = q), (ot = g));
              else break t;
            }
          }
          return y;
        }
        function b(J, y) {
          var q = J.sortIndex - y.sortIndex;
          return q !== 0 ? q : J.id - y.id;
        }
        if (
          ((s.unstable_now = void 0),
          typeof performance == "object" &&
            typeof performance.now == "function")
        ) {
          var N = performance;
          s.unstable_now = function () {
            return N.now();
          };
        } else {
          var U = Date,
            D = U.now();
          s.unstable_now = function () {
            return U.now() - D;
          };
        }
        var R = [],
          H = [],
          A = 1,
          x = null,
          E = 3,
          et = !1,
          $ = !1,
          I = !1,
          tt = !1,
          C = typeof setTimeout == "function" ? setTimeout : null,
          P = typeof clearTimeout == "function" ? clearTimeout : null,
          ct = typeof setImmediate < "u" ? setImmediate : null;
        function z(J) {
          for (var y = m(H); y !== null;) {
            if (y.callback === null) o(H);
            else if (y.startTime <= J)
              (o(H), (y.sortIndex = y.expirationTime), d(R, y));
            else break;
            y = m(H);
          }
        }
        function ut(J) {
          if (((I = !1), z(J), !$))
            if (m(R) !== null) (($ = !0), Z || ((Z = !0), F()));
            else {
              var y = m(H);
              y !== null && st(ut, y.startTime - J);
            }
        }
        var Z = !1,
          w = -1,
          L = 5,
          B = -1;
        function K() {
          return tt ? !0 : !(s.unstable_now() - B < L);
        }
        function Y() {
          if (((tt = !1), Z)) {
            var J = s.unstable_now();
            B = J;
            var y = !0;
            try {
              t: {
                (($ = !1), I && ((I = !1), P(w), (w = -1)), (et = !0));
                var q = E;
                try {
                  e: {
                    for (
                      z(J), x = m(R);
                      x !== null && !(x.expirationTime > J && K());
                    ) {
                      var ot = x.callback;
                      if (typeof ot == "function") {
                        ((x.callback = null), (E = x.priorityLevel));
                        var nt = ot(x.expirationTime <= J);
                        if (((J = s.unstable_now()), typeof nt == "function")) {
                          ((x.callback = nt), z(J), (y = !0));
                          break e;
                        }
                        (x === m(R) && o(R), z(J));
                      } else o(R);
                      x = m(R);
                    }
                    if (x !== null) y = !0;
                    else {
                      var Ut = m(H);
                      (Ut !== null && st(ut, Ut.startTime - J), (y = !1));
                    }
                  }
                  break t;
                } finally {
                  ((x = null), (E = q), (et = !1));
                }
                y = void 0;
              }
            } finally {
              y ? F() : (Z = !1);
            }
          }
        }
        var F;
        if (typeof ct == "function")
          F = function () {
            ct(Y);
          };
        else if (typeof MessageChannel < "u") {
          var W = new MessageChannel(),
            xt = W.port2;
          ((W.port1.onmessage = Y),
            (F = function () {
              xt.postMessage(null);
            }));
        } else
          F = function () {
            C(Y, 0);
          };
        function st(J, y) {
          w = C(function () {
            J(s.unstable_now());
          }, y);
        }
        ((s.unstable_IdlePriority = 5),
          (s.unstable_ImmediatePriority = 1),
          (s.unstable_LowPriority = 4),
          (s.unstable_NormalPriority = 3),
          (s.unstable_Profiling = null),
          (s.unstable_UserBlockingPriority = 2),
          (s.unstable_cancelCallback = function (J) {
            J.callback = null;
          }),
          (s.unstable_forceFrameRate = function (J) {
            0 > J || 125 < J
              ? console.error(
                  "forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported",
                )
              : (L = 0 < J ? Math.floor(1e3 / J) : 5);
          }),
          (s.unstable_getCurrentPriorityLevel = function () {
            return E;
          }),
          (s.unstable_next = function (J) {
            switch (E) {
              case 1:
              case 2:
              case 3:
                var y = 3;
                break;
              default:
                y = E;
            }
            var q = E;
            E = y;
            try {
              return J();
            } finally {
              E = q;
            }
          }),
          (s.unstable_requestPaint = function () {
            tt = !0;
          }),
          (s.unstable_runWithPriority = function (J, y) {
            switch (J) {
              case 1:
              case 2:
              case 3:
              case 4:
              case 5:
                break;
              default:
                J = 3;
            }
            var q = E;
            E = J;
            try {
              return y();
            } finally {
              E = q;
            }
          }),
          (s.unstable_scheduleCallback = function (J, y, q) {
            var ot = s.unstable_now();
            switch (
              (typeof q == "object" && q !== null
                ? ((q = q.delay),
                  (q = typeof q == "number" && 0 < q ? ot + q : ot))
                : (q = ot),
              J)
            ) {
              case 1:
                var nt = -1;
                break;
              case 2:
                nt = 250;
                break;
              case 5:
                nt = 1073741823;
                break;
              case 4:
                nt = 1e4;
                break;
              default:
                nt = 5e3;
            }
            return (
              (nt = q + nt),
              (J = {
                id: A++,
                callback: y,
                priorityLevel: J,
                startTime: q,
                expirationTime: nt,
                sortIndex: -1,
              }),
              q > ot
                ? ((J.sortIndex = q),
                  d(H, J),
                  m(R) === null &&
                    J === m(H) &&
                    (I ? (P(w), (w = -1)) : (I = !0), st(ut, q - ot)))
                : ((J.sortIndex = nt),
                  d(R, J),
                  $ || et || (($ = !0), Z || ((Z = !0), F()))),
              J
            );
          }),
          (s.unstable_shouldYield = K),
          (s.unstable_wrapCallback = function (J) {
            var y = E;
            return function () {
              var q = E;
              E = y;
              try {
                return J.apply(this, arguments);
              } finally {
                E = q;
              }
            };
          }));
      })(Er)),
    Er
  );
}
var a0;
function yg() {
  return (a0 || ((a0 = 1), (Nr.exports = mg())), Nr.exports);
}
var zr = { exports: {} },
  Tt = {};
var n0;
function gg() {
  if (n0) return Tt;
  n0 = 1;
  var s = Symbol.for("react.transitional.element"),
    d = Symbol.for("react.portal"),
    m = Symbol.for("react.fragment"),
    o = Symbol.for("react.strict_mode"),
    b = Symbol.for("react.profiler"),
    N = Symbol.for("react.consumer"),
    U = Symbol.for("react.context"),
    D = Symbol.for("react.forward_ref"),
    R = Symbol.for("react.suspense"),
    H = Symbol.for("react.memo"),
    A = Symbol.for("react.lazy"),
    x = Symbol.for("react.activity"),
    E = Symbol.for("react.view_transition"),
    et = Symbol.iterator;
  function $(g) {
    return g === null || typeof g != "object"
      ? null
      : ((g = (et && g[et]) || g["@@iterator"]),
        typeof g == "function" ? g : null);
  }
  var I = {
      isMounted: function () {
        return !1;
      },
      enqueueForceUpdate: function () {},
      enqueueReplaceState: function () {},
      enqueueSetState: function () {},
    },
    tt = Object.assign,
    C = {};
  function P(g, G, ft) {
    ((this.props = g),
      (this.context = G),
      (this.refs = C),
      (this.updater = ft || I));
  }
  ((P.prototype.isReactComponent = {}),
    (P.prototype.setState = function (g, G) {
      if (typeof g != "object" && typeof g != "function" && g != null)
        throw Error(
          "takes an object of state variables to update or a function which returns an object of state variables.",
        );
      this.updater.enqueueSetState(this, g, G, "setState");
    }),
    (P.prototype.forceUpdate = function (g) {
      this.updater.enqueueForceUpdate(this, g, "forceUpdate");
    }));
  function ct() {}
  ct.prototype = P.prototype;
  function z(g, G, ft) {
    ((this.props = g),
      (this.context = G),
      (this.refs = C),
      (this.updater = ft || I));
  }
  var ut = (z.prototype = new ct());
  ((ut.constructor = z), tt(ut, P.prototype), (ut.isPureReactComponent = !0));
  var Z = Array.isArray;
  function w() {}
  var L = { H: null, A: null, T: null, S: null },
    B = Object.prototype.hasOwnProperty;
  function K(g, G, ft) {
    var ht = ft.ref;
    return {
      $$typeof: s,
      type: g,
      key: G,
      ref: ht !== void 0 ? ht : null,
      props: ft,
    };
  }
  function Y(g, G) {
    return K(g.type, G, g.props);
  }
  function F(g) {
    return typeof g == "object" && g !== null && g.$$typeof === s;
  }
  function W(g) {
    var G = { "=": "=0", ":": "=2" };
    return (
      "$" +
      g.replace(/[=:]/g, function (ft) {
        return G[ft];
      })
    );
  }
  var xt = /\/+/g;
  function st(g, G) {
    return typeof g == "object" && g !== null && g.key != null
      ? W("" + g.key)
      : G.toString(36);
  }
  function J(g) {
    switch (g.status) {
      case "fulfilled":
        return g.value;
      case "rejected":
        throw g.reason;
      default:
        switch (
          (typeof g.status == "string"
            ? g.then(w, w)
            : ((g.status = "pending"),
              g.then(
                function (G) {
                  g.status === "pending" &&
                    ((g.status = "fulfilled"), (g.value = G));
                },
                function (G) {
                  g.status === "pending" &&
                    ((g.status = "rejected"), (g.reason = G));
                },
              )),
          g.status)
        ) {
          case "fulfilled":
            return g.value;
          case "rejected":
            throw g.reason;
        }
    }
    throw g;
  }
  function y(g, G, ft, ht, Mt) {
    var Ht = typeof g;
    (Ht === "undefined" || Ht === "boolean") && (g = null);
    var Rt = !1;
    if (g === null) Rt = !0;
    else
      switch (Ht) {
        case "bigint":
        case "string":
        case "number":
          Rt = !0;
          break;
        case "object":
          switch (g.$$typeof) {
            case s:
            case d:
              Rt = !0;
              break;
            case A:
              return ((Rt = g._init), y(Rt(g._payload), G, ft, ht, Mt));
          }
      }
    if (Rt)
      return (
        (Mt = Mt(g)),
        (Rt = ht === "" ? "." + st(g, 0) : ht),
        Z(Mt)
          ? ((ft = ""),
            Rt != null && (ft = Rt.replace(xt, "$&/") + "/"),
            y(Mt, G, ft, "", function (Ie) {
              return Ie;
            }))
          : Mt != null &&
            (F(Mt) &&
              (Mt = Y(
                Mt,
                ft +
                  (Mt.key == null || (g && g.key === Mt.key)
                    ? ""
                    : ("" + Mt.key).replace(xt, "$&/") + "/") +
                  Rt,
              )),
            G.push(Mt)),
        1
      );
    Rt = 0;
    var dt = ht === "" ? "." : ht + ":";
    if (Z(g))
      for (var pt = 0; pt < g.length; pt++)
        ((ht = g[pt]), (Ht = dt + st(ht, pt)), (Rt += y(ht, G, ft, Ht, Mt)));
    else if (((pt = $(g)), typeof pt == "function"))
      for (g = pt.call(g), pt = 0; !(ht = g.next()).done;)
        ((ht = ht.value),
          (Ht = dt + st(ht, pt++)),
          (Rt += y(ht, G, ft, Ht, Mt)));
    else if (Ht === "object") {
      if (typeof g.then == "function") return y(J(g), G, ft, ht, Mt);
      throw (
        (G = String(g)),
        Error(
          "Objects are not valid as a React child (found: " +
            (G === "[object Object]"
              ? "object with keys {" + Object.keys(g).join(", ") + "}"
              : G) +
            "). If you meant to render a collection of children, use an array instead.",
        )
      );
    }
    return Rt;
  }
  function q(g, G, ft) {
    if (g == null) return g;
    var ht = [],
      Mt = 0;
    return (
      y(g, ht, "", "", function (Ht) {
        return G.call(ft, Ht, Mt++);
      }),
      ht
    );
  }
  function ot(g) {
    if (g._status === -1) {
      var G = g._result,
        ft = G();
      (ft.then(
        function (ht) {
          (g._status === 0 || g._status === -1) &&
            ((g._status = 1),
            (g._result = ht),
            ft.status === void 0 &&
              ((ft.status = "fulfilled"), (ft.value = ht)));
        },
        function (ht) {
          (g._status === 0 || g._status === -1) &&
            ((g._status = 2),
            (g._result = ht),
            ft.status === void 0 &&
              ((ft.status = "rejected"), (ft.reason = ht)));
        },
      ),
        g._status === -1 && ((g._status = 0), (g._result = ft)));
    }
    if (g._status === 1) return g._result.default;
    throw g._result;
  }
  var nt =
    typeof reportError == "function"
      ? reportError
      : function (g) {
          if (
            typeof window == "object" &&
            typeof window.ErrorEvent == "function"
          ) {
            var G = new window.ErrorEvent("error", {
              bubbles: !0,
              cancelable: !0,
              message:
                typeof g == "object" &&
                g !== null &&
                typeof g.message == "string"
                  ? String(g.message)
                  : String(g),
              error: g,
            });
            if (!window.dispatchEvent(G)) return;
          } else if (
            typeof process == "object" &&
            typeof process.emit == "function"
          ) {
            process.emit("uncaughtException", g);
            return;
          }
          console.error(g);
        };
  function Ut(g) {
    var G = L.T,
      ft = {};
    ((ft.types = G !== null ? G.types : null), (L.T = ft));
    try {
      var ht = g(),
        Mt = L.S;
      (Mt !== null && Mt(ft, ht),
        typeof ht == "object" &&
          ht !== null &&
          typeof ht.then == "function" &&
          ht.then(w, nt));
    } catch (Ht) {
      nt(Ht);
    } finally {
      (G !== null && ft.types !== null && (G.types = ft.types), (L.T = G));
    }
  }
  function at(g) {
    var G = L.T;
    if (G !== null) {
      var ft = G.types;
      ft === null ? (G.types = [g]) : ft.indexOf(g) === -1 && ft.push(g);
    } else Ut(at.bind(null, g));
  }
  var gt = {
    map: q,
    forEach: function (g, G, ft) {
      q(
        g,
        function () {
          G.apply(this, arguments);
        },
        ft,
      );
    },
    count: function (g) {
      var G = 0;
      return (
        q(g, function () {
          G++;
        }),
        G
      );
    },
    toArray: function (g) {
      return (
        q(g, function (G) {
          return G;
        }) || []
      );
    },
    only: function (g) {
      if (!F(g))
        throw Error(
          "React.Children.only expected to receive a single React element child.",
        );
      return g;
    },
  };
  return (
    (Tt.Activity = x),
    (Tt.Children = gt),
    (Tt.Component = P),
    (Tt.Fragment = m),
    (Tt.Profiler = b),
    (Tt.PureComponent = z),
    (Tt.StrictMode = o),
    (Tt.Suspense = R),
    (Tt.ViewTransition = E),
    (Tt.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = L),
    (Tt.__COMPILER_RUNTIME = {
      __proto__: null,
      c: function (g) {
        return L.H.useMemoCache(g);
      },
    }),
    (Tt.addTransitionType = at),
    (Tt.cache = function (g) {
      return function () {
        return g.apply(null, arguments);
      };
    }),
    (Tt.cacheSignal = function () {
      return null;
    }),
    (Tt.cloneElement = function (g, G, ft) {
      if (g == null)
        throw Error(
          "The argument must be a React element, but you passed " + g + ".",
        );
      var ht = tt({}, g.props),
        Mt = g.key;
      if (G != null)
        for (Ht in (G.key !== void 0 && (Mt = "" + G.key), G))
          !B.call(G, Ht) ||
            Ht === "key" ||
            Ht === "__self" ||
            Ht === "__source" ||
            (Ht === "ref" && G.ref === void 0) ||
            (ht[Ht] = G[Ht]);
      var Ht = arguments.length - 2;
      if (Ht === 1) ht.children = ft;
      else if (1 < Ht) {
        for (var Rt = Array(Ht), dt = 0; dt < Ht; dt++)
          Rt[dt] = arguments[dt + 2];
        ht.children = Rt;
      }
      return K(g.type, Mt, ht);
    }),
    (Tt.createContext = function (g) {
      return (
        (g = {
          $$typeof: U,
          _currentValue: g,
          _currentValue2: g,
          _threadCount: 0,
          Provider: null,
          Consumer: null,
        }),
        (g.Provider = g),
        (g.Consumer = { $$typeof: N, _context: g }),
        g
      );
    }),
    (Tt.createElement = function (g, G, ft) {
      var ht,
        Mt = {},
        Ht = null;
      if (G != null)
        for (ht in (G.key !== void 0 && (Ht = "" + G.key), G))
          B.call(G, ht) &&
            ht !== "key" &&
            ht !== "__self" &&
            ht !== "__source" &&
            (Mt[ht] = G[ht]);
      var Rt = arguments.length - 2;
      if (Rt === 1) Mt.children = ft;
      else if (1 < Rt) {
        for (var dt = Array(Rt), pt = 0; pt < Rt; pt++)
          dt[pt] = arguments[pt + 2];
        Mt.children = dt;
      }
      if (g && g.defaultProps)
        for (ht in ((Rt = g.defaultProps), Rt))
          Mt[ht] === void 0 && (Mt[ht] = Rt[ht]);
      return K(g, Ht, Mt);
    }),
    (Tt.createRef = function () {
      return { current: null };
    }),
    (Tt.forwardRef = function (g) {
      return { $$typeof: D, render: g };
    }),
    (Tt.isValidElement = F),
    (Tt.lazy = function (g) {
      return { $$typeof: A, _payload: { _status: -1, _result: g }, _init: ot };
    }),
    (Tt.memo = function (g, G) {
      return { $$typeof: H, type: g, compare: G === void 0 ? null : G };
    }),
    (Tt.startTransition = Ut),
    (Tt.unstable_useCacheRefresh = function () {
      return L.H.useCacheRefresh();
    }),
    (Tt.use = function (g) {
      return L.H.use(g);
    }),
    (Tt.useActionState = function (g, G, ft) {
      return L.H.useActionState(g, G, ft);
    }),
    (Tt.useCallback = function (g, G) {
      return L.H.useCallback(g, G);
    }),
    (Tt.useContext = function (g) {
      return L.H.useContext(g);
    }),
    (Tt.useDebugValue = function () {}),
    (Tt.useDeferredValue = function (g, G) {
      return L.H.useDeferredValue(g, G);
    }),
    (Tt.useEffect = function (g, G) {
      return L.H.useEffect(g, G);
    }),
    (Tt.useEffectEvent = function (g) {
      return L.H.useEffectEvent(g);
    }),
    (Tt.useId = function () {
      return L.H.useId();
    }),
    (Tt.useImperativeHandle = function (g, G, ft) {
      return L.H.useImperativeHandle(g, G, ft);
    }),
    (Tt.useInsertionEffect = function (g, G) {
      return L.H.useInsertionEffect(g, G);
    }),
    (Tt.useLayoutEffect = function (g, G) {
      return L.H.useLayoutEffect(g, G);
    }),
    (Tt.useMemo = function (g, G) {
      return L.H.useMemo(g, G);
    }),
    (Tt.useOptimistic = function (g, G) {
      return L.H.useOptimistic(g, G);
    }),
    (Tt.useReducer = function (g, G, ft) {
      return L.H.useReducer(g, G, ft);
    }),
    (Tt.useRef = function (g) {
      return L.H.useRef(g);
    }),
    (Tt.useState = function (g) {
      return L.H.useState(g);
    }),
    (Tt.useSyncExternalStore = function (g, G, ft) {
      return L.H.useSyncExternalStore(g, G, ft);
    }),
    (Tt.useTransition = function () {
      return L.H.useTransition();
    }),
    (Tt.version = "19.3.1"),
    Tt
  );
}
var u0;
function Hr() {
  return (u0 || ((u0 = 1), (zr.exports = gg())), zr.exports);
}
var Mr = { exports: {} },
  Ce = {};
var i0;
function vg() {
  if (i0) return Ce;
  i0 = 1;
  var s = Hr();
  function d(A) {
    var x = "https://react.dev/errors/" + A;
    if (1 < arguments.length) {
      x += "?args[]=" + encodeURIComponent(arguments[1]);
      for (var E = 2; E < arguments.length; E++)
        x += "&args[]=" + encodeURIComponent(arguments[E]);
    }
    return (
      "Minified React error #" +
      A +
      "; visit " +
      x +
      " for the full message or use the non-minified dev environment for full errors and additional helpful warnings."
    );
  }
  function m() {}
  var o = {
      d: {
        f: m,
        r: function () {
          throw Error(d(522));
        },
        D: m,
        C: m,
        L: m,
        m,
        X: m,
        S: m,
        M: m,
      },
      p: 0,
      findDOMNode: null,
    },
    b = Symbol.for("react.portal"),
    N = Symbol.for("react.recoverable"),
    U = Symbol.for("react.optimistic_key");
  function D(A, x, E) {
    var et =
      3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
    return {
      $$typeof: b,
      key: et == null ? null : et === U ? U : "" + et,
      children: A,
      containerInfo: x,
      implementation: E,
    };
  }
  var R = s.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
  function H(A, x) {
    if (A === "font") return "";
    if (typeof x == "string") return x === "use-credentials" ? x : "";
  }
  return (
    (Ce.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = o),
    (Ce.browser = function (A) {
      return { $$typeof: N, _reason: A };
    }),
    (Ce.createPortal = function (A, x) {
      var E =
        2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
      if (!x || (x.nodeType !== 1 && x.nodeType !== 9 && x.nodeType !== 11))
        throw Error(d(299));
      return D(A, x, null, E);
    }),
    (Ce.flushSync = function (A) {
      var x = R.T,
        E = o.p;
      try {
        if (((R.T = null), (o.p = 2), A)) return A();
      } finally {
        ((R.T = x), (o.p = E), o.d.f());
      }
    }),
    (Ce.preconnect = function (A, x) {
      typeof A == "string" &&
        (x
          ? ((x = x.crossOrigin),
            (x =
              typeof x == "string"
                ? x === "use-credentials"
                  ? x
                  : ""
                : void 0))
          : (x = null),
        o.d.C(A, x));
    }),
    (Ce.prefetchDNS = function (A) {
      typeof A == "string" && o.d.D(A);
    }),
    (Ce.preinit = function (A, x) {
      if (typeof A == "string" && x && typeof x.as == "string") {
        var E = x.as,
          et = H(E, x.crossOrigin),
          $ = typeof x.integrity == "string" ? x.integrity : void 0,
          I = typeof x.fetchPriority == "string" ? x.fetchPriority : void 0;
        E === "style"
          ? o.d.S(A, typeof x.precedence == "string" ? x.precedence : void 0, {
              crossOrigin: et,
              integrity: $,
              fetchPriority: I,
            })
          : E === "script" &&
            o.d.X(A, {
              crossOrigin: et,
              integrity: $,
              fetchPriority: I,
              nonce: typeof x.nonce == "string" ? x.nonce : void 0,
            });
      }
    }),
    (Ce.preinitModule = function (A, x) {
      if (typeof A == "string")
        if (typeof x == "object" && x !== null) {
          if (x.as == null || x.as === "script") {
            var E = H(x.as, x.crossOrigin);
            o.d.M(A, {
              crossOrigin: E,
              integrity: typeof x.integrity == "string" ? x.integrity : void 0,
              nonce: typeof x.nonce == "string" ? x.nonce : void 0,
              fetchPriority:
                typeof x.fetchPriority == "string" ? x.fetchPriority : void 0,
            });
          }
        } else x == null && o.d.M(A);
    }),
    (Ce.preload = function (A, x) {
      if (
        typeof A == "string" &&
        typeof x == "object" &&
        x !== null &&
        typeof x.as == "string"
      ) {
        var E = x.as,
          et = H(E, x.crossOrigin);
        o.d.L(A, E, {
          crossOrigin: et,
          integrity: typeof x.integrity == "string" ? x.integrity : void 0,
          nonce: typeof x.nonce == "string" ? x.nonce : void 0,
          type: typeof x.type == "string" ? x.type : void 0,
          fetchPriority:
            typeof x.fetchPriority == "string" ? x.fetchPriority : void 0,
          referrerPolicy:
            typeof x.referrerPolicy == "string" ? x.referrerPolicy : void 0,
          imageSrcSet:
            typeof x.imageSrcSet == "string" ? x.imageSrcSet : void 0,
          imageSizes: typeof x.imageSizes == "string" ? x.imageSizes : void 0,
          media: typeof x.media == "string" ? x.media : void 0,
        });
      }
    }),
    (Ce.preloadModule = function (A, x) {
      if (typeof A == "string")
        if (x) {
          var E = H(x.as, x.crossOrigin);
          o.d.m(A, {
            as: typeof x.as == "string" && x.as !== "script" ? x.as : void 0,
            crossOrigin: E,
            integrity: typeof x.integrity == "string" ? x.integrity : void 0,
            nonce: typeof x.nonce == "string" ? x.nonce : void 0,
            fetchPriority:
              typeof x.fetchPriority == "string" ? x.fetchPriority : void 0,
          });
        } else o.d.m(A);
    }),
    (Ce.requestFormReset = function (A) {
      o.d.r(A);
    }),
    (Ce.unstable_batchedUpdates = function (A, x) {
      return A(x);
    }),
    (Ce.useFormState = function (A, x, E) {
      return R.H.useFormState(A, x, E);
    }),
    (Ce.useFormStatus = function () {
      return R.H.useHostTransitionStatus();
    }),
    (Ce.version = "19.3.1"),
    Ce
  );
}
var c0;
function T0() {
  if (c0) return Mr.exports;
  c0 = 1;
  function s() {
    if (!(
      typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" ||
      typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"
    ))
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(s);
      } catch (d) {
        console.error(d);
      }
  }
  return (s(), (Mr.exports = vg()), Mr.exports);
}
var s0;
function pg() {
  if (s0) return si;
  s0 = 1;
  var s = yg(),
    d = Hr(),
    m = T0();
  function o(t) {
    var e = "https://react.dev/errors/" + t;
    if (1 < arguments.length) {
      e += "?args[]=" + encodeURIComponent(arguments[1]);
      for (var l = 2; l < arguments.length; l++)
        e += "&args[]=" + encodeURIComponent(arguments[l]);
    }
    return (
      "Minified React error #" +
      t +
      "; visit " +
      e +
      " for the full message or use the non-minified dev environment for full errors and additional helpful warnings."
    );
  }
  function b(t) {
    return !(!t || (t.nodeType !== 1 && t.nodeType !== 9 && t.nodeType !== 11));
  }
  function N(t) {
    for (var e = t, l = e; l && !l.alternate;)
      ((e = l), (e.flags & 4098) !== 0 && (t = e.return), (l = e.return));
    for (; e.return;) e = e.return;
    return e.tag === 3 ? t : null;
  }
  function U(t) {
    if (t.tag === 13) {
      var e = t.memoizedState;
      if (
        (e === null && ((t = t.alternate), t !== null && (e = t.memoizedState)),
        e !== null)
      )
        return e.dehydrated;
    }
    return null;
  }
  function D(t) {
    if (t.tag === 31) {
      var e = t.memoizedState;
      if (
        (e === null && ((t = t.alternate), t !== null && (e = t.memoizedState)),
        e !== null)
      )
        return e.dehydrated;
    }
    return null;
  }
  function R(t) {
    if (N(t) !== t) throw Error(o(188));
  }
  function H(t) {
    var e = t.alternate;
    if (!e) {
      if (((e = N(t)), e === null)) throw Error(o(188));
      return e !== t ? null : t;
    }
    for (var l = t, a = e; ;) {
      var n = l.return;
      if (n === null) break;
      var u = n.alternate;
      if (u === null) {
        if (((a = n.return), a !== null)) {
          l = a;
          continue;
        }
        break;
      }
      if (n.child === u.child) {
        for (u = n.child; u;) {
          if (u === l) return (R(n), t);
          if (u === a) return (R(n), e);
          u = u.sibling;
        }
        throw Error(o(188));
      }
      if (l.return !== a.return) ((l = n), (a = u));
      else {
        for (var c = !1, f = n.child; f;) {
          if (f === l) {
            ((c = !0), (l = n), (a = u));
            break;
          }
          if (f === a) {
            ((c = !0), (a = n), (l = u));
            break;
          }
          f = f.sibling;
        }
        if (!c) {
          for (f = u.child; f;) {
            if (f === l) {
              ((c = !0), (l = u), (a = n));
              break;
            }
            if (f === a) {
              ((c = !0), (a = u), (l = n));
              break;
            }
            f = f.sibling;
          }
          if (!c) throw Error(o(189));
        }
      }
      if (l.alternate !== a) throw Error(o(190));
    }
    if (l.tag !== 3) throw Error(o(188));
    return l.stateNode.current === l ? t : e;
  }
  function A(t) {
    var e = t.tag;
    if (e === 5 || e === 26 || e === 27 || e === 6) return t;
    for (t = t.child; t !== null;) {
      if (((e = A(t)), e !== null)) return e;
      t = t.sibling;
    }
    return null;
  }
  function x(t, e, l, a, n, u) {
    for (; t !== null;) {
      if (
        ((t.tag === 5 || t.tag === 27 || t.tag === 6) && l(t, a, n, u)) ||
        ((t.tag !== 22 || t.memoizedState === null) &&
          (e || (t.tag !== 5 && t.tag !== 27)) &&
          x(t.child, e, l, a, n, u))
      )
        return !0;
      t = t.sibling;
    }
    return !1;
  }
  function E(t) {
    for (t = t.return; t !== null;) {
      if (t.tag === 3 || t.tag === 5 || t.tag === 27) return t;
      t = t.return;
    }
    return null;
  }
  function et(t) {
    var e = !1;
    for (
      t = t.return;
      t !== null &&
      (t.tag === 4 && (e = !0), !(t.tag === 3 || t.tag === 5 || t.tag === 27));
    )
      t = t.return;
    return e;
  }
  function $(t) {
    var e = [null, null],
      l = E(t);
    return (l === null || I(e, t, l.child, { foundSelf: !1 }), e);
  }
  function I(t, e, l, a) {
    for (; l !== null;) {
      if (l === e) a.foundSelf = !0;
      else if (l.tag === 5 || l.tag === 27 || l.tag === 6) {
        if (a.foundSelf) return ((t[1] = l), !0);
        t[0] = l;
      } else if (
        (l.tag !== 22 || l.memoizedState === null) &&
        I(t, e, l.child, a)
      )
        return !0;
      l = l.sibling;
    }
    return !1;
  }
  function tt(t) {
    switch (t.tag) {
      case 5:
      case 27:
      case 6:
        return t.stateNode;
      case 3:
        return t.stateNode.containerInfo;
      default:
        throw Error(o(559));
    }
  }
  var C = null,
    P = null;
  function ct(t, e, l) {
    return t === l ? !0 : t === e ? ((C = t), !0) : !1;
  }
  function z(t, e, l) {
    return t === l ? ((P = t), !1) : t === e ? (P !== null && (C = t), !0) : !1;
  }
  function ut(t) {
    if (t === null) return null;
    do t = t === null ? null : t.return;
    while (t && t.tag !== 5 && t.tag !== 27 && t.tag !== 3);
    return t || null;
  }
  function Z(t, e, l) {
    for (var a = 0, n = t; n; n = l(n)) a++;
    n = 0;
    for (var u = e; u; u = l(u)) n++;
    for (; 0 < a - n;) ((t = l(t)), a--);
    for (; 0 < n - a;) ((e = l(e)), n--);
    for (; a--;) {
      if (t === e || (e !== null && t === e.alternate)) return t;
      ((t = l(t)), (e = l(e)));
    }
    return null;
  }
  var w = Object.assign,
    L = Symbol.for("react.element"),
    B = Symbol.for("react.transitional.element"),
    K = Symbol.for("react.portal"),
    Y = Symbol.for("react.fragment"),
    F = Symbol.for("react.strict_mode"),
    W = Symbol.for("react.profiler"),
    xt = Symbol.for("react.consumer"),
    st = Symbol.for("react.context"),
    J = Symbol.for("react.forward_ref"),
    y = Symbol.for("react.suspense"),
    q = Symbol.for("react.suspense_list"),
    ot = Symbol.for("react.memo"),
    nt = Symbol.for("react.lazy"),
    Ut = Symbol.for("react.activity"),
    at = Symbol.for("react.legacy_hidden"),
    gt = Symbol.for("react.memo_cache_sentinel"),
    g = Symbol.for("react.view_transition"),
    G = Symbol.for("react.recoverable"),
    ft = Symbol.iterator;
  function ht(t) {
    return t === null || typeof t != "object"
      ? null
      : ((t = (ft && t[ft]) || t["@@iterator"]),
        typeof t == "function" ? t : null);
  }
  var Mt = Symbol.for("react.client.reference");
  function Ht(t) {
    if (t == null) return null;
    if (typeof t == "function")
      return t.$$typeof === Mt ? null : t.displayName || t.name || null;
    if (typeof t == "string") return t;
    switch (t) {
      case Y:
        return "Fragment";
      case W:
        return "Profiler";
      case F:
        return "StrictMode";
      case y:
        return "Suspense";
      case q:
        return "SuspenseList";
      case Ut:
        return "Activity";
      case g:
        return "ViewTransition";
    }
    if (typeof t == "object")
      switch (t.$$typeof) {
        case K:
          return "Portal";
        case st:
          return t.displayName || "Context";
        case xt:
          return (t._context.displayName || "Context") + ".Consumer";
        case J:
          var e = t.render;
          return (
            (t = t.displayName),
            t ||
              ((t = e.displayName || e.name || ""),
              (t = t !== "" ? "ForwardRef(" + t + ")" : "ForwardRef")),
            t
          );
        case ot:
          return (
            (e = t.displayName || null),
            e !== null ? e : Ht(t.type) || "Memo"
          );
        case nt:
          ((e = t._payload), (t = t._init));
          try {
            return Ht(t(e));
          } catch {}
      }
    return null;
  }
  var Rt = Array.isArray,
    dt = d.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,
    pt = m.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,
    Ie = { pending: !1, data: null, method: null, action: null },
    Ha = [],
    Ae = -1;
  function ne(t) {
    return { current: t };
  }
  function qt(t) {
    0 > Ae || ((t.current = Ha[Ae]), (Ha[Ae] = null), Ae--);
  }
  function Bt(t, e) {
    (Ae++, (Ha[Ae] = t.current), (t.current = e));
  }
  var ge = ne(null),
    qa = ne(null),
    Xt = ne(null),
    kl = ne(null);
  function we(t, e) {
    switch ((Bt(Xt, e), Bt(qa, t), Bt(ge, null), e.nodeType)) {
      case 9:
      case 11:
        t = (t = e.documentElement) && (t = t.namespaceURI) ? fm(t) : 0;
        break;
      default:
        if (((t = e.tagName), (e = e.namespaceURI)))
          ((e = fm(e)), (t = rm(e, t)));
        else
          switch (t) {
            case "svg":
              t = 1;
              break;
            case "math":
              t = 2;
              break;
            default:
              t = 0;
          }
    }
    (qt(ge), Bt(ge, t));
  }
  function ee() {
    (qt(ge), qt(qa), qt(Xt));
  }
  function xl(t) {
    var e = t.memoizedState;
    (e !== null && ((eu._currentValue = e.memoizedState), Bt(kl, t)),
      (e = ge.current));
    var l = rm(e, t.type);
    e !== l && (Bt(qa, t), Bt(ge, l));
  }
  function Sl(t) {
    (qa.current === t && (qt(ge), qt(qa)),
      kl.current === t && (qt(kl), (eu._currentValue = Ie)));
  }
  var jl, iu;
  function Tl(t) {
    if (jl === void 0)
      try {
        throw Error();
      } catch (l) {
        var e = l.stack.trim().match(/\n( *(at )?)/);
        ((jl = (e && e[1]) || ""),
          (iu =
            -1 <
            l.stack.indexOf(`
    at`)
              ? " (<anonymous>)"
              : -1 < l.stack.indexOf("@")
                ? "@unknown:0:0"
                : ""));
      }
    return (
      `
` +
      jl +
      t +
      iu
    );
  }
  var cu = !1;
  function su(t, e) {
    if (!t || cu) return "";
    cu = !0;
    var l = Error.prepareStackTrace;
    Error.prepareStackTrace = void 0;
    try {
      var a = {
        DetermineComponentFrameRoot: function () {
          try {
            if (e) {
              var X = function () {
                throw Error();
              };
              if (
                (Object.defineProperty(X.prototype, "props", {
                  set: function () {
                    throw Error();
                  },
                }),
                typeof Reflect == "object" && Reflect.construct)
              ) {
                try {
                  Reflect.construct(X, []);
                } catch (lt) {
                  var S = lt;
                }
                Reflect.construct(t, [], X);
              } else {
                try {
                  X.call();
                } catch (lt) {
                  S = lt;
                }
                X = !1;
                try {
                  var O = Object.getOwnPropertyDescriptor(t.prototype, "props");
                  (Object.defineProperty(t.prototype, "props", {
                    configurable: !0,
                    set: function () {
                      throw Error();
                    },
                  }),
                    (X = !0),
                    new t());
                } finally {
                  X &&
                    (O !== void 0
                      ? Object.defineProperty(t.prototype, "props", O)
                      : delete t.prototype.props);
                }
              }
            } else {
              try {
                throw Error();
              } catch (lt) {
                S = lt;
              }
              (X = t()) &&
                typeof X.catch == "function" &&
                X.catch(function () {});
            }
          } catch (lt) {
            if (lt && S && typeof lt.stack == "string")
              return [lt.stack, S.stack];
          }
          return [null, null];
        },
      };
      a.DetermineComponentFrameRoot.displayName = "DetermineComponentFrameRoot";
      var n = Object.getOwnPropertyDescriptor(
        a.DetermineComponentFrameRoot,
        "name",
      );
      n &&
        n.configurable &&
        Object.defineProperty(a.DetermineComponentFrameRoot, "name", {
          value: "DetermineComponentFrameRoot",
        });
      var u = a.DetermineComponentFrameRoot(),
        c = u[0],
        f = u[1];
      if (c && f) {
        var h = c.split(`
`),
          T = f.split(`
`);
        for (
          n = a = 0;
          a < h.length && !h[a].includes("DetermineComponentFrameRoot");
        )
          a++;
        for (; n < T.length && !T[n].includes("DetermineComponentFrameRoot");)
          n++;
        if (a === h.length || n === T.length)
          for (
            a = h.length - 1, n = T.length - 1;
            1 <= a && 0 <= n && h[a] !== T[n];
          )
            n--;
        for (; 1 <= a && 0 <= n; a--, n--)
          if (h[a] !== T[n]) {
            if (a !== 1 || n !== 1)
              do
                if ((a--, n--, 0 > n || h[a] !== T[n])) {
                  var _ =
                    `
` + h[a].replace(" at new ", " at ");
                  return (
                    t.displayName &&
                      _.includes("<anonymous>") &&
                      (_ = _.replace("<anonymous>", t.displayName)),
                    _
                  );
                }
              while (1 <= a && 0 <= n);
            break;
          }
      }
    } finally {
      ((cu = !1), (Error.prepareStackTrace = l));
    }
    return (l = t ? t.displayName || t.name : "") ? Tl(l) : "";
  }
  function fu(t, e) {
    switch (t.tag) {
      case 26:
      case 27:
      case 5:
        return Tl(t.type);
      case 16:
        return Tl("Lazy");
      case 13:
        return t.child !== e && e !== null
          ? Tl("Suspense Fallback")
          : Tl("Suspense");
      case 19:
        return Tl("SuspenseList");
      case 0:
      case 15:
        return su(t.type, !1);
      case 11:
        return su(t.type.render, !1);
      case 1:
        return su(t.type, !0);
      case 31:
        return Tl("Activity");
      case 30:
        return Tl("ViewTransition");
      default:
        return "";
    }
  }
  function di(t) {
    try {
      var e = "",
        l = null;
      do ((e += fu(t, l)), (l = t), (t = t.return));
      while (t);
      return e;
    } catch (a) {
      return (
        `
Error generating stack: ` +
        a.message +
        `
` +
        a.stack
      );
    }
  }
  var ru = Object.prototype.hasOwnProperty,
    ou = s.unstable_scheduleCallback,
    ua = s.unstable_cancelCallback,
    hi = s.unstable_shouldYield,
    mi = s.unstable_requestPaint,
    De = s.unstable_now,
    ol = s.unstable_getCurrentPriorityLevel,
    Nl = s.unstable_ImmediatePriority,
    xe = s.unstable_UserBlockingPriority,
    Bl = s.unstable_NormalPriority,
    yi = s.unstable_LowPriority,
    Ya = s.unstable_IdlePriority,
    Se = s.log,
    du = s.unstable_setDisableYieldValue,
    Gl = null,
    Ct = null;
  function Oe(t) {
    if (
      (typeof Se == "function" && du(t),
      Ct && typeof Ct.setStrictMode == "function")
    )
      try {
        Ct.setStrictMode(Gl, t);
      } catch {}
  }
  var Ft = Math.clz32 ? Math.clz32 : mn,
    Pe = Math.log,
    tl = Math.LN2;
  function mn(t) {
    return ((t >>>= 0), t === 0 ? 32 : (31 - ((Pe(t) / tl) | 0)) | 0);
  }
  var ka = 256,
    ce = 262144,
    Ba = 4194304;
  function Xl(t) {
    var e = t & 42;
    if (e !== 0) return e;
    switch (t & -t) {
      case 1:
        return 1;
      case 2:
        return 2;
      case 4:
        return 4;
      case 8:
        return 8;
      case 16:
        return 16;
      case 32:
        return 32;
      case 64:
        return 64;
      case 128:
        return 128;
      case 256:
      case 512:
      case 1024:
      case 2048:
      case 4096:
      case 8192:
      case 16384:
      case 32768:
      case 65536:
      case 131072:
        return t & -t;
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
        return t & 3932160;
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
        return t & 62914560;
      case 67108864:
        return 67108864;
      case 134217728:
        return 134217728;
      case 268435456:
        return 268435456;
      case 536870912:
        return 536870912;
      case 1073741824:
        return 0;
      default:
        return t;
    }
  }
  function El(t, e, l) {
    var a = t.pendingLanes;
    if (a === 0) return 0;
    var n = 0,
      u = t.suspendedLanes,
      c = t.pingedLanes;
    t = t.warmLanes;
    var f = a & 134217727;
    return (
      f !== 0
        ? ((a = f & ~u),
          a !== 0
            ? (n = Xl(a))
            : ((c &= f),
              c !== 0
                ? (n = Xl(c))
                : l || ((l = f & ~t), l !== 0 && (n = Xl(l)))))
        : ((f = a & ~u),
          f !== 0
            ? (n = Xl(f))
            : c !== 0
              ? (n = Xl(c))
              : l || ((l = a & ~t), l !== 0 && (n = Xl(l)))),
      n === 0
        ? 0
        : e !== 0 &&
            e !== n &&
            (e & u) === 0 &&
            ((u = n & -n),
            (l = e & -e),
            u >= l || (u === 32 && (l & 4194048) !== 0))
          ? e
          : n
    );
  }
  function Ga(t, e) {
    return (t.pendingLanes & ~(t.suspendedLanes & ~t.pingedLanes) & e) === 0;
  }
  function hu(t, e) {
    (e & 8) !== 0 && (e |= e & 32);
    var l = t.entangledLanes;
    if (l !== 0)
      for (t = t.entanglements, l &= e; 0 < l;) {
        var a = 31 - Ft(l),
          n = 1 << a;
        ((e |= t[a]), (l &= ~n));
      }
    return e;
  }
  function $c(t, e) {
    switch (t) {
      case 1:
      case 2:
      case 4:
      case 8:
      case 64:
        return e + 250;
      case 16:
      case 32:
      case 128:
      case 256:
      case 512:
      case 1024:
      case 2048:
      case 4096:
      case 8192:
      case 16384:
      case 32768:
      case 65536:
      case 131072:
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
        return e + 5e3;
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
        return -1;
      case 67108864:
      case 134217728:
      case 268435456:
      case 536870912:
      case 1073741824:
        return -1;
      default:
        return -1;
    }
  }
  function mu() {
    var t = Ba;
    return ((Ba <<= 1), (Ba & 62914560) === 0 && (Ba = 4194304), t);
  }
  function ia(t) {
    for (var e = [], l = 0; 31 > l; l++) e.push(t);
    return e;
  }
  function vt(t, e) {
    ((t.pendingLanes |= e),
      e !== 268435456 &&
        ((t.suspendedLanes = 0), (t.pingedLanes = 0), (t.warmLanes = 0)));
  }
  function zl(t, e, l, a, n, u) {
    var c = t.pendingLanes;
    ((t.pendingLanes = l),
      (t.suspendedLanes = 0),
      (t.pingedLanes = 0),
      (t.warmLanes = 0),
      (t.expiredLanes &= l),
      (t.entangledLanes &= l),
      (t.errorRecoveryDisabledLanes &= l),
      (t.shellSuspendCounter = 0));
    var f = t.entanglements,
      h = t.expirationTimes,
      T = t.hiddenUpdates;
    for (l = c & ~l; 0 < l;) {
      var _ = 31 - Ft(l),
        X = 1 << _;
      ((f[_] = 0), (h[_] = -1));
      var S = T[_];
      if (S !== null)
        for (T[_] = null, _ = 0; _ < S.length; _++) {
          var O = S[_];
          O !== null && (O.lane &= -536870913);
        }
      l &= ~X;
    }
    (a !== 0 && yu(t, a, 0),
      u !== 0 && n === 0 && t.tag !== 0 && (t.suspendedLanes |= u & ~(c & ~e)));
  }
  function yu(t, e, l) {
    ((t.pendingLanes |= e), (t.suspendedLanes &= ~e));
    var a = 31 - Ft(e);
    ((t.entangledLanes |= e),
      (t.entanglements[a] = t.entanglements[a] | 1073741824 | (l & 261930)));
  }
  function gu(t, e) {
    var l = (t.entangledLanes |= e);
    for (t = t.entanglements; l;) {
      var a = 31 - Ft(l),
        n = 1 << a;
      ((n & e) | (t[a] & e) && (t[a] |= e), (l &= ~n));
    }
  }
  function vu(t, e) {
    var l = e & -e;
    return (
      (l = (l & 42) !== 0 ? 1 : yn(l)),
      (l & (t.suspendedLanes | e)) !== 0 ? 0 : l
    );
  }
  function yn(t) {
    switch (t) {
      case 2:
        t = 1;
        break;
      case 8:
        t = 4;
        break;
      case 32:
        t = 16;
        break;
      case 256:
      case 512:
      case 1024:
      case 2048:
      case 4096:
      case 8192:
      case 16384:
      case 32768:
      case 65536:
      case 131072:
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
        t = 128;
        break;
      case 268435456:
        t = 134217728;
        break;
      default:
        t = 0;
    }
    return t;
  }
  function pu(t) {
    return (
      (t &= -t),
      2 < t ? (8 < t ? ((t & 134217727) !== 0 ? 32 : 268435456) : 8) : 2
    );
  }
  function gi() {
    var t = pt.p;
    return t !== 0 ? t : ((t = window.event), t === void 0 ? 32 : Km(t.type));
  }
  function vi(t, e) {
    var l = pt.p;
    try {
      return ((pt.p = t), e());
    } finally {
      pt.p = l;
    }
  }
  var dl = Math.random().toString(36).slice(2),
    me = "__reactFiber$" + dl,
    je = "__reactProps$" + dl,
    ca = "__reactContainer$" + dl,
    pi = "__reactEvents$" + dl,
    Wc = "__reactListeners$" + dl,
    Ll = "__reactHandles$" + dl,
    gn = "__reactResources$" + dl,
    Ml = "__reactMarker$" + dl,
    Xa = "__reactLoad$" + dl;
  function vn(t) {
    (delete t[me], delete t[je], delete t[Wc], delete t[Ll]);
  }
  function r(t) {
    var e;
    if ((e = t[me])) return e;
    for (var l = t.parentNode; l;) {
      if ((e = l[ca] || l[me])) {
        if (
          ((l = e.alternate),
          e.child !== null || (l !== null && l.child !== null))
        )
          for (t = Mm(t); t !== null;) {
            if ((l = t[me])) return l;
            t = Mm(t);
          }
        return e;
      }
      ((t = l), (l = t.parentNode));
    }
    return null;
  }
  function p(t) {
    if ((t = t[me] || t[ca])) {
      var e = t.tag;
      if (
        e === 5 ||
        e === 6 ||
        e === 13 ||
        e === 31 ||
        e === 26 ||
        e === 27 ||
        e === 3
      )
        return t;
    }
    return null;
  }
  function V(t) {
    var e = t.tag;
    if (e === 5 || e === 26 || e === 27 || e === 6) return t.stateNode;
    throw Error(o(33));
  }
  function mt(t) {
    var e = t[gn];
    return (
      e ||
        (e = t[gn] =
          { hoistableStyles: new Map(), hoistableScripts: new Map() }),
      e
    );
  }
  function St(t) {
    t[Ml] = !0;
  }
  function jt(t) {
    t[Xa] = void 0;
  }
  var Jt = new Set(),
    Qr = {};
  function La(t, e) {
    (pn(t, e), pn(t + "Capture", e));
  }
  function pn(t, e) {
    for (Qr[t] = e, t = 0; t < e.length; t++) Jt.add(e[t]);
  }
  var O0 = RegExp(
      "^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$",
    ),
    Zr = {},
    Kr = {};
  function _0(t) {
    return ru.call(Kr, t)
      ? !0
      : ru.call(Zr, t)
        ? !1
        : O0.test(t)
          ? (Kr[t] = !0)
          : ((Zr[t] = !0), !1);
  }
  var kt = !1;
  function Jr() {
    var t = kt;
    return ((kt = !1), t);
  }
  function bi(t, e, l) {
    if (_0(e))
      if (l === null) t.removeAttribute(e);
      else {
        switch (typeof l) {
          case "undefined":
          case "function":
          case "symbol":
            t.removeAttribute(e);
            return;
          case "boolean":
            var a = e.toLowerCase().slice(0, 5);
            if (a !== "data-" && a !== "aria-") {
              t.removeAttribute(e);
              return;
            }
        }
        t.setAttribute(e, l);
      }
  }
  function xi(t, e, l) {
    if (l === null) t.removeAttribute(e);
    else {
      switch (typeof l) {
        case "undefined":
        case "function":
        case "symbol":
        case "boolean":
          t.removeAttribute(e);
          return;
      }
      t.setAttribute(e, l);
    }
  }
  function Vl(t, e, l, a) {
    if (a === null) t.removeAttribute(l);
    else {
      switch (typeof a) {
        case "undefined":
        case "function":
        case "symbol":
        case "boolean":
          t.removeAttribute(l);
          return;
      }
      t.setAttributeNS(e, l, a);
    }
  }
  function Ve(t) {
    switch (typeof t) {
      case "bigint":
      case "boolean":
      case "number":
      case "string":
      case "undefined":
        return t;
      case "object":
        return t;
      default:
        return "";
    }
  }
  function $r(t) {
    var e = t.type;
    return (
      (t = t.nodeName) &&
      t.toLowerCase() === "input" &&
      (e === "checkbox" || e === "radio")
    );
  }
  function A0(t, e, l) {
    var a = Object.getOwnPropertyDescriptor(t.constructor.prototype, e);
    if (
      !t.hasOwnProperty(e) &&
      typeof a < "u" &&
      typeof a.get == "function" &&
      typeof a.set == "function"
    ) {
      var n = a.get,
        u = a.set;
      return (
        Object.defineProperty(t, e, {
          configurable: !0,
          get: function () {
            return n.call(this);
          },
          set: function (c) {
            ((l = "" + c), u.call(this, c));
          },
        }),
        Object.defineProperty(t, e, { enumerable: a.enumerable }),
        {
          getValue: function () {
            return l;
          },
          setValue: function (c) {
            l = "" + c;
          },
          stopTracking: function () {
            ((t._valueTracker = null), delete t[e]);
          },
        }
      );
    }
  }
  function Fc(t) {
    if (!t._valueTracker) {
      var e = $r(t) ? "checked" : "value";
      t._valueTracker = A0(t, e, "" + t[e]);
    }
  }
  function Wr(t) {
    if (!t) return !1;
    var e = t._valueTracker;
    if (!e) return !0;
    var l = e.getValue(),
      a = "";
    return (
      t && (a = $r(t) ? (t.checked ? "true" : "false") : t.value),
      (t = a),
      t !== l ? (e.setValue(t), !0) : !1
    );
  }
  var w0 = /[\n"\\]/g;
  function el(t) {
    return t.replace(w0, function (e) {
      return "\\" + e.charCodeAt(0).toString(16) + " ";
    });
  }
  function Ic(t, e, l, a, n, u, c, f) {
    ((t.name = ""),
      c != null &&
      typeof c != "function" &&
      typeof c != "symbol" &&
      typeof c != "boolean"
        ? (t.type = c)
        : t.removeAttribute("type"),
      e != null
        ? c === "number"
          ? ((e === 0 && t.value === "") || t.value != e) &&
            (t.value = "" + Ve(e))
          : t.value !== "" + Ve(e) && (t.value = "" + Ve(e))
        : (c !== "submit" && c !== "reset") || t.removeAttribute("value"),
      e != null
        ? c === "number" && t.value == e
          ? Pc(t, Ve(t.value))
          : Pc(t, Ve(e))
        : l != null
          ? Pc(t, Ve(l))
          : a != null && t.removeAttribute("value"),
      n == null && u != null && (t.defaultChecked = !!u),
      n != null &&
        (t.checked = n && typeof n != "function" && typeof n != "symbol"),
      f != null &&
      typeof f != "function" &&
      typeof f != "symbol" &&
      typeof f != "boolean"
        ? (t.name = "" + Ve(f))
        : t.removeAttribute("name"));
  }
  function Fr(t, e, l, a, n, u, c, f) {
    if (
      (u != null &&
        typeof u != "function" &&
        typeof u != "symbol" &&
        typeof u != "boolean" &&
        (t.type = u),
      e != null || l != null)
    ) {
      if (!((u !== "submit" && u !== "reset") || e != null)) {
        Fc(t);
        return;
      }
      ((l = l != null ? "" + Ve(l) : ""),
        (e = e != null ? "" + Ve(e) : l),
        f || e === t.value || (t.value = e),
        (t.defaultValue = e));
    }
    ((a = a ?? n),
      (a = typeof a != "function" && typeof a != "symbol" && !!a),
      (t.checked = f ? t.checked : !!a),
      (t.defaultChecked = !!a),
      c != null &&
        typeof c != "function" &&
        typeof c != "symbol" &&
        typeof c != "boolean" &&
        (t.name = c),
      Fc(t));
  }
  function Pc(t, e) {
    t.defaultValue !== "" + e && (t.defaultValue = "" + e);
  }
  function bn(t, e, l, a) {
    if (((t = t.options), e)) {
      e = {};
      for (var n = 0; n < l.length; n++) e["$" + l[n]] = !0;
      for (l = 0; l < t.length; l++)
        ((n = e.hasOwnProperty("$" + t[l].value)),
          t[l].selected !== n && (t[l].selected = n),
          n && a && (t[l].defaultSelected = !0));
    } else {
      for (l = "" + Ve(l), e = null, n = 0; n < t.length; n++) {
        if (t[n].value === l) {
          ((t[n].selected = !0), a && (t[n].defaultSelected = !0));
          return;
        }
        e !== null || t[n].disabled || (e = t[n]);
      }
      e !== null && (e.selected = !0);
    }
  }
  function Ir(t, e, l) {
    if (
      e != null &&
      ((e = "" + Ve(e)), e !== t.value && (t.value = e), l == null)
    ) {
      t.defaultValue !== e && (t.defaultValue = e);
      return;
    }
    t.defaultValue = l != null ? "" + Ve(l) : "";
  }
  function Pr(t, e, l, a) {
    if (e == null) {
      if (a != null) {
        if (l != null) throw Error(o(92));
        if (Rt(a)) {
          if (1 < a.length) throw Error(o(93));
          a = a[0];
        }
        l = a;
      }
      (l == null && (l = ""), (e = l));
    }
    ((l = Ve(e)),
      (t.defaultValue = l),
      (a = t.textContent),
      a === l && a !== "" && a !== null && (t.value = a),
      Fc(t));
  }
  function xn(t, e) {
    if (e) {
      var l = t.firstChild;
      if (l && l === t.lastChild && l.nodeType === 3) {
        l.nodeValue = e;
        return;
      }
    }
    t.textContent = e;
  }
  var D0 = new Set(
    "animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(
      " ",
    ),
  );
  function to(t, e, l) {
    var a = e.indexOf("--") === 0;
    l == null || typeof l == "boolean" || l === ""
      ? a
        ? t.setProperty(e, "")
        : e === "float"
          ? (t.cssFloat = "")
          : (t[e] = "")
      : a
        ? t.setProperty(e, l)
        : typeof l != "number" || l === 0 || D0.has(e)
          ? e === "float"
            ? (t.cssFloat = l)
            : (t[e] = ("" + l).trim())
          : (t[e] = l + "px");
  }
  function eo(t, e, l) {
    if (e != null && typeof e != "object") throw Error(o(62));
    if (((t = t.style), l != null)) {
      for (var a in l)
        !l.hasOwnProperty(a) ||
          (e != null && e.hasOwnProperty(a)) ||
          (a.indexOf("--") === 0
            ? t.setProperty(a, "")
            : a === "float"
              ? (t.cssFloat = "")
              : (t[a] = ""),
          (kt = !0));
      for (var n in e)
        ((a = e[n]),
          e.hasOwnProperty(n) && l[n] !== a && (to(t, n, a), (kt = !0)));
    } else for (var u in e) e.hasOwnProperty(u) && to(t, u, e[u]);
  }
  function ts(t) {
    if (t.indexOf("-") === -1) return !1;
    switch (t) {
      case "annotation-xml":
      case "color-profile":
      case "font-face":
      case "font-face-src":
      case "font-face-uri":
      case "font-face-format":
      case "font-face-name":
      case "missing-glyph":
        return !1;
      default:
        return !0;
    }
  }
  var R0 = new Map([
      ["acceptCharset", "accept-charset"],
      ["htmlFor", "for"],
      ["httpEquiv", "http-equiv"],
      ["crossOrigin", "crossorigin"],
      ["accentHeight", "accent-height"],
      ["alignmentBaseline", "alignment-baseline"],
      ["arabicForm", "arabic-form"],
      ["baselineShift", "baseline-shift"],
      ["capHeight", "cap-height"],
      ["clipPath", "clip-path"],
      ["clipRule", "clip-rule"],
      ["colorInterpolation", "color-interpolation"],
      ["colorInterpolationFilters", "color-interpolation-filters"],
      ["colorProfile", "color-profile"],
      ["colorRendering", "color-rendering"],
      ["dominantBaseline", "dominant-baseline"],
      ["enableBackground", "enable-background"],
      ["fillOpacity", "fill-opacity"],
      ["fillRule", "fill-rule"],
      ["floodColor", "flood-color"],
      ["floodOpacity", "flood-opacity"],
      ["fontFamily", "font-family"],
      ["fontSize", "font-size"],
      ["fontSizeAdjust", "font-size-adjust"],
      ["fontStretch", "font-stretch"],
      ["fontStyle", "font-style"],
      ["fontVariant", "font-variant"],
      ["fontWeight", "font-weight"],
      ["glyphName", "glyph-name"],
      ["glyphOrientationHorizontal", "glyph-orientation-horizontal"],
      ["glyphOrientationVertical", "glyph-orientation-vertical"],
      ["horizAdvX", "horiz-adv-x"],
      ["horizOriginX", "horiz-origin-x"],
      ["imageRendering", "image-rendering"],
      ["letterSpacing", "letter-spacing"],
      ["lightingColor", "lighting-color"],
      ["markerEnd", "marker-end"],
      ["markerMid", "marker-mid"],
      ["markerStart", "marker-start"],
      ["maskType", "mask-type"],
      ["overlinePosition", "overline-position"],
      ["overlineThickness", "overline-thickness"],
      ["paintOrder", "paint-order"],
      ["panose-1", "panose-1"],
      ["pointerEvents", "pointer-events"],
      ["renderingIntent", "rendering-intent"],
      ["shapeRendering", "shape-rendering"],
      ["stopColor", "stop-color"],
      ["stopOpacity", "stop-opacity"],
      ["strikethroughPosition", "strikethrough-position"],
      ["strikethroughThickness", "strikethrough-thickness"],
      ["strokeDasharray", "stroke-dasharray"],
      ["strokeDashoffset", "stroke-dashoffset"],
      ["strokeLinecap", "stroke-linecap"],
      ["strokeLinejoin", "stroke-linejoin"],
      ["strokeMiterlimit", "stroke-miterlimit"],
      ["strokeOpacity", "stroke-opacity"],
      ["strokeWidth", "stroke-width"],
      ["textAnchor", "text-anchor"],
      ["textDecoration", "text-decoration"],
      ["textRendering", "text-rendering"],
      ["transformOrigin", "transform-origin"],
      ["underlinePosition", "underline-position"],
      ["underlineThickness", "underline-thickness"],
      ["unicodeBidi", "unicode-bidi"],
      ["unicodeRange", "unicode-range"],
      ["unitsPerEm", "units-per-em"],
      ["vAlphabetic", "v-alphabetic"],
      ["vHanging", "v-hanging"],
      ["vIdeographic", "v-ideographic"],
      ["vMathematical", "v-mathematical"],
      ["vectorEffect", "vector-effect"],
      ["vertAdvY", "vert-adv-y"],
      ["vertOriginX", "vert-origin-x"],
      ["vertOriginY", "vert-origin-y"],
      ["wordSpacing", "word-spacing"],
      ["writingMode", "writing-mode"],
      ["xmlnsXlink", "xmlns:xlink"],
      ["xHeight", "x-height"],
    ]),
    U0 =
      /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
  function Si(t) {
    return U0.test("" + t)
      ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')"
      : t;
  }
  function Cl() {}
  var es = null;
  function ls(t) {
    return (
      (t = t.target || t.srcElement || window),
      t.correspondingUseElement && (t = t.correspondingUseElement),
      t.nodeType === 3 ? t.parentNode : t
    );
  }
  var Sn = null,
    jn = null;
  function lo(t) {
    var e = p(t);
    if (e && (t = e.stateNode)) {
      var l = t[je] || null;
      t: switch (((t = e.stateNode), e.type)) {
        case "input":
          if (
            (Ic(
              t,
              l.value,
              l.defaultValue,
              l.defaultValue,
              l.checked,
              l.defaultChecked,
              l.type,
              l.name,
            ),
            (e = l.name),
            l.type === "radio" && e != null)
          ) {
            for (l = t; l.parentNode;) l = l.parentNode;
            for (
              l = l.querySelectorAll(
                'input[name="' + el("" + e) + '"][type="radio"]',
              ),
                e = 0;
              e < l.length;
              e++
            ) {
              var a = l[e];
              if (a !== t && a.form === t.form) {
                var n = a[je] || null;
                if (!n) throw Error(o(90));
                Ic(
                  a,
                  n.value,
                  n.defaultValue,
                  n.defaultValue,
                  n.checked,
                  n.defaultChecked,
                  n.type,
                  n.name,
                );
              }
            }
            for (e = 0; e < l.length; e++)
              ((a = l[e]), a.form === t.form && Wr(a));
          }
          break t;
        case "textarea":
          Ir(t, l.value, l.defaultValue);
          break t;
        case "select":
          ((e = l.value), e != null && bn(t, !!l.multiple, e, !1));
      }
    }
  }
  var as = !1;
  function ao(t, e, l) {
    if (as) return t(e, l);
    as = !0;
    try {
      var a = t(e);
      return a;
    } finally {
      if (
        ((as = !1),
        (Sn !== null || jn !== null) &&
          (Sc(), Sn && ((e = Sn), (t = jn), (jn = Sn = null), lo(e), t)))
      )
        for (e = 0; e < t.length; e++) lo(t[e]);
    }
  }
  function bu(t, e) {
    var l = t.stateNode;
    if (l === null) return null;
    var a = l[je] || null;
    if (a === null) return null;
    l = a[e];
    t: switch (e) {
      case "onClick":
      case "onClickCapture":
      case "onDoubleClick":
      case "onDoubleClickCapture":
      case "onMouseDown":
      case "onMouseDownCapture":
      case "onMouseMove":
      case "onMouseMoveCapture":
      case "onMouseUp":
      case "onMouseUpCapture":
      case "onMouseEnter":
        ((a = !a.disabled) ||
          ((t = t.type),
          (a = !(
            t === "button" ||
            t === "input" ||
            t === "select" ||
            t === "textarea"
          ))),
          (t = !a));
        break t;
      default:
        t = !1;
    }
    if (t) return null;
    if (l && typeof l != "function") throw Error(o(231, e, typeof l));
    return l;
  }
  var Ql = !(
      typeof window > "u" ||
      typeof window.document > "u" ||
      typeof window.document.createElement > "u"
    ),
    ns = !1;
  if (Ql)
    try {
      var xu = {};
      (Object.defineProperty(xu, "passive", {
        get: function () {
          ns = !0;
        },
      }),
        window.addEventListener("test", xu, xu),
        window.removeEventListener("test", xu, xu));
    } catch {
      ns = !1;
    }
  var sa = null,
    us = null,
    ji = null;
  function no() {
    if (ji) return ji;
    var t,
      e = us,
      l = e.length,
      a,
      n = "value" in sa ? sa.value : sa.textContent,
      u = n.length;
    for (t = 0; t < l && e[t] === n[t]; t++);
    var c = l - t;
    for (a = 1; a <= c && e[l - a] === n[u - a]; a++);
    return (ji = n.slice(t, 1 < a ? 1 - a : void 0));
  }
  function Ti(t) {
    var e = t.keyCode;
    return (
      "charCode" in t
        ? ((t = t.charCode), t === 0 && e === 13 && (t = 13))
        : (t = e),
      t === 10 && (t = 13),
      32 <= t || t === 13 ? t : 0
    );
  }
  function Ni() {
    return !0;
  }
  function uo() {
    return !1;
  }
  function Re(t) {
    function e(l, a, n, u, c) {
      ((this._reactName = l),
        (this._targetInst = n),
        (this.type = a),
        (this.nativeEvent = u),
        (this.target = c),
        (this.currentTarget = null));
      for (var f in t)
        t.hasOwnProperty(f) && ((l = t[f]), (this[f] = l ? l(u) : u[f]));
      return (
        (this.isDefaultPrevented = (
          u.defaultPrevented != null ? u.defaultPrevented : u.returnValue === !1
        )
          ? Ni
          : uo),
        (this.isPropagationStopped = uo),
        this
      );
    }
    return (
      w(e.prototype, {
        preventDefault: function () {
          this.defaultPrevented = !0;
          var l = this.nativeEvent;
          l &&
            (l.preventDefault
              ? l.preventDefault()
              : typeof l.returnValue != "unknown" && (l.returnValue = !1),
            (this.isDefaultPrevented = Ni));
        },
        stopPropagation: function () {
          var l = this.nativeEvent;
          l &&
            (l.stopPropagation
              ? l.stopPropagation()
              : typeof l.cancelBubble != "unknown" && (l.cancelBubble = !0),
            (this.isPropagationStopped = Ni));
        },
        persist: function () {},
        isPersistent: Ni,
      }),
      e
    );
  }
  var fa = {
      eventPhase: 0,
      bubbles: 0,
      cancelable: 0,
      timeStamp: function (t) {
        return t.timeStamp || Date.now();
      },
      defaultPrevented: 0,
      isTrusted: 0,
    },
    Ei = Re(fa),
    Su = w({}, fa, { view: 0, detail: 0 }),
    H0 = Re(Su),
    is,
    cs,
    ju,
    zi = w({}, Su, {
      screenX: 0,
      screenY: 0,
      clientX: 0,
      clientY: 0,
      pageX: 0,
      pageY: 0,
      ctrlKey: 0,
      shiftKey: 0,
      altKey: 0,
      metaKey: 0,
      getModifierState: fs,
      button: 0,
      buttons: 0,
      relatedTarget: function (t) {
        return t.relatedTarget === void 0
          ? t.fromElement === t.srcElement
            ? t.toElement
            : t.fromElement
          : t.relatedTarget;
      },
      movementX: function (t) {
        return "movementX" in t
          ? t.movementX
          : (t !== ju &&
              (ju && t.type === "mousemove"
                ? ((is = t.screenX - ju.screenX), (cs = t.screenY - ju.screenY))
                : (cs = is = 0),
              (ju = t)),
            is);
      },
      movementY: function (t) {
        return "movementY" in t ? t.movementY : cs;
      },
    }),
    io = Re(zi),
    q0 = w({}, zi, { dataTransfer: 0 }),
    Y0 = Re(q0),
    k0 = w({}, Su, { relatedTarget: 0 }),
    ss = Re(k0),
    B0 = w({}, fa, { animationName: 0, elapsedTime: 0, pseudoElement: 0 }),
    G0 = Re(B0),
    X0 = w({}, fa, {
      clipboardData: function (t) {
        return "clipboardData" in t ? t.clipboardData : window.clipboardData;
      },
    }),
    L0 = Re(X0),
    V0 = w({}, fa, { data: 0 }),
    co = Re(V0),
    Q0 = {
      Esc: "Escape",
      Spacebar: " ",
      Left: "ArrowLeft",
      Up: "ArrowUp",
      Right: "ArrowRight",
      Down: "ArrowDown",
      Del: "Delete",
      Win: "OS",
      Menu: "ContextMenu",
      Apps: "ContextMenu",
      Scroll: "ScrollLock",
      MozPrintableKey: "Unidentified",
    },
    Z0 = {
      8: "Backspace",
      9: "Tab",
      12: "Clear",
      13: "Enter",
      16: "Shift",
      17: "Control",
      18: "Alt",
      19: "Pause",
      20: "CapsLock",
      27: "Escape",
      32: " ",
      33: "PageUp",
      34: "PageDown",
      35: "End",
      36: "Home",
      37: "ArrowLeft",
      38: "ArrowUp",
      39: "ArrowRight",
      40: "ArrowDown",
      45: "Insert",
      46: "Delete",
      112: "F1",
      113: "F2",
      114: "F3",
      115: "F4",
      116: "F5",
      117: "F6",
      118: "F7",
      119: "F8",
      120: "F9",
      121: "F10",
      122: "F11",
      123: "F12",
      144: "NumLock",
      145: "ScrollLock",
      224: "Meta",
    },
    K0 = {
      Alt: "altKey",
      Control: "ctrlKey",
      Meta: "metaKey",
      Shift: "shiftKey",
    };
  function J0(t) {
    var e = this.nativeEvent;
    return e.getModifierState
      ? e.getModifierState(t)
      : (t = K0[t])
        ? !!e[t]
        : !1;
  }
  function fs() {
    return J0;
  }
  var $0 = w({}, Su, {
      key: function (t) {
        if (t.key) {
          var e = Q0[t.key] || t.key;
          if (e !== "Unidentified") return e;
        }
        return t.type === "keypress"
          ? ((t = Ti(t)), t === 13 ? "Enter" : String.fromCharCode(t))
          : t.type === "keydown" || t.type === "keyup"
            ? Z0[t.keyCode] || "Unidentified"
            : "";
      },
      code: 0,
      location: 0,
      ctrlKey: 0,
      shiftKey: 0,
      altKey: 0,
      metaKey: 0,
      repeat: 0,
      locale: 0,
      getModifierState: fs,
      charCode: function (t) {
        return t.type === "keypress" ? Ti(t) : 0;
      },
      keyCode: function (t) {
        return t.type === "keydown" || t.type === "keyup" ? t.keyCode : 0;
      },
      which: function (t) {
        return t.type === "keypress"
          ? Ti(t)
          : t.type === "keydown" || t.type === "keyup"
            ? t.keyCode
            : 0;
      },
    }),
    W0 = Re($0),
    F0 = w({}, zi, {
      pointerId: 0,
      width: 0,
      height: 0,
      pressure: 0,
      tangentialPressure: 0,
      tiltX: 0,
      tiltY: 0,
      twist: 0,
      pointerType: 0,
      isPrimary: 0,
    }),
    so = Re(F0),
    I0 = w({}, fa, { submitter: 0 }),
    P0 = Re(I0),
    ty = w({}, Su, {
      touches: 0,
      targetTouches: 0,
      changedTouches: 0,
      altKey: 0,
      metaKey: 0,
      ctrlKey: 0,
      shiftKey: 0,
      getModifierState: fs,
    }),
    ey = Re(ty),
    ly = w({}, fa, { propertyName: 0, elapsedTime: 0, pseudoElement: 0 }),
    ay = Re(ly),
    ny = w({}, zi, {
      deltaX: function (t) {
        return "deltaX" in t
          ? t.deltaX
          : "wheelDeltaX" in t
            ? -t.wheelDeltaX
            : 0;
      },
      deltaY: function (t) {
        return "deltaY" in t
          ? t.deltaY
          : "wheelDeltaY" in t
            ? -t.wheelDeltaY
            : "wheelDelta" in t
              ? -t.wheelDelta
              : 0;
      },
      deltaZ: 0,
      deltaMode: 0,
    }),
    uy = Re(ny),
    iy = w({}, fa, { newState: 0, oldState: 0, source: 0 }),
    cy = Re(iy),
    sy = [9, 13, 27, 32],
    rs = Ql && "CompositionEvent" in window,
    Tu = null;
  Ql && "documentMode" in document && (Tu = document.documentMode);
  var fy = Ql && "TextEvent" in window && !Tu,
    fo = Ql && (!rs || (Tu && 8 < Tu && 11 >= Tu)),
    ro = " ",
    oo = !1;
  function ho(t, e) {
    switch (t) {
      case "keyup":
        return sy.indexOf(e.keyCode) !== -1;
      case "keydown":
        return e.keyCode !== 229;
      case "keypress":
      case "mousedown":
      case "focusout":
        return !0;
      default:
        return !1;
    }
  }
  function mo(t) {
    return (
      (t = t.detail),
      typeof t == "object" && "data" in t ? t.data : null
    );
  }
  var Tn = !1;
  function ry(t, e) {
    switch (t) {
      case "compositionend":
        return mo(e);
      case "keypress":
        return e.which !== 32 ? null : ((oo = !0), ro);
      case "textInput":
        return ((t = e.data), t === ro && oo ? null : t);
      default:
        return null;
    }
  }
  function oy(t, e) {
    if (Tn)
      return t === "compositionend" || (!rs && ho(t, e))
        ? ((t = no()), (ji = us = sa = null), (Tn = !1), t)
        : null;
    switch (t) {
      case "paste":
        return null;
      case "keypress":
        if (!(e.ctrlKey || e.altKey || e.metaKey) || (e.ctrlKey && e.altKey)) {
          if (e.char && 1 < e.char.length) return e.char;
          if (e.which) return String.fromCharCode(e.which);
        }
        return null;
      case "compositionend":
        return fo && e.locale !== "ko" ? null : e.data;
      default:
        return null;
    }
  }
  var dy = {
    color: !0,
    date: !0,
    datetime: !0,
    "datetime-local": !0,
    email: !0,
    month: !0,
    number: !0,
    password: !0,
    range: !0,
    search: !0,
    tel: !0,
    text: !0,
    time: !0,
    url: !0,
    week: !0,
  };
  function yo(t) {
    var e = t && t.nodeName && t.nodeName.toLowerCase();
    return e === "input" ? !!dy[t.type] : e === "textarea";
  }
  function go(t, e, l, a) {
    (Sn ? (jn ? jn.push(a) : (jn = [a])) : (Sn = a),
      (e = Mc(e, "onChange")),
      0 < e.length &&
        ((l = new Ei("onChange", "change", null, l, a)),
        t.push({ event: l, listeners: e })));
  }
  var Nu = null,
    Eu = null;
  function hy(t) {
    am(t, 0);
  }
  function Mi(t) {
    var e = V(t);
    if (Wr(e)) return t;
  }
  function vo(t, e) {
    if (t === "change") return e;
  }
  var po = !1;
  if (Ql) {
    var os;
    if (Ql) {
      var ds = "oninput" in document;
      if (!ds) {
        var bo = document.createElement("div");
        (bo.setAttribute("oninput", "return;"),
          (ds = typeof bo.oninput == "function"));
      }
      os = ds;
    } else os = !1;
    po = os && (!document.documentMode || 9 < document.documentMode);
  }
  function xo() {
    Nu && (Nu.detachEvent("onpropertychange", So), (Eu = Nu = null));
  }
  function So(t) {
    if (t.propertyName === "value" && Mi(Eu)) {
      var e = [];
      (go(e, Eu, t, ls(t)), ao(hy, e));
    }
  }
  function my(t, e, l) {
    t === "focusin"
      ? (xo(), (Nu = e), (Eu = l), Nu.attachEvent("onpropertychange", So))
      : t === "focusout" && xo();
  }
  function yy(t) {
    if (t === "selectionchange" || t === "keyup" || t === "keydown")
      return Mi(Eu);
  }
  function gy(t, e) {
    if (t === "click") return Mi(e);
  }
  function vy(t, e) {
    if (t === "input" || t === "change") return Mi(e);
  }
  function py(t, e) {
    return (t === e && (t !== 0 || 1 / t === 1 / e)) || (t !== t && e !== e);
  }
  var Qe = typeof Object.is == "function" ? Object.is : py;
  function zu(t, e) {
    if (Qe(t, e)) return !0;
    if (
      typeof t != "object" ||
      t === null ||
      typeof e != "object" ||
      e === null
    )
      return !1;
    var l = Object.keys(t),
      a = Object.keys(e);
    if (l.length !== a.length) return !1;
    for (a = 0; a < l.length; a++) {
      var n = l[a];
      if (!ru.call(e, n) || !Qe(t[n], e[n])) return !1;
    }
    return !0;
  }
  function hs(t) {
    if (
      ((t = t || (typeof document < "u" ? document : void 0)), typeof t > "u")
    )
      return null;
    try {
      return t.activeElement || t.body;
    } catch {
      return t.body;
    }
  }
  function jo(t) {
    for (; t && t.firstChild;) t = t.firstChild;
    return t;
  }
  function To(t, e) {
    var l = jo(t);
    t = 0;
    for (var a; l;) {
      if (l.nodeType === 3) {
        if (((a = t + l.textContent.length), t <= e && a >= e))
          return { node: l, offset: e - t };
        t = a;
      }
      t: {
        for (; l;) {
          if (l.nextSibling) {
            l = l.nextSibling;
            break t;
          }
          l = l.parentNode;
        }
        l = void 0;
      }
      l = jo(l);
    }
  }
  function No(t, e) {
    return t && e
      ? t === e
        ? !0
        : t && t.nodeType === 3
          ? !1
          : e && e.nodeType === 3
            ? No(t, e.parentNode)
            : "contains" in t
              ? t.contains(e)
              : t.compareDocumentPosition
                ? !!(t.compareDocumentPosition(e) & 16)
                : !1
      : !1;
  }
  function Eo(t) {
    t =
      t != null &&
      t.ownerDocument != null &&
      t.ownerDocument.defaultView != null
        ? t.ownerDocument.defaultView
        : window;
    for (var e = hs(t.document); e instanceof t.HTMLIFrameElement;) {
      try {
        var l = typeof e.contentWindow.location.href == "string";
      } catch {
        l = !1;
      }
      if (l) t = e.contentWindow;
      else break;
      e = hs(t.document);
    }
    return e;
  }
  function ms(t) {
    var e = t && t.nodeName && t.nodeName.toLowerCase();
    return (
      e &&
      ((e === "input" &&
        (t.type === "text" ||
          t.type === "search" ||
          t.type === "tel" ||
          t.type === "url" ||
          t.type === "password")) ||
        e === "textarea" ||
        t.contentEditable === "true")
    );
  }
  var by = Ql && "documentMode" in document && 11 >= document.documentMode,
    Nn = null,
    ys = null,
    Mu = null,
    gs = !1;
  function zo(t, e, l) {
    var a =
      l.window === l ? l.document : l.nodeType === 9 ? l : l.ownerDocument;
    gs ||
      Nn == null ||
      Nn !== hs(a) ||
      ((a = Nn),
      "selectionStart" in a && ms(a)
        ? (a = { start: a.selectionStart, end: a.selectionEnd })
        : ((a = (
            (a.ownerDocument && a.ownerDocument.defaultView) ||
            window
          ).getSelection()),
          (a = {
            anchorNode: a.anchorNode,
            anchorOffset: a.anchorOffset,
            focusNode: a.focusNode,
            focusOffset: a.focusOffset,
          })),
      (Mu && zu(Mu, a)) ||
        ((Mu = a),
        (a = Mc(ys, "onSelect")),
        0 < a.length &&
          ((e = new Ei("onSelect", "select", null, e, l)),
          t.push({ event: e, listeners: a }),
          (e.target = Nn))));
  }
  function Va(t, e) {
    var l = {};
    return (
      (l[t.toLowerCase()] = e.toLowerCase()),
      (l["Webkit" + t] = "webkit" + e),
      (l["Moz" + t] = "moz" + e),
      l
    );
  }
  var En = {
      animationend: Va("Animation", "AnimationEnd"),
      animationiteration: Va("Animation", "AnimationIteration"),
      animationstart: Va("Animation", "AnimationStart"),
      transitionrun: Va("Transition", "TransitionRun"),
      transitionstart: Va("Transition", "TransitionStart"),
      transitioncancel: Va("Transition", "TransitionCancel"),
      transitionend: Va("Transition", "TransitionEnd"),
    },
    vs = {},
    Mo = {};
  Ql &&
    ((Mo = document.createElement("div").style),
    "AnimationEvent" in window ||
      (delete En.animationend.animation,
      delete En.animationiteration.animation,
      delete En.animationstart.animation),
    "TransitionEvent" in window || delete En.transitionend.transition);
  function Qa(t) {
    if (vs[t]) return vs[t];
    if (!En[t]) return t;
    var e = En[t],
      l;
    for (l in e) if (e.hasOwnProperty(l) && l in Mo) return (vs[t] = e[l]);
    return t;
  }
  var Co = Qa("animationend"),
    Oo = Qa("animationiteration"),
    _o = Qa("animationstart"),
    xy = Qa("transitionrun"),
    Sy = Qa("transitionstart"),
    jy = Qa("transitioncancel"),
    Ao = Qa("transitionend"),
    wo = new Map(),
    ps =
      "abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(
        " ",
      );
  ps.push("scrollEnd");
  function hl(t, e) {
    (wo.set(t, e), La(e, [t]));
  }
  var Ty = 0;
  function Zl(t, e) {
    if (t.name != null && t.name !== "auto") return t.name;
    if (e.autoName !== null) return e.autoName;
    t = vl.identifierPrefix;
    var l = Ty++;
    return ((t = "_" + t + "t_" + l.toString(32) + "_"), (e.autoName = t));
  }
  function Do(t) {
    if (t == null || typeof t == "string") return t;
    var e = null,
      l = Qn;
    if (l !== null)
      for (var a = 0; a < l.length; a++) {
        var n = t[l[a]];
        if (n != null) {
          if (n === "none") return "none";
          e = e == null ? n : e + (" " + n);
        }
      }
    return e ?? t.default;
  }
  function Kl(t, e) {
    return (
      (t = Do(t)),
      (e = Do(e)),
      e == null ? (t === "auto" ? null : t) : e === "auto" ? null : e
    );
  }
  var Ci =
      typeof reportError == "function"
        ? reportError
        : function (t) {
            if (
              typeof window == "object" &&
              typeof window.ErrorEvent == "function"
            ) {
              var e = new window.ErrorEvent("error", {
                bubbles: !0,
                cancelable: !0,
                message:
                  typeof t == "object" &&
                  t !== null &&
                  typeof t.message == "string"
                    ? String(t.message)
                    : String(t),
                error: t,
              });
              if (!window.dispatchEvent(e)) return;
            } else if (
              typeof process == "object" &&
              typeof process.emit == "function"
            ) {
              process.emit("uncaughtException", t);
              return;
            }
            console.error(t);
          },
    ll = [],
    zn = 0,
    bs = 0;
  function Oi() {
    for (var t = zn, e = (bs = zn = 0); e < t;) {
      var l = ll[e];
      ll[e++] = null;
      var a = ll[e];
      ll[e++] = null;
      var n = ll[e];
      ll[e++] = null;
      var u = ll[e];
      if (((ll[e++] = null), a !== null && n !== null)) {
        var c = a.pending;
        (c === null ? (n.next = n) : ((n.next = c.next), (c.next = n)),
          (a.pending = n));
      }
      u !== 0 && Ro(l, n, u);
    }
  }
  function _i(t, e, l, a) {
    ((ll[zn++] = t),
      (ll[zn++] = e),
      (ll[zn++] = l),
      (ll[zn++] = a),
      (bs |= a),
      (t.lanes |= a),
      (t = t.alternate),
      t !== null && (t.lanes |= a));
  }
  function xs(t, e, l, a) {
    return (_i(t, e, l, a), Ai(t));
  }
  function Za(t, e) {
    return (_i(t, null, null, e), Ai(t));
  }
  function Ro(t, e, l) {
    t.lanes |= l;
    var a = t.alternate;
    a !== null && (a.lanes |= l);
    for (var n = !1, u = t.return; u !== null;)
      ((u.childLanes |= l),
        (a = u.alternate),
        a !== null && (a.childLanes |= l),
        u.tag === 22 &&
          ((t = u.stateNode), t === null || t._visibility & 1 || (n = !0)),
        (t = u),
        (u = u.return));
    return t.tag === 3
      ? ((u = t.stateNode),
        n &&
          e !== null &&
          ((n = 31 - Ft(l)),
          (t = u.hiddenUpdates),
          (a = t[n]),
          a === null ? (t[n] = [e]) : a.push(e),
          (e.lane = l | 536870912)),
        u)
      : null;
  }
  function Ai(t) {
    if (50 < $u) throw (($u = 0), (xc = null), Error(o(185)));
    for (var e = t.return; e !== null;) ((t = e), (e = t.return));
    return t.tag === 3 ? t.stateNode : null;
  }
  var Mn = {};
  function Ny(t, e, l, a) {
    ((this.tag = t),
      (this.key = l),
      (this.sibling =
        this.child =
        this.return =
        this.stateNode =
        this.type =
        this.elementType =
          null),
      (this.index = 0),
      (this.refCleanup = this.ref = null),
      (this.pendingProps = e),
      (this.dependencies =
        this.memoizedState =
        this.updateQueue =
        this.memoizedProps =
          null),
      (this.mode = a),
      (this.subtreeFlags = this.flags = 0),
      (this.deletions = null),
      (this.childLanes = this.lanes = 0),
      (this.alternate = null));
  }
  function ke(t, e, l, a) {
    return new Ny(t, e, l, a);
  }
  function Ss(t) {
    return ((t = t.prototype), !(!t || !t.isReactComponent));
  }
  function Jl(t, e) {
    var l = t.alternate;
    return (
      l === null
        ? ((l = ke(t.tag, e, t.key, t.mode)),
          (l.elementType = t.elementType),
          (l.type = t.type),
          (l.stateNode = t.stateNode),
          (l.alternate = t),
          (t.alternate = l))
        : ((l.pendingProps = e),
          (l.type = t.type),
          (l.flags = 0),
          (l.subtreeFlags = 0),
          (l.deletions = null)),
      (l.flags = t.flags & 1206910976),
      (l.childLanes = t.childLanes),
      (l.lanes = t.lanes),
      (l.child = t.child),
      (l.memoizedProps = t.memoizedProps),
      (l.memoizedState = t.memoizedState),
      (l.updateQueue = t.updateQueue),
      (e = t.dependencies),
      (l.dependencies =
        e === null ? null : { lanes: e.lanes, firstContext: e.firstContext }),
      (l.sibling = t.sibling),
      (l.index = t.index),
      (l.ref = t.ref),
      (l.refCleanup = t.refCleanup),
      l
    );
  }
  function Uo(t, e) {
    t.flags &= 1206910978;
    var l = t.alternate;
    return (
      l === null
        ? ((t.childLanes = 0),
          (t.lanes = e),
          (t.child = null),
          (t.subtreeFlags = 0),
          (t.memoizedProps = null),
          (t.memoizedState = null),
          (t.updateQueue = null),
          (t.dependencies = null),
          (t.stateNode = null))
        : ((t.childLanes = l.childLanes),
          (t.lanes = l.lanes),
          (t.child = l.child),
          (t.subtreeFlags = 0),
          (t.deletions = null),
          (t.memoizedProps = l.memoizedProps),
          (t.memoizedState = l.memoizedState),
          (t.updateQueue = l.updateQueue),
          (t.type = l.type),
          (e = l.dependencies),
          (t.dependencies =
            e === null
              ? null
              : { lanes: e.lanes, firstContext: e.firstContext })),
      t
    );
  }
  function wi(t, e, l, a, n, u) {
    var c = 0;
    if (((a = t), typeof a == "function")) Ss(a) && (c = 1);
    else if (typeof a == "string")
      c = I1(t, l, ge.current)
        ? 26
        : t === "html" || t === "head" || t === "body"
          ? 27
          : 5;
    else
      t: switch (a) {
        case Ut:
          return (
            (t = ke(31, l, e, n)),
            (t.elementType = Ut),
            (t.lanes = u),
            t
          );
        case Y:
          return Ka(l.children, n, u, e);
        case F:
          ((c = 8), (n |= 24));
          break;
        case W:
          return (
            (t = ke(12, l, e, n | 2)),
            (t.elementType = W),
            (t.lanes = u),
            t
          );
        case y:
          return ((t = ke(13, l, e, n)), (t.elementType = y), (t.lanes = u), t);
        case q:
          return ((t = ke(19, l, e, n)), (t.elementType = q), (t.lanes = u), t);
        case at:
        case g:
          return (
            (t = n | 32),
            (t = ke(30, l, e, t)),
            (t.elementType = g),
            (t.lanes = u),
            (t.stateNode = {
              autoName: null,
              paired: null,
              clones: null,
              ref: null,
            }),
            t
          );
        default:
          if (typeof a == "object" && a !== null)
            switch (a.$$typeof) {
              case st:
                c = 10;
                break t;
              case xt:
                c = 9;
                break t;
              case J:
                c = 11;
                break t;
              case ot:
                c = 14;
                break t;
              case nt:
                ((c = 16), (a = null));
                break t;
            }
          ((c = 29),
            (l = Error(o(130, t === null ? "null" : typeof t, ""))),
            (a = null));
      }
    return (
      (e = ke(c, l, e, n)),
      (e.elementType = t),
      (e.type = a),
      (e.lanes = u),
      e
    );
  }
  function Ka(t, e, l, a) {
    return ((t = ke(7, t, a, e)), (t.lanes = l), t);
  }
  function js(t, e, l) {
    return ((t = ke(6, t, null, e)), (t.lanes = l), t);
  }
  function Ho(t) {
    var e = ke(18, null, null, 0);
    return ((e.stateNode = t), e);
  }
  function Ts(t, e, l) {
    return (
      (e = ke(4, t.children !== null ? t.children : [], t.key, e)),
      (e.lanes = l),
      (e.stateNode = {
        containerInfo: t.containerInfo,
        pendingChildren: null,
        implementation: t.implementation,
      }),
      e
    );
  }
  var qo = new WeakMap();
  function al(t, e) {
    if (typeof t == "object" && t !== null) {
      var l = qo.get(t);
      return l !== void 0
        ? l
        : ((e = { value: t, source: e, stack: di(e) }), qo.set(t, e), e);
    }
    return { value: t, source: e, stack: di(e) };
  }
  var Cn = [],
    On = 0,
    Di = null,
    Cu = 0,
    nl = [],
    ul = 0,
    ra = null,
    Ol = 1,
    _l = "";
  function $l(t, e) {
    ((Cn[On++] = Cu), (Cn[On++] = Di), (Di = t), (Cu = e));
  }
  function Yo(t, e, l) {
    ((nl[ul++] = Ol), (nl[ul++] = _l), (nl[ul++] = ra), (ra = t));
    var a = Ol;
    t = _l;
    var n = 32 - Ft(a) - 1;
    ((a &= ~(1 << n)), (l += 1));
    var u = 32 - Ft(e) + n;
    if (30 < u) {
      var c = n - (n % 5);
      ((u = (a & ((1 << c) - 1)).toString(32)),
        (a >>= c),
        (n -= c),
        (Ol = (1 << (32 - Ft(e) + n)) | (l << n) | a),
        (_l = u + t));
    } else ((Ol = (1 << u) | (l << n) | a), (_l = t));
  }
  function Ri(t) {
    t.return !== null && ($l(t, 1), Yo(t, 1, 0));
  }
  function Ns(t) {
    for (; t === Di;)
      ((Di = Cn[--On]), (Cn[On] = null), (Cu = Cn[--On]), (Cn[On] = null));
    for (; t === ra;)
      ((ra = nl[--ul]),
        (nl[ul] = null),
        (_l = nl[--ul]),
        (nl[ul] = null),
        (Ol = nl[--ul]),
        (nl[ul] = null));
  }
  function ko(t, e) {
    ((nl[ul++] = Ol),
      (nl[ul++] = _l),
      (nl[ul++] = ra),
      (Ol = e.id),
      (_l = e.overflow),
      (ra = t));
  }
  var ve = null,
    It = null,
    zt = !1,
    oa = null,
    il = !1,
    Es = Error(o(519));
  function da(t) {
    var e = Error(
      o(
        418,
        1 < arguments.length && arguments[1] !== void 0 && arguments[1]
          ? "text"
          : "HTML",
        "",
      ),
    );
    throw (Ou(al(e, t)), Es);
  }
  function Bo(t) {
    var e = t.stateNode,
      l = t.type,
      a = t.memoizedProps;
    switch (((e[me] = t), (e[je] = a), l)) {
      case "dialog":
        (_t("cancel", e), _t("close", e));
        break;
      case "iframe":
      case "object":
      case "embed":
        _t("load", e);
        break;
      case "video":
      case "audio":
        for (l = 0; l < Fu.length; l++) _t(Fu[l], e);
        break;
      case "source":
        _t("error", e);
        break;
      case "img":
      case "image":
      case "link":
        (_t("error", e), _t("load", e));
        break;
      case "details":
        _t("toggle", e);
        break;
      case "input":
        (_t("invalid", e),
          Fr(
            e,
            a.value,
            a.defaultValue,
            a.checked,
            a.defaultChecked,
            a.type,
            a.name,
            !0,
          ));
        break;
      case "select":
        _t("invalid", e);
        break;
      case "textarea":
        (_t("invalid", e), Pr(e, a.value, a.defaultValue, a.children));
    }
    ((l = a.children),
      (typeof l != "string" && typeof l != "number" && typeof l != "bigint") ||
      e.textContent === "" + l ||
      a.suppressHydrationWarning === !0 ||
      cm(e.textContent, l)
        ? (a.popover != null && (_t("beforetoggle", e), _t("toggle", e)),
          a.onScroll != null && _t("scroll", e),
          a.onScrollEnd != null && _t("scrollend", e),
          a.onClick != null && (e.onclick = Cl),
          (e = !0))
        : (e = !1),
      e || da(t, !0));
  }
  function Ui(t) {
    for (ve = t.return; ve;)
      switch (ve.tag) {
        case 5:
        case 31:
        case 13:
          il = !1;
          return;
        case 27:
        case 3:
          il = !0;
          return;
        default:
          ve = ve.return;
      }
  }
  function _n(t) {
    if (t !== ve) return !1;
    if (!zt) return (Ui(t), (zt = !0), !1);
    var e = t.tag,
      l;
    if (
      ((l = e !== 3 && e !== 27) &&
        ((l = e === 5) &&
          ((l = t.type),
          (l =
            !(l !== "form" && l !== "button") || lr(t.type, t.memoizedProps))),
        (l = !l)),
      l && It && da(t),
      Ui(t),
      e === 13)
    ) {
      if (((t = t.memoizedState), (t = t !== null ? t.dehydrated : null), !t))
        throw Error(o(317));
      It = zm(t);
    } else if (e === 31) {
      if (((t = t.memoizedState), (t = t !== null ? t.dehydrated : null), !t))
        throw Error(o(317));
      It = zm(t);
    } else
      e === 27
        ? ((e = It), Ca(t.type) ? ((t = or), (or = null), (It = t)) : (It = e))
        : (It = ve ? sl(t.stateNode.nextSibling) : null);
    return !0;
  }
  function Ja() {
    ((It = ve = null), (zt = !1));
  }
  function zs() {
    var t = oa;
    return (
      t !== null &&
        (Xe === null ? (Xe = t) : Xe.push.apply(Xe, t), (oa = null)),
      t
    );
  }
  function Ou(t) {
    oa === null ? (oa = [t]) : oa.push(t);
  }
  var Ms = ne(null),
    $a = null,
    Wl = null;
  function ha(t, e, l) {
    (Bt(Ms, e._currentValue), (e._currentValue = l));
  }
  function Fl(t) {
    ((t._currentValue = Ms.current), qt(Ms));
  }
  function Hi(t, e, l) {
    for (; t !== null;) {
      var a = t.alternate;
      if (
        ((t.childLanes & e) !== e
          ? ((t.childLanes |= e), a !== null && (a.childLanes |= e))
          : a !== null && (a.childLanes & e) !== e && (a.childLanes |= e),
        t === l)
      )
        break;
      t = t.return;
    }
  }
  function Cs(t, e, l, a) {
    var n = t.child;
    for (n !== null && (n.return = t); n !== null;) {
      var u = n.dependencies;
      if (u !== null) {
        var c = n.child;
        u = u.firstContext;
        t: for (; u !== null;) {
          var f = u;
          u = n;
          for (var h = 0; h < e.length; h++)
            if (f.context === e[h]) {
              ((u.lanes |= l),
                (f = u.alternate),
                f !== null && (f.lanes |= l),
                Hi(u.return, l, t),
                a || (c = null));
              break t;
            }
          u = f.next;
        }
      } else if (n.tag === 18) {
        if (((c = n.return), c === null)) throw Error(o(341));
        ((c.lanes |= l),
          (u = c.alternate),
          u !== null && (u.lanes |= l),
          Hi(c, l, t),
          (c = null));
      } else
        n.tag === 13 &&
        n.memoizedState !== null &&
        n.memoizedState.dehydrated === null
          ? ((n.lanes |= l),
            (c = n.alternate),
            c !== null && (c.lanes |= l),
            Hi(n.return, l, t),
            (c = n.child),
            (c = c !== null ? c.sibling : null))
          : (c = n.child);
      if (c !== null) c.return = n;
      else
        for (c = n; c !== null;) {
          if (c === t) {
            c = null;
            break;
          }
          if (((n = c.sibling), n !== null)) {
            ((n.return = c.return), (c = n));
            break;
          }
          c = c.return;
        }
      n = c;
    }
  }
  function Wa(t, e, l, a) {
    t = null;
    for (var n = e, u = !1; n !== null;) {
      if (!u) {
        if ((n.flags & 524288) !== 0) u = !0;
        else if ((n.flags & 262144) !== 0) break;
      }
      if (n.tag === 10) {
        var c = n.alternate;
        if (c === null) throw Error(o(387));
        if (((c = c.memoizedProps), c !== null)) {
          var f = n.type;
          Qe(n.pendingProps.value, c.value) ||
            (t !== null ? t.push(f) : (t = [f]));
        }
      } else if (n === kl.current) {
        if (((c = n.alternate), c === null)) throw Error(o(387));
        c.memoizedState.memoizedState !== n.memoizedState.memoizedState &&
          (t !== null ? t.push(eu) : (t = [eu]));
      }
      n = n.return;
    }
    return (t !== null && Cs(e, t, l, a), (e.flags |= 262144), t !== null);
  }
  function qi(t) {
    for (t = t.firstContext; t !== null;) {
      if (!Qe(t.context._currentValue, t.memoizedValue)) return !0;
      t = t.next;
    }
    return !1;
  }
  function Fa(t) {
    (($a = t),
      (Wl = null),
      (t = t.dependencies),
      t !== null && (t.firstContext = null));
  }
  function Te(t) {
    return Go($a, t);
  }
  function Yi(t, e) {
    return ($a === null && Fa(t), Go(t, e));
  }
  function Go(t, e) {
    var l = e._currentValue;
    if (((e = { context: e, memoizedValue: l, next: null }), Wl === null)) {
      if (t === null) throw Error(o(308));
      ((Wl = e),
        (t.dependencies = { lanes: 0, firstContext: e }),
        (t.flags |= 524288));
    } else Wl = Wl.next = e;
    return l;
  }
  var Ey =
      typeof AbortController < "u"
        ? AbortController
        : function () {
            var t = [],
              e = (this.signal = {
                aborted: !1,
                addEventListener: function (l, a) {
                  t.push(a);
                },
              });
            this.abort = function () {
              ((e.aborted = !0),
                t.forEach(function (l) {
                  return l();
                }));
            };
          },
    zy = s.unstable_scheduleCallback,
    My = s.unstable_NormalPriority,
    fe = {
      $$typeof: st,
      Consumer: null,
      Provider: null,
      _currentValue: null,
      _currentValue2: null,
      _threadCount: 0,
    };
  function Os() {
    return { controller: new Ey(), data: new Map(), refCount: 0 };
  }
  function _u(t) {
    (t.refCount--,
      t.refCount === 0 &&
        zy(My, function () {
          t.controller.abort();
        }));
  }
  function Xo(t, e) {
    if ((t.pendingLanes & 4194048) !== 0) {
      var l = t.transitionTypes;
      for (
        l === null && (l = t.transitionTypes = []), t = 0;
        t < e.length;
        t++
      ) {
        var a = e[t];
        l.indexOf(a) === -1 && l.push(a);
      }
    }
  }
  var Au = null;
  function Cy(t) {
    var e = t.transitionTypes;
    return ((t.transitionTypes = null), e);
  }
  var wu = null,
    _s = 0,
    Ia = 0,
    An = null;
  function Oy(t, e) {
    if (wu === null) {
      var l = (wu = []);
      ((_s = 0),
        (Ia = Kf()),
        (An = {
          status: "pending",
          value: void 0,
          then: function (a) {
            l.push(a);
          },
        }));
    }
    return (_s++, e.then(Lo, Lo), e);
  }
  function Lo() {
    if (--_s === 0 && ((Au = null), wu !== null)) {
      An !== null && (An.status = "fulfilled");
      var t = wu;
      ((wu = null), (Ia = 0), (An = null));
      for (var e = 0; e < t.length; e++) (0, t[e])();
    }
  }
  function _y(t, e) {
    var l = [],
      a = {
        status: "pending",
        value: null,
        reason: null,
        then: function (n) {
          l.push(n);
        },
      };
    return (
      t.then(
        function () {
          ((a.status = "fulfilled"), (a.value = e));
          for (var n = 0; n < l.length; n++) (0, l[n])(e);
        },
        function (n) {
          for (a.status = "rejected", a.reason = n, n = 0; n < l.length; n++)
            (0, l[n])(void 0);
        },
      ),
      a
    );
  }
  var Vo = dt.S;
  dt.S = function (t, e) {
    if (
      ((Hh = De()),
      typeof e == "object" &&
        e !== null &&
        typeof e.then == "function" &&
        Oy(t, e),
      Au !== null)
    )
      for (var l = $n; l !== null;) (Xo(l, Au), (l = l.next));
    if (((l = t.types), l !== null)) {
      for (var a = $n; a !== null;) (Xo(a, l), (a = a.next));
      if (Ia !== 0) {
        ((a = Au), a === null && (a = Au = []));
        for (var n = 0; n < l.length; n++) {
          var u = l[n];
          a.indexOf(u) === -1 && a.push(u);
        }
      }
    }
    Vo !== null && Vo(t, e);
  };
  var Pa = ne(null);
  function As() {
    var t = Pa.current;
    return t !== null ? t : $t.pooledCache;
  }
  function ki(t, e) {
    e === null ? Bt(Pa, Pa.current) : Bt(Pa, e.pool);
  }
  function Qo() {
    var t = As();
    return t === null ? null : { parent: fe._currentValue, pool: t };
  }
  var wn = Error(o(460)),
    ws = Error(o(474)),
    Bi = Error(o(542)),
    Gi = { then: function () {} };
  function Zo(t) {
    return ((t = t.status), t === "fulfilled" || t === "rejected");
  }
  function Ko(t, e, l) {
    switch (
      ((l = t[l]),
      l === void 0 ? t.push(e) : l !== e && (e.then(Cl, Cl), (e = l)),
      e.status)
    ) {
      case "fulfilled":
        return e.value;
      case "rejected":
        throw (
          (t = e.reason),
          $o(t),
          t === void 0 && !("reason" in e) ? Error(o(600)) : t
        );
      default:
        if (typeof e.status == "string") e.then(Cl, Cl);
        else {
          if (((t = $t), t !== null && 100 < t.shellSuspendCounter))
            throw Error(o(482));
          ((t = e),
            (t.status = "pending"),
            t.then(
              function (a) {
                if (e.status === "pending") {
                  var n = e;
                  ((n.status = "fulfilled"), (n.value = a));
                }
              },
              function (a) {
                if (e.status === "pending") {
                  var n = e;
                  ((n.status = "rejected"), (n.reason = a));
                }
              },
            ));
        }
        switch (e.status) {
          case "fulfilled":
            return e.value;
          case "rejected":
            throw ((t = e.reason), $o(t), t);
        }
        throw ((en = e), wn);
    }
  }
  function tn(t) {
    try {
      var e = t._init;
      return e(t._payload);
    } catch (l) {
      throw l !== null && typeof l == "object" && typeof l.then == "function"
        ? ((en = l), wn)
        : l;
    }
  }
  var en = null;
  function Jo() {
    if (en === null) throw Error(o(459));
    var t = en;
    return ((en = null), t);
  }
  function $o(t) {
    if (t === wn || t === Bi) throw Error(o(483));
  }
  var Dn = null,
    Du = 0;
  function Xi(t) {
    var e = Du;
    return ((Du += 1), Dn === null && (Dn = []), Ko(Dn, t, e));
  }
  function ma(t, e) {
    ((e = e.props.ref), (t.ref = e !== void 0 ? e : null));
  }
  function Li(t, e) {
    throw e.$$typeof === L
      ? Error(o(525))
      : ((t = Object.prototype.toString.call(e)),
        Error(
          o(
            31,
            t === "[object Object]"
              ? "object with keys {" + Object.keys(e).join(", ") + "}"
              : t,
          ),
        ));
  }
  function Wo(t) {
    function e(j, v) {
      if (t) {
        var M = j.deletions;
        M === null ? ((j.deletions = [v]), (j.flags |= 16)) : M.push(v);
      }
    }
    function l(j, v) {
      if (!t) return null;
      for (; v !== null;) (e(j, v), (v = v.sibling));
      return null;
    }
    function a(j) {
      for (var v = new Map(); j !== null;)
        (j.key === null ? v.set(j.index, j) : v.set(j.key, j), (j = j.sibling));
      return v;
    }
    function n(j, v) {
      return ((j = Jl(j, v)), (j.index = 0), (j.sibling = null), j);
    }
    function u(j, v, M) {
      return (
        (j.index = M),
        t
          ? ((M = j.alternate),
            M !== null
              ? ((M = M.index), M < v ? ((j.flags |= 2), v) : M)
              : ((j.flags |= 134217730), v))
          : ((j.flags |= 1048576), v)
      );
    }
    function c(j) {
      return (t && j.alternate === null && (j.flags |= 134217730), j);
    }
    function f(j, v, M, k) {
      return v === null || v.tag !== 6
        ? ((v = js(M, j.mode, k)), (v.return = j), v)
        : ((v = n(v, M)), (v.return = j), v);
    }
    function h(j, v, M, k) {
      var it = M.type;
      return it === Y
        ? ((j = _(j, v, M.props.children, k, M.key)), ma(j, M), j)
        : v !== null &&
            (v.elementType === it ||
              (typeof it == "object" &&
                it !== null &&
                it.$$typeof === nt &&
                tn(it) === v.type))
          ? ((v = n(v, M.props)), ma(v, M), (v.return = j), v)
          : ((v = wi(M.type, M.key, M.props, null, j.mode, k)),
            ma(v, M),
            (v.return = j),
            v);
    }
    function T(j, v, M, k) {
      return v === null ||
        v.tag !== 4 ||
        v.stateNode.containerInfo !== M.containerInfo ||
        v.stateNode.implementation !== M.implementation
        ? ((v = Ts(M, j.mode, k)), (v.return = j), v)
        : ((v = n(v, M.children || [])), (v.return = j), v);
    }
    function _(j, v, M, k, it) {
      return v === null || v.tag !== 7
        ? ((v = Ka(M, j.mode, k, it)), (v.return = j), v)
        : ((v = n(v, M)), (v.return = j), v);
    }
    function X(j, v, M) {
      if (
        (typeof v == "string" && v !== "") ||
        typeof v == "number" ||
        typeof v == "bigint"
      )
        return ((v = js("" + v, j.mode, M)), (v.return = j), v);
      if (typeof v == "object" && v !== null) {
        switch (v.$$typeof) {
          case B:
            return (
              (M = wi(v.type, v.key, v.props, null, j.mode, M)),
              ma(M, v),
              (M.return = j),
              M
            );
          case K:
            return ((v = Ts(v, j.mode, M)), (v.return = j), v);
          case nt:
            return ((v = tn(v)), X(j, v, M));
        }
        if (Rt(v) || ht(v))
          return ((v = Ka(v, j.mode, M, null)), (v.return = j), v);
        if (typeof v.then == "function") return X(j, Xi(v), M);
        if (v.$$typeof === st) return X(j, Yi(j, v), M);
        Li(j, v);
      }
      return null;
    }
    function S(j, v, M, k) {
      var it = v !== null ? v.key : null;
      if (
        (typeof M == "string" && M !== "") ||
        typeof M == "number" ||
        typeof M == "bigint"
      )
        return it !== null ? null : f(j, v, "" + M, k);
      if (typeof M == "object" && M !== null) {
        switch (M.$$typeof) {
          case B:
            return M.key === it ? h(j, v, M, k) : null;
          case K:
            return M.key === it ? T(j, v, M, k) : null;
          case nt:
            return ((M = tn(M)), S(j, v, M, k));
        }
        if (Rt(M) || ht(M)) return it !== null ? null : _(j, v, M, k, null);
        if (typeof M.then == "function") return S(j, v, Xi(M), k);
        if (M.$$typeof === st) return S(j, v, Yi(j, M), k);
        Li(j, M);
      }
      return null;
    }
    function O(j, v, M, k, it) {
      if (
        (typeof k == "string" && k !== "") ||
        typeof k == "number" ||
        typeof k == "bigint"
      )
        return ((j = j.get(M) || null), f(v, j, "" + k, it));
      if (typeof k == "object" && k !== null) {
        switch (k.$$typeof) {
          case B:
            return (
              (j = j.get(k.key === null ? M : k.key) || null),
              h(v, j, k, it)
            );
          case K:
            return (
              (j = j.get(k.key === null ? M : k.key) || null),
              T(v, j, k, it)
            );
          case nt:
            return ((k = tn(k)), O(j, v, M, k, it));
        }
        if (Rt(k) || ht(k))
          return ((j = j.get(M) || null), _(v, j, k, it, null));
        if (typeof k.then == "function") return O(j, v, M, Xi(k), it);
        if (k.$$typeof === st) return O(j, v, M, Yi(v, k), it);
        Li(v, k);
      }
      return null;
    }
    function lt(j, v, M, k) {
      for (
        var it = null, wt = null, yt = v, bt = (v = 0), de = null;
        yt !== null && bt < M.length;
        bt++
      ) {
        yt.index > bt ? ((de = yt), (yt = null)) : (de = yt.sibling);
        var Yt = S(j, yt, M[bt], k);
        if (Yt === null) {
          yt === null && (yt = de);
          break;
        }
        (t && yt && Yt.alternate === null && e(j, yt),
          (v = u(Yt, v, bt)),
          wt === null ? (it = Yt) : (wt.sibling = Yt),
          (wt = Yt),
          (yt = de));
      }
      if (bt === M.length) return (l(j, yt), zt && $l(j, bt), it);
      if (yt === null) {
        for (; bt < M.length; bt++)
          ((yt = X(j, M[bt], k)),
            yt !== null &&
              ((v = u(yt, v, bt)),
              wt === null ? (it = yt) : (wt.sibling = yt),
              (wt = yt)));
        return (zt && $l(j, bt), it);
      }
      for (yt = a(yt); bt < M.length; bt++)
        ((de = O(yt, j, bt, M[bt], k)),
          de !== null &&
            (t &&
              ((Yt = de.alternate),
              Yt !== null && yt.delete(Yt.key === null ? bt : Yt.key)),
            (v = u(de, v, bt)),
            wt === null ? (it = de) : (wt.sibling = de),
            (wt = de)));
      return (
        t &&
          yt.forEach(function (Da) {
            return e(j, Da);
          }),
        zt && $l(j, bt),
        it
      );
    }
    function rt(j, v, M, k) {
      if (M == null) throw Error(o(151));
      for (
        var it = null,
          wt = null,
          yt = v,
          bt = (v = 0),
          de = null,
          Yt = M.next();
        yt !== null && !Yt.done;
        bt++, Yt = M.next()
      ) {
        yt.index > bt ? ((de = yt), (yt = null)) : (de = yt.sibling);
        var Da = S(j, yt, Yt.value, k);
        if (Da === null) {
          yt === null && (yt = de);
          break;
        }
        (t && yt && Da.alternate === null && e(j, yt),
          (v = u(Da, v, bt)),
          wt === null ? (it = Da) : (wt.sibling = Da),
          (wt = Da),
          (yt = de));
      }
      if (Yt.done) return (l(j, yt), zt && $l(j, bt), it);
      if (yt === null) {
        for (; !Yt.done; bt++, Yt = M.next())
          ((Yt = X(j, Yt.value, k)),
            Yt !== null &&
              ((v = u(Yt, v, bt)),
              wt === null ? (it = Yt) : (wt.sibling = Yt),
              (wt = Yt)));
        return (zt && $l(j, bt), it);
      }
      for (yt = a(yt); !Yt.done; bt++, Yt = M.next())
        ((Yt = O(yt, j, bt, Yt.value, k)),
          Yt !== null &&
            (t &&
              ((de = Yt.alternate),
              de !== null && yt.delete(de.key === null ? bt : de.key)),
            (v = u(Yt, v, bt)),
            wt === null ? (it = Yt) : (wt.sibling = Yt),
            (wt = Yt)));
      return (
        t &&
          yt.forEach(function (rg) {
            return e(j, rg);
          }),
        zt && $l(j, bt),
        it
      );
    }
    function Et(j, v, M, k) {
      if (
        (typeof M == "object" &&
          M !== null &&
          M.type === Y &&
          M.key === null &&
          M.props.ref === void 0 &&
          (M = M.props.children),
        typeof M == "object" && M !== null)
      ) {
        switch (M.$$typeof) {
          case B:
            t: {
              for (var it = M.key; v !== null;) {
                if (v.key === it) {
                  if (((it = M.type), it === Y)) {
                    if (v.tag === 7) {
                      (l(j, v.sibling),
                        (k = n(v, M.props.children)),
                        ma(k, M),
                        (k.return = j),
                        (j = k));
                      break t;
                    }
                  } else if (
                    v.elementType === it ||
                    (typeof it == "object" &&
                      it !== null &&
                      it.$$typeof === nt &&
                      tn(it) === v.type)
                  ) {
                    (l(j, v.sibling),
                      (k = n(v, M.props)),
                      ma(k, M),
                      (k.return = j),
                      (j = k));
                    break t;
                  }
                  l(j, v);
                  break;
                } else e(j, v);
                v = v.sibling;
              }
              M.type === Y
                ? ((k = Ka(M.props.children, j.mode, k, M.key)),
                  ma(k, M),
                  (k.return = j),
                  (j = k))
                : ((k = wi(M.type, M.key, M.props, null, j.mode, k)),
                  ma(k, M),
                  (k.return = j),
                  (j = k));
            }
            return c(j);
          case K:
            t: {
              for (it = M.key; v !== null;) {
                if (v.key === it)
                  if (
                    v.tag === 4 &&
                    v.stateNode.containerInfo === M.containerInfo &&
                    v.stateNode.implementation === M.implementation
                  ) {
                    (l(j, v.sibling),
                      (k = n(v, M.children || [])),
                      (k.return = j),
                      (j = k));
                    break t;
                  } else {
                    l(j, v);
                    break;
                  }
                else e(j, v);
                v = v.sibling;
              }
              ((k = Ts(M, j.mode, k)), (k.return = j), (j = k));
            }
            return c(j);
          case nt:
            return ((M = tn(M)), Et(j, v, M, k));
        }
        if (Rt(M)) return lt(j, v, M, k);
        if (ht(M)) {
          if (((it = ht(M)), typeof it != "function")) throw Error(o(150));
          return ((M = it.call(M)), rt(j, v, M, k));
        }
        if (typeof M.then == "function") return Et(j, v, Xi(M), k);
        if (M.$$typeof === st) return Et(j, v, Yi(j, M), k);
        Li(j, M);
      }
      return (typeof M == "string" && M !== "") ||
        typeof M == "number" ||
        typeof M == "bigint"
        ? ((M = "" + M),
          v !== null && v.tag === 6
            ? (l(j, v.sibling), (k = n(v, M)), (k.return = j), (j = k))
            : (l(j, v), (k = js(M, j.mode, k)), (k.return = j), (j = k)),
          c(j))
        : l(j, v);
    }
    return function (j, v, M, k) {
      try {
        Du = 0;
        var it = Et(j, v, M, k);
        return ((Dn = null), it);
      } catch (yt) {
        if (yt === wn || yt === Bi) throw yt;
        var wt = ke(29, yt, null, j.mode);
        return ((wt.lanes = k), (wt.return = j), wt);
      }
    };
  }
  var ln = Wo(!0),
    Fo = Wo(!1),
    ya = !1;
  function Ds(t) {
    t.updateQueue = {
      baseState: t.memoizedState,
      firstBaseUpdate: null,
      lastBaseUpdate: null,
      shared: { pending: null, lanes: 0, hiddenCallbacks: null },
      callbacks: null,
    };
  }
  function Rs(t, e) {
    ((t = t.updateQueue),
      e.updateQueue === t &&
        (e.updateQueue = {
          baseState: t.baseState,
          firstBaseUpdate: t.firstBaseUpdate,
          lastBaseUpdate: t.lastBaseUpdate,
          shared: t.shared,
          callbacks: null,
        }));
  }
  function ga(t) {
    return { lane: t, tag: 0, payload: null, callback: null, next: null };
  }
  function va(t, e, l) {
    var a = t.updateQueue;
    if (a === null) return null;
    if (((a = a.shared), (Gt & 2) !== 0)) {
      var n = a.pending;
      return (
        n === null ? (e.next = e) : ((e.next = n.next), (n.next = e)),
        (a.pending = e),
        (e = Ai(t)),
        Ro(t, null, l),
        e
      );
    }
    return (_i(t, a, e, l), Ai(t));
  }
  function Ru(t, e, l) {
    if (
      ((e = e.updateQueue), e !== null && ((e = e.shared), (l & 4194048) !== 0))
    ) {
      var a = e.lanes;
      ((a &= t.pendingLanes), (l |= a), (e.lanes = l), gu(t, l));
    }
  }
  function Us(t, e) {
    var l = t.updateQueue,
      a = t.alternate;
    if (a !== null && ((a = a.updateQueue), l === a)) {
      var n = null,
        u = null;
      if (((l = l.firstBaseUpdate), l !== null)) {
        do {
          var c = {
            lane: l.lane,
            tag: l.tag,
            payload: l.payload,
            callback: null,
            next: null,
          };
          (u === null ? (n = u = c) : (u = u.next = c), (l = l.next));
        } while (l !== null);
        u === null ? (n = u = e) : (u = u.next = e);
      } else n = u = e;
      ((l = {
        baseState: a.baseState,
        firstBaseUpdate: n,
        lastBaseUpdate: u,
        shared: a.shared,
        callbacks: a.callbacks,
      }),
        (t.updateQueue = l));
      return;
    }
    ((t = l.lastBaseUpdate),
      t === null ? (l.firstBaseUpdate = e) : (t.next = e),
      (l.lastBaseUpdate = e));
  }
  var Hs = !1;
  function Uu() {
    if (Hs) {
      var t = An;
      if (t !== null) throw t;
    }
  }
  function Hu(t, e, l, a) {
    Hs = !1;
    var n = t.updateQueue;
    ya = !1;
    var u = n.firstBaseUpdate,
      c = n.lastBaseUpdate,
      f = n.shared.pending;
    if (f !== null) {
      n.shared.pending = null;
      var h = f,
        T = h.next;
      ((h.next = null), c === null ? (u = T) : (c.next = T), (c = h));
      var _ = t.alternate;
      _ !== null &&
        ((_ = _.updateQueue),
        (f = _.lastBaseUpdate),
        f !== c &&
          (f === null ? (_.firstBaseUpdate = T) : (f.next = T),
          (_.lastBaseUpdate = h)));
    }
    if (u !== null) {
      var X = n.baseState;
      ((c = 0), (_ = T = h = null), (f = u));
      do {
        var S = f.lane & -536870913,
          O = S !== f.lane;
        if (O ? (At & S) === S : (a & S) === S) {
          (S !== 0 && S === Ia && (Hs = !0),
            _ !== null &&
              (_ = _.next =
                {
                  lane: 0,
                  tag: f.tag,
                  payload: f.payload,
                  callback: null,
                  next: null,
                }));
          t: {
            var lt = t,
              rt = f;
            S = e;
            var Et = l;
            switch (rt.tag) {
              case 1:
                if (((lt = rt.payload), typeof lt == "function")) {
                  X = lt.call(Et, X, S);
                  break t;
                }
                X = lt;
                break t;
              case 3:
                lt.flags = (lt.flags & -65537) | 128;
              case 0:
                if (
                  ((lt = rt.payload),
                  (S = typeof lt == "function" ? lt.call(Et, X, S) : lt),
                  S == null)
                )
                  break t;
                X = w({}, X, S);
                break t;
              case 2:
                ya = !0;
            }
          }
          ((S = f.callback),
            S !== null &&
              ((t.flags |= 64),
              O && (t.flags |= 8192),
              (O = n.callbacks),
              O === null ? (n.callbacks = [S]) : O.push(S)));
        } else
          ((O = {
            lane: S,
            tag: f.tag,
            payload: f.payload,
            callback: f.callback,
            next: null,
          }),
            _ === null ? ((T = _ = O), (h = X)) : (_ = _.next = O),
            (c |= S));
        if (((f = f.next), f === null)) {
          if (((f = n.shared.pending), f === null)) break;
          ((O = f),
            (f = O.next),
            (O.next = null),
            (n.lastBaseUpdate = O),
            (n.shared.pending = null));
        }
      } while (!0);
      (_ === null && (h = X),
        (n.baseState = h),
        (n.firstBaseUpdate = T),
        (n.lastBaseUpdate = _),
        u === null && (n.shared.lanes = 0),
        (Na |= c),
        (t.lanes = c),
        (t.memoizedState = X));
    }
  }
  function Io(t, e) {
    if (typeof t != "function") throw Error(o(191, t));
    t.call(e);
  }
  function Po(t, e) {
    var l = t.callbacks;
    if (l !== null)
      for (t.callbacks = null, t = 0; t < l.length; t++) Io(l[t], e);
  }
  var pa = ne(null),
    Vi = ne(0);
  function td(t, e) {
    ((t = la), Bt(Vi, t), Bt(pa, e), (la = t | e.baseLanes));
  }
  function qs() {
    (Bt(Vi, la), Bt(pa, pa.current));
  }
  function Ys() {
    ((la = Vi.current), qt(pa), qt(Vi));
  }
  var Ne = ne(null),
    _e = null;
  function ba(t) {
    var e = t.alternate;
    (Bt(Ee, Ee.current & 1),
      Bt(Ne, t),
      _e === null &&
        (e === null || pa.current !== null || e.memoizedState !== null) &&
        (_e = t));
  }
  function ks(t) {
    (Bt(Ee, Ee.current), Bt(Ne, t), _e === null && (_e = t));
  }
  function ed(t) {
    t.tag === 22
      ? (Bt(Ee, Ee.current), Bt(Ne, t), _e === null && (_e = t))
      : xa();
  }
  function xa() {
    (Bt(Ee, Ee.current), Bt(Ne, Ne.current));
  }
  function Ze(t) {
    (qt(Ne), _e === t && (_e = null), qt(Ee));
  }
  var Ee = ne(0);
  function qu(t, e) {
    (Bt(Ne, Ne.current), Bt(Ee, e));
  }
  function Bs(t) {
    (qt(Ee), qt(Ne), _e === t && (_e = null));
  }
  function Qi(t) {
    for (var e = t; e !== null;) {
      if (e.tag === 13) {
        var l = e.memoizedState;
        if (l !== null && ((l = l.dehydrated), l === null || fr(l) || rr(l)))
          return e;
      } else if (
        e.tag === 19 &&
        e.memoizedProps.revealOrder !== "independent"
      ) {
        if ((e.flags & 128) !== 0) return e;
      } else if (e.child !== null) {
        ((e.child.return = e), (e = e.child));
        continue;
      }
      if (e === t) break;
      for (; e.sibling === null;) {
        if (e.return === null || e.return === t) return null;
        e = e.return;
      }
      ((e.sibling.return = e.return), (e = e.sibling));
    }
    return null;
  }
  var Il = 0,
    Nt = null,
    Kt = null,
    re = null,
    Zi = !1,
    Rn = !1,
    an = !1,
    Ki = 0,
    Yu = 0,
    Un = null,
    Ay = 0;
  function ue() {
    throw Error(o(321));
  }
  function Gs(t, e) {
    if (e === null) return !1;
    for (var l = 0; l < e.length && l < t.length; l++)
      if (!Qe(t[l], e[l])) return !1;
    return !0;
  }
  function Xs(t, e, l, a, n, u) {
    return (
      (Il = u),
      (Nt = e),
      (e.memoizedState = null),
      (e.updateQueue = null),
      (e.lanes = 0),
      (dt.H = t === null || t.memoizedState === null ? Yd : kd),
      (an = !1),
      (u = l(a, n)),
      (an = !1),
      Rn && (u = ad(e, l, a, n)),
      ld(t),
      u
    );
  }
  function ld(t) {
    dt.H = tc;
    var e = Kt !== null && Kt.next !== null;
    if (((Il = 0), (re = Kt = Nt = null), (Zi = !1), (Yu = 0), (Un = null), e))
      throw Error(o(300));
    t === null ||
      oe ||
      ((t = t.dependencies), t !== null && qi(t) && (oe = !0));
  }
  function ad(t, e, l, a) {
    Nt = t;
    var n = 0;
    do {
      if ((Rn && (Un = null), (Yu = 0), (Rn = !1), 25 <= n))
        throw Error(o(301));
      if (((n += 1), (re = Kt = null), t.updateQueue != null)) {
        var u = t.updateQueue;
        ((u.lastEffect = null),
          (u.events = null),
          (u.stores = null),
          u.memoCache != null && (u.memoCache.index = 0));
      }
      ((dt.H = ky), (u = e(l, a)));
    } while (Rn);
    return u;
  }
  function wy() {
    var t = dt.H,
      e = t.useState()[0];
    return (
      (e = typeof e.then == "function" ? ku(e) : e),
      (t = t.useState()[0]),
      (Kt !== null ? Kt.memoizedState : null) !== t && (Nt.flags |= 1024),
      e
    );
  }
  function Ls() {
    var t = Ki !== 0;
    return ((Ki = 0), t);
  }
  function Vs(t, e, l) {
    ((e.updateQueue = t.updateQueue), (e.flags &= -2053), (t.lanes &= ~l));
  }
  function Qs(t) {
    if (Zi) {
      for (t = t.memoizedState; t !== null;) {
        var e = t.queue;
        (e !== null && (e.pending = null), (t = t.next));
      }
      Zi = !1;
    }
    ((Il = 0), (re = Kt = Nt = null), (Rn = !1), (Yu = Ki = 0), (Un = null));
  }
  function Ue() {
    var t = {
      memoizedState: null,
      baseState: null,
      baseQueue: null,
      queue: null,
      next: null,
    };
    return (re === null ? (Nt.memoizedState = re = t) : (re = re.next = t), re);
  }
  function se() {
    if (Kt === null) {
      var t = Nt.alternate;
      t = t !== null ? t.memoizedState : null;
    } else t = Kt.next;
    var e = re === null ? Nt.memoizedState : re.next;
    if (e !== null) ((re = e), (Kt = t));
    else {
      if (t === null)
        throw Nt.alternate === null ? Error(o(467)) : Error(o(310));
      ((Kt = t),
        (t = {
          memoizedState: Kt.memoizedState,
          baseState: Kt.baseState,
          baseQueue: Kt.baseQueue,
          queue: Kt.queue,
          next: null,
        }),
        re === null ? (Nt.memoizedState = re = t) : (re = re.next = t));
    }
    return re;
  }
  function Ji() {
    return { lastEffect: null, events: null, stores: null, memoCache: null };
  }
  function ku(t) {
    var e = Yu;
    return (
      (Yu += 1),
      Un === null && (Un = []),
      (t = Ko(Un, t, e)),
      (e = Nt),
      (re === null ? e.memoizedState : re.next) === null &&
        ((e = e.alternate),
        (dt.H = e === null || e.memoizedState === null ? Yd : kd)),
      t
    );
  }
  function $i(t) {
    if (t !== null && typeof t == "object") {
      if (typeof t.then == "function") return ku(t);
      if (t.$$typeof === G) return;
      if (t.$$typeof === st) return Te(t);
    }
    throw Error(o(438, String(t)));
  }
  function Zs(t) {
    var e = null,
      l = Nt.updateQueue;
    if ((l !== null && (e = l.memoCache), e == null)) {
      var a = Nt.alternate;
      a !== null &&
        ((a = a.updateQueue),
        a !== null &&
          ((a = a.memoCache),
          a != null &&
            (e = {
              data: a.data.map(function (n) {
                return n.slice();
              }),
              index: 0,
            })));
    }
    if (
      (e == null && (e = { data: [], index: 0 }),
      l === null && ((l = Ji()), (Nt.updateQueue = l)),
      (l.memoCache = e),
      (l = e.data[e.index]),
      l === void 0)
    )
      for (l = e.data[e.index] = Array(t), a = 0; a < t; a++) l[a] = gt;
    return (e.index++, l);
  }
  function Pl(t, e) {
    return typeof e == "function" ? e(t) : e;
  }
  function Wi(t) {
    var e = se();
    return Ks(e, Kt, t);
  }
  function Ks(t, e, l) {
    var a = t.queue;
    if (a === null) throw Error(o(311));
    a.lastRenderedReducer = l;
    var n = t.baseQueue,
      u = a.pending;
    if (u !== null) {
      if (n !== null) {
        var c = n.next;
        ((n.next = u.next), (u.next = c));
      }
      ((e.baseQueue = n = u), (a.pending = null));
    }
    if (((u = t.baseState), n === null)) t.memoizedState = u;
    else {
      e = n.next;
      var f = (c = null),
        h = null,
        T = e,
        _ = !1;
      do {
        var X = T.lane & -536870913;
        if (X !== T.lane ? (At & X) === X : (Il & X) === X) {
          var S = T.revertLane;
          if (S === 0)
            (h !== null &&
              (h = h.next =
                {
                  lane: 0,
                  revertLane: 0,
                  gesture: null,
                  action: T.action,
                  hasEagerState: T.hasEagerState,
                  eagerState: T.eagerState,
                  next: null,
                }),
              X === Ia && (_ = !0));
          else if ((Il & S) === S) {
            ((T = T.next), S === Ia && (_ = !0));
            continue;
          } else
            ((X = {
              lane: 0,
              revertLane: T.revertLane,
              gesture: null,
              action: T.action,
              hasEagerState: T.hasEagerState,
              eagerState: T.eagerState,
              next: null,
            }),
              h === null ? ((f = h = X), (c = u)) : (h = h.next = X),
              (Nt.lanes |= S),
              (Na |= S));
          ((X = T.action),
            an && l(u, X),
            (u = T.hasEagerState ? T.eagerState : l(u, X)));
        } else
          ((S = {
            lane: X,
            revertLane: T.revertLane,
            gesture: T.gesture,
            action: T.action,
            hasEagerState: T.hasEagerState,
            eagerState: T.eagerState,
            next: null,
          }),
            h === null ? ((f = h = S), (c = u)) : (h = h.next = S),
            (Nt.lanes |= X),
            (Na |= X));
        T = T.next;
      } while (T !== null && T !== e);
      if (
        (h === null ? (c = u) : (h.next = f),
        !Qe(u, t.memoizedState) && ((oe = !0), _ && ((l = An), l !== null)))
      )
        throw l;
      ((t.memoizedState = u),
        (t.baseState = c),
        (t.baseQueue = h),
        (a.lastRenderedState = u));
    }
    return (n === null && (a.lanes = 0), [t.memoizedState, a.dispatch]);
  }
  function Js(t) {
    var e = se(),
      l = e.queue;
    if (l === null) throw Error(o(311));
    l.lastRenderedReducer = t;
    var a = l.dispatch,
      n = l.pending,
      u = e.memoizedState;
    if (n !== null) {
      l.pending = null;
      var c = (n = n.next);
      do ((u = t(u, c.action)), (c = c.next));
      while (c !== n);
      (Qe(u, e.memoizedState) || (oe = !0),
        (e.memoizedState = u),
        e.baseQueue === null && (e.baseState = u),
        (l.lastRenderedState = u));
    }
    return [u, a];
  }
  function nd(t, e, l) {
    var a = Nt,
      n = se(),
      u = zt;
    if (u) {
      if (l === void 0) throw Error(o(407));
      l = l();
    } else l = e();
    var c = !Qe((Kt || n).memoizedState, l);
    if (
      (c && ((n.memoizedState = l), (oe = !0)),
      (n = n.queue),
      Fs(cd.bind(null, a, n, t), [t]),
      (t =
        n.getSnapshot !== e ||
        c ||
        (re !== null && (re.memoizedState.tag & 1) !== 0)),
      Hn(t ? 9 : 8, { destroy: void 0 }, id.bind(null, a, n, l, e), null),
      t)
    ) {
      if (((a.flags |= 2048), $t === null)) throw Error(o(349));
      u || (Il & 127) !== 0 || ud(a, e, l);
    }
    return l;
  }
  function ud(t, e, l) {
    ((t.flags |= 16384),
      (t = { getSnapshot: e, value: l }),
      (e = Nt.updateQueue),
      e === null
        ? ((e = Ji()), (Nt.updateQueue = e), (e.stores = [t]))
        : ((l = e.stores), l === null ? (e.stores = [t]) : l.push(t)));
  }
  function id(t, e, l, a) {
    ((e.value = l), (e.getSnapshot = a), sd(e) && fd(t));
  }
  function cd(t, e, l) {
    return l(function () {
      sd(e) && fd(t);
    });
  }
  function sd(t) {
    var e = t.getSnapshot;
    t = t.value;
    try {
      var l = e();
      return !Qe(t, l);
    } catch {
      return !0;
    }
  }
  function fd(t) {
    var e = Za(t, 2);
    e !== null && Le(e, t, 2);
  }
  function $s(t) {
    var e = Ue();
    if (typeof t == "function") {
      var l = t;
      if (((t = l()), an)) {
        Oe(!0);
        try {
          l();
        } finally {
          Oe(!1);
        }
      }
    }
    return (
      (e.memoizedState = e.baseState = t),
      (e.queue = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: Pl,
        lastRenderedState: t,
      }),
      e
    );
  }
  function rd(t, e, l, a) {
    return ((t.baseState = l), Ks(t, Kt, typeof a == "function" ? a : Pl));
  }
  function Dy(t, e, l, a, n) {
    if (Pi(t)) throw Error(o(485));
    if (((t = e.action), t !== null)) {
      var u = {
        payload: n,
        action: t,
        next: null,
        isTransition: !0,
        status: "pending",
        value: null,
        reason: null,
        listeners: [],
        then: function (c) {
          u.listeners.push(c);
        },
      };
      (dt.T !== null ? l(!0) : (u.isTransition = !1),
        a(u),
        (l = e.pending),
        l === null
          ? ((u.next = e.pending = u), od(e, u))
          : ((u.next = l.next), (e.pending = l.next = u)));
    }
  }
  function od(t, e) {
    var l = e.action,
      a = e.payload,
      n = t.state;
    if (e.isTransition) {
      var u = dt.T,
        c = {};
      ((c.types = u !== null ? u.types : null), (dt.T = c));
      try {
        var f = l(n, a),
          h = dt.S;
        (h !== null && h(c, f), dd(t, e, f));
      } catch (T) {
        Ws(t, e, T);
      } finally {
        (u !== null && c.types !== null && (u.types = c.types), (dt.T = u));
      }
    } else
      try {
        ((u = l(n, a)), dd(t, e, u));
      } catch (T) {
        Ws(t, e, T);
      }
  }
  function dd(t, e, l) {
    l !== null && typeof l == "object" && typeof l.then == "function"
      ? l.then(
          function (a) {
            hd(t, e, a);
          },
          function (a) {
            return Ws(t, e, a);
          },
        )
      : hd(t, e, l);
  }
  function hd(t, e, l) {
    ((e.status = "fulfilled"),
      (e.value = l),
      md(e),
      (t.state = l),
      (e = t.pending),
      e !== null &&
        ((l = e.next),
        l === e ? (t.pending = null) : ((l = l.next), (e.next = l), od(t, l))));
  }
  function Ws(t, e, l) {
    var a = t.pending;
    if (((t.pending = null), a !== null)) {
      a = a.next;
      do ((e.status = "rejected"), (e.reason = l), md(e), (e = e.next));
      while (e !== a);
    }
    t.action = null;
  }
  function md(t) {
    t = t.listeners;
    for (var e = 0; e < t.length; e++) (0, t[e])();
  }
  function yd(t, e) {
    return e;
  }
  function gd(t, e) {
    if (zt) {
      var l = $t.formState;
      if (l !== null) {
        t: {
          var a = Nt;
          if (zt) {
            if (It) {
              e: {
                for (var n = It, u = il; n.nodeType !== 8;) {
                  if (!u) {
                    n = null;
                    break e;
                  }
                  if (((n = sl(n.nextSibling)), n === null)) {
                    n = null;
                    break e;
                  }
                }
                ((u = n.data), (n = u === "F!" || u === "F" ? n : null));
              }
              if (n) {
                ((It = sl(n.nextSibling)), (a = n.data === "F!"));
                break t;
              }
            }
            da(a);
          }
          a = !1;
        }
        a && (e = l[0]);
      }
    }
    return (
      (l = Ue()),
      (l.memoizedState = l.baseState = e),
      (a = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: yd,
        lastRenderedState: e,
      }),
      (l.queue = a),
      (l = Ud.bind(null, Nt, a)),
      (a.dispatch = l),
      (a = $s(!1)),
      (u = lf.bind(null, Nt, !1, a.queue)),
      (a = Ue()),
      (n = { state: e, dispatch: null, action: t, pending: null }),
      (a.queue = n),
      (l = Dy.bind(null, Nt, n, u, l)),
      (n.dispatch = l),
      (a.memoizedState = t),
      [e, l, !1]
    );
  }
  function vd(t) {
    var e = se();
    return pd(e, Kt, t);
  }
  function pd(t, e, l) {
    if (
      ((e = Ks(t, e, yd)[0]),
      (t = Wi(Pl)[0]),
      typeof e == "object" && e !== null && typeof e.then == "function")
    )
      try {
        var a = ku(e);
      } catch (c) {
        throw c === wn ? Bi : c;
      }
    else a = e;
    e = se();
    var n = e.queue,
      u = n.dispatch;
    return (
      l !== e.memoizedState &&
        ((Nt.flags |= 2048),
        Hn(9, { destroy: void 0 }, Ry.bind(null, n, l), null)),
      [a, u, t]
    );
  }
  function Ry(t, e) {
    t.action = e;
  }
  function bd(t) {
    var e = se(),
      l = Kt;
    if (l !== null) return pd(e, l, t);
    (se(), (e = e.memoizedState), (l = se()));
    var a = l.queue.dispatch;
    return ((l.memoizedState = t), [e, a, !1]);
  }
  function Hn(t, e, l, a) {
    return (
      (t = { tag: t, create: l, deps: a, inst: e, next: null }),
      (e = Nt.updateQueue),
      e === null && ((e = Ji()), (Nt.updateQueue = e)),
      (l = e.lastEffect),
      l === null
        ? (e.lastEffect = t.next = t)
        : ((a = l.next), (l.next = t), (t.next = a), (e.lastEffect = t)),
      t
    );
  }
  function xd() {
    return se().memoizedState;
  }
  function Fi(t, e, l, a) {
    var n = Ue();
    ((Nt.flags |= t),
      (n.memoizedState = Hn(
        1 | e,
        { destroy: void 0 },
        l,
        a === void 0 ? null : a,
      )));
  }
  function Ii(t, e, l, a) {
    var n = se();
    a = a === void 0 ? null : a;
    var u = n.memoizedState.inst;
    Kt !== null && a !== null && Gs(a, Kt.memoizedState.deps)
      ? (n.memoizedState = Hn(e, u, l, a))
      : ((Nt.flags |= t), (n.memoizedState = Hn(1 | e, u, l, a)));
  }
  function Sd(t, e) {
    Fi(8390656, 8, t, e);
  }
  function Fs(t, e) {
    Ii(2048, 8, t, e);
  }
  function Uy(t) {
    Nt.flags |= 4;
    var e = Nt.updateQueue;
    if (e === null) ((e = Ji()), (Nt.updateQueue = e), (e.events = [t]));
    else {
      var l = e.events;
      l === null ? (e.events = [t]) : l.push(t);
    }
  }
  function jd(t) {
    var e = se().memoizedState;
    return (
      Uy({ ref: e, nextImpl: t }),
      function () {
        if ((Gt & 2) !== 0) throw Error(o(440));
        return e.impl.apply(void 0, arguments);
      }
    );
  }
  function Td(t, e) {
    return Ii(4, 2, t, e);
  }
  function Nd(t, e) {
    return Ii(4, 4, t, e);
  }
  function Ed(t, e) {
    if (typeof e == "function") {
      t = t();
      var l = e(t);
      return function () {
        typeof l == "function" ? l() : e(null);
      };
    }
    if (e != null)
      return (
        (t = t()),
        (e.current = t),
        function () {
          e.current = null;
        }
      );
  }
  function zd(t, e, l) {
    ((l = l != null ? l.concat([t]) : null), Ii(4, 4, Ed.bind(null, e, t), l));
  }
  function Is() {}
  function Md(t, e) {
    var l = se();
    e = e === void 0 ? null : e;
    var a = l.memoizedState;
    return e !== null && Gs(e, a[1]) ? a[0] : ((l.memoizedState = [t, e]), t);
  }
  function Cd(t, e) {
    var l = se();
    e = e === void 0 ? null : e;
    var a = l.memoizedState;
    if (e !== null && Gs(e, a[1])) return a[0];
    if (((a = t()), an)) {
      Oe(!0);
      try {
        t();
      } finally {
        Oe(!1);
      }
    }
    return ((l.memoizedState = [a, e]), a);
  }
  function Ps(t, e, l) {
    return l === void 0 || ((Il & 1073741824) !== 0 && (At & 261930) === 0)
      ? (t.memoizedState = e)
      : ((t.memoizedState = l), (t = Yh()), (Nt.lanes |= t), (Na |= t), l);
  }
  function Od(t, e, l, a) {
    return Qe(l, e)
      ? l
      : pa.current !== null
        ? ((t = Ps(t, l, a)), Qe(t, e) || (oe = !0), t)
        : (Il & 106) === 0 || ((Il & 1073741824) !== 0 && (At & 261930) === 0)
          ? ((oe = !0), (t.memoizedState = l))
          : ((t = Yh()), (Nt.lanes |= t), (Na |= t), e);
  }
  function _d(t, e, l, a, n) {
    var u = pt.p;
    pt.p = u !== 0 && 8 > u ? u : 8;
    var c = dt.T,
      f = {};
    ((f.types = c !== null ? c.types : null), (dt.T = f), lf(t, !1, e, l));
    try {
      var h = n(),
        T = dt.S;
      if (
        (T !== null && T(f, h),
        h !== null && typeof h == "object" && typeof h.then == "function")
      ) {
        var _ = _y(h, a);
        Bu(t, e, _, We(t));
      } else Bu(t, e, a, We(t));
    } catch (X) {
      Bu(t, e, { then: function () {}, status: "rejected", reason: X }, We());
    } finally {
      ((pt.p = u),
        c !== null && f.types !== null && (c.types = f.types),
        (dt.T = c));
    }
  }
  function Hy() {}
  function tf(t, e, l, a) {
    if (t.tag !== 5) throw Error(o(476));
    var n = Ad(t).queue;
    _d(
      t,
      n,
      e,
      Ie,
      l === null
        ? Hy
        : function () {
            return (wd(t), l(a));
          },
    );
  }
  function Ad(t) {
    var e = t.memoizedState;
    if (e !== null) return e;
    e = {
      memoizedState: Ie,
      baseState: Ie,
      baseQueue: null,
      queue: {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: Pl,
        lastRenderedState: Ie,
      },
      next: null,
    };
    var l = {};
    return (
      (e.next = {
        memoizedState: l,
        baseState: l,
        baseQueue: null,
        queue: {
          pending: null,
          lanes: 0,
          dispatch: null,
          lastRenderedReducer: Pl,
          lastRenderedState: l,
        },
        next: null,
      }),
      (t.memoizedState = e),
      (t = t.alternate),
      t !== null && (t.memoizedState = e),
      e
    );
  }
  function wd(t) {
    var e = Ad(t);
    (e.next === null && (e = t.alternate.memoizedState),
      Bu(t, e.next.queue, {}, We()));
  }
  function ef() {
    return Te(eu);
  }
  function Dd() {
    return se().memoizedState;
  }
  function Rd() {
    return se().memoizedState;
  }
  function qy(t) {
    for (var e = t.return; e !== null;) {
      switch (e.tag) {
        case 24:
        case 3:
          var l = We();
          t = ga(l);
          var a = va(e, t, l);
          (a !== null && (Le(a, e, l), Ru(a, e, l)),
            (e = { cache: Os() }),
            (t.payload = e));
          return;
      }
      e = e.return;
    }
  }
  function Yy(t, e, l) {
    var a = We();
    ((l = {
      lane: a,
      revertLane: 0,
      gesture: null,
      action: l,
      hasEagerState: !1,
      eagerState: null,
      next: null,
    }),
      Pi(t)
        ? Hd(e, l)
        : ((l = xs(t, e, l, a)), l !== null && (Le(l, t, a), qd(l, e, a))));
  }
  function Ud(t, e, l) {
    var a = We();
    Bu(t, e, l, a);
  }
  function Bu(t, e, l, a) {
    var n = {
      lane: a,
      revertLane: 0,
      gesture: null,
      action: l,
      hasEagerState: !1,
      eagerState: null,
      next: null,
    };
    if (Pi(t)) Hd(e, n);
    else {
      var u = t.alternate;
      if (
        t.lanes === 0 &&
        (u === null || u.lanes === 0) &&
        ((u = e.lastRenderedReducer), u !== null)
      )
        try {
          var c = e.lastRenderedState,
            f = u(c, l);
          if (((n.hasEagerState = !0), (n.eagerState = f), Qe(f, c)))
            return (_i(t, e, n, 0), $t === null && Oi(), !1);
        } catch {}
      if (((l = xs(t, e, n, a)), l !== null))
        return (Le(l, t, a), qd(l, e, a), !0);
    }
    return !1;
  }
  function lf(t, e, l, a) {
    if (
      ((a = {
        lane: 2,
        revertLane: Kf(),
        gesture: null,
        action: a,
        hasEagerState: !1,
        eagerState: null,
        next: null,
      }),
      Pi(t))
    ) {
      if (e) throw Error(o(479));
    } else ((e = xs(t, l, a, 2)), e !== null && Le(e, t, 2));
  }
  function Pi(t) {
    var e = t.alternate;
    return t === Nt || (e !== null && e === Nt);
  }
  function Hd(t, e) {
    Rn = Zi = !0;
    var l = t.pending;
    (l === null ? (e.next = e) : ((e.next = l.next), (l.next = e)),
      (t.pending = e));
  }
  function qd(t, e, l) {
    if ((l & 4194048) !== 0) {
      var a = e.lanes;
      ((a &= t.pendingLanes), (l |= a), (e.lanes = l), gu(t, l));
    }
  }
  var tc = {
      readContext: Te,
      use: $i,
      useCallback: ue,
      useContext: ue,
      useEffect: ue,
      useImperativeHandle: ue,
      useLayoutEffect: ue,
      useInsertionEffect: ue,
      useMemo: ue,
      useReducer: ue,
      useRef: ue,
      useState: ue,
      useDebugValue: ue,
      useDeferredValue: ue,
      useTransition: ue,
      useSyncExternalStore: ue,
      useId: ue,
      useHostTransitionStatus: ue,
      useFormState: ue,
      useActionState: ue,
      useOptimistic: ue,
      useMemoCache: ue,
      useCacheRefresh: ue,
      useEffectEvent: ue,
    },
    Yd = {
      readContext: Te,
      use: $i,
      useCallback: function (t, e) {
        return ((Ue().memoizedState = [t, e === void 0 ? null : e]), t);
      },
      useContext: Te,
      useEffect: Sd,
      useImperativeHandle: function (t, e, l) {
        ((l = l != null ? l.concat([t]) : null),
          Fi(4194308, 4, Ed.bind(null, e, t), l));
      },
      useLayoutEffect: function (t, e) {
        return Fi(4194308, 4, t, e);
      },
      useInsertionEffect: function (t, e) {
        Fi(4, 2, t, e);
      },
      useMemo: function (t, e) {
        var l = Ue();
        e = e === void 0 ? null : e;
        var a = t();
        if (an) {
          Oe(!0);
          try {
            t();
          } finally {
            Oe(!1);
          }
        }
        return ((l.memoizedState = [a, e]), a);
      },
      useReducer: function (t, e, l) {
        var a = Ue();
        if (l !== void 0) {
          var n = l(e);
          if (an) {
            Oe(!0);
            try {
              l(e);
            } finally {
              Oe(!1);
            }
          }
        } else n = e;
        return (
          (a.memoizedState = a.baseState = n),
          (t = {
            pending: null,
            lanes: 0,
            dispatch: null,
            lastRenderedReducer: t,
            lastRenderedState: n,
          }),
          (a.queue = t),
          (t = t.dispatch = Yy.bind(null, Nt, t)),
          [a.memoizedState, t]
        );
      },
      useRef: function (t) {
        var e = Ue();
        return ((t = { current: t }), (e.memoizedState = t));
      },
      useState: function (t) {
        t = $s(t);
        var e = t.queue,
          l = Ud.bind(null, Nt, e);
        return ((e.dispatch = l), [t.memoizedState, l]);
      },
      useDebugValue: Is,
      useDeferredValue: function (t, e) {
        var l = Ue();
        return Ps(l, t, e);
      },
      useTransition: function () {
        var t = $s(!1);
        return (
          (t = _d.bind(null, Nt, t.queue, !0, !1)),
          (Ue().memoizedState = t),
          [!1, t]
        );
      },
      useSyncExternalStore: function (t, e, l) {
        var a = Nt,
          n = Ue();
        if (zt) {
          if (l === void 0) throw Error(o(407));
          l = l();
        } else {
          if (((l = e()), $t === null)) throw Error(o(349));
          (At & 127) !== 0 || ud(a, e, l);
        }
        n.memoizedState = l;
        var u = { value: l, getSnapshot: e };
        return (
          (n.queue = u),
          Sd(cd.bind(null, a, u, t), [t]),
          (a.flags |= 2048),
          Hn(9, { destroy: void 0 }, id.bind(null, a, u, l, e), null),
          l
        );
      },
      useId: function () {
        var t = Ue(),
          e = $t.identifierPrefix;
        if (zt) {
          var l = _l,
            a = Ol;
          ((l = (a & ~(1 << (32 - Ft(a) - 1))).toString(32) + l),
            (e = "_" + e + "R_" + l),
            (l = Ki++),
            0 < l && (e += "H" + l.toString(32)),
            (e += "_"));
        } else ((l = Ay++), (e = "_" + e + "r_" + l.toString(32) + "_"));
        return (t.memoizedState = e);
      },
      useHostTransitionStatus: ef,
      useFormState: gd,
      useActionState: gd,
      useOptimistic: function (t) {
        var e = Ue();
        e.memoizedState = e.baseState = t;
        var l = {
          pending: null,
          lanes: 0,
          dispatch: null,
          lastRenderedReducer: null,
          lastRenderedState: null,
        };
        return (
          (e.queue = l),
          (e = lf.bind(null, Nt, !0, l)),
          (l.dispatch = e),
          [t, e]
        );
      },
      useMemoCache: Zs,
      useCacheRefresh: function () {
        return (Ue().memoizedState = qy.bind(null, Nt));
      },
      useEffectEvent: function (t) {
        var e = Ue(),
          l = { impl: t };
        return (
          (e.memoizedState = l),
          function () {
            if ((Gt & 2) !== 0) throw Error(o(440));
            return l.impl.apply(void 0, arguments);
          }
        );
      },
    },
    kd = {
      readContext: Te,
      use: $i,
      useCallback: Md,
      useContext: Te,
      useEffect: Fs,
      useImperativeHandle: zd,
      useInsertionEffect: Td,
      useLayoutEffect: Nd,
      useMemo: Cd,
      useReducer: Wi,
      useRef: xd,
      useState: function () {
        return Wi(Pl);
      },
      useDebugValue: Is,
      useDeferredValue: function (t, e) {
        var l = se();
        return Od(l, Kt.memoizedState, t, e);
      },
      useTransition: function () {
        var t = Wi(Pl)[0],
          e = se().memoizedState;
        return [typeof t == "boolean" ? t : ku(t), e];
      },
      useSyncExternalStore: nd,
      useId: Dd,
      useHostTransitionStatus: ef,
      useFormState: vd,
      useActionState: vd,
      useOptimistic: function (t, e) {
        var l = se();
        return rd(l, Kt, t, e);
      },
      useMemoCache: Zs,
      useCacheRefresh: Rd,
      useEffectEvent: jd,
    },
    ky = {
      readContext: Te,
      use: $i,
      useCallback: Md,
      useContext: Te,
      useEffect: Fs,
      useImperativeHandle: zd,
      useInsertionEffect: Td,
      useLayoutEffect: Nd,
      useMemo: Cd,
      useReducer: Js,
      useRef: xd,
      useState: function () {
        return Js(Pl);
      },
      useDebugValue: Is,
      useDeferredValue: function (t, e) {
        var l = se();
        return Kt === null ? Ps(l, t, e) : Od(l, Kt.memoizedState, t, e);
      },
      useTransition: function () {
        var t = Js(Pl)[0],
          e = se().memoizedState;
        return [typeof t == "boolean" ? t : ku(t), e];
      },
      useSyncExternalStore: nd,
      useId: Dd,
      useHostTransitionStatus: ef,
      useFormState: bd,
      useActionState: bd,
      useOptimistic: function (t, e) {
        var l = se();
        return Kt !== null
          ? rd(l, Kt, t, e)
          : ((l.baseState = t), [t, l.queue.dispatch]);
      },
      useMemoCache: Zs,
      useCacheRefresh: Rd,
      useEffectEvent: jd,
    };
  function af(t, e, l, a) {
    ((e = t.memoizedState),
      (l = l(a, e)),
      (l = l == null ? e : w({}, e, l)),
      (t.memoizedState = l),
      t.lanes === 0 && (t.updateQueue.baseState = l));
  }
  var nf = {
    enqueueSetState: function (t, e, l) {
      t = t._reactInternals;
      var a = We(),
        n = ga(a);
      ((n.payload = e),
        l != null && (n.callback = l),
        (e = va(t, n, a)),
        e !== null && (Le(e, t, a), Ru(e, t, a)));
    },
    enqueueReplaceState: function (t, e, l) {
      t = t._reactInternals;
      var a = We(),
        n = ga(a);
      ((n.tag = 1),
        (n.payload = e),
        l != null && (n.callback = l),
        (e = va(t, n, a)),
        e !== null && (Le(e, t, a), Ru(e, t, a)));
    },
    enqueueForceUpdate: function (t, e) {
      t = t._reactInternals;
      var l = We(),
        a = ga(l);
      ((a.tag = 2),
        e != null && (a.callback = e),
        (e = va(t, a, l)),
        e !== null && (Le(e, t, l), Ru(e, t, l)));
    },
  };
  function Bd(t, e, l, a, n, u, c) {
    return (
      (t = t.stateNode),
      typeof t.shouldComponentUpdate == "function"
        ? t.shouldComponentUpdate(a, u, c)
        : e.prototype && e.prototype.isPureReactComponent
          ? !zu(l, a) || !zu(n, u)
          : !0
    );
  }
  function Gd(t, e, l, a) {
    ((t = e.state),
      typeof e.componentWillReceiveProps == "function" &&
        e.componentWillReceiveProps(l, a),
      typeof e.UNSAFE_componentWillReceiveProps == "function" &&
        e.UNSAFE_componentWillReceiveProps(l, a),
      e.state !== t && nf.enqueueReplaceState(e, e.state, null));
  }
  function nn(t, e) {
    var l = e;
    if ("ref" in e) {
      l = {};
      for (var a in e) a !== "ref" && (l[a] = e[a]);
    }
    if ((t = t.defaultProps)) {
      l === e && (l = w({}, l));
      for (var n in t) l[n] === void 0 && (l[n] = t[n]);
    }
    return l;
  }
  function Xd(t) {
    Ci(t);
  }
  function Ld(t) {
    console.error(t);
  }
  function Vd(t) {
    Ci(t);
  }
  function ec(t, e) {
    try {
      var l = t.onUncaughtError;
      l(e.value, { componentStack: e.stack });
    } catch (a) {
      setTimeout(function () {
        throw a;
      });
    }
  }
  function Qd(t, e, l) {
    try {
      var a = t.onCaughtError;
      a(l.value, {
        componentStack: l.stack,
        errorBoundary: e.tag === 1 ? e.stateNode : null,
      });
    } catch (n) {
      setTimeout(function () {
        throw n;
      });
    }
  }
  function uf(t, e, l) {
    return (
      (l = ga(l)),
      (l.tag = 3),
      (l.payload = { element: null }),
      (l.callback = function () {
        ec(t, e);
      }),
      l
    );
  }
  function Zd(t) {
    return ((t = ga(t)), (t.tag = 3), t);
  }
  function Kd(t, e, l, a) {
    var n = l.type.getDerivedStateFromError;
    if (typeof n == "function") {
      var u = a.value;
      ((t.payload = function () {
        return n(u);
      }),
        (t.callback = function () {
          Qd(e, l, a);
        }));
    }
    var c = l.stateNode;
    c !== null &&
      typeof c.componentDidCatch == "function" &&
      (t.callback = function () {
        (Qd(e, l, a),
          typeof n != "function" &&
            (Ea === null ? (Ea = new Set([this])) : Ea.add(this)));
        var f = a.stack;
        this.componentDidCatch(a.value, {
          componentStack: f !== null ? f : "",
        });
      });
  }
  function By(t, e, l, a, n) {
    if (
      ((l.flags |= 32768),
      a !== null && typeof a == "object" && typeof a.then == "function")
    ) {
      if (
        ((e = l.alternate),
        e !== null && Wa(e, l, n, !0),
        (l = Ne.current),
        l !== null)
      ) {
        switch (l.tag) {
          case 31:
          case 13:
          case 19:
            return (
              _e === null ? jc() : l.alternate === null && ie === 0 && (ie = 3),
              (l.flags &= -257),
              (l.flags |= 65536),
              (l.lanes = n),
              a === Gi
                ? (l.flags |= 16384)
                : ((e = l.updateQueue),
                  e === null ? (l.updateQueue = new Set([a])) : e.add(a),
                  Vf(t, a, n)),
              !1
            );
          case 22:
            return (
              (l.flags |= 65536),
              a === Gi
                ? (l.flags |= 16384)
                : ((e = l.updateQueue),
                  e === null
                    ? ((e = {
                        transitions: null,
                        markerInstances: null,
                        retryQueue: new Set([a]),
                      }),
                      (l.updateQueue = e))
                    : ((l = e.retryQueue),
                      l === null ? (e.retryQueue = new Set([a])) : l.add(a)),
                  Vf(t, a, n)),
              !1
            );
        }
        throw Error(o(435, l.tag));
      }
      return (Vf(t, a, n), jc(), !1);
    }
    if (zt)
      return (
        (e = Ne.current),
        e !== null
          ? ((e.flags & 65536) === 0 && (e.flags |= 256),
            (e.flags |= 65536),
            (e.lanes = n),
            a !== Es && ((t = Error(o(422), { cause: a })), Ou(al(t, l))))
          : (a !== Es && ((e = Error(o(423), { cause: a })), Ou(al(e, l))),
            (t = t.current.alternate),
            (t.flags |= 65536),
            (n &= -n),
            (t.lanes |= n),
            (a = al(a, l)),
            (n = uf(t.stateNode, a, n)),
            Us(t, n),
            ie !== 4 && (ie = 2)),
        !1
      );
    var u = Error(o(520), { cause: a });
    if (
      ((u = al(u, l)),
      Ju === null ? (Ju = [u]) : Ju.push(u),
      ie !== 4 && (ie = 2),
      e === null)
    )
      return !0;
    ((a = al(a, l)), (l = e));
    do {
      switch (l.tag) {
        case 3:
          return (
            (l.flags |= 65536),
            (t = n & -n),
            (l.lanes |= t),
            (t = uf(l.stateNode, a, t)),
            Us(l, t),
            !1
          );
        case 1:
          if (
            ((e = l.type),
            (u = l.stateNode),
            (l.flags & 128) === 0 &&
              (typeof e.getDerivedStateFromError == "function" ||
                (u !== null &&
                  typeof u.componentDidCatch == "function" &&
                  (Ea === null || !Ea.has(u)))))
          )
            return (
              (l.flags |= 65536),
              (n &= -n),
              (l.lanes |= n),
              (n = Zd(n)),
              Kd(n, t, l, a),
              Us(l, n),
              !1
            );
          break;
        case 22:
          if (l.memoizedState !== null) return ((l.flags |= 65536), !1);
      }
      l = l.return;
    } while (l !== null);
    return !1;
  }
  var cf = Error(o(461)),
    oe = !1;
  function ye(t, e, l, a) {
    e.child = t === null ? Fo(e, null, l, a) : ln(e, t.child, l, a);
  }
  function Jd(t, e, l, a, n) {
    l = l.render;
    var u = e.ref;
    if ("ref" in a) {
      var c = {};
      for (var f in a) f !== "ref" && (c[f] = a[f]);
    } else c = a;
    return (
      Fa(e),
      (a = Xs(t, e, l, c, u, n)),
      (f = Ls()),
      t !== null && !oe
        ? (Vs(t, e, n), ta(t, e, n))
        : (zt && f && Ri(e), (e.flags |= 1), ye(t, e, a, n), e.child)
    );
  }
  function $d(t, e, l, a, n) {
    if (t === null) {
      var u = l.type;
      return typeof u == "function" &&
        !Ss(u) &&
        u.defaultProps === void 0 &&
        l.compare === null
        ? ((e.tag = 15), (e.type = u), Wd(t, e, u, a, n))
        : ((t = wi(l.type, null, a, e, e.mode, n)),
          (t.ref = e.ref),
          (t.return = e),
          (e.child = t));
    }
    if (((u = t.child), !yf(t, n))) {
      var c = u.memoizedProps;
      if (
        ((l = l.compare), (l = l !== null ? l : zu), l(c, a) && t.ref === e.ref)
      )
        return ta(t, e, n);
    }
    return (
      (e.flags |= 1),
      (t = Jl(u, a)),
      (t.ref = e.ref),
      (t.return = e),
      (e.child = t)
    );
  }
  function Wd(t, e, l, a, n) {
    if (t !== null) {
      var u = t.memoizedProps;
      if (zu(u, a) && t.ref === e.ref)
        if (((oe = !1), (e.pendingProps = a = u), yf(t, n)))
          (t.flags & 131072) !== 0 && (oe = !0);
        else return ((e.lanes = t.lanes), ta(t, e, n));
    }
    return sf(t, e, l, a, n);
  }
  function Fd(t, e, l, a) {
    var n = a.children,
      u = t !== null ? t.memoizedState : null;
    if (
      (t === null &&
        e.stateNode === null &&
        (e.stateNode = {
          _visibility: 1,
          _pendingMarkers: null,
          _retryCache: null,
          _transitions: null,
        }),
      a.mode === "hidden")
    ) {
      if ((e.flags & 128) !== 0) {
        if (((u = u !== null ? u.baseLanes | l : l), t !== null)) {
          for (a = e.child = t.child, n = 0; a !== null;)
            ((n = n | a.lanes | a.childLanes), (a = a.sibling));
          a = n & ~u;
        } else ((a = 0), (e.child = null));
        return Id(t, e, u, l, a);
      }
      if ((l & 536870912) !== 0)
        ((e.memoizedState = { baseLanes: 0, cachePool: null }),
          t !== null && ki(e, u !== null ? u.cachePool : null),
          u !== null ? td(e, u) : qs(),
          ed(e));
      else
        return (
          (a = e.lanes = 536870912),
          Id(t, e, u !== null ? u.baseLanes | l : l, l, a)
        );
    } else
      u !== null
        ? (ki(e, u.cachePool), td(e, u), xa(), (e.memoizedState = null))
        : (t !== null && ki(e, null), qs(), xa());
    return (ye(t, e, n, l), e.child);
  }
  function Gu(t, e) {
    return (
      (t !== null && t.tag === 22) ||
        e.stateNode !== null ||
        (e.stateNode = {
          _visibility: 1,
          _pendingMarkers: null,
          _retryCache: null,
          _transitions: null,
        }),
      e.sibling
    );
  }
  function Id(t, e, l, a, n) {
    var u = As();
    return (
      (u = u === null ? null : { parent: fe._currentValue, pool: u }),
      (e.memoizedState = { baseLanes: l, cachePool: u }),
      t !== null && ki(e, null),
      qs(),
      ed(e),
      t !== null && Wa(t, e, a, !0),
      (e.childLanes = n),
      null
    );
  }
  function lc(t, e) {
    return (
      (e = ac({ mode: e.mode, children: e.children }, t.mode)),
      (e.ref = t.ref),
      (t.child = e),
      (e.return = t),
      e
    );
  }
  function Pd(t, e, l) {
    return (
      ln(e, t.child, null, l),
      (t = lc(e, e.pendingProps)),
      (t.flags |= 2),
      Ze(e),
      (e.memoizedState = null),
      t
    );
  }
  function Gy(t, e, l) {
    var a = e.pendingProps,
      n = (e.flags & 128) !== 0;
    if (((e.flags &= -129), t === null)) {
      if (zt) {
        if (a.mode === "hidden")
          return (
            (t = lc(e, a)),
            (e.lanes = 536870912),
            (t.memoizedState = { baseLanes: 0, cachePool: null }),
            Gu(null, t)
          );
        if (
          (ks(e),
          (t = It)
            ? ((t = Em(t, il)),
              (t = t !== null && t.data === "&" ? t : null),
              t !== null &&
                ((e.memoizedState = {
                  dehydrated: t,
                  treeContext: ra !== null ? { id: Ol, overflow: _l } : null,
                  retryLane: 536870912,
                  hydrationErrors: null,
                }),
                (l = Ho(t)),
                (l.return = e),
                (e.child = l),
                (ve = e),
                (It = null)))
            : (t = null),
          t === null)
        )
          throw da(e);
        return ((e.lanes = 536870912), null);
      }
      return lc(e, a);
    }
    var u = t.memoizedState;
    if (u !== null) {
      var c = u.dehydrated;
      if ((ks(e), n))
        if (e.flags & 256) ((e.flags &= -257), (e = Pd(t, e, l)));
        else if (e.memoizedState !== null)
          ((e.child = t.child), (e.flags |= 128), (e = null));
        else throw Error(o(558));
      else if (
        (oe || Wa(t, e, l, !1), (n = (l & t.childLanes) !== 0), oe || n)
      ) {
        if (pa.current === null) {
          if (
            ((a = $t),
            a !== null && ((c = vu(a, l)), c !== 0 && c !== u.retryLane))
          )
            throw ((u.retryLane = c), Za(t, c), Le(a, t, c), cf);
          jc();
        }
        e = Pd(t, e, l);
      } else
        ((t = u.treeContext),
          (It = sl(c.nextSibling)),
          (ve = e),
          (zt = !0),
          (oa = null),
          (il = !1),
          t !== null && ko(e, t),
          (e = lc(e, a)),
          (e.flags |= 134221824));
      return e;
    }
    return (
      (t = Jl(t.child, { mode: a.mode, children: a.children })),
      (t.ref = e.ref),
      (e.child = t),
      (t.return = e),
      t
    );
  }
  function qn(t, e) {
    var l = e.ref;
    if (l === null) t !== null && t.ref !== null && (e.flags |= 4194816);
    else {
      if (typeof l != "function" && typeof l != "object") throw Error(o(284));
      (t === null || t.ref !== l) && (e.flags |= 4194816);
    }
  }
  function sf(t, e, l, a, n) {
    return (
      Fa(e),
      (l = Xs(t, e, l, a, void 0, n)),
      (a = Ls()),
      t !== null && !oe
        ? (Vs(t, e, n), ta(t, e, n))
        : (zt && a && Ri(e), (e.flags |= 1), ye(t, e, l, n), e.child)
    );
  }
  function th(t, e, l, a, n, u) {
    return (
      Fa(e),
      (e.updateQueue = null),
      (l = ad(e, a, l, n)),
      ld(t),
      (a = Ls()),
      t !== null && !oe
        ? (Vs(t, e, u), ta(t, e, u))
        : (zt && a && Ri(e), (e.flags |= 1), ye(t, e, l, u), e.child)
    );
  }
  function eh(t, e, l, a, n) {
    if ((Fa(e), e.stateNode === null)) {
      var u = Mn,
        c = l.contextType;
      (typeof c == "object" && c !== null && (u = Te(c)),
        (u = new l(a, u)),
        (e.memoizedState =
          u.state !== null && u.state !== void 0 ? u.state : null),
        (u.updater = nf),
        (e.stateNode = u),
        (u._reactInternals = e),
        (u = e.stateNode),
        (u.props = a),
        (u.state = e.memoizedState),
        (u.refs = {}),
        Ds(e),
        (c = l.contextType),
        (u.context = typeof c == "object" && c !== null ? Te(c) : Mn),
        (u.state = e.memoizedState),
        (c = l.getDerivedStateFromProps),
        typeof c == "function" && (af(e, l, c, a), (u.state = e.memoizedState)),
        typeof l.getDerivedStateFromProps == "function" ||
          typeof u.getSnapshotBeforeUpdate == "function" ||
          (typeof u.UNSAFE_componentWillMount != "function" &&
            typeof u.componentWillMount != "function") ||
          ((c = u.state),
          typeof u.componentWillMount == "function" && u.componentWillMount(),
          typeof u.UNSAFE_componentWillMount == "function" &&
            u.UNSAFE_componentWillMount(),
          c !== u.state && nf.enqueueReplaceState(u, u.state, null),
          Hu(e, a, u, n),
          Uu(),
          (u.state = e.memoizedState)),
        typeof u.componentDidMount == "function" && (e.flags |= 4194308),
        (a = !0));
    } else if (t === null) {
      u = e.stateNode;
      var f = e.memoizedProps,
        h = nn(l, f);
      u.props = h;
      var T = u.context,
        _ = l.contextType;
      ((c = Mn), typeof _ == "object" && _ !== null && (c = Te(_)));
      var X = l.getDerivedStateFromProps;
      ((_ =
        typeof X == "function" ||
        typeof u.getSnapshotBeforeUpdate == "function"),
        (f = e.pendingProps !== f),
        _ ||
          (typeof u.UNSAFE_componentWillReceiveProps != "function" &&
            typeof u.componentWillReceiveProps != "function") ||
          ((f || T !== c) && Gd(e, u, a, c)),
        (ya = !1));
      var S = e.memoizedState;
      ((u.state = S),
        Hu(e, a, u, n),
        Uu(),
        (T = e.memoizedState),
        f || S !== T || ya
          ? (typeof X == "function" && (af(e, l, X, a), (T = e.memoizedState)),
            (h = ya || Bd(e, l, h, a, S, T, c))
              ? (_ ||
                  (typeof u.UNSAFE_componentWillMount != "function" &&
                    typeof u.componentWillMount != "function") ||
                  (typeof u.componentWillMount == "function" &&
                    u.componentWillMount(),
                  typeof u.UNSAFE_componentWillMount == "function" &&
                    u.UNSAFE_componentWillMount()),
                typeof u.componentDidMount == "function" &&
                  (e.flags |= 4194308))
              : (typeof u.componentDidMount == "function" &&
                  (e.flags |= 4194308),
                (e.memoizedProps = a),
                (e.memoizedState = T)),
            (u.props = a),
            (u.state = T),
            (u.context = c),
            (a = h))
          : (typeof u.componentDidMount == "function" && (e.flags |= 4194308),
            (a = !1)));
    } else {
      ((u = e.stateNode),
        Rs(t, e),
        (c = e.memoizedProps),
        (_ = nn(l, c)),
        (u.props = _),
        (X = e.pendingProps),
        (S = u.context),
        (T = l.contextType),
        (h = Mn),
        typeof T == "object" && T !== null && (h = Te(T)),
        (f = l.getDerivedStateFromProps),
        (T =
          typeof f == "function" ||
          typeof u.getSnapshotBeforeUpdate == "function") ||
          (typeof u.UNSAFE_componentWillReceiveProps != "function" &&
            typeof u.componentWillReceiveProps != "function") ||
          ((c !== X || S !== h) && Gd(e, u, a, h)),
        (ya = !1),
        (S = e.memoizedState),
        (u.state = S),
        Hu(e, a, u, n),
        Uu());
      var O = e.memoizedState;
      c !== X ||
      S !== O ||
      ya ||
      (t !== null && t.dependencies !== null && qi(t.dependencies))
        ? (typeof f == "function" && (af(e, l, f, a), (O = e.memoizedState)),
          (_ =
            ya ||
            Bd(e, l, _, a, S, O, h) ||
            (t !== null && t.dependencies !== null && qi(t.dependencies)))
            ? (T ||
                (typeof u.UNSAFE_componentWillUpdate != "function" &&
                  typeof u.componentWillUpdate != "function") ||
                (typeof u.componentWillUpdate == "function" &&
                  u.componentWillUpdate(a, O, h),
                typeof u.UNSAFE_componentWillUpdate == "function" &&
                  u.UNSAFE_componentWillUpdate(a, O, h)),
              typeof u.componentDidUpdate == "function" && (e.flags |= 4),
              typeof u.getSnapshotBeforeUpdate == "function" &&
                (e.flags |= 1024))
            : (typeof u.componentDidUpdate != "function" ||
                (c === t.memoizedProps && S === t.memoizedState) ||
                (e.flags |= 4),
              typeof u.getSnapshotBeforeUpdate != "function" ||
                (c === t.memoizedProps && S === t.memoizedState) ||
                (e.flags |= 1024),
              (e.memoizedProps = a),
              (e.memoizedState = O)),
          (u.props = a),
          (u.state = O),
          (u.context = h),
          (a = _))
        : (typeof u.componentDidUpdate != "function" ||
            (c === t.memoizedProps && S === t.memoizedState) ||
            (e.flags |= 4),
          typeof u.getSnapshotBeforeUpdate != "function" ||
            (c === t.memoizedProps && S === t.memoizedState) ||
            (e.flags |= 1024),
          (a = !1));
    }
    return (
      (u = a),
      qn(t, e),
      (a = (e.flags & 128) !== 0),
      u || a
        ? ((u = e.stateNode),
          (l =
            a && typeof l.getDerivedStateFromError != "function"
              ? null
              : u.render()),
          (e.flags |= 1),
          t !== null && a
            ? ((e.child = ln(e, t.child, null, n)),
              (e.child = ln(e, null, l, n)))
            : ye(t, e, l, n),
          (e.memoizedState = u.state),
          (t = e.child))
        : (t = ta(t, e, n)),
      t
    );
  }
  function lh(t, e, l, a) {
    return (Ja(), (e.flags |= 256), ye(t, e, l, a), e.child);
  }
  var ff = {
    dehydrated: null,
    treeContext: null,
    retryLane: 0,
    hydrationErrors: null,
  };
  function rf(t) {
    return { baseLanes: t, cachePool: Qo() };
  }
  function of(t, e, l) {
    return ((t = t !== null ? t.childLanes & ~l : 0), e && (t |= $e), t);
  }
  function ah(t, e, l) {
    var a = e.pendingProps,
      n = !1,
      u = (e.flags & 128) !== 0,
      c;
    if (
      ((c = u) ||
        (c =
          t !== null && t.memoizedState === null ? !1 : (Ee.current & 2) !== 0),
      c && ((n = !0), (e.flags &= -129)),
      (c = (e.flags & 32) !== 0),
      (e.flags &= -33),
      t === null)
    ) {
      if (zt) {
        if (
          (n ? ba(e) : xa(),
          (t = It)
            ? ((t = Em(t, il)),
              (t = t !== null && t.data !== "&" ? t : null),
              t !== null &&
                ((e.memoizedState = {
                  dehydrated: t,
                  treeContext: ra !== null ? { id: Ol, overflow: _l } : null,
                  retryLane: 536870912,
                  hydrationErrors: null,
                }),
                (l = Ho(t)),
                (l.return = e),
                (e.child = l),
                (ve = e),
                (It = null)))
            : (t = null),
          t === null)
        )
          throw da(e);
        return (rr(t) ? (e.lanes = 32) : (e.lanes = 536870912), null);
      }
      return (
        (u = a.children),
        (a = a.fallback),
        n
          ? (xa(),
            (n = e.mode),
            (u = ac({ mode: "hidden", children: u }, n)),
            (a = Ka(a, n, l, null)),
            (u.return = e),
            (a.return = e),
            (u.sibling = a),
            (e.child = u),
            (a = e.child),
            (a.memoizedState = rf(l)),
            (a.childLanes = of(t, c, l)),
            (e.memoizedState = ff),
            Gu(null, a))
          : (ba(e), df(e, u))
      );
    }
    var f = t.memoizedState;
    if (f !== null) {
      var h = f.dehydrated;
      if (h !== null) return Xy(t, e, u, c, a, h, f, l);
    }
    return n
      ? (xa(),
        (n = a.fallback),
        (u = e.mode),
        (f = t.child),
        (h = f.sibling),
        (a = Jl(f, { mode: "hidden", children: a.children })),
        (a.subtreeFlags = f.subtreeFlags & 1206910976),
        h !== null ? (n = Jl(h, n)) : ((n = Ka(n, u, l, null)), (n.flags |= 2)),
        (n.return = e),
        (a.return = e),
        (a.sibling = n),
        (e.child = a),
        Gu(null, a),
        (a = e.child),
        (n = t.child.memoizedState),
        n === null
          ? (n = rf(l))
          : ((u = n.cachePool),
            u !== null
              ? ((f = fe._currentValue),
                (u = u.parent !== f ? { parent: f, pool: f } : u))
              : (u = Qo()),
            (n = { baseLanes: n.baseLanes | l, cachePool: u })),
        (a.memoizedState = n),
        (a.childLanes = of(t, c, l)),
        (e.memoizedState = ff),
        Gu(t.child, a))
      : (ba(e),
        (l = t.child),
        (t = l.sibling),
        (l = Jl(l, { mode: "visible", children: a.children })),
        (l.return = e),
        (l.sibling = null),
        t !== null &&
          ((c = e.deletions),
          c === null ? ((e.deletions = [t]), (e.flags |= 16)) : c.push(t)),
        (e.child = l),
        (e.memoizedState = null),
        l);
  }
  function df(t, e) {
    return (
      (e = ac({ mode: "visible", children: e }, t.mode)),
      (e.return = t),
      (t.child = e)
    );
  }
  function ac(t, e) {
    return ((t = ke(22, t, null, e)), (t.lanes = 0), t);
  }
  function nc(t, e, l) {
    return (
      ln(e, t.child, null, l),
      (t = df(e, e.pendingProps.children)),
      (t.flags |= 2),
      (e.memoizedState = null),
      t
    );
  }
  function Xy(t, e, l, a, n, u, c, f) {
    if (l)
      return e.flags & 256
        ? (ba(e), (e.flags &= -257), nc(t, e, f))
        : e.memoizedState !== null
          ? (xa(), (e.child = t.child), (e.flags |= 128), null)
          : (xa(),
            (u = n.fallback),
            (c = e.mode),
            (n = ac({ mode: "visible", children: n.children }, c)),
            (u = Ka(u, c, f, null)),
            (u.flags |= 2),
            (n.return = e),
            (u.return = e),
            (n.sibling = u),
            (e.child = n),
            ln(e, t.child, null, f),
            (n = e.child),
            (n.memoizedState = rf(f)),
            (n.childLanes = of(t, a, f)),
            (e.memoizedState = ff),
            Gu(null, n));
    if ((ba(e), rr(u))) {
      if (((a = u.nextSibling && u.nextSibling.dataset), a)) var h = a.dgst;
      return (
        (a = h),
        a !== "" &&
          ((n = Error(o(419))),
          (n.stack = ""),
          (n.digest = a),
          Ou({ value: n, source: null, stack: null })),
        nc(t, e, f)
      );
    }
    if ((oe || Wa(t, e, f, !1), (a = (f & t.childLanes) !== 0), oe || a)) {
      if (pa.current !== null) return nc(t, e, f);
      if (
        ((a = $t), a !== null && ((n = vu(a, f)), n !== 0 && n !== c.retryLane))
      )
        throw ((c.retryLane = n), Za(t, n), Le(a, t, n), cf);
      return (fr(u) || jc(), nc(t, e, f));
    }
    return fr(u)
      ? ((e.flags |= 192), (e.child = t.child), null)
      : ((t = c.treeContext),
        (It = sl(u.nextSibling)),
        (ve = e),
        (zt = !0),
        (oa = null),
        (il = !1),
        t !== null && ko(e, t),
        (e = df(e, n.children)),
        (e.flags |= 134221824),
        e);
  }
  function nh(t, e, l) {
    t.lanes |= e;
    var a = t.alternate;
    (a !== null && (a.lanes |= e), Hi(t.return, e, l));
  }
  function uh(t) {
    for (var e = null; t !== null;) {
      var l = t.alternate;
      (l !== null && Qi(l) === null && (e = t), (t = t.sibling));
    }
    return e;
  }
  function uc(t, e, l, a, n, u) {
    var c = t.memoizedState;
    c === null
      ? (t.memoizedState = {
          isBackwards: e,
          rendering: null,
          renderingStartTime: 0,
          last: a,
          tail: l,
          tailMode: n,
          treeForkCount: u,
        })
      : ((c.isBackwards = e),
        (c.rendering = null),
        (c.renderingStartTime = 0),
        (c.last = a),
        (c.tail = l),
        (c.tailMode = n),
        (c.treeForkCount = u));
  }
  function hf(t) {
    var e = t.child;
    for (t.child = null; e !== null;) {
      var l = e.sibling;
      ((e.sibling = t.child), (t.child = e), (e = l));
    }
  }
  function mf(t, e, l) {
    var a = e.pendingProps,
      n = a.revealOrder,
      u = a.tail;
    a = a.children;
    var c = Ee.current;
    if (e.flags & 128) return (qu(e, c), null);
    var f = (c & 2) !== 0;
    if (
      (f ? ((c = (c & 1) | 2), (e.flags |= 128)) : (c &= 1),
      qu(e, c),
      n === "backwards" && t !== null
        ? (hf(t), ye(t, e, a, l), hf(t))
        : ye(t, e, a, l),
      (a = zt ? Cu : 0),
      !f && t !== null && (t.flags & 128) !== 0)
    )
      t: for (t = e.child; t !== null;) {
        if (t.tag === 13) t.memoizedState !== null && nh(t, l, e);
        else if (t.tag === 19) nh(t, l, e);
        else if (t.child !== null) {
          ((t.child.return = t), (t = t.child));
          continue;
        }
        if (t === e) break t;
        for (; t.sibling === null;) {
          if (t.return === null || t.return === e) break t;
          t = t.return;
        }
        ((t.sibling.return = t.return), (t = t.sibling));
      }
    switch (n) {
      case "backwards":
        ((l = uh(e.child)),
          l === null
            ? ((n = e.child), (e.child = null))
            : ((n = l.sibling), (l.sibling = null), hf(e)),
          uc(e, !0, n, null, u, a));
        break;
      case "unstable_legacy-backwards":
        for (l = null, n = e.child, e.child = null; n !== null;) {
          if (((t = n.alternate), t !== null && Qi(t) === null)) {
            e.child = n;
            break;
          }
          ((t = n.sibling), (n.sibling = l), (l = n), (n = t));
        }
        uc(e, !0, l, null, u, a);
        break;
      case "together":
        uc(e, !1, null, null, void 0, a);
        break;
      case "independent":
        e.memoizedState = null;
        break;
      default:
        ((l = uh(e.child)),
          l === null
            ? ((n = e.child), (e.child = null))
            : ((n = l.sibling), (l.sibling = null)),
          uc(e, !1, n, l, u, a));
    }
    return e.child;
  }
  function ih(t, e, l) {
    var a = e.pendingProps;
    return (ha(e, e.type, a.value), ye(t, e, a.children, l), e.child);
  }
  function ta(t, e, l) {
    if (
      (t !== null && (e.dependencies = t.dependencies),
      (Na |= e.lanes),
      (l & e.childLanes) === 0)
    )
      if (t !== null) {
        if ((Wa(t, e, l, !1), (l & e.childLanes) === 0)) return null;
      } else return null;
    if (t !== null && e.child !== t.child) throw Error(o(153));
    if (e.child !== null) {
      for (
        t = e.child, l = Jl(t, t.pendingProps), e.child = l, l.return = e;
        t.sibling !== null;
      )
        ((t = t.sibling),
          (l = l.sibling = Jl(t, t.pendingProps)),
          (l.return = e));
      l.sibling = null;
    }
    return e.child;
  }
  function yf(t, e) {
    return (t.lanes & e) !== 0
      ? !0
      : ((t = t.dependencies), !!(t !== null && qi(t)));
  }
  function Ly(t, e, l) {
    switch (e.tag) {
      case 3:
        (we(e, e.stateNode.containerInfo),
          ha(e, fe, t.memoizedState.cache),
          Ja());
        break;
      case 27:
      case 5:
        xl(e);
        break;
      case 4:
        we(e, e.stateNode.containerInfo);
        break;
      case 10:
        ha(e, e.type, e.memoizedProps.value);
        break;
      case 31:
        if (e.memoizedState !== null) return ((e.flags |= 128), ks(e), null);
        break;
      case 13:
        var a = e.memoizedState;
        if (a !== null) {
          if (a.dehydrated !== null) return (ba(e), (e.flags |= 128), null);
          a = Wa(t, e, l, !1);
          var n = e.child.childLanes;
          return a || (l & n) !== 0
            ? ah(t, e, l)
            : (ba(e), (t = ta(t, e, l)), t !== null ? t.sibling : null);
        }
        ba(e);
        break;
      case 19:
        if (e.flags & 128) return mf(t, e, l);
        if (
          ((n = (t.flags & 128) !== 0),
          (a = (l & e.childLanes) !== 0),
          a || (Wa(t, e, l, !1), (a = (l & e.childLanes) !== 0)),
          n)
        ) {
          if (a) return mf(t, e, l);
          e.flags |= 128;
        }
        if (
          ((n = e.memoizedState),
          n !== null &&
            ((n.rendering = null), (n.tail = null), (n.lastEffect = null)),
          qu(e, Ee.current),
          a)
        )
          break;
        return null;
      case 22:
        return ((e.lanes = 0), Fd(t, e, l, e.pendingProps));
      case 24:
        ha(e, fe, t.memoizedState.cache);
    }
    return ta(t, e, l);
  }
  function ch(t, e, l) {
    if (t !== null)
      if (t.memoizedProps !== e.pendingProps) oe = !0;
      else {
        if (!yf(t, l) && (e.flags & 128) === 0) return ((oe = !1), Ly(t, e, l));
        oe = (t.flags & 131072) !== 0;
      }
    else ((oe = !1), zt && (e.flags & 1048576) !== 0 && Yo(e, Cu, e.index));
    switch (((e.lanes = 0), e.tag)) {
      case 16:
        t: {
          var a = e.pendingProps;
          if (((t = tn(e.elementType)), (e.type = t), typeof t == "function"))
            Ss(t)
              ? ((a = nn(t, a)), (e.tag = 1), (e = eh(null, e, t, a, l)))
              : ((e.tag = 0), (e = sf(null, e, t, a, l)));
          else {
            if (t != null) {
              var n = t.$$typeof;
              if (n === J) {
                ((e.tag = 11), (e = Jd(null, e, t, a, l)));
                break t;
              } else if (n === ot) {
                ((e.tag = 14), (e = $d(null, e, t, a, l)));
                break t;
              } else if (n === st) {
                ((e.tag = 10), (e.type = t), (e = ih(null, e, l)));
                break t;
              }
            }
            throw ((e = Ht(t) || t), Error(o(306, e, "")));
          }
        }
        return e;
      case 0:
        return sf(t, e, e.type, e.pendingProps, l);
      case 1:
        return ((a = e.type), (n = nn(a, e.pendingProps)), eh(t, e, a, n, l));
      case 3:
        t: {
          if ((we(e, e.stateNode.containerInfo), t === null))
            throw Error(o(387));
          a = e.pendingProps;
          var u = e.memoizedState;
          ((n = u.element), Rs(t, e), Hu(e, a, null, l));
          var c = e.memoizedState;
          if (
            ((a = c.cache),
            ha(e, fe, a),
            a !== u.cache && Cs(e, [fe], l, !0),
            Uu(),
            (a = c.element),
            u.isDehydrated)
          )
            if (
              ((u = { element: a, isDehydrated: !1, cache: c.cache }),
              (e.updateQueue.baseState = u),
              (e.memoizedState = u),
              e.flags & 256)
            ) {
              e = lh(t, e, a, l);
              break t;
            } else if (a !== n) {
              ((n = al(Error(o(424)), e)), Ou(n), (e = lh(t, e, a, l)));
              break t;
            } else
              for (
                t = e.stateNode.containerInfo,
                  t.nodeType === 9
                    ? (t = t.body)
                    : (t = t.nodeName === "HTML" ? t.ownerDocument.body : t),
                  It = sl(t.firstChild),
                  ve = e,
                  zt = !0,
                  oa = null,
                  il = !0,
                  l = Fo(e, null, a, l),
                  e.child = l;
                l;
              )
                ((l.flags = (l.flags & -3) | 134221824), (l = l.sibling));
          else {
            if ((Ja(), a === n)) {
              e = ta(t, e, l);
              break t;
            }
            ye(t, e, a, l);
          }
          e = e.child;
        }
        return e;
      case 26:
        return (
          qn(t, e),
          t === null
            ? (l = wm(e.type, null, e.pendingProps, null))
              ? (e.memoizedState = l)
              : zt || (e.stateNode = om(e.type, e.pendingProps, Xt.current, e))
            : (e.memoizedState = wm(
                e.type,
                t.memoizedProps,
                e.pendingProps,
                t.memoizedState,
              )),
          null
        );
      case 27:
        return (
          xl(e),
          t === null &&
            zt &&
            ((a = e.stateNode = Cm(e.type, e.pendingProps, Xt.current)),
            (ve = e),
            (il = !0),
            (n = It),
            Ca(e.type) ? ((or = n), (It = sl(a.firstChild))) : (It = n)),
          ye(t, e, e.pendingProps.children, l),
          qn(t, e),
          t === null && (e.flags |= 4194304),
          e.child
        );
      case 5:
        return (
          t === null &&
            zt &&
            ((n = a = It) &&
              ((a = q1(a, e.type, e.pendingProps, il)),
              a !== null
                ? ((e.stateNode = a),
                  (ve = e),
                  (It = sl(a.firstChild)),
                  (il = !1),
                  (n = !0))
                : (n = !1)),
            n || da(e)),
          xl(e),
          (n = e.type),
          (u = e.pendingProps),
          (c = t !== null ? t.memoizedProps : null),
          (a = u.children),
          lr(n, u) ? (a = null) : c !== null && lr(n, c) && (e.flags |= 32),
          e.memoizedState !== null &&
            ((n = Xs(t, e, wy, null, null, l)), (eu._currentValue = n)),
          qn(t, e),
          ye(t, e, a, l),
          e.child
        );
      case 6:
        return (
          t === null &&
            zt &&
            ((t = l = It) &&
              ((l = Y1(l, e.pendingProps, il)),
              l !== null
                ? ((e.stateNode = l), (ve = e), (It = null), (t = !0))
                : (t = !1)),
            t || da(e)),
          null
        );
      case 13:
        return ah(t, e, l);
      case 4:
        return (
          we(e, e.stateNode.containerInfo),
          (a = e.pendingProps),
          t === null ? (e.child = ln(e, null, a, l)) : ye(t, e, a, l),
          e.child
        );
      case 11:
        return Jd(t, e, e.type, e.pendingProps, l);
      case 7:
        return ((a = e.pendingProps), qn(t, e), ye(t, e, a, l), e.child);
      case 8:
        return (ye(t, e, e.pendingProps.children, l), e.child);
      case 12:
        return (ye(t, e, e.pendingProps.children, l), e.child);
      case 10:
        return ih(t, e, l);
      case 9:
        return (
          (n = e.type._context),
          (a = e.pendingProps.children),
          Fa(e),
          (n = Te(n)),
          (a = a(n)),
          (e.flags |= 1),
          ye(t, e, a, l),
          e.child
        );
      case 14:
        return $d(t, e, e.type, e.pendingProps, l);
      case 15:
        return Wd(t, e, e.type, e.pendingProps, l);
      case 19:
        return mf(t, e, l);
      case 31:
        return Gy(t, e, l);
      case 22:
        return Fd(t, e, l, e.pendingProps);
      case 24:
        return (
          Fa(e),
          (a = Te(fe)),
          t === null
            ? ((n = As()),
              n === null &&
                ((n = $t),
                (u = Os()),
                (n.pooledCache = u),
                u.refCount++,
                u !== null && (n.pooledCacheLanes |= l),
                (n = u)),
              (e.memoizedState = { parent: a, cache: n }),
              Ds(e),
              ha(e, fe, n))
            : ((t.lanes & l) !== 0 && (Rs(t, e), Hu(e, null, null, l), Uu()),
              (n = t.memoizedState),
              (u = e.memoizedState),
              n.parent !== a
                ? ((n = { parent: a, cache: a }),
                  (e.memoizedState = n),
                  e.lanes === 0 &&
                    (e.memoizedState = e.updateQueue.baseState = n),
                  ha(e, fe, a))
                : ((a = u.cache),
                  ha(e, fe, a),
                  a !== n.cache && Cs(e, [fe], l, !0))),
          ye(t, e, e.pendingProps.children, l),
          e.child
        );
      case 30:
        return (
          e.stateNode === null &&
            (e.stateNode = {
              autoName: null,
              paired: null,
              clones: null,
              ref: null,
            }),
          (a = e.pendingProps),
          a.name != null && a.name !== "auto"
            ? (e.flags |= t === null ? 18882560 : 18874368)
            : zt && Ri(e),
          t !== null && t.memoizedProps.name !== a.name
            ? (e.flags |= 4194816)
            : qn(t, e),
          ye(t, e, a.children, l),
          e.child
        );
      case 29:
        throw e.pendingProps;
    }
    throw Error(o(156, e.tag));
  }
  function ea(t) {
    t.flags |= 4;
  }
  function gf(t, e, l, a, n) {
    var u;
    if (
      ((u = (t.mode & 32) !== 0) &&
        (u =
          l === null
            ? Hm(e, a)
            : Hm(e, a) && (a.src !== l.src || a.srcSet !== l.srcSet)),
      u)
    ) {
      if (((t.flags |= 16777216), (n & 335544128) === n))
        if (t.stateNode.complete) t.flags |= 8192;
        else if (Xh()) t.flags |= 8192;
        else throw ((en = Gi), ws);
    } else t.flags &= -16777217;
  }
  function sh(t, e) {
    if (e.type !== "stylesheet" || (e.state.loading & 4) !== 0)
      t.flags &= -16777217;
    else if (((t.flags |= 16777216), !qm(e)))
      if (Xh()) t.flags |= 8192;
      else throw ((en = Gi), ws);
  }
  function ic(t, e) {
    (e !== null && (t.flags |= 4),
      t.flags & 16384 &&
        ((e = t.tag !== 22 ? mu() : 536870912), (t.lanes |= e), (Xn |= e)));
  }
  function Xu(t, e) {
    if (!zt)
      switch (t.tailMode) {
        case "visible":
          break;
        case "collapsed":
          for (var l = t.tail, a = null; l !== null;)
            (l.alternate !== null && (a = l), (l = l.sibling));
          a === null
            ? e || t.tail === null
              ? (t.tail = null)
              : (t.tail.sibling = null)
            : (a.sibling = null);
          break;
        default:
          for (e = t.tail, l = null; e !== null;)
            (e.alternate !== null && (l = e), (e = e.sibling));
          l === null ? (t.tail = null) : (l.sibling = null);
      }
  }
  function Pt(t) {
    var e = t.alternate !== null && t.alternate.child === t.child,
      l = 0,
      a = 0;
    if (e)
      for (var n = t.child; n !== null;)
        ((l |= n.lanes | n.childLanes),
          (a |= n.subtreeFlags & 1206910976),
          (a |= n.flags & 1206910976),
          (n.return = t),
          (n = n.sibling));
    else
      for (n = t.child; n !== null;)
        ((l |= n.lanes | n.childLanes),
          (a |= n.subtreeFlags),
          (a |= n.flags),
          (n.return = t),
          (n = n.sibling));
    return ((t.subtreeFlags |= a), (t.childLanes = l), e);
  }
  function Vy(t, e, l) {
    var a = e.pendingProps;
    switch ((Ns(e), e.tag)) {
      case 16:
      case 15:
      case 0:
      case 11:
      case 7:
      case 8:
      case 12:
      case 9:
      case 14:
        return (Pt(e), null);
      case 1:
        return (Pt(e), null);
      case 3:
        return (
          (l = e.stateNode),
          (a = null),
          t !== null && (a = t.memoizedState.cache),
          e.memoizedState.cache !== a && (e.flags |= 2048),
          Fl(fe),
          ee(),
          l.pendingContext &&
            ((l.context = l.pendingContext), (l.pendingContext = null)),
          (t === null || t.child === null) &&
            (_n(e)
              ? ea(e)
              : t === null ||
                (t.memoizedState.isDehydrated && (e.flags & 256) === 0) ||
                ((e.flags |= 1024), zs())),
          Pt(e),
          null
        );
      case 26:
        var n = e.type,
          u = e.memoizedState;
        return (
          t === null
            ? (ea(e),
              u !== null ? (Pt(e), sh(e, u)) : (Pt(e), gf(e, n, null, a, l)))
            : u
              ? u !== t.memoizedState
                ? (ea(e), Pt(e), sh(e, u))
                : (Pt(e), (e.flags &= -16777217))
              : ((t = t.memoizedProps),
                t !== a && ea(e),
                Pt(e),
                gf(e, n, t, a, l)),
          null
        );
      case 27:
        if (
          (Sl(e),
          (l = Xt.current),
          (n = e.type),
          t !== null && e.stateNode != null)
        )
          t.memoizedProps !== a && ea(e);
        else {
          if (!a) {
            if (e.stateNode === null) throw Error(o(166));
            return (Pt(e), (e.subtreeFlags &= -33554433), null);
          }
          ((t = ge.current),
            _n(e) ? Bo(e) : ((t = Cm(n, a, l)), (e.stateNode = t), ea(e)));
        }
        return (Pt(e), (e.subtreeFlags &= -33554433), null);
      case 5:
        if ((Sl(e), (n = e.type), t !== null && e.stateNode != null))
          t.memoizedProps !== a && ea(e);
        else {
          if (!a) {
            if (e.stateNode === null) throw Error(o(166));
            return (Pt(e), (e.subtreeFlags &= -33554433), null);
          }
          if (((u = ge.current), _n(e))) Bo(e);
          else {
            var c = Pu(Xt.current);
            switch (u) {
              case 1:
                u = c.createElementNS("http://www.w3.org/2000/svg", n);
                break;
              case 2:
                u = c.createElementNS("http://www.w3.org/1998/Math/MathML", n);
                break;
              default:
                switch (n) {
                  case "svg":
                    u = c.createElementNS("http://www.w3.org/2000/svg", n);
                    break;
                  case "math":
                    u = c.createElementNS(
                      "http://www.w3.org/1998/Math/MathML",
                      n,
                    );
                    break;
                  case "script":
                    ((u = c.createElement("div")),
                      (u.innerHTML = "<script><\/script>"),
                      (u = u.removeChild(u.firstChild)));
                    break;
                  case "select":
                    ((u =
                      typeof a.is == "string"
                        ? c.createElement("select", { is: a.is })
                        : c.createElement("select")),
                      a.multiple
                        ? (u.multiple = !0)
                        : a.size && (u.size = a.size));
                    break;
                  default:
                    u =
                      typeof a.is == "string"
                        ? c.createElement(n, { is: a.is })
                        : c.createElement(n);
                }
            }
            ((u[me] = e), (u[je] = a));
            t: for (c = e.child; c !== null;) {
              if (c.tag === 5 || c.tag === 6) u.appendChild(c.stateNode);
              else if (c.tag !== 4 && c.tag !== 27 && c.child !== null) {
                ((c.child.return = c), (c = c.child));
                continue;
              }
              if (c === e) break t;
              for (; c.sibling === null;) {
                if (c.return === null || c.return === e) break t;
                c = c.return;
              }
              ((c.sibling.return = c.return), (c = c.sibling));
            }
            e.stateNode = u;
            t: switch ((Me(u, n, a), n)) {
              case "button":
              case "input":
              case "select":
              case "textarea":
                a = !!a.autoFocus;
                break t;
              case "img":
                a = !0;
                break t;
              default:
                a = !1;
            }
            a && ea(e);
          }
        }
        return (
          Pt(e),
          (e.subtreeFlags &= -33554433),
          gf(e, e.type, t === null ? null : t.memoizedProps, e.pendingProps, l),
          null
        );
      case 6:
        if (t && e.stateNode != null) t.memoizedProps !== a && ea(e);
        else {
          if (typeof a != "string" && e.stateNode === null) throw Error(o(166));
          if (((t = Xt.current), _n(e))) {
            if (
              ((t = e.stateNode),
              (l = e.memoizedProps),
              (a = null),
              (n = ve),
              n !== null)
            )
              switch (n.tag) {
                case 27:
                case 5:
                  a = n.memoizedProps;
              }
            ((t[me] = e),
              (t = !!(
                t.nodeValue === l ||
                (a !== null && a.suppressHydrationWarning === !0) ||
                cm(t.nodeValue, l)
              )),
              t || da(e, !0));
          } else
            ((t = Pu(t).createTextNode(a)), (t[me] = e), (e.stateNode = t));
        }
        return (Pt(e), null);
      case 31:
        if (((l = e.memoizedState), t === null || t.memoizedState !== null)) {
          if (((a = _n(e)), l !== null)) {
            if (t === null) {
              if (!a) throw Error(o(318));
              if (
                ((t = e.memoizedState),
                (t = t !== null ? t.dehydrated : null),
                !t)
              )
                throw Error(o(557));
              t[me] = e;
            } else
              (Ja(),
                (e.flags & 128) === 0 && (e.memoizedState = null),
                (e.flags |= 4));
            (Pt(e), (t = !1));
          } else
            ((l = zs()),
              t !== null &&
                t.memoizedState !== null &&
                (t.memoizedState.hydrationErrors = l),
              (t = !0));
          if (!t) return e.flags & 256 ? (Ze(e), e) : (Ze(e), null);
          if ((e.flags & 128) !== 0) throw Error(o(558));
        }
        return (Pt(e), null);
      case 13:
        if (
          ((a = e.memoizedState),
          t === null ||
            (t.memoizedState !== null && t.memoizedState.dehydrated !== null))
        ) {
          if (((n = _n(e)), a !== null && a.dehydrated !== null)) {
            if (t === null) {
              if (!n) throw Error(o(318));
              if (
                ((n = e.memoizedState),
                (n = n !== null ? n.dehydrated : null),
                !n)
              )
                throw Error(o(317));
              n[me] = e;
            } else
              (Ja(),
                (e.flags & 128) === 0 && (e.memoizedState = null),
                (e.flags |= 4));
            (Pt(e), (n = !1));
          } else
            ((n = zs()),
              t !== null &&
                t.memoizedState !== null &&
                (t.memoizedState.hydrationErrors = n),
              (n = !0));
          if (!n) return e.flags & 256 ? (Ze(e), e) : (Ze(e), null);
        }
        return (
          Ze(e),
          (e.flags & 128) !== 0
            ? ((e.lanes = l), e)
            : ((l = a !== null),
              (t = t !== null && t.memoizedState !== null),
              l &&
                ((a = e.child),
                (n = null),
                a.alternate !== null &&
                  a.alternate.memoizedState !== null &&
                  a.alternate.memoizedState.cachePool !== null &&
                  (n = a.alternate.memoizedState.cachePool.pool),
                (u = null),
                a.memoizedState !== null &&
                  a.memoizedState.cachePool !== null &&
                  (u = a.memoizedState.cachePool.pool),
                u !== n && (a.flags |= 2048)),
              l !== t && l && (e.child.flags |= 8192),
              ic(e, e.updateQueue),
              Pt(e),
              null)
        );
      case 4:
        return (
          ee(),
          t === null && Ff(e.stateNode.containerInfo),
          (e.flags |= 67108864),
          Pt(e),
          null
        );
      case 10:
        return (Fl(e.type), Pt(e), null);
      case 19:
        if ((Bs(e), (a = e.memoizedState), a === null)) return (Pt(e), null);
        if (((n = (e.flags & 128) !== 0), (u = a.rendering), u === null))
          if (n) Xu(a, !1);
          else {
            if (ie !== 0 || (t !== null && (t.flags & 128) !== 0))
              for (t = e.child; t !== null;) {
                if (((u = Qi(t)), u !== null)) {
                  for (
                    e.flags |= 128,
                      Xu(a, !1),
                      t = u.updateQueue,
                      e.updateQueue = t,
                      ic(e, t),
                      e.subtreeFlags = 0,
                      t = l,
                      l = e.child;
                    l !== null;
                  )
                    (Uo(l, t), (l = l.sibling));
                  return (
                    qu(e, (Ee.current & 1) | 2),
                    zt && $l(e, a.treeForkCount),
                    e.child
                  );
                }
                t = t.sibling;
              }
            a.tail !== null &&
              De() > pc &&
              ((e.flags |= 128), (n = !0), Xu(a, !1), (e.lanes = 4194304));
          }
        else {
          if (!n)
            if (((t = Qi(u)), t !== null)) {
              if (
                ((e.flags |= 128),
                (n = !0),
                (t = t.updateQueue),
                (e.updateQueue = t),
                ic(e, t),
                Xu(a, !0),
                a.tail === null &&
                  a.tailMode !== "collapsed" &&
                  a.tailMode !== "visible" &&
                  !u.alternate &&
                  !zt)
              )
                return (Pt(e), null);
            } else
              2 * De() - a.renderingStartTime > pc &&
                l !== 536870912 &&
                ((e.flags |= 128), (n = !0), Xu(a, !1), (e.lanes = 4194304));
          a.isBackwards
            ? ((u.sibling = e.child), (e.child = u))
            : ((t = a.last),
              t !== null ? (t.sibling = u) : (e.child = u),
              (a.last = u));
        }
        if (a.tail !== null) {
          t = a.tail;
          t: {
            for (l = t; l !== null;) {
              if (l.alternate !== null) {
                l = !1;
                break t;
              }
              l = l.sibling;
            }
            l = !0;
          }
          return (
            (a.rendering = t),
            (a.tail = t.sibling),
            (a.renderingStartTime = De()),
            (t.sibling = null),
            (u = Ee.current),
            (u = n ? (u & 1) | 2 : u & 1),
            a.tailMode === "visible" || a.tailMode === "collapsed" || !l || zt
              ? qu(e, u)
              : ((l = u), Bt(Ne, e), Bt(Ee, l), _e === null && (_e = e)),
            zt && $l(e, a.treeForkCount),
            t
          );
        }
        return (Pt(e), null);
      case 22:
      case 23:
        return (
          Ze(e),
          Ys(),
          (a = e.memoizedState !== null),
          t !== null
            ? (t.memoizedState !== null) !== a && (e.flags |= 8192)
            : a && (e.flags |= 8192),
          a
            ? (l & 536870912) !== 0 &&
              (e.flags & 128) === 0 &&
              (Pt(e), e.subtreeFlags & 6 && (e.flags |= 8192))
            : Pt(e),
          (l = e.updateQueue),
          l !== null && ic(e, l.retryQueue),
          (l = null),
          t !== null &&
            t.memoizedState !== null &&
            t.memoizedState.cachePool !== null &&
            (l = t.memoizedState.cachePool.pool),
          (a = null),
          e.memoizedState !== null &&
            e.memoizedState.cachePool !== null &&
            (a = e.memoizedState.cachePool.pool),
          a !== l && (e.flags |= 2048),
          t !== null && qt(Pa),
          null
        );
      case 24:
        return (
          (l = null),
          t !== null && (l = t.memoizedState.cache),
          e.memoizedState.cache !== l && (e.flags |= 2048),
          Fl(fe),
          Pt(e),
          null
        );
      case 25:
        return null;
      case 30:
        return ((e.flags |= 33554432), Pt(e), null);
    }
    throw Error(o(156, e.tag));
  }
  function Qy(t, e) {
    switch ((Ns(e), e.tag)) {
      case 1:
        return (
          (t = e.flags),
          t & 65536 ? ((e.flags = (t & -65537) | 128), e) : null
        );
      case 3:
        return (
          Fl(fe),
          ee(),
          (t = e.flags),
          (t & 65536) !== 0 && (t & 128) === 0
            ? ((e.flags = (t & -65537) | 128), e)
            : null
        );
      case 26:
      case 27:
      case 5:
        return (Sl(e), null);
      case 31:
        if (e.memoizedState !== null) {
          if ((Ze(e), e.alternate === null)) throw Error(o(340));
          Ja();
        }
        return (
          (t = e.flags),
          t & 65536 ? ((e.flags = (t & -65537) | 128), e) : null
        );
      case 13:
        if (
          (Ze(e), (t = e.memoizedState), t !== null && t.dehydrated !== null)
        ) {
          if (e.alternate === null) throw Error(o(340));
          Ja();
        }
        return (
          (t = e.flags),
          t & 65536 ? ((e.flags = (t & -65537) | 128), e) : null
        );
      case 19:
        return (
          Bs(e),
          (t = e.flags),
          t & 65536
            ? ((e.flags = (t & -65537) | 128),
              (t = e.memoizedState),
              t !== null && ((t.rendering = null), (t.tail = null)),
              (e.flags |= 4),
              e)
            : null
        );
      case 4:
        return (ee(), null);
      case 10:
        return (Fl(e.type), null);
      case 22:
      case 23:
        return (
          Ze(e),
          Ys(),
          t !== null && qt(Pa),
          (t = e.flags),
          t & 65536 ? ((e.flags = (t & -65537) | 128), e) : null
        );
      case 24:
        return (Fl(fe), null);
      case 25:
        return null;
      default:
        return null;
    }
  }
  function fh(t, e) {
    switch ((Ns(e), e.tag)) {
      case 3:
        (Fl(fe), ee());
        break;
      case 26:
      case 27:
      case 5:
        Sl(e);
        break;
      case 4:
        ee();
        break;
      case 31:
        e.memoizedState !== null && Ze(e);
        break;
      case 13:
        Ze(e);
        break;
      case 19:
        Bs(e);
        break;
      case 10:
        Fl(e.type);
        break;
      case 22:
      case 23:
        (Ze(e), Ys(), t !== null && qt(Pa));
        break;
      case 24:
        Fl(fe);
    }
  }
  function Lu(t, e) {
    try {
      var l = e.updateQueue,
        a = l !== null ? l.lastEffect : null;
      if (a !== null) {
        var n = a.next;
        l = n;
        do {
          if ((l.tag & t) === t) {
            a = void 0;
            var u = l.create,
              c = l.inst;
            ((a = u()), (c.destroy = a));
          }
          l = l.next;
        } while (l !== n);
      }
    } catch (f) {
      Qt(e, e.return, f);
    }
  }
  function Sa(t, e, l) {
    try {
      var a = e.updateQueue,
        n = a !== null ? a.lastEffect : null;
      if (n !== null) {
        var u = n.next;
        a = u;
        do {
          if ((a.tag & t) === t) {
            var c = a.inst,
              f = c.destroy;
            if (f !== void 0) {
              ((c.destroy = void 0), (n = e));
              var h = l,
                T = f;
              try {
                T();
              } catch (_) {
                Qt(n, h, _);
              }
            }
          }
          a = a.next;
        } while (a !== u);
      }
    } catch (_) {
      Qt(e, e.return, _);
    }
  }
  function rh(t) {
    var e = t.updateQueue;
    if (e !== null) {
      var l = t.stateNode;
      try {
        Po(e, l);
      } catch (a) {
        Qt(t, t.return, a);
      }
    }
  }
  function oh(t, e, l) {
    ((l.props = nn(t.type, t.memoizedProps)), (l.state = t.memoizedState));
    try {
      l.componentWillUnmount();
    } catch (a) {
      Qt(t, e, a);
    }
  }
  function Al(t, e) {
    try {
      var l = t.ref;
      if (l !== null) {
        switch (t.tag) {
          case 26:
          case 27:
          case 5:
            var a = t.stateNode;
            break;
          case 30:
            var n = t.stateNode,
              u = Zl(t.memoizedProps, n);
            ((n.ref === null || n.ref.name !== u) && (n.ref = pm(u)),
              (a = n.ref));
            break;
          case 7:
            if (t.stateNode === null) {
              var c = new Fe(t);
              (x(t.child, !1, U1, c, void 0, void 0), (t.stateNode = c));
            }
            a = t.stateNode;
            break;
          default:
            a = t.stateNode;
        }
        typeof l == "function" ? (t.refCleanup = l(a)) : (l.current = a);
      }
    } catch (f) {
      Qt(t, e, f);
    }
  }
  function ze(t, e) {
    var l = t.ref,
      a = t.refCleanup;
    if (l !== null)
      if (typeof a == "function")
        try {
          a();
        } catch (n) {
          Qt(t, e, n);
        } finally {
          ((t.refCleanup = null),
            (t = t.alternate),
            t != null && (t.refCleanup = null));
        }
      else if (typeof l == "function")
        try {
          l(null);
        } catch (n) {
          Qt(t, e, n);
        }
      else l.current = null;
  }
  function cc(t, e) {
    if (
      (t.tag === 5 || t.tag === 27 || t.tag === 6) &&
      t.alternate === null &&
      e !== null
    )
      for (var l = 0; l < e.length; l++) Nm(t.stateNode, e[l]);
  }
  function dh(t) {
    for (
      var e = t.return;
      e !== null && (pf(e) && Nm(t.stateNode, e.stateNode), !vf(e));
    )
      e = e.return;
  }
  function Vu(t) {
    for (
      var e = t.return;
      e !== null && (pf(e) && H1(t.stateNode, e.stateNode), !vf(e));
    )
      e = e.return;
  }
  function vf(t) {
    return t.tag === 5 || t.tag === 3 || t.tag === 27;
  }
  function pf(t) {
    return t && t.tag === 7 && t.stateNode !== null;
  }
  function bf(t) {
    var e = t.type,
      l = t.memoizedProps,
      a = t.stateNode;
    try {
      t: switch (e) {
        case "button":
        case "input":
        case "select":
        case "textarea":
          l.autoFocus && a.focus();
          break t;
        case "img":
          l.src ? (a.src = l.src) : l.srcSet && (a.srcset = l.srcSet);
      }
    } catch (n) {
      Qt(t, t.return, n);
    }
  }
  function xf(t, e, l) {
    try {
      var a = t.stateNode;
      (v1(a, t.type, l, e), (a[je] = e));
    } catch (n) {
      Qt(t, t.return, n);
    }
  }
  function hh(t) {
    return (
      t.tag === 5 ||
      t.tag === 3 ||
      t.tag === 26 ||
      (t.tag === 27 && Ca(t.type)) ||
      t.tag === 4
    );
  }
  function Sf(t) {
    t: for (;;) {
      for (; t.sibling === null;) {
        if (t.return === null || hh(t.return)) return null;
        t = t.return;
      }
      for (
        t.sibling.return = t.return, t = t.sibling;
        t.tag !== 5 && t.tag !== 6 && t.tag !== 18;
      ) {
        if (
          (t.tag === 27 && Ca(t.type)) ||
          t.flags & 2 ||
          t.child === null ||
          t.tag === 4
        )
          continue t;
        ((t.child.return = t), (t = t.child));
      }
      if (!(t.flags & 2)) return t.stateNode;
    }
  }
  function jf(t, e, l, a) {
    var n = t.tag;
    if (n === 5 || n === 6)
      ((n = t.stateNode),
        e
          ? (l.nodeType === 9
              ? l.body
              : l.nodeName === "HTML"
                ? l.ownerDocument.body
                : l
            ).insertBefore(n, e)
          : ((e =
              l.nodeType === 9
                ? l.body
                : l.nodeName === "HTML"
                  ? l.ownerDocument.body
                  : l),
            e.appendChild(n),
            (l = l._reactRootContainer),
            l != null || e.onclick !== null || (e.onclick = Cl)),
        cc(t, a),
        (kt = !0));
    else if (
      n !== 4 &&
      (n === 27 &&
        (cc(t, a), (a = null), Ca(t.type) && ((l = t.stateNode), (e = null))),
      (t = t.child),
      t !== null)
    )
      for (jf(t, e, l, a), t = t.sibling; t !== null;)
        (jf(t, e, l, a), (t = t.sibling));
  }
  function sc(t, e, l, a) {
    var n = t.tag;
    if (n === 5 || n === 6)
      ((n = t.stateNode),
        e ? l.insertBefore(n, e) : l.appendChild(n),
        cc(t, a),
        (kt = !0));
    else if (
      n !== 4 &&
      (n === 27 && (cc(t, a), (a = null), Ca(t.type) && (l = t.stateNode)),
      (t = t.child),
      t !== null)
    )
      for (sc(t, e, l, a), t = t.sibling; t !== null;)
        (sc(t, e, l, a), (t = t.sibling));
  }
  function mh(t) {
    var e = t.stateNode,
      l = t.memoizedProps;
    try {
      for (var a = t.type, n = e.attributes; n.length;)
        e.removeAttributeNode(n[0]);
      (Me(e, a, l), (e[me] = t), (e[je] = l));
    } catch (u) {
      Qt(t, t.return, u);
    }
  }
  var fc = !1,
    Ke = null;
  function yh(t) {
    (t.tag === 30 || (t.subtreeFlags & 33554432) !== 0) && (fc = !0);
  }
  var wl = null;
  function gh() {
    var t = wl;
    return ((wl = null), t);
  }
  var Be = 0;
  function Yn(t, e, l, a, n) {
    return ((Be = 0), vh(t.child, e, l, a, n));
  }
  function vh(t, e, l, a, n) {
    for (var u = !1; t !== null;) {
      if (t.tag === 5) {
        var c = t.stateNode;
        if (a !== null) {
          var f = ur(c);
          (a.push(f), f.view && (u = !0));
        } else u || (ur(c).view && (u = !0));
        ((fc = !0), gm(c, Be === 0 ? e : e + "_" + Be, l), Be++);
      } else
        (t.tag !== 22 || t.memoizedState === null) &&
          ((t.tag === 30 && n) || (vh(t.child, e, l, a, n) && (u = !0)));
      t = t.sibling;
    }
    return u;
  }
  function Dl(t, e) {
    for (; t !== null;)
      (t.tag === 5
        ? vm(t.stateNode, t.memoizedProps)
        : (t.tag !== 22 || t.memoizedState === null) &&
          ((t.tag === 30 && e) || Dl(t.child, e)),
        (t = t.sibling));
  }
  function rc(t) {
    if ((t.subtreeFlags & 18874368) !== 0)
      for (t = t.child; t !== null;) {
        if (
          (t.tag !== 22 || t.memoizedState === null) &&
          (rc(t),
          t.tag === 30 && (t.flags & 18874368) !== 0 && t.stateNode.paired)
        ) {
          var e = t.memoizedProps;
          if (e.name == null || e.name === "auto") throw Error(o(544));
          var l = e.name;
          ((e = Kl(e.default, e.share)),
            e !== "none" && (Yn(t, l, e, null, !1) || Dl(t.child, !1)));
        }
        t = t.sibling;
      }
  }
  function Tf(t, e) {
    if (t.tag === 30) {
      var l = t.stateNode,
        a = t.memoizedProps,
        n = Zl(a, l),
        u = Kl(a.default, l.paired ? a.share : a.enter);
      u !== "none"
        ? Yn(t, n, u, null, !1)
          ? (rc(t), l.paired || e || Zn(t, a.onEnter))
          : Dl(t.child, !1)
        : rc(t);
    } else if ((t.subtreeFlags & 33554432) !== 0)
      for (t = t.child; t !== null;) (Tf(t, e), (t = t.sibling));
    else rc(t);
  }
  function Nf(t) {
    if (Ke !== null && Ke.size !== 0) {
      var e = Ke;
      if ((t.subtreeFlags & 18874368) !== 0)
        for (t = t.child; t !== null;) {
          if (t.tag !== 22 || t.memoizedState === null) {
            if (t.tag === 30 && (t.flags & 18874368) !== 0) {
              var l = t.memoizedProps,
                a = l.name;
              if (a != null && a !== "auto") {
                var n = e.get(a);
                if (n !== void 0) {
                  var u = Kl(l.default, l.share);
                  if (
                    (u !== "none" &&
                      (Yn(t, a, u, null, !1)
                        ? ((u = t.stateNode),
                          (n.paired = u),
                          (u.paired = n),
                          Zn(t, l.onShare))
                        : Dl(t.child, !1)),
                    e.delete(a),
                    e.size === 0)
                  )
                    break;
                }
              }
            }
            Nf(t);
          }
          t = t.sibling;
        }
    }
  }
  function Ef(t) {
    if (t.tag === 30) {
      var e = t.memoizedProps,
        l = Zl(e, t.stateNode),
        a = Ke !== null ? Ke.get(l) : void 0,
        n = Kl(e.default, a !== void 0 ? e.share : e.exit);
      (n !== "none" &&
        (Yn(t, l, n, null, !1)
          ? a !== void 0
            ? ((n = t.stateNode),
              (a.paired = n),
              (n.paired = a),
              Ke.delete(l),
              Zn(t, e.onShare))
            : Zn(t, e.onExit)
          : Dl(t.child, !1)),
        Ke !== null && Nf(t));
    } else if ((t.subtreeFlags & 33554432) !== 0)
      for (t = t.child; t !== null;) (Ef(t), (t = t.sibling));
    else Ke !== null && Nf(t);
  }
  function ph(t) {
    for (t = t.child; t !== null;) {
      if (t.tag === 30) {
        var e = t.memoizedProps,
          l = Zl(e, t.stateNode);
        ((e = Kl(e.default, e.update)),
          (t.flags &= -5),
          e !== "none" && Yn(t, l, e, (t.memoizedState = []), !1));
      } else (t.subtreeFlags & 33554432) !== 0 && ph(t);
      t = t.sibling;
    }
  }
  function zf(t) {
    if ((t.subtreeFlags & 18874368) !== 0)
      for (t = t.child; t !== null;) {
        if (t.tag !== 22 || t.memoizedState === null) {
          if (t.tag === 30 && (t.flags & 18874368) !== 0) {
            var e = t.stateNode;
            e.paired !== null && ((e.paired = null), Dl(t.child, !1));
          }
          zf(t);
        }
        t = t.sibling;
      }
  }
  function oc(t) {
    if (t.tag === 30) ((t.stateNode.paired = null), Dl(t.child, !1), zf(t));
    else if ((t.subtreeFlags & 33554432) !== 0)
      for (t = t.child; t !== null;) (oc(t), (t = t.sibling));
    else zf(t);
  }
  function bh(t) {
    for (t = t.child; t !== null;)
      (t.tag === 30
        ? Dl(t.child, !1)
        : (t.subtreeFlags & 33554432) !== 0 && bh(t),
        (t = t.sibling));
  }
  function Mf(t, e, l, a, n, u, c) {
    for (var f = !1; e !== null;) {
      if (e.tag === 5) {
        var h = e.stateNode;
        if (u !== null && Be < u.length) {
          var T = u[Be],
            _ = ur(h);
          (T.view || _.view) && (f = !0);
          var X;
          if ((X = (t.flags & 4) === 0))
            if (_.clip) X = !0;
            else {
              X = T.rect;
              var S = _.rect;
              X =
                X.y !== S.y ||
                X.x !== S.x ||
                X.height !== S.height ||
                X.width !== S.width;
            }
          (X && (t.flags |= 4),
            _.abs
              ? (_ = !T.abs)
              : ((T = T.rect),
                (_ = _.rect),
                (_ = T.height !== _.height || T.width !== _.width)),
            _ && (t.flags |= 32));
        } else t.flags |= 32;
        ((t.flags & 4) !== 0 && gm(h, Be === 0 ? l : l + "_" + Be, n),
          (f && (t.flags & 4) !== 0) ||
            (wl === null && (wl = []),
            wl.push(h, Be === 0 ? a : a + "_" + Be, e.memoizedProps)),
          Be++);
      } else
        (e.tag !== 22 || e.memoizedState === null) &&
          (e.tag === 30 && c
            ? (t.flags |= e.flags & 32)
            : Mf(t, e.child, l, a, n, u, c) && (f = !0));
      e = e.sibling;
    }
    return f;
  }
  function xh(t, e) {
    for (t = t.child; t !== null;) {
      if (t.tag === 30) {
        var l = t.memoizedProps,
          a = t.stateNode,
          n = Zl(l, a),
          u = Kl(l.default, l.update),
          c;
        ((c = t.memoizedState), (t.memoizedState = null), (a = t));
        var f = t.child;
        ((Be = 0),
          (n = Mf(a, f, n, n, u, c, !1)),
          (t.flags & 4) !== 0 && n && Zn(t, l.onUpdate));
      } else (t.subtreeFlags & 33554432) !== 0 && xh(t);
      t = t.sibling;
    }
  }
  var pe = !1,
    Lt = !1,
    Rl = !1,
    Cf = !1,
    Sh = typeof WeakSet == "function" ? WeakSet : Set,
    be = null,
    Ul = !1,
    Qu = !1,
    dc = !1,
    Of = !1;
  function Zy(t, e, l) {
    if (((t = t.containerInfo), (tr = lu), (t = Eo(t)), ms(t))) {
      if ("selectionStart" in t)
        var a = { start: t.selectionStart, end: t.selectionEnd };
      else
        t: {
          a = ((a = t.ownerDocument) && a.defaultView) || window;
          var n = a.getSelection && a.getSelection();
          if (n && n.rangeCount !== 0) {
            a = n.anchorNode;
            var u = n.anchorOffset,
              c = n.focusNode;
            n = n.focusOffset;
            try {
              (a.nodeType, c.nodeType);
            } catch {
              a = null;
              break t;
            }
            var f = 0,
              h = -1,
              T = -1,
              _ = 0,
              X = 0,
              S = t,
              O = null;
            e: for (;;) {
              for (
                var lt;
                S !== a || (u !== 0 && S.nodeType !== 3) || (h = f + u),
                  S !== c || (n !== 0 && S.nodeType !== 3) || (T = f + n),
                  S.nodeType === 3 && (f += S.nodeValue.length),
                  (lt = S.firstChild) !== null;
              )
                ((O = S), (S = lt));
              for (;;) {
                if (S === t) break e;
                if (
                  (O === a && ++_ === u && (h = f),
                  O === c && ++X === n && (T = f),
                  (lt = S.nextSibling) !== null)
                )
                  break;
                ((S = O), (O = S.parentNode));
              }
              S = lt;
            }
            a = h === -1 || T === -1 ? null : { start: h, end: T };
          } else a = null;
        }
      a = a || { start: 0, end: 0 };
    } else a = null;
    for (
      er = { focusedElem: t, selectionRange: a },
        lu = !1,
        l = (l & 335544064) === l,
        be = e,
        e = l ? 9270 : 1024;
      be !== null;
    ) {
      if (((t = be), l && ((a = t.deletions), a !== null)))
        for (u = 0; u < a.length; u++) l && Ef(a[u]);
      if (t.alternate === null && (t.flags & 2) !== 0) (l && yh(t), hc(l));
      else {
        if (t.tag === 22) {
          if (((a = t.alternate), t.memoizedState !== null)) {
            (a !== null && a.memoizedState === null && l && Ef(a), hc(l));
            continue;
          } else if (a !== null && a.memoizedState !== null) {
            (l && yh(t), hc(l));
            continue;
          }
        }
        ((a = t.child),
          (t.subtreeFlags & e) !== 0 && a !== null
            ? ((a.return = t), (be = a))
            : (l && ph(t), hc(l)));
      }
    }
    Ke = null;
  }
  function hc(t) {
    for (; be !== null;) {
      var e = be,
        l = t,
        a = e.alternate,
        n = e.flags;
      switch (e.tag) {
        case 0:
        case 11:
        case 15:
          break;
        case 1:
          if ((n & 1024) !== 0 && a !== null) {
            ((l = void 0), (n = a.memoizedProps), (a = a.memoizedState));
            var u = e.stateNode;
            try {
              var c = nn(e.type, n);
              ((l = u.getSnapshotBeforeUpdate(c, a)),
                (u.__reactInternalSnapshotBeforeUpdate = l));
            } catch (f) {
              Qt(e, e.return, f);
            }
          }
          break;
        case 3:
          if ((n & 1024) !== 0) {
            if (((a = e.stateNode.containerInfo), (l = a.nodeType), l === 9))
              sr(a);
            else if (l === 1)
              switch (a.nodeName) {
                case "HEAD":
                case "HTML":
                case "BODY":
                  sr(a);
                  break;
                default:
                  a.textContent = "";
              }
          }
          break;
        case 5:
        case 26:
        case 27:
        case 6:
        case 4:
        case 17:
          break;
        case 30:
          l &&
            a !== null &&
            ((l = Zl(a.memoizedProps, a.stateNode)),
            (n = e.memoizedProps),
            (n = Kl(n.default, n.update)),
            n !== "none" && Yn(a, l, n, (a.memoizedState = []), !0));
          break;
        default:
          if ((n & 1024) !== 0) throw Error(o(163));
      }
      if (((a = e.sibling), a !== null)) {
        ((a.return = e.return), (be = a));
        break;
      }
      be = e.return;
    }
  }
  function jh(t, e, l) {
    var a = l.flags;
    switch (l.tag) {
      case 0:
      case 11:
      case 15:
        (Hl(t, l), a & 4 && Lu(5, l));
        break;
      case 1:
        if ((Hl(t, l), a & 4))
          if (((t = l.stateNode), e === null))
            try {
              t.componentDidMount();
            } catch (c) {
              Qt(l, l.return, c);
            }
          else {
            var n = nn(l.type, e.memoizedProps);
            e = e.memoizedState;
            try {
              t.componentDidUpdate(n, e, t.__reactInternalSnapshotBeforeUpdate);
            } catch (c) {
              Qt(l, l.return, c);
            }
          }
        (a & 64 && rh(l), a & 512 && Al(l, l.return));
        break;
      case 3:
        if ((Hl(t, l), a & 64 && ((t = l.updateQueue), t !== null))) {
          if (((e = null), l.child !== null))
            switch (l.child.tag) {
              case 27:
              case 5:
                e = l.child.stateNode;
                break;
              case 1:
                e = l.child.stateNode;
            }
          try {
            Po(t, e);
          } catch (c) {
            Qt(l, l.return, c);
          }
        }
        break;
      case 27:
        e === null && a & 4 && mh(l);
      case 26:
      case 5:
        (Hl(t, l), e === null && a & 4 && bf(l), a & 512 && Al(l, l.return));
        break;
      case 12:
        Hl(t, l);
        break;
      case 31:
        (Hl(t, l), a & 4 && zh(t, l));
        break;
      case 13:
        (Hl(t, l),
          a & 4 && Mh(t, l),
          a & 64 &&
            ((t = l.memoizedState),
            t !== null &&
              ((t = t.dehydrated),
              t !== null && ((l = n1.bind(null, l)), k1(t, l)))));
        break;
      case 22:
        if (((a = l.memoizedState !== null || pe), !a)) {
          var u = (e !== null && e.memoizedState !== null) || Lt;
          ((e = pe),
            (n = Lt),
            (pe = a),
            (Lt = u) && !n
              ? ((a = 2),
                (l.subtreeFlags & 8772) !== 0 && (a |= 1),
                gl(t, l, a))
              : Hl(t, l),
            (pe = e),
            (Lt = n));
        }
        break;
      case 30:
        (Hl(t, l), a & 512 && Al(l, l.return));
        break;
      case 7:
        a & 512 && Al(l, l.return);
      default:
        Hl(t, l);
    }
  }
  function _f(t, e) {
    for (t = t.child; t !== null;) (Th(t, e), (t = t.sibling));
  }
  function Th(t, e) {
    switch (t.tag) {
      case 5:
      case 26:
        try {
          var l = t.stateNode;
          if (e) {
            var a = l.style;
            typeof a.setProperty == "function"
              ? a.setProperty("display", "none", "important")
              : (a.display = "none");
          } else {
            var n = t.stateNode,
              u = t.memoizedProps.style,
              c = u != null && u.hasOwnProperty("display") ? u.display : null;
            n.style.display =
              c == null || typeof c == "boolean" ? "" : ("" + c).trim();
          }
        } catch (h) {
          Qt(t, t.return, h);
        }
        Af(t, e);
        break;
      case 6:
        try {
          ((t.stateNode.nodeValue = e ? "" : t.memoizedProps), (kt = !0));
        } catch (h) {
          Qt(t, t.return, h);
        }
        break;
      case 18:
        try {
          var f = t.stateNode;
          e ? ym(f, !0) : ym(t.stateNode, !1);
        } catch (h) {
          Qt(t, t.return, h);
        }
        break;
      case 22:
      case 23:
        t.memoizedState === null && _f(t, e);
        break;
      default:
        _f(t, e);
    }
  }
  function Af(t, e) {
    if (t.subtreeFlags & 67108864)
      for (t = t.child; t !== null;) {
        t: {
          var l = t,
            a = e;
          switch (l.tag) {
            case 4:
              Th(l, a);
              break t;
            case 22:
              l.memoizedState === null && Af(l, a);
              break t;
            default:
              Af(l, a);
          }
        }
        t = t.sibling;
      }
  }
  function Nh(t) {
    var e = t.alternate;
    (e !== null && ((t.alternate = null), Nh(e)),
      (t.child = null),
      (t.deletions = null),
      (t.sibling = null),
      t.tag === 5 && ((e = t.stateNode), e !== null && vn(e)),
      (t.stateNode = null),
      (t.return = null),
      (t.dependencies = null),
      (t.memoizedProps = null),
      (t.memoizedState = null),
      (t.pendingProps = null),
      (t.stateNode = null),
      (t.updateQueue = null));
  }
  var te = null,
    Ge = !1;
  function ml(t, e, l) {
    for (l = l.child; l !== null;) (Eh(t, e, l), (l = l.sibling));
  }
  function Eh(t, e, l) {
    if (Ct && typeof Ct.onCommitFiberUnmount == "function")
      try {
        Ct.onCommitFiberUnmount(Gl, l);
      } catch {}
    switch (l.tag) {
      case 26:
        (Lt || ze(l, e),
          ml(t, e, l),
          l.memoizedState
            ? l.memoizedState.count--
            : l.stateNode &&
              !Lt &&
              ((l = l.stateNode), l.parentNode.removeChild(l)));
        break;
      case 27:
        (Lt || ze(l, e), Vu(l));
        var a = te,
          n = Ge;
        (Ca(l.type) && ((te = l.stateNode), (Ge = !1)),
          ml(t, e, l),
          Om(l.stateNode, l.type, l.memoizedProps),
          (te = a),
          (Ge = n));
        break;
      case 5:
        (Lt || ze(l, e), Vu(l));
      case 6:
        if (
          (l.tag === 6 && Vu(l),
          (a = te),
          (n = Ge),
          (te = null),
          ml(t, e, l),
          (te = a),
          (Ge = n),
          te !== null)
        )
          if (Ge)
            try {
              ((te.nodeType === 9
                ? te.body
                : te.nodeName === "HTML"
                  ? te.ownerDocument.body
                  : te
              ).removeChild(l.stateNode),
                (kt = !0));
            } catch (u) {
              Qt(l, e, u);
            }
          else
            try {
              (te.removeChild(l.stateNode), (kt = !0));
            } catch (u) {
              Qt(l, e, u);
            }
        break;
      case 18:
        te !== null &&
          (Ge
            ? ((t = te),
              mm(
                t.nodeType === 9
                  ? t.body
                  : t.nodeName === "HTML"
                    ? t.ownerDocument.body
                    : t,
                l.stateNode,
              ),
              au(t))
            : mm(te, l.stateNode));
        break;
      case 4:
        ((a = te),
          (n = Ge),
          (te = l.stateNode.containerInfo),
          (Ge = !0),
          ml(t, e, l),
          (te = a),
          (Ge = n));
        break;
      case 0:
      case 11:
      case 14:
      case 15:
        (Sa(2, l, e), Lt || Sa(4, l, e), ml(t, e, l));
        break;
      case 1:
        (Lt ||
          (ze(l, e),
          (a = l.stateNode),
          typeof a.componentWillUnmount == "function" && oh(l, e, a)),
          ml(t, e, l));
        break;
      case 21:
        ml(t, e, l);
        break;
      case 22:
        ((Lt = (a = Lt) || l.memoizedState !== null), ml(t, e, l), (Lt = a));
        break;
      case 30:
        (ze(l, e), ml(t, e, l));
        break;
      case 7:
        (Lt || ze(l, e), ml(t, e, l));
        break;
      default:
        ml(t, e, l);
    }
  }
  function zh(t, e) {
    if (
      e.memoizedState === null &&
      ((t = e.alternate), t !== null && ((t = t.memoizedState), t !== null))
    ) {
      t = t.dehydrated;
      try {
        au(t);
      } catch (l) {
        Qt(e, e.return, l);
      }
    }
  }
  function Mh(t, e) {
    if (
      e.memoizedState === null &&
      ((t = e.alternate),
      t !== null &&
        ((t = t.memoizedState), t !== null && ((t = t.dehydrated), t !== null)))
    )
      try {
        au(t);
      } catch (l) {
        Qt(e, e.return, l);
      }
  }
  function Ky(t) {
    switch (t.tag) {
      case 31:
      case 13:
      case 19:
        var e = t.stateNode;
        return (e === null && (e = t.stateNode = new Sh()), e);
      case 22:
        return (
          (t = t.stateNode),
          (e = t._retryCache),
          e === null && (e = t._retryCache = new Sh()),
          e
        );
      default:
        throw Error(o(435, t.tag));
    }
  }
  function mc(t, e) {
    var l = Ky(t);
    e.forEach(function (a) {
      if (!l.has(a)) {
        l.add(a);
        var n = u1.bind(null, t, a);
        a.then(n, n);
      }
    });
  }
  function He(t, e, l) {
    var a = e.deletions;
    if (a !== null)
      for (var n = 0; n < a.length; n++) {
        var u = a[n],
          c = t,
          f = e,
          h = f;
        t: for (; h !== null;) {
          switch (h.tag) {
            case 27:
              if (Ca(h.type)) {
                ((te = h.stateNode), (Ge = !1));
                break t;
              }
              break;
            case 5:
              ((te = h.stateNode), (Ge = !1));
              break t;
            case 3:
            case 4:
              ((te = h.stateNode.containerInfo), (Ge = !0));
              break t;
          }
          h = h.return;
        }
        if (te === null) throw Error(o(160));
        (Eh(c, f, u),
          (te = null),
          (Ge = !1),
          (c = u.alternate),
          c !== null && (c.return = null),
          (u.return = null));
      }
    if (e.subtreeFlags & 13886)
      for (e = e.child; e !== null;) (Ch(e, t, l), (e = e.sibling));
  }
  var yl = null;
  function Ch(t, e, l) {
    var a = t.alternate,
      n = t.flags;
    switch (t.tag) {
      case 0:
      case 11:
      case 14:
      case 15:
        if (
          n & 4 &&
          ((a = t.updateQueue), (a = a !== null ? a.events : null), a !== null)
        )
          for (var u = 0; u < a.length; u++) {
            var c = a[u];
            c.ref.impl = c.nextImpl;
          }
        (He(e, t, l),
          qe(t),
          n & 4 && (Sa(3, t, t.return), Lu(3, t), Sa(5, t, t.return)));
        break;
      case 1:
        (He(e, t, l),
          qe(t),
          n & 512 && (Lt || a === null || ze(a, a.return)),
          n & 64 &&
            pe &&
            ((t = t.updateQueue),
            t !== null &&
              ((e = t.callbacks),
              e !== null &&
                ((l = t.shared.hiddenCallbacks),
                (t.shared.hiddenCallbacks = l === null ? e : l.concat(e))))));
        break;
      case 26:
        if (
          ((u = yl),
          He(e, t, l),
          qe(t),
          n & 512 && (Lt || a === null || ze(a, a.return)),
          n & 4)
        )
          if (
            ((n = a !== null ? a.memoizedState : null),
            (l = t.memoizedState),
            a === null)
          )
            if (l === null)
              if (t.stateNode === null)
                if (pe)
                  t.stateNode = om(t.type, t.memoizedProps, e.containerInfo, t);
                else {
                  t: {
                    ((e = t.type),
                      (l = t.memoizedProps),
                      (n = u.ownerDocument || u));
                    e: switch (e) {
                      case "title":
                        ((a = n.getElementsByTagName("title")[0]),
                          (!a ||
                            a[Ml] ||
                            a[me] ||
                            a.namespaceURI === "http://www.w3.org/2000/svg" ||
                            a.hasAttribute("itemprop")) &&
                            ((a = n.createElement(e)),
                            n.head.insertBefore(
                              a,
                              n.querySelector("head > title"),
                            )),
                          Me(a, e, l),
                          (a[me] = t),
                          St(a),
                          (e = a));
                        break t;
                      case "link":
                        if (
                          (u = Um("link", "href", n).get(e + (l.href || "")))
                        ) {
                          for (c = 0; c < u.length; c++)
                            if (
                              ((a = u[c]),
                              a.getAttribute("href") ===
                                (l.href == null || l.href === ""
                                  ? null
                                  : l.href) &&
                                a.getAttribute("rel") ===
                                  (l.rel == null ? null : l.rel) &&
                                a.getAttribute("title") ===
                                  (l.title == null ? null : l.title) &&
                                a.getAttribute("crossorigin") ===
                                  (l.crossOrigin == null
                                    ? null
                                    : l.crossOrigin))
                            ) {
                              u.splice(c, 1);
                              break e;
                            }
                        }
                        ((a = n.createElement(e)),
                          Me(a, e, l),
                          n.head.appendChild(a));
                        break;
                      case "meta":
                        if (
                          (u = Um("meta", "content", n).get(
                            e + (l.content || ""),
                          ))
                        ) {
                          for (c = 0; c < u.length; c++)
                            if (
                              ((a = u[c]),
                              a.getAttribute("content") ===
                                (l.content == null ? null : "" + l.content) &&
                                a.getAttribute("name") ===
                                  (l.name == null ? null : l.name) &&
                                a.getAttribute("property") ===
                                  (l.property == null ? null : l.property) &&
                                a.getAttribute("http-equiv") ===
                                  (l.httpEquiv == null ? null : l.httpEquiv) &&
                                a.getAttribute("charset") ===
                                  (l.charSet == null ? null : l.charSet))
                            ) {
                              u.splice(c, 1);
                              break e;
                            }
                        }
                        ((a = n.createElement(e)),
                          Me(a, e, l),
                          n.head.appendChild(a));
                        break;
                      default:
                        throw Error(o(468, e));
                    }
                    ((a[me] = t), St(a), (e = a));
                  }
                  t.stateNode = e;
                }
              else pe || yr(u, t.type, t.stateNode);
            else t.stateNode = Rm(u, l, t.memoizedProps);
          else
            n !== l
              ? (n === null
                  ? ((e = a.stateNode),
                    e === null || Lt || e.parentNode.removeChild(e))
                  : n.count--,
                l === null
                  ? pe || yr(u, t.type, t.stateNode)
                  : Rm(u, l, t.memoizedProps))
              : l === null &&
                t.stateNode !== null &&
                xf(t, t.memoizedProps, a.memoizedProps);
        break;
      case 27:
        (He(e, t, l),
          qe(t),
          n & 512 && (Lt || a === null || ze(a, a.return)),
          a !== null && n & 4 && xf(t, t.memoizedProps, a.memoizedProps));
        break;
      case 5:
        if (
          ((u = Rl),
          (Rl = !1),
          He(e, t, l),
          (Rl = u),
          qe(t),
          n & 512 && (Lt || a === null || ze(a, a.return)),
          t.flags & 32)
        ) {
          e = t.stateNode;
          try {
            (xn(e, ""), (kt = !0));
          } catch (_) {
            Qt(t, t.return, _);
          }
        }
        (n & 4 &&
          t.stateNode != null &&
          ((e = t.memoizedProps), xf(t, e, a !== null ? a.memoizedProps : e)),
          n & 1024 && (Cf = !0));
        break;
      case 6:
        if ((He(e, t, l), qe(t), n & 4)) {
          if (t.stateNode === null) throw Error(o(162));
          ((e = t.memoizedProps), (l = t.stateNode));
          try {
            ((l.nodeValue = e), (kt = !0));
          } catch (_) {
            Qt(t, t.return, _);
          }
        }
        break;
      case 3:
        if (
          ((kt = !1),
          (Oc = null),
          (u = yl),
          (yl = ti(e.containerInfo)),
          He(e, t, l),
          (yl = u),
          qe(t),
          n & 4 && a !== null && a.memoizedState.isDehydrated)
        )
          try {
            au(e.containerInfo);
          } catch (_) {
            Qt(t, t.return, _);
          }
        (Cf && ((Cf = !1), Oh(t)), (kt = !1));
        break;
      case 4:
        ((n = Rl),
          (Rl = pe),
          (a = Jr()),
          (u = yl),
          (yl = ti(t.stateNode.containerInfo)),
          He(e, t, l),
          qe(t),
          (yl = u),
          kt && Qu && (dc = !0),
          (kt = a),
          (Rl = n));
        break;
      case 12:
        (He(e, t, l), qe(t));
        break;
      case 31:
        (He(e, t, l),
          qe(t),
          n & 4 &&
            ((e = t.updateQueue),
            e !== null && ((t.updateQueue = null), mc(t, e))));
        break;
      case 13:
        (He(e, t, l),
          qe(t),
          t.child.flags & 8192 &&
            (t.memoizedState !== null) !=
              (a !== null && a.memoizedState !== null) &&
            (vc = De()),
          n & 4 &&
            ((e = t.updateQueue),
            e !== null && ((t.updateQueue = null), mc(t, e))));
        break;
      case 22:
        ((u = t.memoizedState !== null),
          (c = a !== null && a.memoizedState !== null));
        var f = pe,
          h = Lt,
          T = Rl;
        ((pe = f || u),
          (Rl = T || u),
          (Lt = h || c),
          He(e, t, l),
          (Lt = h),
          (Rl = T),
          (pe = f),
          qe(t),
          n & 8192 &&
            ((e = t.stateNode),
            (e._visibility = u ? e._visibility & -2 : e._visibility | 1),
            !u ||
              a === null ||
              c ||
              pe ||
              Lt ||
              ((e = c || Lt),
              (l = pe),
              (a = Lt),
              (pe = u || pe),
              (Lt = e),
              ja(t, 2),
              (pe = l),
              (Lt = a)),
            (!u && Rl) || _f(t, u)),
          n & 4 &&
            ((e = t.updateQueue),
            e !== null &&
              ((l = e.retryQueue),
              l !== null && ((e.retryQueue = null), mc(t, l)))));
        break;
      case 19:
        (He(e, t, l),
          qe(t),
          n & 4 &&
            ((e = t.updateQueue),
            e !== null && ((t.updateQueue = null), mc(t, e))));
        break;
      case 30:
        (n & 512 && (Lt || a === null || ze(a, a.return)),
          (n = Jr()),
          (u = Qu),
          (c = (l & 335544064) === l),
          (f = t.memoizedProps),
          (Qu = c && Kl(f.default, f.update) !== "none"),
          He(e, t, l),
          qe(t),
          c && a !== null && kt && (t.flags |= 4),
          (Qu = u),
          (kt = n));
        break;
      case 21:
        break;
      case 7:
        (n & 512 && (Lt || a === null || ze(a, a.return)),
          a && a.stateNode !== null && (a.stateNode._fragmentFiber = t));
      default:
        (He(e, t, l), qe(t));
    }
  }
  function qe(t) {
    var e = t.flags;
    if (e & 2) {
      try {
        for (var l, a = t.return; a !== null;) {
          if (hh(a)) {
            l = a;
            break;
          }
          a = a.return;
        }
        a = null;
        for (var n = t.return; n !== null;) {
          if (pf(n)) {
            var u = n.stateNode;
            a === null ? (a = [u]) : a.push(u);
          }
          if (vf(n)) break;
          n = n.return;
        }
        var c = a;
        if (l == null) throw Error(o(160));
        switch (l.tag) {
          case 27:
            var f = l.stateNode,
              h = Sf(t);
            sc(t, h, f, c);
            break;
          case 5:
            var T = l.stateNode;
            l.flags & 32 && (xn(T, ""), (l.flags &= -33));
            var _ = Sf(t);
            sc(t, _, T, c);
            break;
          case 3:
          case 4:
            var X = l.stateNode.containerInfo,
              S = Sf(t);
            jf(t, S, X, c);
            break;
          default:
            throw Error(o(161));
        }
      } catch (O) {
        Qt(t, t.return, O);
      }
      t.flags &= -3;
    }
    e & 4096 && (t.flags &= -4097);
  }
  function Oh(t) {
    if (t.subtreeFlags & 1024)
      for (t = t.child; t !== null;) {
        var e = t;
        (Oh(e),
          e.tag === 5 &&
            e.flags & 1024 &&
            ((e = e.stateNode), (lu = !0), e.reset(), (lu = !1)),
          (t = t.sibling));
      }
  }
  function kn(t, e) {
    if (e.subtreeFlags & 9270)
      for (e = e.child; e !== null;) (_h(e, t), (e = e.sibling));
    else xh(e);
  }
  function _h(t, e) {
    var l = t.alternate;
    if (l === null) Tf(t, !1);
    else
      switch (t.tag) {
        case 3:
          if (((Of = Ul = !1), gh(), kn(e, t), !Ul && !dc)) {
            if (((t = wl), t !== null))
              for (var a = 0; a < t.length; a += 3) {
                l = t[a];
                var n = t[a + 1];
                (vm(l, t[a + 2]),
                  (l = l.ownerDocument.documentElement),
                  l !== null &&
                    l.animate(
                      { opacity: [0, 0], pointerEvents: ["none", "none"] },
                      {
                        duration: 0,
                        fill: "forwards",
                        pseudoElement: "::view-transition-group(" + n + ")",
                      },
                    ));
              }
            ((t = e.containerInfo),
              (t =
                t.nodeType === 9
                  ? t.documentElement
                  : t.ownerDocument.documentElement),
              t !== null &&
                t.style.viewTransitionName === "" &&
                ((t.style.viewTransitionName = "none"),
                t.animate(
                  { opacity: [0, 0], pointerEvents: ["none", "none"] },
                  {
                    duration: 0,
                    fill: "forwards",
                    pseudoElement: "::view-transition-group(root)",
                  },
                ),
                t.animate(
                  { width: [0, 0], height: [0, 0] },
                  {
                    duration: 0,
                    fill: "forwards",
                    pseudoElement: "::view-transition",
                  },
                )),
              (Of = !0));
          }
          wl = null;
          break;
        case 5:
          kn(e, t);
          break;
        case 4:
          ((a = Ul), (Ul = !1), kn(e, t), Ul && (dc = !0), (Ul = a));
          break;
        case 22:
          t.memoizedState === null &&
            (l.memoizedState !== null ? Tf(t, !1) : kn(e, t));
          break;
        case 30:
          ((a = Ul), (n = gh()), (Ul = !1), kn(e, t), Ul && (t.flags |= 4));
          var u = t.memoizedProps,
            c = t.stateNode;
          ((e = Zl(u, c)), (c = Zl(l.memoizedProps, c)));
          var f = Kl(u.default, u.update);
          (f === "none"
            ? (e = !1)
            : ((u = l.memoizedState),
              (l.memoizedState = null),
              (l = t.child),
              (Be = 0),
              (e = Mf(t, l, e, c, f, u, !0)),
              Be !== (u === null ? 0 : u.length) && (t.flags |= 32)),
            (t.flags & 4) !== 0 && e
              ? (Zn(t, t.memoizedProps.onUpdate), (wl = n))
              : n !== null && (n.push.apply(n, wl), (wl = n)),
            (Ul = (t.flags & 32) !== 0 ? !0 : a));
          break;
        default:
          kn(e, t);
      }
  }
  function Hl(t, e) {
    if (e.subtreeFlags & 8772)
      for (e = e.child; e !== null;) (jh(t, e.alternate, e), (e = e.sibling));
  }
  function ja(t, e) {
    for (t = t.child; t !== null;) {
      var l = t,
        a = e;
      switch (l.tag) {
        case 0:
        case 11:
        case 14:
        case 15:
          (Sa(4, l, l.return), ja(l, a));
          break;
        case 1:
          ze(l, l.return);
          var n = l.stateNode;
          (typeof n.componentWillUnmount == "function" && oh(l, l.return, n),
            ja(l, a));
          break;
        case 27:
          (a & 2) !== 0 && Om(l.stateNode, l.type, l.memoizedProps);
        case 5:
          (ze(l, l.return), (l.tag !== 5 && l.tag !== 27) || Vu(l), ja(l, a));
          break;
        case 6:
          Vu(l);
          break;
        case 26:
          (ze(l, l.return),
            (n = l.stateNode),
            l.memoizedState !== null ||
              n === null ||
              Lt ||
              n.parentNode.removeChild(n),
            ja(l, a));
          break;
        case 22:
          l.memoizedState === null && ja(l, a);
          break;
        case 30:
          (ze(l, l.return), ja(l, a));
          break;
        case 7:
          ze(l, l.return);
        default:
          ja(l, a);
      }
      t = t.sibling;
    }
  }
  function gl(t, e, l) {
    for (
      l = (e.subtreeFlags & 8772) !== 0 ? l : l & -2, e = e.child;
      e !== null;
    ) {
      var a = e.alternate,
        n = t,
        u = e,
        c = u.flags,
        f = (l & 1) !== 0;
      switch (u.tag) {
        case 0:
        case 11:
        case 15:
          (gl(n, u, l), Lu(4, u));
          break;
        case 1:
          if (
            (gl(n, u, l),
            (a = u),
            (n = a.stateNode),
            typeof n.componentDidMount == "function")
          )
            try {
              n.componentDidMount();
            } catch (_) {
              Qt(a, a.return, _);
            }
          if (((a = u), (n = a.updateQueue), n !== null)) {
            var h = a.stateNode;
            try {
              var T = n.shared.hiddenCallbacks;
              if (T !== null)
                for (n.shared.hiddenCallbacks = null, n = 0; n < T.length; n++)
                  Io(T[n], h);
            } catch (_) {
              Qt(a, a.return, _);
            }
          }
          (f && c & 64 && rh(u), Al(u, u.return));
          break;
        case 27:
          (l & 2) !== 0 && mh(u);
        case 5:
          ((u.tag !== 5 && u.tag !== 27) || dh(u),
            gl(n, u, l),
            f && a === null && c & 4 && bf(u),
            Al(u, u.return));
          break;
        case 6:
          dh(u);
          break;
        case 26:
          ((h = u.stateNode),
            u.memoizedState !== null ||
              h === null ||
              pe ||
              yr(ti(h.ownerDocument), u.type, h),
            gl(n, u, l),
            f && a === null && c & 4 && bf(u),
            Al(u, u.return));
          break;
        case 12:
          gl(n, u, l);
          break;
        case 31:
          (gl(n, u, l), f && c & 4 && zh(n, u));
          break;
        case 13:
          (gl(n, u, l), f && c & 4 && Mh(n, u));
          break;
        case 22:
          (u.memoizedState === null && gl(n, u, l), Al(u, u.return));
          break;
        case 30:
          (gl(n, u, l), Al(u, u.return));
          break;
        case 7:
          Al(u, u.return);
        default:
          gl(n, u, l);
      }
      e = e.sibling;
    }
  }
  function wf(t, e) {
    var l = null;
    (t !== null &&
      t.memoizedState !== null &&
      t.memoizedState.cachePool !== null &&
      (l = t.memoizedState.cachePool.pool),
      (t = null),
      e.memoizedState !== null &&
        e.memoizedState.cachePool !== null &&
        (t = e.memoizedState.cachePool.pool),
      t !== l && (t != null && t.refCount++, l != null && _u(l)));
  }
  function Df(t, e) {
    ((t = null),
      e.alternate !== null && (t = e.alternate.memoizedState.cache),
      (e = e.memoizedState.cache),
      e !== t && (e.refCount++, t != null && _u(t)));
  }
  function cl(t, e, l, a) {
    var n = (l & 335544064) === l;
    if (e.subtreeFlags & (n ? 10262 : 10256))
      for (e = e.child; e !== null;) (Ah(t, e, l, a), (e = e.sibling));
    else n && bh(e);
  }
  function Ah(t, e, l, a) {
    var n = (l & 335544064) === l;
    n &&
      e.alternate === null &&
      e.return !== null &&
      e.return.alternate !== null &&
      oc(e);
    var u = e.flags;
    switch (e.tag) {
      case 0:
      case 11:
      case 15:
        (cl(t, e, l, a), u & 2048 && Lu(9, e));
        break;
      case 1:
        cl(t, e, l, a);
        break;
      case 3:
        (cl(t, e, l, a),
          n &&
            Of &&
            ((t = t.containerInfo),
            (t =
              t.nodeType === 9
                ? t.body
                : t.nodeName === "HTML"
                  ? t.ownerDocument.body
                  : t),
            t.style.viewTransitionName === "root" &&
              (t.style.viewTransitionName = ""),
            (t = t.ownerDocument.documentElement),
            t !== null &&
              t.style.viewTransitionName === "none" &&
              (t.style.viewTransitionName = "")),
          u & 2048 &&
            ((u = null),
            e.alternate !== null && (u = e.alternate.memoizedState.cache),
            (e = e.memoizedState.cache),
            e !== u && (e.refCount++, u != null && _u(u))));
        break;
      case 12:
        if (u & 2048) {
          (cl(t, e, l, a), (u = e.stateNode));
          try {
            var c = e.memoizedProps,
              f = c.id,
              h = c.onPostCommit;
            typeof h == "function" &&
              h(
                f,
                e.alternate === null ? "mount" : "update",
                u.passiveEffectDuration,
                -0,
              );
          } catch (T) {
            Qt(e, e.return, T);
          }
        } else cl(t, e, l, a);
        break;
      case 31:
        cl(t, e, l, a);
        break;
      case 13:
        cl(t, e, l, a);
        break;
      case 23:
        break;
      case 22:
        ((c = e.stateNode),
          (f = e.alternate),
          e.memoizedState !== null
            ? (n && f !== null && f.memoizedState === null && oc(f),
              c._visibility & 2 ? cl(t, e, l, a) : Zu(t, e))
            : (n && f !== null && f.memoizedState !== null && oc(e),
              c._visibility & 2
                ? cl(t, e, l, a)
                : ((c._visibility |= 2),
                  Bn(t, e, l, a, (e.subtreeFlags & 10256) !== 0 || !1))),
          u & 2048 && wf(f, e));
        break;
      case 24:
        (cl(t, e, l, a), u & 2048 && Df(e.alternate, e));
        break;
      case 30:
        (n &&
          ((u = e.alternate), u !== null && (Dl(u.child, !0), Dl(e.child, !0))),
          cl(t, e, l, a));
        break;
      default:
        cl(t, e, l, a);
    }
  }
  function Bn(t, e, l, a, n) {
    for (
      n = n && ((e.subtreeFlags & 10256) !== 0 || !1), e = e.child;
      e !== null;
    ) {
      var u = t,
        c = e,
        f = l,
        h = a,
        T = c.flags;
      switch (c.tag) {
        case 0:
        case 11:
        case 15:
          (Bn(u, c, f, h, n), Lu(8, c));
          break;
        case 23:
          break;
        case 22:
          var _ = c.stateNode;
          (c.memoizedState !== null
            ? _._visibility & 2
              ? Bn(u, c, f, h, n)
              : Zu(u, c)
            : ((_._visibility |= 2), Bn(u, c, f, h, n)),
            n && T & 2048 && wf(c.alternate, c));
          break;
        case 24:
          (Bn(u, c, f, h, n), n && T & 2048 && Df(c.alternate, c));
          break;
        default:
          Bn(u, c, f, h, n);
      }
      e = e.sibling;
    }
  }
  function Zu(t, e) {
    if (e.subtreeFlags & 10256)
      for (e = e.child; e !== null;) {
        var l = t,
          a = e,
          n = a.flags;
        switch (a.tag) {
          case 22:
            (Zu(l, a), n & 2048 && wf(a.alternate, a));
            break;
          case 24:
            (Zu(l, a), n & 2048 && Df(a.alternate, a));
            break;
          default:
            Zu(l, a);
        }
        e = e.sibling;
      }
  }
  var un = 8192;
  function cn(t, e, l) {
    if (t.subtreeFlags & un)
      for (t = t.child; t !== null;) (wh(t, e, l), (t = t.sibling));
  }
  function wh(t, e, l) {
    switch (t.tag) {
      case 26:
        (cn(t, e, l),
          t.flags & un &&
            (t.memoizedState !== null
              ? P1(l, yl, t.memoizedState, t.memoizedProps)
              : ((t = t.stateNode), (e & 335544128) === e && km(l, t))));
        break;
      case 5:
        (cn(t, e, l),
          t.flags & un &&
            ((t = t.stateNode), (e & 335544128) === e && km(l, t)));
        break;
      case 3:
      case 4:
        var a = yl;
        ((yl = ti(t.stateNode.containerInfo)), cn(t, e, l), (yl = a));
        break;
      case 22:
        t.memoizedState === null &&
          ((a = t.alternate),
          a !== null && a.memoizedState !== null
            ? ((a = un), (un = 16777216), cn(t, e, l), (un = a))
            : cn(t, e, l));
        break;
      case 30:
        if (
          (t.flags & un) !== 0 &&
          ((a = t.memoizedProps.name), a != null && a !== "auto")
        ) {
          var n = t.stateNode;
          ((n.paired = null), Ke === null && (Ke = new Map()), Ke.set(a, n));
        }
        cn(t, e, l);
        break;
      default:
        cn(t, e, l);
    }
  }
  function Dh(t) {
    var e = t.alternate;
    if (e !== null && ((t = e.child), t !== null)) {
      e.child = null;
      do ((e = t.sibling), (t.sibling = null), (t = e));
      while (t !== null);
    }
  }
  function Ku(t) {
    var e = t.deletions;
    if ((t.flags & 16) !== 0) {
      if (e !== null)
        for (var l = 0; l < e.length; l++) {
          var a = e[l];
          ((be = a), Uh(a, t));
        }
      Dh(t);
    }
    if (t.subtreeFlags & 10256)
      for (t = t.child; t !== null;) (Rh(t), (t = t.sibling));
  }
  function Rh(t) {
    switch (t.tag) {
      case 0:
      case 11:
      case 15:
        (Ku(t), t.flags & 2048 && Sa(9, t, t.return));
        break;
      case 3:
        Ku(t);
        break;
      case 12:
        Ku(t);
        break;
      case 22:
        var e = t.stateNode;
        t.memoizedState !== null &&
        e._visibility & 2 &&
        (t.return === null || t.return.tag !== 13)
          ? ((e._visibility &= -3), yc(t))
          : Ku(t);
        break;
      default:
        Ku(t);
    }
  }
  function yc(t) {
    var e = t.deletions;
    if ((t.flags & 16) !== 0) {
      if (e !== null)
        for (var l = 0; l < e.length; l++) {
          var a = e[l];
          ((be = a), Uh(a, t));
        }
      Dh(t);
    }
    for (t = t.child; t !== null;) {
      switch (((e = t), e.tag)) {
        case 0:
        case 11:
        case 15:
          (Sa(8, e, e.return), yc(e));
          break;
        case 22:
          ((l = e.stateNode),
            l._visibility & 2 && ((l._visibility &= -3), yc(e)));
          break;
        default:
          yc(e);
      }
      t = t.sibling;
    }
  }
  function Uh(t, e) {
    for (; be !== null;) {
      var l = be;
      switch (l.tag) {
        case 0:
        case 11:
        case 15:
          Sa(8, l, e);
          break;
        case 23:
        case 22:
          if (l.memoizedState !== null && l.memoizedState.cachePool !== null) {
            var a = l.memoizedState.cachePool.pool;
            a != null && a.refCount++;
          }
          break;
        case 24:
          _u(l.memoizedState.cache);
      }
      if (((a = l.child), a !== null)) ((a.return = l), (be = a));
      else
        t: for (l = t; be !== null;) {
          a = be;
          var n = a.sibling,
            u = a.return;
          if ((Nh(a), a === l)) {
            be = null;
            break t;
          }
          if (n !== null) {
            ((n.return = u), (be = n));
            break t;
          }
          be = u;
        }
    }
  }
  var Jy = {
      getCacheForType: function (t) {
        var e = Te(fe),
          l = e.data.get(t);
        return (l === void 0 && ((l = t()), e.data.set(t, l)), l);
      },
      cacheSignal: function () {
        return Te(fe).controller.signal;
      },
    },
    $y = typeof WeakMap == "function" ? WeakMap : Map,
    Gt = 0,
    $t = null,
    Ot = null,
    At = 0,
    Vt = 0,
    Je = null,
    Ta = !1,
    Gn = !1,
    Rf = !1,
    la = 0,
    ie = 0,
    Na = 0,
    sn = 0,
    gc = 0,
    $e = 0,
    Xn = 0,
    Ju = null,
    Xe = null,
    Uf = !1,
    vc = 0,
    Hh = 0,
    pc = 1 / 0,
    bc = null,
    Ea = null,
    le = 0,
    vl = null,
    fn = null,
    ql = 0,
    Hf = 0,
    qf = null,
    qh = null,
    Ln = null,
    Vn = null,
    Qn = null,
    $u = 0,
    xc = null;
  function We() {
    return (Gt & 2) !== 0 && At !== 0 ? At & -At : dt.T !== null ? Kf() : gi();
  }
  function Yh() {
    if ($e === 0)
      if ((At & 536870912) === 0 || zt) {
        var t = ce;
        ((ce <<= 1), (ce & 3932160) === 0 && (ce = 262144), ($e = t));
      } else $e = 536870912;
    return ((t = Ne.current), t !== null && (t.flags |= 32), $e);
  }
  function Zn(t, e) {
    if (e != null) {
      var l = t.stateNode,
        a = l.ref;
      (a === null && (a = l.ref = pm(Zl(t.memoizedProps, l))),
        Vn === null && (Vn = []),
        Vn.push(e.bind(null, a)));
    }
  }
  function Le(t, e, l) {
    (((t === $t && (Vt === 2 || Vt === 9)) || t.cancelPendingCommit !== null) &&
      (Kn(t, 0), za(t, At, $e, !1)),
      vt(t, l),
      ((Gt & 2) === 0 || t !== $t) &&
        (t === $t &&
          ((Gt & 2) === 0 && (sn |= l), ie === 4 && za(t, At, $e, !1)),
        Yl(t)));
  }
  function kh(t, e, l) {
    if ((Gt & 6) !== 0) throw Error(o(327));
    var a = (!l && (e & 127) === 0 && (e & t.expiredLanes) === 0) || Ga(t, e),
      n = a ? Iy(t, e) : kf(t, e, !0),
      u = a;
    do {
      if (n === 0) {
        Gn && !a && za(t, e, 0, !1);
        break;
      } else {
        if (((l = t.current.alternate), u && !Wy(l))) {
          ((n = kf(t, e, !1)), (u = !1));
          continue;
        }
        if (n === 2) {
          if (((u = e), t.errorRecoveryDisabledLanes & u)) var c = 0;
          else
            ((c = t.pendingLanes & -536870913),
              (c = c !== 0 ? c : c & 536870912 ? 536870912 : 0));
          if (c !== 0) {
            e = c;
            t: {
              var f = t;
              n = Ju;
              var h = f.current.memoizedState.isDehydrated;
              if (
                (h && (Kn(f, c).flags |= 256),
                (c = kf(f, c, !1)),
                c !== 2 && c !== 6)
              ) {
                if (Rf && !h) {
                  ((f.errorRecoveryDisabledLanes |= u), (sn |= u), (n = 4));
                  break t;
                }
                ((u = Xe),
                  (Xe = n),
                  u !== null &&
                    (Xe === null ? (Xe = u) : Xe.push.apply(Xe, u)));
              }
              n = c;
            }
            if (((u = !1), n !== 2)) continue;
          }
        }
        if (n === 1) {
          (Kn(t, 0), za(t, e, 0, !0));
          break;
        }
        t: {
          switch (((a = t), (u = n), u)) {
            case 0:
            case 1:
              throw Error(o(345));
            case 4:
              if ((e & 4194048) !== e && (e & 62914560) !== e) break;
            case 6:
              za(a, e, $e, !Ta);
              break t;
            case 2:
              Xe = null;
              break;
            case 3:
            case 5:
              break;
            default:
              throw Error(o(329));
          }
          if ((e & 62914560) === e && ((n = vc + 300 - De()), 10 < n)) {
            if ((za(a, e, $e, !Ta), El(a, 0, !0) !== 0)) break t;
            ((ql = e),
              (a.timeoutHandle = nr(
                Bh.bind(
                  null,
                  a,
                  l,
                  Xe,
                  bc,
                  Uf,
                  e,
                  $e,
                  sn,
                  Xn,
                  Ta,
                  u,
                  "Throttled",
                  -0,
                  0,
                ),
                n,
              )));
            break t;
          }
          Bh(a, l, Xe, bc, Uf, e, $e, sn, Xn, Ta, u, null, -0, 0);
        }
      }
      break;
    } while (!0);
    Yl(t);
  }
  function Bh(t, e, l, a, n, u, c, f, h, T, _, X, S, O) {
    t.timeoutHandle = -1;
    var lt = e.subtreeFlags,
      rt = (u & 335544064) === u;
    if (
      ((X = null),
      (rt || lt & 8192 || (lt & 16785408) === 16785408) &&
        ((X = {
          stylesheets: null,
          count: 0,
          imgCount: 0,
          imgBytes: 0,
          suspenseyImages: [],
          waitingForImages: !0,
          waitingForViewTransition: !1,
          unsuspend: Cl,
        }),
        (Ke = null),
        wh(e, u, X),
        rt &&
          ((lt = X),
          (rt = t.containerInfo),
          (rt = (rt.nodeType === 9 ? rt : rt.ownerDocument)
            .__reactViewTransition),
          rt != null &&
            (lt.count++,
            (lt.waitingForViewTransition = !0),
            (lt = ai.bind(lt)),
            rt.finished.then(lt, lt))),
        (lt =
          (u & 62914560) === u
            ? vc - De()
            : (u & 4194048) === u
              ? Hh - De()
              : 0),
        (lt = tg(X, lt)),
        lt !== null))
    ) {
      ((ql = u),
        (t.cancelPendingCommit = lt(
          Jh.bind(null, t, e, u, l, a, n, c, f, h, T, _, X, null, S, O),
        )),
        za(t, u, c, !T));
      return;
    }
    Jh(t, e, u, l, a, n, c, f, h, T, _, X);
  }
  function Wy(t) {
    for (var e = t; ;) {
      var l = e.tag;
      if (
        (l === 0 || l === 11 || l === 15) &&
        e.flags & 16384 &&
        ((l = e.updateQueue), l !== null && ((l = l.stores), l !== null))
      )
        for (var a = 0; a < l.length; a++) {
          var n = l[a],
            u = n.getSnapshot;
          n = n.value;
          try {
            if (!Qe(u(), n)) return !1;
          } catch {
            return !1;
          }
        }
      if (((l = e.child), e.subtreeFlags & 16384 && l !== null))
        ((l.return = e), (e = l));
      else {
        if (e === t) break;
        for (; e.sibling === null;) {
          if (e.return === null || e.return === t) return !0;
          e = e.return;
        }
        ((e.sibling.return = e.return), (e = e.sibling));
      }
    }
    return !0;
  }
  function za(t, e, l, a) {
    ((e = hu(t, e)),
      (e &= ~gc),
      (e &= ~sn),
      (t.suspendedLanes |= e),
      (t.pingedLanes &= ~e),
      a && (t.warmLanes |= e),
      (a = t.expirationTimes));
    for (var n = e; 0 < n;) {
      var u = 31 - Ft(n),
        c = 1 << u;
      ((a[u] = -1), (n &= ~c));
    }
    l !== 0 && yu(t, l, e);
  }
  function Sc() {
    return (Gt & 6) === 0 ? (Wu(0), !1) : !0;
  }
  function Yf() {
    if (Ot !== null) {
      if (Vt === 0) var t = Ot.return;
      else ((t = Ot), (Wl = $a = null), Qs(t), (Dn = null), (Du = 0), (t = Ot));
      for (; t !== null;) (fh(t.alternate, t), (t = t.return));
      Ot = null;
    }
  }
  function Kn(t, e) {
    var l = t.timeoutHandle;
    return (
      l !== -1 && ((t.timeoutHandle = -1), x1(l)),
      (l = t.cancelPendingCommit),
      l !== null && ((t.cancelPendingCommit = null), l()),
      (ql = 0),
      Yf(),
      ($t = t),
      (Ot = l = Jl(t.current, null)),
      (At = e),
      (Vt = 0),
      (Je = null),
      (Ta = !1),
      (Gn = Ga(t, e)),
      (Rf = !1),
      (Xn = $e = gc = sn = Na = ie = 0),
      (Xe = Ju = null),
      (Uf = !1),
      (la = hu(t, e)),
      Oi(),
      l
    );
  }
  function Gh(t, e) {
    ((Nt = null),
      (dt.H = tc),
      e === wn || e === Bi
        ? ((e = Jo()), (Vt = 3))
        : e === ws
          ? ((e = Jo()), (Vt = 4))
          : (Vt =
              e === cf
                ? 8
                : e !== null &&
                    typeof e == "object" &&
                    typeof e.then == "function"
                  ? 6
                  : 1),
      (Je = e),
      Ot === null && ((ie = 1), ec(t, al(e, t.current))));
  }
  function Xh() {
    var t = Ne.current;
    return t === null
      ? !0
      : (At & 4194048) === At
        ? _e === null
        : (At & 62914560) === At || (At & 536870912) !== 0
          ? t === _e
          : !1;
  }
  function Lh() {
    var t = dt.H;
    return ((dt.H = tc), t === null ? tc : t);
  }
  function Vh() {
    var t = dt.A;
    return ((dt.A = Jy), t);
  }
  function jc() {
    ((ie = 4),
      Ta || ((At & 4194048) !== At && Ne.current !== null) || (Gn = !0),
      ((Na & 134217727) === 0 && (sn & 134217727) === 0) ||
        $t === null ||
        za($t, At, $e, !1));
  }
  function kf(t, e, l) {
    var a = Gt;
    Gt |= 2;
    var n = Lh(),
      u = Vh();
    (($t !== t || At !== e) && ((bc = null), Kn(t, e)), (e = !1));
    var c = ie;
    t: do
      try {
        if (Vt !== 0 && Ot !== null) {
          var f = Ot,
            h = Je;
          switch (Vt) {
            case 8:
              (Yf(), (c = 6));
              break t;
            case 3:
            case 2:
            case 9:
            case 6:
              Ne.current === null && (e = !0);
              var T = Vt;
              if (((Vt = 0), (Je = null), Jn(t, f, h, T), l && Gn)) {
                c = 0;
                break t;
              }
              break;
            default:
              ((T = Vt), (Vt = 0), (Je = null), Jn(t, f, h, T));
          }
        }
        (Fy(), (c = ie));
        break;
      } catch (_) {
        Gh(t, _);
      }
    while (!0);
    return (
      e && t.shellSuspendCounter++,
      (Wl = $a = null),
      (Gt = a),
      (dt.H = n),
      (dt.A = u),
      Ot === null && (($t = null), (At = 0), Oi()),
      c
    );
  }
  function Fy() {
    for (; Ot !== null;) Qh(Ot);
  }
  function Iy(t, e) {
    var l = Gt;
    Gt |= 2;
    var a = Lh(),
      n = Vh();
    $t !== t || At !== e
      ? ((bc = null), (pc = De() + 500), Kn(t, e))
      : (Gn = Ga(t, e));
    t: do
      try {
        if (Vt !== 0 && Ot !== null) {
          e = Ot;
          var u = Je;
          e: switch (Vt) {
            case 1:
              ((Vt = 0), (Je = null), Jn(t, e, u, 1));
              break;
            case 2:
            case 9:
              if (Zo(u)) {
                ((Vt = 0), (Je = null), Zh(e));
                break;
              }
              ((e = function () {
                ((Vt !== 2 && Vt !== 9) || $t !== t || (Vt = 7), Yl(t));
              }),
                u.then(e, e));
              break t;
            case 3:
              Vt = 7;
              break t;
            case 4:
              Vt = 5;
              break t;
            case 7:
              Zo(u)
                ? ((Vt = 0), (Je = null), Zh(e))
                : ((Vt = 0), (Je = null), Jn(t, e, u, 7));
              break;
            case 5:
              var c = null;
              switch (Ot.tag) {
                case 26:
                  c = Ot.memoizedState;
                case 5:
                case 27:
                  var f = Ot;
                  if (c ? qm(c) : f.stateNode.complete) {
                    ((Vt = 0), (Je = null));
                    var h = f.sibling;
                    if (h !== null) Ot = h;
                    else {
                      var T = f.return;
                      T !== null ? ((Ot = T), Tc(T)) : (Ot = null);
                    }
                    break e;
                  }
              }
              ((Vt = 0), (Je = null), Jn(t, e, u, 5));
              break;
            case 6:
              ((Vt = 0), (Je = null), Jn(t, e, u, 6));
              break;
            case 8:
              (Yf(), (ie = 6));
              break t;
            default:
              throw Error(o(462));
          }
        }
        Py();
        break;
      } catch (_) {
        Gh(t, _);
      }
    while (!0);
    return (
      (Wl = $a = null),
      (dt.H = a),
      (dt.A = n),
      (Gt = l),
      Ot !== null ? 0 : (($t = null), (At = 0), Oi(), ie)
    );
  }
  function Py() {
    for (; Ot !== null && !hi();) Qh(Ot);
  }
  function Qh(t) {
    var e = ch(t.alternate, t, la);
    ((t.memoizedProps = t.pendingProps), e === null ? Tc(t) : (Ot = e));
  }
  function Zh(t) {
    var e = t,
      l = e.alternate;
    switch (e.tag) {
      case 15:
      case 0:
        e = th(l, e, e.pendingProps, e.type, void 0, At);
        break;
      case 11:
        e = th(l, e, e.pendingProps, e.type.render, e.ref, At);
        break;
      case 5:
        Qs(e);
        var a = e;
        a === ve &&
          (zt
            ? (Ui(a), a.tag === 5 && a.stateNode != null && (It = a.stateNode))
            : (Ui(a), (zt = !0)));
      default:
        (fh(l, e), (e = Ot = Uo(e, la)), (e = ch(l, e, la)));
    }
    ((t.memoizedProps = t.pendingProps), e === null ? Tc(t) : (Ot = e));
  }
  function Jn(t, e, l, a) {
    ((Wl = $a = null), Qs(e), (Dn = null), (Du = 0));
    var n = e.return;
    try {
      if (By(t, n, e, l, At)) {
        ((ie = 1), ec(t, al(l, t.current)), (Ot = null));
        return;
      }
    } catch (u) {
      if (n !== null) throw ((Ot = n), u);
      ((ie = 1), ec(t, al(l, t.current)), (Ot = null));
      return;
    }
    e.flags & 32768
      ? (zt || a === 1
          ? (t = !0)
          : Gn || (At & 536870912) !== 0
            ? (t = !1)
            : ((Ta = t = !0),
              (a === 2 || a === 9 || a === 3 || a === 6) &&
                ((a = Ne.current),
                a !== null && a.tag === 13 && (a.flags |= 16384))),
        Kh(e, t))
      : Tc(e);
  }
  function Tc(t) {
    var e = t;
    do {
      if ((e.flags & 32768) !== 0) {
        Kh(e, Ta);
        return;
      }
      t = e.return;
      var l = Vy(e.alternate, e, la);
      if (l !== null) {
        Ot = l;
        return;
      }
      if (((e = e.sibling), e !== null)) {
        Ot = e;
        return;
      }
      Ot = e = t;
    } while (e !== null);
    ie === 0 && (ie = 5);
  }
  function Kh(t, e) {
    do {
      var l = Qy(t.alternate, t);
      if (l !== null) {
        ((l.flags &= 32767), (Ot = l));
        return;
      }
      if (
        ((l = t.return),
        l !== null &&
          ((l.flags |= 32768), (l.subtreeFlags = 0), (l.deletions = null)),
        !e && ((t = t.sibling), t !== null))
      ) {
        Ot = t;
        return;
      }
      Ot = t = l;
    } while (t !== null);
    ((ie = 6), (Ot = null));
  }
  function Jh(t, e, l, a, n, u, c, f, h, T, _, X) {
    t.cancelPendingCommit = null;
    do Nc();
    while (le !== 0);
    if ((Gt & 6) !== 0) throw Error(o(327));
    if (e !== null) {
      if (e === t.current) throw Error(o(177));
      (t === $t && ((Ot = $t = null), (At = 0)),
        (fn = e),
        (vl = t),
        (ql = l),
        (qf = n),
        (qh = a),
        t1(t, e, l, c, f, h, X));
    }
  }
  function t1(t, e, l, a, n, u, c) {
    var f = e.lanes | e.childLanes;
    if (
      ((Hf = f),
      (f |= bs),
      zl(t, l, f, a, n, u),
      (Vn = null),
      (l & 335544064) === l
        ? ((Qn = Cy(t)), (a = 10262))
        : ((Qn = null), (a = 10256)),
      (e.subtreeFlags & a) !== 0 || (e.flags & a) !== 0
        ? ((t.callbackNode = null),
          (t.callbackPriority = 0),
          i1(Bl, function () {
            return (Lf(), null);
          }))
        : ((t.callbackNode = null), (t.callbackPriority = 0)),
      (fc = !1),
      (a = (e.flags & 13878) !== 0),
      (e.subtreeFlags & 13878) !== 0 || a)
    ) {
      ((a = dt.T), (dt.T = null), (n = pt.p), (pt.p = 2), (u = Gt), (Gt |= 4));
      try {
        Zy(t, e, l);
      } finally {
        ((Gt = u), (pt.p = n), (dt.T = a));
      }
    }
    ((le = 1),
      fc
        ? (Ln = z1(c, t.containerInfo, Qn, Bf, Gf, l1, Xf, Lf, e1))
        : (Bf(), Gf(), Xf()));
  }
  function e1(t) {
    if (le !== 0) {
      var e = vl.onRecoverableError;
      e(t, { componentStack: null });
    }
  }
  function l1() {
    le === 3 && ((le = 0), _h(fn, vl), (le = 4));
  }
  function Bf() {
    if (le === 1) {
      le = 0;
      var t = vl,
        e = fn,
        l = ql,
        a = (e.flags & 13878) !== 0;
      if ((e.subtreeFlags & 13878) !== 0 || a) {
        ((a = dt.T), (dt.T = null));
        var n = pt.p;
        pt.p = 2;
        var u = Gt;
        Gt |= 4;
        try {
          ((Qu = dc = !1), Ch(e, t, l), (l = er));
          var c = Eo(t.containerInfo),
            f = l.focusedElem,
            h = l.selectionRange;
          if (
            c !== f &&
            f &&
            f.ownerDocument &&
            No(f.ownerDocument.documentElement, f)
          ) {
            if (h !== null && ms(f)) {
              var T = h.start,
                _ = h.end;
              if ((_ === void 0 && (_ = T), "selectionStart" in f))
                ((f.selectionStart = T),
                  (f.selectionEnd = Math.min(_, f.value.length)));
              else {
                var X = f.ownerDocument || document,
                  S = (X && X.defaultView) || window;
                if (S.getSelection) {
                  var O = S.getSelection(),
                    lt = f.textContent.length,
                    rt = Math.min(h.start, lt),
                    Et = h.end === void 0 ? rt : Math.min(h.end, lt);
                  !O.extend && rt > Et && ((c = Et), (Et = rt), (rt = c));
                  var j = To(f, rt),
                    v = To(f, Et);
                  if (
                    j &&
                    v &&
                    (O.rangeCount !== 1 ||
                      O.anchorNode !== j.node ||
                      O.anchorOffset !== j.offset ||
                      O.focusNode !== v.node ||
                      O.focusOffset !== v.offset)
                  ) {
                    var M = X.createRange();
                    (M.setStart(j.node, j.offset),
                      O.removeAllRanges(),
                      rt > Et
                        ? (O.addRange(M), O.extend(v.node, v.offset))
                        : (M.setEnd(v.node, v.offset), O.addRange(M)));
                  }
                }
              }
            }
            for (X = [], O = f; (O = O.parentNode);)
              O.nodeType === 1 &&
                X.push({ element: O, left: O.scrollLeft, top: O.scrollTop });
            for (
              typeof f.focus == "function" && f.focus(), f = 0;
              f < X.length;
              f++
            ) {
              var k = X[f];
              ((k.element.scrollLeft = k.left), (k.element.scrollTop = k.top));
            }
          }
          ((lu = !!tr), (er = tr = null));
        } finally {
          ((Gt = u), (pt.p = n), (dt.T = a));
        }
      }
      ((t.current = e), (le = 2));
    }
  }
  function Gf() {
    if (le === 2) {
      le = 0;
      var t = vl,
        e = fn,
        l = (e.flags & 8772) !== 0;
      if ((e.subtreeFlags & 8772) !== 0 || l) {
        ((l = dt.T), (dt.T = null));
        var a = pt.p;
        pt.p = 2;
        var n = Gt;
        Gt |= 4;
        try {
          jh(t, e.alternate, e);
        } finally {
          ((Gt = n), (pt.p = a), (dt.T = l));
        }
      }
      le = 3;
    }
  }
  function Xf() {
    if (le === 4 || le === 3) {
      le = 0;
      var t = Ln;
      ((Ln = null), mi());
      var e = vl,
        l = fn,
        a = ql,
        n = qh,
        u = (a & 335544064) === a ? 10262 : 10256;
      if (
        ((l.subtreeFlags & u) !== 0 || (l.flags & u) !== 0
          ? (le = 5)
          : ((le = 0), (fn = vl = null), $h(e, e.pendingLanes)),
        (u = e.pendingLanes),
        u === 0 && (Ea = null),
        pu(a),
        (l = l.stateNode),
        Ct && typeof Ct.onCommitFiberRoot == "function")
      )
        try {
          Ct.onCommitFiberRoot(Gl, l, void 0, (l.current.flags & 128) === 128);
        } catch {}
      if (n !== null) {
        ((l = dt.T), (u = pt.p), (pt.p = 2), (dt.T = null));
        try {
          for (var c = e.onRecoverableError, f = 0; f < n.length; f++) {
            var h = n[f];
            c(h.value, { componentStack: h.stack });
          }
        } finally {
          ((dt.T = l), (pt.p = u));
        }
      }
      if (
        ((n = Vn),
        (c = Qn),
        (Qn = null),
        n !== null && ((Vn = null), c === null && (c = []), t !== null))
      )
        for (h = 0; h < n.length; h++)
          ((l = (0, n[h])(c)), l !== void 0 && t.finished.finally(l));
      ((ql & 3) !== 0 && Nc(),
        Yl(e),
        (u = e.pendingLanes),
        (a & 261930) !== 0 && (u & 42) !== 0
          ? e === xc
            ? $u++
            : (($u = 0), (xc = e))
          : (($u = 0), (xc = null)),
        Wu(0));
    }
  }
  function $h(t, e) {
    (t.pooledCacheLanes &= e) === 0 &&
      ((e = t.pooledCache), e != null && ((t.pooledCache = null), _u(e)));
  }
  function Nc() {
    return (
      Ln !== null && (Ln.skipTransition(), (Ln = null)),
      Bf(),
      Gf(),
      Xf(),
      Lf()
    );
  }
  function Lf() {
    if (le !== 5) return !1;
    var t = vl,
      e = Hf;
    Hf = 0;
    var l = pu(ql),
      a = dt.T,
      n = pt.p;
    try {
      ((pt.p = 32 > l ? 32 : l), (dt.T = null), (l = qf), (qf = null));
      var u = vl,
        c = ql;
      if (((le = 0), (fn = vl = null), (ql = 0), (Gt & 6) !== 0))
        throw Error(o(331));
      var f = Gt;
      if (
        ((Gt |= 4),
        Rh(u.current),
        Ah(u, u.current, c, l),
        (Gt = f),
        Wu(0, !1),
        Ct && typeof Ct.onPostCommitFiberRoot == "function")
      )
        try {
          Ct.onPostCommitFiberRoot(Gl, u);
        } catch {}
      return !0;
    } finally {
      ((pt.p = n), (dt.T = a), $h(t, e));
    }
  }
  function Wh(t, e, l) {
    ((e = al(l, e)),
      (e = uf(t.stateNode, e, 2)),
      (t = va(t, e, 2)),
      t !== null && (vt(t, 2), Yl(t)));
  }
  function Qt(t, e, l) {
    if (t.tag === 3) Wh(t, t, l);
    else
      for (; e !== null;) {
        if (e.tag === 3) {
          Wh(e, t, l);
          break;
        } else if (e.tag === 1) {
          var a = e.stateNode;
          if (
            typeof e.type.getDerivedStateFromError == "function" ||
            (typeof a.componentDidCatch == "function" &&
              (Ea === null || !Ea.has(a)))
          ) {
            ((t = al(l, t)),
              (l = Zd(2)),
              (a = va(e, l, 2)),
              a !== null && (Kd(l, a, e, t), vt(a, 2), Yl(a)));
            break;
          }
        }
        e = e.return;
      }
  }
  function Vf(t, e, l) {
    var a = t.pingCache;
    if (a === null) {
      a = t.pingCache = new $y();
      var n = new Set();
      a.set(e, n);
    } else ((n = a.get(e)), n === void 0 && ((n = new Set()), a.set(e, n)));
    n.has(l) ||
      ((Rf = !0), n.add(l), (t = a1.bind(null, t, e, l)), e.then(t, t));
  }
  function a1(t, e, l) {
    var a = t.pingCache;
    (a !== null && a.delete(e),
      (t.pingedLanes |= t.suspendedLanes & l),
      (t.warmLanes &= ~l),
      $t === t &&
        (At & l) === l &&
        ((ie === 4 ||
          (ie === 3 && (At & 62914560) === At && 300 > De() - vc)) &&
        (Gt & 2) === 0
          ? Kn(t, 0)
          : (gc |= l),
        Xn === At && (Xn = 0)),
      Yl(t));
  }
  function Fh(t, e) {
    (e === 0 && (e = mu()), (t = Za(t, e)), t !== null && (vt(t, e), Yl(t)));
  }
  function n1(t) {
    var e = t.memoizedState,
      l = 0;
    (e !== null && (l = e.retryLane), Fh(t, l));
  }
  function u1(t, e) {
    var l = 0;
    switch (t.tag) {
      case 31:
      case 13:
        var a = t.stateNode,
          n = t.memoizedState;
        n !== null && (l = n.retryLane);
        break;
      case 19:
        a = t.stateNode;
        break;
      case 22:
        a = t.stateNode._retryCache;
        break;
      default:
        throw Error(o(314));
    }
    (a !== null && a.delete(e), Fh(t, l));
  }
  function i1(t, e) {
    return ou(t, e);
  }
  var $n = null,
    Wn = null,
    Qf = !1,
    Ec = !1,
    Zf = !1,
    Ma = 0;
  function Yl(t) {
    (t !== Wn &&
      t.next === null &&
      (Wn === null ? ($n = Wn = t) : (Wn = Wn.next = t)),
      (Ec = !0),
      Qf || ((Qf = !0), s1()));
  }
  function Wu(t, e) {
    if (!Zf && Ec) {
      Zf = !0;
      do
        for (var l = !1, a = $n; a !== null;) {
          if (t !== 0) {
            var n = a.pendingLanes;
            if (n === 0) var u = 0;
            else {
              var c = a.suspendedLanes,
                f = a.pingedLanes;
              ((u = (1 << (31 - Ft(42 | t) + 1)) - 1),
                (u &= n & ~(c & ~f)),
                (u = u & 201326741 ? (u & 201326741) | 1 : u ? u | 2 : 0));
            }
            u !== 0 && ((l = !0), em(a, u));
          } else
            ((u = At),
              (u = El(
                a,
                a === $t ? u : 0,
                a.cancelPendingCommit !== null || a.timeoutHandle !== -1,
              )),
              (u & 3) === 0 || Ga(a, u) || ((l = !0), em(a, u)));
          a = a.next;
        }
      while (l);
      Zf = !1;
    }
  }
  function c1() {
    Ih();
  }
  function Ih() {
    Ec = Qf = !1;
    var t = 0;
    Ma !== 0 && b1() && (t = Ma);
    for (var e = De(), l = null, a = $n; a !== null;) {
      var n = a.next,
        u = Ph(a, e);
      (u === 0
        ? ((a.next = null),
          l === null ? ($n = n) : (l.next = n),
          n === null && (Wn = l))
        : ((l = a), (t !== 0 || (u & 3) !== 0) && (Ec = !0)),
        (a = n));
    }
    ((le !== 0 && le !== 5) || Wu(t), Ma !== 0 && (Ma = 0));
  }
  function Ph(t, e) {
    for (
      var l = t.suspendedLanes,
        a = t.pingedLanes,
        n = t.expirationTimes,
        u = t.pendingLanes & -62914561;
      0 < u;
    ) {
      var c = 31 - Ft(u),
        f = 1 << c,
        h = n[c];
      (h === -1
        ? ((f & l) === 0 || (f & a) !== 0) && (n[c] = $c(f, e))
        : h <= e && (t.expiredLanes |= f),
        (u &= ~f));
    }
    if (
      ((e = $t),
      (l = At),
      (l = El(
        t,
        t === e ? l : 0,
        t.cancelPendingCommit !== null || t.timeoutHandle !== -1,
      )),
      (a = t.callbackNode),
      l === 0 ||
        (t === e && (Vt === 2 || Vt === 9)) ||
        t.cancelPendingCommit !== null)
    )
      return (
        a !== null && a !== null && ua(a),
        (t.callbackNode = null),
        (t.callbackPriority = 0)
      );
    if ((l & 3) === 0 || Ga(t, l)) {
      if (((e = l & -l), e === t.callbackPriority)) return e;
      switch ((a !== null && ua(a), pu(l))) {
        case 2:
        case 8:
          l = xe;
          break;
        case 32:
          l = Bl;
          break;
        case 268435456:
          l = Ya;
          break;
        default:
          l = Bl;
      }
      return (
        (a = tm.bind(null, t)),
        (l = ou(l, a)),
        (t.callbackPriority = e),
        (t.callbackNode = l),
        e
      );
    }
    return (
      a !== null && a !== null && ua(a),
      (t.callbackPriority = 2),
      (t.callbackNode = null),
      2
    );
  }
  function tm(t, e) {
    if (le !== 0 && le !== 5)
      return ((t.callbackNode = null), (t.callbackPriority = 0), null);
    var l = t.callbackNode;
    if (Nc() && t.callbackNode !== l) return null;
    var a = At;
    return (
      (a = El(
        t,
        t === $t ? a : 0,
        t.cancelPendingCommit !== null || t.timeoutHandle !== -1,
      )),
      a === 0
        ? null
        : (kh(t, a, e),
          Ph(t, De()),
          t.callbackNode != null && t.callbackNode === l
            ? tm.bind(null, t)
            : null)
    );
  }
  function em(t, e) {
    if (Nc()) return null;
    kh(t, e, !0);
  }
  function s1() {
    S1(function () {
      (Gt & 6) !== 0 ? ou(Nl, c1) : Ih();
    });
  }
  function Kf() {
    if (Ma === 0) {
      var t = Ia;
      (t === 0 && ((t = ka), (ka <<= 1), (ka & 261888) === 0 && (ka = 256)),
        (Ma = t));
    }
    return Ma;
  }
  function lm(t) {
    return t == null || typeof t == "symbol" || typeof t == "boolean"
      ? null
      : typeof t == "function"
        ? t
        : Si(t);
  }
  function f1(t, e, l, a, n) {
    if (e === "submit" && l && l.stateNode === n) {
      var u = lm((n[je] || null).action),
        c = a.submitter;
      c &&
        ((e = (e = c[je] || null)
          ? lm(e.formAction)
          : c.getAttribute("formAction")),
        e !== null && ((u = e), (c = null)));
      var f = new Ei("action", "action", null, a, n);
      t.push({
        event: f,
        listeners: [
          {
            instance: null,
            listener: function () {
              if (a.defaultPrevented) {
                if (Ma !== 0) {
                  var h = new FormData(n, c);
                  tf(
                    l,
                    { pending: !0, data: h, method: n.method, action: u },
                    null,
                    h,
                  );
                }
              } else
                typeof u == "function" &&
                  (f.preventDefault(),
                  (h = new FormData(n, c)),
                  tf(
                    l,
                    { pending: !0, data: h, method: n.method, action: u },
                    u,
                    h,
                  ));
            },
            currentTarget: n,
          },
        ],
      });
    }
  }
  for (var Jf = 0; Jf < ps.length; Jf++) {
    var $f = ps[Jf],
      r1 = $f.toLowerCase(),
      o1 = $f[0].toUpperCase() + $f.slice(1);
    hl(r1, "on" + o1);
  }
  (hl(Co, "onAnimationEnd"),
    hl(Oo, "onAnimationIteration"),
    hl(_o, "onAnimationStart"),
    hl("dblclick", "onDoubleClick"),
    hl("focusin", "onFocus"),
    hl("focusout", "onBlur"),
    hl(xy, "onTransitionRun"),
    hl(Sy, "onTransitionStart"),
    hl(jy, "onTransitionCancel"),
    hl(Ao, "onTransitionEnd"),
    pn("onMouseEnter", ["mouseout", "mouseover"]),
    pn("onMouseLeave", ["mouseout", "mouseover"]),
    pn("onPointerEnter", ["pointerout", "pointerover"]),
    pn("onPointerLeave", ["pointerout", "pointerover"]),
    La(
      "onChange",
      "change click focusin focusout input keydown keyup selectionchange".split(
        " ",
      ),
    ),
    La(
      "onSelect",
      "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(
        " ",
      ),
    ),
    La("onBeforeInput", ["compositionend", "keypress", "textInput", "paste"]),
    La(
      "onCompositionEnd",
      "compositionend focusout keydown keypress keyup mousedown".split(" "),
    ),
    La(
      "onCompositionStart",
      "compositionstart focusout keydown keypress keyup mousedown".split(" "),
    ),
    La(
      "onCompositionUpdate",
      "compositionupdate focusout keydown keypress keyup mousedown".split(" "),
    ));
  var Fu =
      "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(
        " ",
      ),
    d1 = new Set(
      "beforetoggle cancel close invalid load scroll scrollend toggle"
        .split(" ")
        .concat(Fu),
    );
  function am(t, e) {
    e = (e & 4) !== 0;
    for (var l = 0; l < t.length; l++) {
      var a = t[l],
        n = a.event;
      a = a.listeners;
      t: {
        var u = void 0;
        if (e)
          for (var c = a.length - 1; 0 <= c; c--) {
            var f = a[c],
              h = f.instance,
              T = f.currentTarget;
            if (((f = f.listener), h !== u && n.isPropagationStopped()))
              break t;
            ((u = f), (n.currentTarget = T));
            try {
              u(n);
            } catch (_) {
              Ci(_);
            }
            ((n.currentTarget = null), (u = h));
          }
        else
          for (c = 0; c < a.length; c++) {
            if (
              ((f = a[c]),
              (h = f.instance),
              (T = f.currentTarget),
              (f = f.listener),
              h !== u && n.isPropagationStopped())
            )
              break t;
            ((u = f), (n.currentTarget = T));
            try {
              u(n);
            } catch (_) {
              Ci(_);
            }
            ((n.currentTarget = null), (u = h));
          }
      }
    }
  }
  function _t(t, e) {
    var l = e[pi];
    l === void 0 && (l = e[pi] = new Set());
    var a = t + "__bubble";
    l.has(a) || (nm(e, t, 2, !1), l.add(a));
  }
  function Wf(t, e, l) {
    var a = 0;
    (e && (a |= 4), nm(l, t, a, e));
  }
  var zc = "_reactListening" + Math.random().toString(36).slice(2);
  function Ff(t) {
    if (!t[zc]) {
      ((t[zc] = !0),
        Jt.forEach(function (l) {
          l !== "selectionchange" && (d1.has(l) || Wf(l, !1, t), Wf(l, !0, t));
        }));
      var e = t.nodeType === 9 ? t : t.ownerDocument;
      e === null || e[zc] || ((e[zc] = !0), Wf("selectionchange", !1, e));
    }
  }
  function nm(t, e, l, a) {
    switch (Km(e)) {
      case 2:
        var n = ng;
        break;
      case 8:
        n = ug;
        break;
      default:
        n = vr;
    }
    ((l = n.bind(null, e, l, t)),
      (n = void 0),
      !ns ||
        (e !== "touchstart" && e !== "touchmove" && e !== "wheel") ||
        (n = !0),
      a
        ? n !== void 0
          ? t.addEventListener(e, l, { capture: !0, passive: n })
          : t.addEventListener(e, l, !0)
        : n !== void 0
          ? t.addEventListener(e, l, { passive: n })
          : t.addEventListener(e, l, !1));
  }
  function If(t, e, l, a, n) {
    var u = a;
    if ((e & 1) === 0 && (e & 2) === 0 && a !== null)
      t: for (;;) {
        if (a === null) return;
        var c = a.tag;
        if (c === 3 || c === 4) {
          var f = a.stateNode.containerInfo;
          if (f === n) break;
          if (c === 4)
            for (c = a.return; c !== null;) {
              var h = c.tag;
              if ((h === 3 || h === 4) && c.stateNode.containerInfo === n)
                return;
              c = c.return;
            }
          for (; f !== null;) {
            if (((c = r(f)), c === null)) return;
            if (((h = c.tag), h === 5 || h === 6 || h === 26 || h === 27)) {
              a = u = c;
              continue t;
            }
            f = f.parentNode;
          }
        }
        a = a.return;
      }
    ao(function () {
      var T = u,
        _ = ls(l),
        X = [];
      t: {
        var S = wo.get(t);
        if (S !== void 0) {
          var O = Ei,
            lt = t;
          switch (t) {
            case "keypress":
              if (Ti(l) === 0) break t;
            case "keydown":
            case "keyup":
              O = W0;
              break;
            case "focusin":
              ((lt = "focus"), (O = ss));
              break;
            case "focusout":
              ((lt = "blur"), (O = ss));
              break;
            case "beforeblur":
            case "afterblur":
              O = ss;
              break;
            case "click":
              if (l.button === 2) break t;
            case "auxclick":
            case "dblclick":
            case "mousedown":
            case "mousemove":
            case "mouseup":
            case "mouseout":
            case "mouseover":
            case "contextmenu":
              O = io;
              break;
            case "drag":
            case "dragend":
            case "dragenter":
            case "dragexit":
            case "dragleave":
            case "dragover":
            case "dragstart":
            case "drop":
              O = Y0;
              break;
            case "touchcancel":
            case "touchend":
            case "touchmove":
            case "touchstart":
              O = ey;
              break;
            case Co:
            case Oo:
            case _o:
              O = G0;
              break;
            case Ao:
              O = ay;
              break;
            case "scroll":
            case "scrollend":
              O = H0;
              break;
            case "wheel":
              O = uy;
              break;
            case "copy":
            case "cut":
            case "paste":
              O = L0;
              break;
            case "gotpointercapture":
            case "lostpointercapture":
            case "pointercancel":
            case "pointerdown":
            case "pointermove":
            case "pointerout":
            case "pointerover":
            case "pointerup":
              O = so;
              break;
            case "submit":
              O = P0;
              break;
            case "toggle":
            case "beforetoggle":
              O = cy;
          }
          var rt = (e & 4) !== 0,
            Et = !rt && (t === "scroll" || t === "scrollend"),
            j = rt ? (S !== null ? S + "Capture" : null) : S;
          rt = [];
          for (var v = T, M; v !== null;) {
            var k = v;
            if (
              ((M = k.stateNode),
              (k = k.tag),
              (k !== 5 && k !== 26 && k !== 27) ||
                M === null ||
                j === null ||
                ((k = bu(v, j)), k != null && rt.push(Iu(v, k, M))),
              Et)
            )
              break;
            v = v.return;
          }
          0 < rt.length &&
            ((S = new O(S, lt, null, l, _)),
            X.push({ event: S, listeners: rt }));
        }
      }
      if ((e & 7) === 0) {
        t: {
          if (
            ((O = t === "mouseover" || t === "pointerover"),
            (S = t === "mouseout" || t === "pointerout"),
            O &&
              l !== es &&
              (lt = l.relatedTarget || l.fromElement) &&
              (r(lt) || lt[ca]))
          )
            break t;
          (S || O) &&
            ((lt =
              _.window === _
                ? _
                : (O = _.ownerDocument)
                  ? O.defaultView || O.parentWindow
                  : window),
            S
              ? ((O = l.relatedTarget || l.toElement),
                (S = T),
                (O = O ? r(O) : null),
                O !== null &&
                  ((Et = N(O)),
                  (rt = O.tag),
                  O !== Et || (rt !== 5 && rt !== 27 && rt !== 6)) &&
                  (O = null))
              : ((S = null), (O = T)),
            S !== O &&
              ((rt = io),
              (k = "onMouseLeave"),
              (j = "onMouseEnter"),
              (v = "mouse"),
              (t === "pointerout" || t === "pointerover") &&
                ((rt = so),
                (k = "onPointerLeave"),
                (j = "onPointerEnter"),
                (v = "pointer")),
              (Et = S == null ? lt : V(S)),
              (M = O == null ? lt : V(O)),
              (lt = new rt(k, v + "leave", S, l, _)),
              (lt.target = Et),
              (lt.relatedTarget = M),
              (k = null),
              r(_) === T &&
                ((rt = new rt(j, v + "enter", O, l, _)),
                (rt.target = M),
                (rt.relatedTarget = Et),
                (k = rt)),
              (Et = k),
              (rt = S && O ? Z(S, O, h1) : null),
              S !== null && um(X, lt, S, rt, !1),
              O !== null && Et !== null && um(X, Et, O, rt, !0)));
        }
        t: {
          if (
            ((S = T ? V(T) : window),
            (O = S.nodeName && S.nodeName.toLowerCase()),
            O === "select" || (O === "input" && S.type === "file"))
          )
            var it = vo;
          else if (yo(S))
            if (po) it = vy;
            else {
              it = yy;
              var wt = my;
            }
          else
            ((O = S.nodeName),
              !O ||
              O.toLowerCase() !== "input" ||
              (S.type !== "checkbox" && S.type !== "radio")
                ? T && ts(T.elementType) && (it = vo)
                : (it = gy));
          if (it && (it = it(t, T))) {
            go(X, it, l, _);
            break t;
          }
          wt && wt(t, S, T);
        }
        switch (((wt = T ? V(T) : window), t)) {
          case "focusin":
            (yo(wt) || wt.contentEditable === "true") &&
              ((Nn = wt), (ys = T), (Mu = null));
            break;
          case "focusout":
            Mu = ys = Nn = null;
            break;
          case "mousedown":
            gs = !0;
            break;
          case "contextmenu":
          case "mouseup":
          case "dragend":
            ((gs = !1), zo(X, l, _));
            break;
          case "selectionchange":
            if (by) break;
          case "keydown":
          case "keyup":
            zo(X, l, _);
        }
        var yt;
        if (rs)
          t: {
            switch (t) {
              case "compositionstart":
                var bt = "onCompositionStart";
                break t;
              case "compositionend":
                bt = "onCompositionEnd";
                break t;
              case "compositionupdate":
                bt = "onCompositionUpdate";
                break t;
            }
            bt = void 0;
          }
        else
          Tn
            ? ho(t, l) && (bt = "onCompositionEnd")
            : t === "keydown" &&
              l.keyCode === 229 &&
              (bt = "onCompositionStart");
        (bt &&
          (fo &&
            l.locale !== "ko" &&
            (Tn || bt !== "onCompositionStart"
              ? bt === "onCompositionEnd" && Tn && (yt = no())
              : ((sa = _),
                (us = "value" in sa ? sa.value : sa.textContent),
                (Tn = !0))),
          (wt = Mc(T, bt)),
          0 < wt.length &&
            ((bt = new co(bt, t, null, l, _)),
            X.push({ event: bt, listeners: wt }),
            yt
              ? (bt.data = yt)
              : ((yt = mo(l)), yt !== null && (bt.data = yt)))),
          (yt = fy ? ry(t, l) : oy(t, l)) &&
            ((bt = Mc(T, "onBeforeInput")),
            0 < bt.length &&
              ((wt = new co("onBeforeInput", "beforeinput", null, l, _)),
              X.push({ event: wt, listeners: bt }),
              (wt.data = yt))),
          f1(X, t, T, l, _));
      }
      am(X, e);
    });
  }
  function Iu(t, e, l) {
    return { instance: t, listener: e, currentTarget: l };
  }
  function Mc(t, e) {
    for (var l = e + "Capture", a = []; t !== null;) {
      var n = t,
        u = n.stateNode;
      if (
        ((n = n.tag),
        (n !== 5 && n !== 26 && n !== 27) ||
          u === null ||
          ((n = bu(t, l)),
          n != null && a.unshift(Iu(t, n, u)),
          (n = bu(t, e)),
          n != null && a.push(Iu(t, n, u))),
        t.tag === 3)
      )
        return a;
      t = t.return;
    }
    return [];
  }
  function h1(t) {
    if (t === null) return null;
    do t = t.return;
    while (t && t.tag !== 5 && t.tag !== 27);
    return t || null;
  }
  function um(t, e, l, a, n) {
    for (var u = e._reactName, c = []; l !== null && l !== a;) {
      var f = l,
        h = f.alternate,
        T = f.stateNode;
      if (((f = f.tag), h !== null && h === a)) break;
      ((f !== 5 && f !== 26 && f !== 27) ||
        T === null ||
        ((h = T),
        n
          ? ((T = bu(l, u)), T != null && c.unshift(Iu(l, T, h)))
          : n || ((T = bu(l, u)), T != null && c.push(Iu(l, T, h)))),
        (l = l.return));
    }
    c.length !== 0 && t.push({ event: e, listeners: c });
  }
  var m1 = /\r\n?/g,
    y1 = /\u0000|\uFFFD/g;
  function im(t) {
    return (typeof t == "string" ? t : "" + t)
      .replace(
        m1,
        `
`,
      )
      .replace(y1, "");
  }
  function cm(t, e) {
    return ((e = im(e)), im(t) === e);
  }
  function Zt(t, e, l, a, n, u) {
    switch (l) {
      case "children":
        if (typeof a == "string")
          e === "body" || (e === "textarea" && a === "") || xn(t, a);
        else if (typeof a == "number" || typeof a == "bigint")
          e !== "body" && xn(t, "" + a);
        else return;
        break;
      case "className":
        xi(t, "class", a);
        break;
      case "tabIndex":
        xi(t, "tabindex", a);
        break;
      case "dir":
      case "role":
      case "viewBox":
      case "width":
      case "height":
        xi(t, l, a);
        break;
      case "style":
        eo(t, a, u);
        return;
      case "data":
        if (e !== "object") {
          xi(t, "data", a);
          break;
        }
      case "src":
      case "href":
        if (a === "" && (e !== "a" || l !== "href")) {
          t.removeAttribute(l);
          break;
        }
        if (
          a == null ||
          typeof a == "function" ||
          typeof a == "symbol" ||
          typeof a == "boolean"
        ) {
          t.removeAttribute(l);
          break;
        }
        ((a = Si(a)), t.setAttribute(l, a));
        break;
      case "action":
      case "formAction":
        if (typeof a == "function") {
          t.setAttribute(
            l,
            "javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')",
          );
          break;
        } else
          typeof u == "function" &&
            (l === "formAction"
              ? (e !== "input" && Zt(t, e, "name", n.name, n, null),
                Zt(t, e, "formEncType", n.formEncType, n, null),
                Zt(t, e, "formMethod", n.formMethod, n, null),
                Zt(t, e, "formTarget", n.formTarget, n, null))
              : (Zt(t, e, "encType", n.encType, n, null),
                Zt(t, e, "method", n.method, n, null),
                Zt(t, e, "target", n.target, n, null)));
        if (a == null || typeof a == "symbol" || typeof a == "boolean") {
          t.removeAttribute(l);
          break;
        }
        ((a = Si(a)), t.setAttribute(l, a));
        break;
      case "onClick":
        a != null && (t.onclick = Cl);
        return;
      case "onScroll":
        a != null && _t("scroll", t);
        return;
      case "onScrollEnd":
        a != null && _t("scrollend", t);
        return;
      case "dangerouslySetInnerHTML":
        if (a != null) {
          if (typeof a != "object" || !("__html" in a)) throw Error(o(61));
          if (((l = a.__html), l != null)) {
            if (n.children != null) throw Error(o(60));
            u?.__html !== l && (t.innerHTML = l);
          }
        }
        break;
      case "multiple":
        t.multiple = a && typeof a != "function" && typeof a != "symbol";
        break;
      case "muted":
        t.muted = a && typeof a != "function" && typeof a != "symbol";
        break;
      case "suppressContentEditableWarning":
      case "suppressHydrationWarning":
      case "defaultValue":
      case "defaultChecked":
      case "innerHTML":
      case "ref":
        break;
      case "autoFocus":
        break;
      case "xlinkHref":
        if (
          a == null ||
          typeof a == "function" ||
          typeof a == "boolean" ||
          typeof a == "symbol"
        ) {
          t.removeAttribute("xlink:href");
          break;
        }
        ((l = Si(a)),
          t.setAttributeNS("http://www.w3.org/1999/xlink", "xlink:href", l));
        break;
      case "contentEditable":
      case "spellCheck":
      case "draggable":
      case "value":
      case "autoReverse":
      case "externalResourcesRequired":
      case "focusable":
      case "preserveAlpha":
        a != null && typeof a != "function" && typeof a != "symbol"
          ? t.setAttribute(l, a)
          : t.removeAttribute(l);
        break;
      case "inert":
      case "allowFullScreen":
      case "async":
      case "autoPlay":
      case "controls":
      case "credentialless":
      case "default":
      case "defer":
      case "disabled":
      case "disablePictureInPicture":
      case "disableRemotePlayback":
      case "formNoValidate":
      case "hidden":
      case "loop":
      case "noModule":
      case "noValidate":
      case "open":
      case "playsInline":
      case "readOnly":
      case "required":
      case "reversed":
      case "scoped":
      case "seamless":
      case "itemScope":
        a && typeof a != "function" && typeof a != "symbol"
          ? t.setAttribute(l, "")
          : t.removeAttribute(l);
        break;
      case "capture":
      case "download":
        a === !0
          ? t.setAttribute(l, "")
          : a !== !1 &&
              a != null &&
              typeof a != "function" &&
              typeof a != "symbol"
            ? t.setAttribute(l, a)
            : t.removeAttribute(l);
        break;
      case "cols":
      case "rows":
      case "size":
      case "span":
        a != null &&
        typeof a != "function" &&
        typeof a != "symbol" &&
        !isNaN(a) &&
        1 <= a
          ? t.setAttribute(l, a)
          : t.removeAttribute(l);
        break;
      case "rowSpan":
      case "start":
        a == null || typeof a == "function" || typeof a == "symbol" || isNaN(a)
          ? t.removeAttribute(l)
          : t.setAttribute(l, a);
        break;
      case "popover":
        (_t("beforetoggle", t), _t("toggle", t), bi(t, "popover", a));
        break;
      case "xlinkActuate":
        Vl(t, "http://www.w3.org/1999/xlink", "xlink:actuate", a);
        break;
      case "xlinkArcrole":
        Vl(t, "http://www.w3.org/1999/xlink", "xlink:arcrole", a);
        break;
      case "xlinkRole":
        Vl(t, "http://www.w3.org/1999/xlink", "xlink:role", a);
        break;
      case "xlinkShow":
        Vl(t, "http://www.w3.org/1999/xlink", "xlink:show", a);
        break;
      case "xlinkTitle":
        Vl(t, "http://www.w3.org/1999/xlink", "xlink:title", a);
        break;
      case "xlinkType":
        Vl(t, "http://www.w3.org/1999/xlink", "xlink:type", a);
        break;
      case "xmlBase":
        Vl(t, "http://www.w3.org/XML/1998/namespace", "xml:base", a);
        break;
      case "xmlLang":
        Vl(t, "http://www.w3.org/XML/1998/namespace", "xml:lang", a);
        break;
      case "xmlSpace":
        Vl(t, "http://www.w3.org/XML/1998/namespace", "xml:space", a);
        break;
      case "is":
        bi(t, "is", a);
        break;
      case "innerText":
      case "textContent":
        return;
      default:
        if (
          !(2 < l.length) ||
          (l[0] !== "o" && l[0] !== "O") ||
          (l[1] !== "n" && l[1] !== "N")
        )
          ((l = R0.get(l) || l), bi(t, l, a));
        else return;
    }
    kt = !0;
  }
  function Pf(t, e, l, a, n, u) {
    switch (l) {
      case "style":
        eo(t, a, u);
        return;
      case "dangerouslySetInnerHTML":
        if (a != null) {
          if (typeof a != "object" || !("__html" in a)) throw Error(o(61));
          if (((l = a.__html), l != null)) {
            if (n.children != null) throw Error(o(60));
            u?.__html !== l && (t.innerHTML = l);
          }
        }
        break;
      case "children":
        if (typeof a == "string") xn(t, a);
        else if (typeof a == "number" || typeof a == "bigint") xn(t, "" + a);
        else return;
        break;
      case "onScroll":
        a != null && _t("scroll", t);
        return;
      case "onScrollEnd":
        a != null && _t("scrollend", t);
        return;
      case "onClick":
        a != null && (t.onclick = Cl);
        return;
      case "suppressContentEditableWarning":
      case "suppressHydrationWarning":
      case "innerHTML":
      case "ref":
        return;
      case "innerText":
      case "textContent":
        return;
      default:
        if (!Qr.hasOwnProperty(l))
          t: {
            if (
              l[0] === "o" &&
              l[1] === "n" &&
              ((n = l.endsWith("Capture")),
              (u = l.slice(2, n ? l.length - 7 : void 0)),
              (e = t[je] || null),
              (e = e != null ? e[l] : null),
              typeof e == "function" && t.removeEventListener(u, e, n),
              typeof a == "function")
            ) {
              (typeof e != "function" &&
                e !== null &&
                (l in t
                  ? (t[l] = null)
                  : t.hasAttribute(l) && t.removeAttribute(l)),
                t.addEventListener(u, a, n));
              break t;
            }
            ((kt = !0),
              l in t
                ? (t[l] = a)
                : a === !0
                  ? t.setAttribute(l, "")
                  : bi(t, l, a));
          }
        return;
    }
    kt = !0;
  }
  function Me(t, e, l) {
    switch (e) {
      case "div":
      case "span":
      case "svg":
      case "path":
      case "a":
      case "g":
      case "p":
      case "li":
        break;
      case "img":
        (_t("error", t), _t("load", t));
        var a = !1,
          n = !1,
          u;
        for (u in l)
          if (l.hasOwnProperty(u)) {
            var c = l[u];
            if (c != null)
              switch (u) {
                case "src":
                  a = !0;
                  break;
                case "srcSet":
                  n = !0;
                  break;
                case "children":
                case "dangerouslySetInnerHTML":
                  throw Error(o(137, e));
                default:
                  Zt(t, e, u, c, l, null);
              }
          }
        (n && Zt(t, e, "srcSet", l.srcSet, l, null),
          a && Zt(t, e, "src", l.src, l, null));
        return;
      case "input":
        _t("invalid", t);
        var f = (u = c = n = null),
          h = null,
          T = null;
        for (a in l)
          if (l.hasOwnProperty(a)) {
            var _ = l[a];
            if (_ != null)
              switch (a) {
                case "name":
                  n = _;
                  break;
                case "type":
                  c = _;
                  break;
                case "checked":
                  h = _;
                  break;
                case "defaultChecked":
                  T = _;
                  break;
                case "value":
                  u = _;
                  break;
                case "defaultValue":
                  f = _;
                  break;
                case "children":
                case "dangerouslySetInnerHTML":
                  if (_ != null) throw Error(o(137, e));
                  break;
                default:
                  Zt(t, e, a, _, l, null);
              }
          }
        Fr(t, u, f, h, T, c, n, !1);
        return;
      case "select":
        (_t("invalid", t), (a = c = u = null));
        for (n in l)
          if (l.hasOwnProperty(n) && ((f = l[n]), f != null))
            switch (n) {
              case "value":
                u = f;
                break;
              case "defaultValue":
                c = f;
                break;
              case "multiple":
                a = f;
              default:
                Zt(t, e, n, f, l, null);
            }
        ((e = u),
          (l = c),
          (t.multiple = !!a),
          e != null ? bn(t, !!a, e, !1) : l != null && bn(t, !!a, l, !0));
        return;
      case "textarea":
        (_t("invalid", t), (u = n = a = null));
        for (c in l)
          if (l.hasOwnProperty(c) && ((f = l[c]), f != null))
            switch (c) {
              case "value":
                a = f;
                break;
              case "defaultValue":
                n = f;
                break;
              case "children":
                u = f;
                break;
              case "dangerouslySetInnerHTML":
                if (f != null) throw Error(o(91));
                break;
              default:
                Zt(t, e, c, f, l, null);
            }
        Pr(t, a, n, u);
        return;
      case "option":
        for (h in l)
          l.hasOwnProperty(h) &&
            ((a = l[h]), a != null) &&
            (h === "selected"
              ? (t.selected =
                  a && typeof a != "function" && typeof a != "symbol")
              : Zt(t, e, h, a, l, null));
        return;
      case "dialog":
        (_t("beforetoggle", t),
          _t("toggle", t),
          _t("cancel", t),
          _t("close", t));
        break;
      case "iframe":
      case "object":
        _t("load", t);
        break;
      case "video":
      case "audio":
        for (a = 0; a < Fu.length; a++) _t(Fu[a], t);
        break;
      case "image":
        (_t("error", t), _t("load", t));
        break;
      case "details":
        _t("toggle", t);
        break;
      case "embed":
      case "source":
      case "link":
        (_t("error", t), _t("load", t));
      case "area":
      case "base":
      case "br":
      case "col":
      case "hr":
      case "keygen":
      case "meta":
      case "param":
      case "track":
      case "wbr":
      case "menuitem":
        for (T in l)
          if (l.hasOwnProperty(T) && ((a = l[T]), a != null))
            switch (T) {
              case "children":
              case "dangerouslySetInnerHTML":
                throw Error(o(137, e));
              default:
                Zt(t, e, T, a, l, null);
            }
        return;
      default:
        if (ts(e)) {
          for (_ in l)
            l.hasOwnProperty(_) &&
              ((a = l[_]), a !== void 0 && Pf(t, e, _, a, l, void 0));
          return;
        }
    }
    for (f in l)
      l.hasOwnProperty(f) && ((a = l[f]), a != null && Zt(t, e, f, a, l, null));
  }
  var g1 = {};
  function v1(t, e, l, a) {
    switch (e) {
      case "div":
      case "span":
      case "svg":
      case "path":
      case "a":
      case "g":
      case "p":
      case "li":
        break;
      case "input":
        var n = null,
          u = null,
          c = null,
          f = null,
          h = null,
          T = null,
          _ = null;
        for (O in l) {
          var X = l[O];
          if (l.hasOwnProperty(O) && X != null)
            switch (O) {
              case "checked":
                break;
              case "value":
                break;
              case "defaultValue":
                h = X;
              default:
                a.hasOwnProperty(O) || Zt(t, e, O, null, a, X);
            }
        }
        for (var S in a) {
          var O = a[S];
          if (((X = l[S]), a.hasOwnProperty(S) && (O != null || X != null)))
            switch (S) {
              case "type":
                (O !== X && (kt = !0), (u = O));
                break;
              case "name":
                (O !== X && (kt = !0), (n = O));
                break;
              case "checked":
                (O !== X && (kt = !0), (T = O));
                break;
              case "defaultChecked":
                (O !== X && (kt = !0), (_ = O));
                break;
              case "value":
                (O !== X && (kt = !0), (c = O));
                break;
              case "defaultValue":
                (O !== X && (kt = !0), (f = O));
                break;
              case "children":
              case "dangerouslySetInnerHTML":
                if (O != null) throw Error(o(137, e));
                break;
              default:
                O !== X && Zt(t, e, S, O, a, X);
            }
        }
        Ic(t, c, f, h, T, _, u, n);
        return;
      case "select":
        O = c = f = S = null;
        for (u in l)
          if (((h = l[u]), l.hasOwnProperty(u) && h != null))
            switch (u) {
              case "value":
                break;
              case "multiple":
                O = h;
              default:
                a.hasOwnProperty(u) || Zt(t, e, u, null, a, h);
            }
        for (n in a)
          if (
            ((u = a[n]),
            (h = l[n]),
            a.hasOwnProperty(n) && (u != null || h != null))
          )
            switch (n) {
              case "value":
                (u !== h && (kt = !0), (S = u));
                break;
              case "defaultValue":
                (u !== h && (kt = !0), (f = u));
                break;
              case "multiple":
                (u !== h && (kt = !0), (c = u));
              default:
                u !== h && Zt(t, e, n, u, a, h);
            }
        ((e = f),
          (l = c),
          (a = O),
          S != null
            ? bn(t, !!l, S, !1)
            : !!a != !!l &&
              (e != null ? bn(t, !!l, e, !0) : bn(t, !!l, l ? [] : "", !1)));
        return;
      case "textarea":
        O = S = null;
        for (f in l)
          if (
            ((n = l[f]),
            l.hasOwnProperty(f) && n != null && !a.hasOwnProperty(f))
          )
            switch (f) {
              case "value":
                break;
              case "children":
                break;
              default:
                Zt(t, e, f, null, a, n);
            }
        for (c in a)
          if (
            ((n = a[c]),
            (u = l[c]),
            a.hasOwnProperty(c) && (n != null || u != null))
          )
            switch (c) {
              case "value":
                (n !== u && (kt = !0), (S = n));
                break;
              case "defaultValue":
                (n !== u && (kt = !0), (O = n));
                break;
              case "children":
                break;
              case "dangerouslySetInnerHTML":
                if (n != null) throw Error(o(91));
                break;
              default:
                n !== u && Zt(t, e, c, n, a, u);
            }
        Ir(t, S, O);
        return;
      case "option":
        for (var lt in l)
          ((S = l[lt]),
            l.hasOwnProperty(lt) &&
              S != null &&
              !a.hasOwnProperty(lt) &&
              (lt === "selected"
                ? (t.selected = !1)
                : Zt(t, e, lt, null, a, S)));
        for (h in a)
          ((S = a[h]),
            (O = l[h]),
            a.hasOwnProperty(h) &&
              S !== O &&
              (S != null || O != null) &&
              (h === "selected"
                ? (S !== O && (kt = !0),
                  (t.selected =
                    S && typeof S != "function" && typeof S != "symbol"))
                : Zt(t, e, h, S, a, O)));
        return;
      case "img":
      case "link":
      case "area":
      case "base":
      case "br":
      case "col":
      case "embed":
      case "hr":
      case "keygen":
      case "meta":
      case "param":
      case "source":
      case "track":
      case "wbr":
      case "menuitem":
        for (var rt in l)
          ((S = l[rt]),
            l.hasOwnProperty(rt) &&
              S != null &&
              !a.hasOwnProperty(rt) &&
              Zt(t, e, rt, null, a, S));
        for (T in a)
          if (
            ((S = a[T]),
            (O = l[T]),
            a.hasOwnProperty(T) && S !== O && (S != null || O != null))
          )
            switch (T) {
              case "children":
              case "dangerouslySetInnerHTML":
                if (S != null) throw Error(o(137, e));
                break;
              default:
                Zt(t, e, T, S, a, O);
            }
        return;
      default:
        if (ts(e)) {
          for (var Et in l)
            ((S = l[Et]),
              l.hasOwnProperty(Et) &&
                S !== void 0 &&
                !a.hasOwnProperty(Et) &&
                Pf(t, e, Et, void 0, a, S));
          for (_ in a)
            ((S = a[_]),
              (O = l[_]),
              !a.hasOwnProperty(_) ||
                S === O ||
                (S === void 0 && O === void 0) ||
                Pf(t, e, _, S, a, O));
          return;
        }
    }
    for (var j in l)
      ((S = l[j]),
        l.hasOwnProperty(j) &&
          S != null &&
          !a.hasOwnProperty(j) &&
          Zt(t, e, j, null, a, S));
    for (X in a)
      ((S = a[X]),
        (O = l[X]),
        !a.hasOwnProperty(X) ||
          S === O ||
          (S == null && O == null) ||
          Zt(t, e, X, S, a, O));
  }
  function sm(t) {
    switch (t) {
      case "css":
      case "script":
      case "font":
      case "img":
      case "image":
      case "input":
      case "link":
        return !0;
      default:
        return !1;
    }
  }
  function p1() {
    if (typeof performance.getEntriesByType == "function") {
      for (
        var t = 0, e = 0, l = performance.getEntriesByType("resource"), a = 0;
        a < l.length;
        a++
      ) {
        var n = l[a],
          u = n.transferSize,
          c = n.initiatorType,
          f = n.duration;
        if (u && f && sm(c)) {
          for (c = 0, f = n.responseEnd, a += 1; a < l.length; a++) {
            var h = l[a],
              T = h.startTime;
            if (T > f) break;
            var _ = h.transferSize,
              X = h.initiatorType;
            _ &&
              sm(X) &&
              ((h = h.responseEnd), (c += _ * (h < f ? 1 : (f - T) / (h - T))));
          }
          if ((--a, (e += (8 * (u + c)) / (n.duration / 1e3)), t++, 10 < t))
            break;
        }
      }
      if (0 < t) return e / t / 1e6;
    }
    return navigator.connection &&
      ((t = navigator.connection.downlink), typeof t == "number")
      ? t
      : 5;
  }
  var tr = null,
    er = null;
  function Pu(t) {
    return t.nodeType === 9 ? t : t.ownerDocument;
  }
  function fm(t) {
    switch (t) {
      case "http://www.w3.org/2000/svg":
        return 1;
      case "http://www.w3.org/1998/Math/MathML":
        return 2;
      default:
        return 0;
    }
  }
  function rm(t, e) {
    if (t === 0)
      switch (e) {
        case "svg":
          return 1;
        case "math":
          return 2;
        default:
          return 0;
      }
    return t === 1 && e === "foreignObject" ? 0 : t;
  }
  function om(t, e, l, a) {
    return (
      (l = Pu(l).createElement(t)),
      (l[me] = a),
      (l[je] = e),
      Me(l, t, e),
      St(l),
      l
    );
  }
  function lr(t, e) {
    return (
      t === "textarea" ||
      t === "noscript" ||
      typeof e.children == "string" ||
      typeof e.children == "number" ||
      typeof e.children == "bigint" ||
      (typeof e.dangerouslySetInnerHTML == "object" &&
        e.dangerouslySetInnerHTML !== null &&
        e.dangerouslySetInnerHTML.__html != null)
    );
  }
  var ar = null;
  function b1() {
    var t = window.event;
    return t && t.type === "popstate"
      ? t === ar
        ? !1
        : ((ar = t), !0)
      : ((ar = null), !1);
  }
  var nr = typeof setTimeout == "function" ? setTimeout : void 0,
    x1 = typeof clearTimeout == "function" ? clearTimeout : void 0,
    dm = typeof Promise == "function" ? Promise : void 0,
    hm =
      typeof requestAnimationFrame == "function" ? requestAnimationFrame : nr,
    S1 =
      typeof queueMicrotask == "function"
        ? queueMicrotask
        : typeof dm < "u"
          ? function (t) {
              return dm.resolve(null).then(t).catch(j1);
            }
          : nr;
  function j1(t) {
    setTimeout(function () {
      throw t;
    });
  }
  function Ca(t) {
    return t === "head";
  }
  function mm(t, e) {
    var l = e,
      a = 0;
    do {
      var n = l.nextSibling;
      if ((t.removeChild(l), n && n.nodeType === 8))
        if (((l = n.data), l === "/$" || l === "/&")) {
          if (a === 0) {
            (t.removeChild(n), au(e));
            return;
          }
          a--;
        } else if (
          l === "$" ||
          l === "$?" ||
          l === "$~" ||
          l === "$!" ||
          l === "&"
        )
          a++;
        else if (l === "html") dr(t.ownerDocument.documentElement);
        else if (l === "head") {
          ((l = t.ownerDocument.head), dr(l));
          for (var u = l.firstChild; u;) {
            var c = u.nextSibling,
              f = u.nodeName;
            (u[Ml] ||
              f === "SCRIPT" ||
              f === "STYLE" ||
              (f === "LINK" && u.rel.toLowerCase() === "stylesheet") ||
              l.removeChild(u),
              (u = c));
          }
        } else l === "body" && dr(t.ownerDocument.body);
      l = n;
    } while (l);
    au(e);
  }
  function ym(t, e) {
    var l = t;
    t = 0;
    do {
      var a = l.nextSibling;
      if (
        (l.nodeType === 1
          ? e
            ? ((l._stashedDisplay = l.style.display),
              (l.style.display = "none"))
            : ((l.style.display = l._stashedDisplay || ""),
              l.getAttribute("style") === "" && l.removeAttribute("style"))
          : l.nodeType === 3 &&
            (e
              ? ((l._stashedText = l.nodeValue), (l.nodeValue = ""))
              : (l.nodeValue = l._stashedText || "")),
        a && a.nodeType === 8)
      )
        if (((l = a.data), l === "/$")) {
          if (t === 0) break;
          t--;
        } else (l !== "$" && l !== "$?" && l !== "$~" && l !== "$!") || t++;
      l = a;
    } while (l);
  }
  function gm(t, e, l) {
    if (
      ((e = CSS.escape(e) !== e ? "r-" + btoa(e).replace(/=/g, "") : e),
      (t.style.viewTransitionName = e),
      l != null && (t.style.viewTransitionClass = l),
      (l = getComputedStyle(t)),
      l.display === "inline")
    ) {
      if (((e = t.getClientRects()), e.length === 1)) var a = 1;
      else
        for (var n = (a = 0); n < e.length; n++) {
          var u = e[n];
          0 < u.width && 0 < u.height && a++;
        }
      a === 1 &&
        ((t = t.style),
        (t.display = e.length === 1 ? "inline-block" : "block"),
        (t.marginTop = "-" + l.paddingTop),
        (t.marginBottom = "-" + l.paddingBottom));
    }
  }
  function vm(t, e) {
    ((t = t.style), (e = e.style));
    var l =
      e != null
        ? e.hasOwnProperty("viewTransitionName")
          ? e.viewTransitionName
          : e.hasOwnProperty("view-transition-name")
            ? e["view-transition-name"]
            : null
        : null;
    ((t.viewTransitionName =
      l == null || typeof l == "boolean" ? "" : ("" + l).trim()),
      (l =
        e != null
          ? e.hasOwnProperty("viewTransitionClass")
            ? e.viewTransitionClass
            : e.hasOwnProperty("view-transition-class")
              ? e["view-transition-class"]
              : null
          : null),
      (t.viewTransitionClass =
        l == null || typeof l == "boolean" ? "" : ("" + l).trim()),
      t.display === "inline-block" &&
        (e == null
          ? (t.display = t.margin = "")
          : ((l = e.display),
            (t.display = l == null || typeof l == "boolean" ? "" : l),
            (l = e.margin),
            l != null
              ? (t.margin = l)
              : ((l = e.hasOwnProperty("marginTop")
                  ? e.marginTop
                  : e["margin-top"]),
                (t.marginTop = l == null || typeof l == "boolean" ? "" : l),
                (e = e.hasOwnProperty("marginBottom")
                  ? e.marginBottom
                  : e["margin-bottom"]),
                (t.marginBottom =
                  e == null || typeof e == "boolean" ? "" : e)))));
  }
  function T1(t, e, l) {
    return (
      (l = l.ownerDocument.defaultView),
      {
        rect: t,
        abs: e.position === "absolute" || e.position === "fixed",
        clip:
          e.clipPath !== "none" ||
          e.overflow !== "visible" ||
          e.filter !== "none" ||
          e.mask !== "none" ||
          e.mask !== "none" ||
          e.borderRadius !== "0px",
        view:
          0 <= t.bottom &&
          0 <= t.right &&
          t.top <= l.innerHeight &&
          t.left <= l.innerWidth,
      }
    );
  }
  function ur(t) {
    var e = t.getBoundingClientRect(),
      l = getComputedStyle(t);
    return T1(e, l, t);
  }
  function N1(t) {
    return t.documentElement.clientHeight;
  }
  function E1(t) {
    (this.addEventListener("load", t), this.addEventListener("error", t));
  }
  function z1(t, e, l, a, n, u, c, f, h) {
    var T = e.nodeType === 9 ? e : e.ownerDocument;
    try {
      var _ = T.startViewTransition({
        update: function () {
          var S = T.defaultView,
            O = S.navigation && S.navigation.transition,
            lt = T.fonts.status;
          a();
          var rt = [];
          if (
            (lt === "loaded" &&
              (N1(T), T.fonts.status === "loading" && rt.push(T.fonts.ready)),
            (lt = rt.length),
            t !== null)
          )
            for (var Et = t.suspenseyImages, j = 0, v = 0; v < Et.length; v++) {
              var M = Et[v];
              if (!M.complete) {
                var k = M.getBoundingClientRect();
                if (
                  0 < k.bottom &&
                  0 < k.right &&
                  k.top < S.innerHeight &&
                  k.left < S.innerWidth
                ) {
                  if (((j += Ym(M)), j > _c)) {
                    rt.length = lt;
                    break;
                  }
                  ((M = new Promise(E1.bind(M))), rt.push(M));
                }
              }
            }
          if (0 < rt.length)
            return (
              (S = Promise.race([
                Promise.all(rt),
                new Promise(function (it) {
                  return setTimeout(it, 500);
                }),
              ]).then(n, n)),
              (O ? Promise.allSettled([O.finished, S]) : S).then(u, u)
            );
          if ((n(), O)) return O.finished.then(u, u);
          u();
        },
        types: l,
      });
      T.__reactViewTransition = _;
      var X = [];
      return (
        _.ready.then(
          function () {
            for (
              var S = T.documentElement.getAnimations({ subtree: !0 }), O = 0;
              O < S.length;
              O++
            ) {
              var lt = S[O],
                rt = lt.effect,
                Et = rt.pseudoElement;
              if (Et != null && Et.startsWith("::view-transition")) {
                (X.push(lt), (lt = rt.getKeyframes()));
                for (var j = (Et = void 0), v = !0, M = 0; M < lt.length; M++) {
                  var k = lt[M],
                    it = k.width;
                  if (Et === void 0) Et = it;
                  else if (Et !== it) {
                    v = !1;
                    break;
                  }
                  if (((it = k.height), j === void 0)) j = it;
                  else if (j !== it) {
                    v = !1;
                    break;
                  }
                  (delete k.width,
                    delete k.height,
                    k.transform === "none" && delete k.transform);
                }
                v &&
                  Et !== void 0 &&
                  j !== void 0 &&
                  (rt.setKeyframes(lt),
                  (v = getComputedStyle(rt.target, rt.pseudoElement)),
                  v.width !== Et || v.height !== j) &&
                  ((v = lt[0]),
                  (v.width = Et),
                  (v.height = j),
                  (v = lt[lt.length - 1]),
                  (v.width = Et),
                  (v.height = j),
                  rt.setKeyframes(lt));
              }
            }
            c();
          },
          function (S) {
            T.__reactViewTransition === _ && (T.__reactViewTransition = null);
            try {
              (typeof S == "object" &&
                S !== null &&
                S.name === "InvalidStateError" &&
                (S.message ===
                  "View transition was skipped because document visibility state is hidden." ||
                  S.message ===
                    "Skipping view transition because document visibility state has become hidden." ||
                  S.message ===
                    "Skipping view transition because viewport size changed." ||
                  S.message ===
                    "Transition was aborted because of invalid state") &&
                (S = null),
                S !== null && h(S));
            } finally {
              (a(), n(), c());
            }
          },
        ),
        _.finished.finally(function () {
          for (var S = 0; S < X.length; S++) X[S].cancel();
          (T.__reactViewTransition === _ && (T.__reactViewTransition = null),
            f());
        }),
        _
      );
    } catch {
      return (a(), n(), c(), null);
    }
  }
  function rn(t, e) {
    ((this._scope = document.documentElement),
      (this._selector = "::view-transition-" + t + "(" + e + ")"));
  }
  ((rn.prototype.animate = function (t, e) {
    return (
      (e = typeof e == "number" ? { duration: e } : w({}, e)),
      (e.pseudoElement = this._selector),
      this._scope.animate(t, e)
    );
  }),
    (rn.prototype.getAnimations = function () {
      for (
        var t = this._scope,
          e = this._selector,
          l = t.getAnimations({ subtree: !0 }),
          a = [],
          n = 0;
        n < l.length;
        n++
      ) {
        var u = l[n].effect;
        u !== null && u.target === t && u.pseudoElement === e && a.push(l[n]);
      }
      return a;
    }),
    (rn.prototype.getComputedStyle = function () {
      return getComputedStyle(this._scope, this._selector);
    }));
  function pm(t) {
    return {
      name: t,
      group: new rn("group", t),
      imagePair: new rn("image-pair", t),
      old: new rn("old", t),
      new: new rn("new", t),
    };
  }
  function Fe(t) {
    ((this._fragmentFiber = t),
      (this._observers = this._eventListeners = null));
  }
  Fe.prototype.addEventListener = function (t, e, l) {
    var a = null,
      n = null;
    if (!(
      l != null &&
      typeof l != "boolean" &&
      ((a = l.signal || null), a !== null && a.aborted)
    )) {
      this._eventListeners === null && (this._eventListeners = []);
      var u = this._eventListeners;
      if (xm(u, t, e, l) === -1) {
        var c = this,
          f = e;
        (l != null &&
          typeof l != "boolean" &&
          l.once === !0 &&
          (f = function (h) {
            (c.removeEventListener(t, e, l),
              typeof e == "function" ? e.call(this, h) : e.handleEvent(h));
          }),
          a !== null &&
            ((n = c.removeEventListener.bind(c, t, e, l)),
            a.addEventListener("abort", n, { once: !0 }),
            (n = a.removeEventListener.bind(a, "abort", n))),
          (a = Fn(l)),
          u.push({
            type: t,
            listener: e,
            optionsOrUseCapture: l,
            attachedListener: f,
            cleanup: n,
          }),
          x(this._fragmentFiber.child, !1, M1, t, f, a));
      }
      this._eventListeners = u;
    }
  };
  function M1(t, e, l, a) {
    return (tt(t).addEventListener(e, l, a), !1);
  }
  Fe.prototype.removeEventListener = function (t, e, l) {
    var a = this._eventListeners;
    if (a !== null && ((e = xm(a, t, e, l)), e !== -1)) {
      var n = a[e];
      l = n.attachedListener;
      var u = n.cleanup;
      ((n = Fn(n.optionsOrUseCapture)),
        x(this._fragmentFiber.child, !1, C1, t, l, n),
        a.splice(e, 1),
        u !== null && u());
    }
  };
  function C1(t, e, l, a) {
    return (tt(t).removeEventListener(e, l, a), !1);
  }
  function Fn(t) {
    return t != null &&
      typeof t != "boolean" &&
      (t.once === !0 || t.signal instanceof AbortSignal)
      ? { capture: t.capture, passive: t.passive }
      : t;
  }
  function bm(t) {
    return t == null
      ? "c=0"
      : typeof t == "boolean"
        ? "c=" + (t ? "1" : "0")
        : "c=" + (t.capture ? "1" : "0");
  }
  function xm(t, e, l, a) {
    if (t.length === 0) return -1;
    a = bm(a);
    for (var n = 0; n < t.length; n++) {
      var u = t[n];
      if (u.type === e && u.listener === l && bm(u.optionsOrUseCapture) === a)
        return n;
    }
    return -1;
  }
  ((Fe.prototype.dispatchEvent = function (t) {
    var e = E(this._fragmentFiber);
    if (e === null) return !0;
    e = tt(e);
    var l = this._eventListeners;
    if ((l !== null && 0 < l.length) || !t.bubbles) {
      var a =
        e.nodeType === 9 ? e.createComment("") : document.createTextNode("");
      if (l)
        for (var n = 0; n < l.length; n++) {
          var u = l[n];
          a.addEventListener(
            u.type,
            u.attachedListener,
            Fn(u.optionsOrUseCapture),
          );
        }
      if ((e.appendChild(a), (t = a.dispatchEvent(t)), l))
        for (n = 0; n < l.length; n++)
          ((u = l[n]),
            a.removeEventListener(
              u.type,
              u.attachedListener,
              Fn(u.optionsOrUseCapture),
            ));
      return (e.removeChild(a), t);
    }
    return e.dispatchEvent(t);
  }),
    (Fe.prototype.focus = function (t) {
      x(this._fragmentFiber.child, !0, Sm, t, void 0, void 0);
    }));
  function Sm(t, e) {
    return t.tag === 6 ? !1 : ((t = tt(t)), B1(t, e));
  }
  Fe.prototype.focusLast = function (t) {
    var e = [];
    x(this._fragmentFiber.child, !0, ir, e, void 0, void 0);
    for (var l = e.length - 1; 0 <= l && !Sm(e[l], t); l--);
  };
  function ir(t, e) {
    return (e.push(t), !1);
  }
  Fe.prototype.blur = function () {
    var t = E(this._fragmentFiber);
    t !== null &&
      ((t = tt(t)),
      (t = Pu(t).activeElement),
      t !== null && x(this._fragmentFiber.child, !1, O1, t, void 0, void 0));
  };
  function O1(t, e) {
    return t.tag === 6
      ? !1
      : ((t = tt(t)), t === e || t.contains(e) ? (e.blur(), !0) : !1);
  }
  Fe.prototype.observeUsing = function (t) {
    (this._observers === null && (this._observers = new Set()),
      this._observers.add(t),
      x(this._fragmentFiber.child, !1, _1, t, void 0, void 0));
  };
  function _1(t, e) {
    return (t.tag === 6 || ((t = tt(t)), e.observe(t)), !1);
  }
  Fe.prototype.unobserveUsing = function (t) {
    var e = this._observers;
    if (e !== null && e.has(t)) {
      (e.delete(t), x(this._fragmentFiber.child, !1, A1, t, void 0, void 0));
      for (var l = (e = 0); l < pl.length; l++) {
        var a = pl[l];
        a.fragmentInstance === this && a.observer === t
          ? t.unobserve(a.instance)
          : (pl[e++] = a);
      }
      pl.length = e;
    }
  };
  function A1(t, e) {
    return (t.tag === 6 || ((t = tt(t)), e.unobserve(t)), !1);
  }
  var pl = [],
    cr = !1;
  function w1(t, e, l) {
    (pl.push({ fragmentInstance: t, observer: e, instance: l }),
      cr ||
        ((cr = !0),
        G1(function () {
          cr = !1;
          var a = pl;
          pl = [];
          for (var n = 0; n < a.length; n++) {
            var u = a[n];
            u.observer.unobserve(u.instance);
          }
        })));
  }
  Fe.prototype.getClientRects = function () {
    var t = [];
    return (x(this._fragmentFiber.child, !1, D1, t, void 0, void 0), t);
  };
  function D1(t, e) {
    if (t.tag === 6) {
      t = t.stateNode;
      var l = t.ownerDocument.createRange();
      (l.selectNodeContents(t), e.push.apply(e, l.getClientRects()));
    } else ((t = tt(t)), e.push.apply(e, t.getClientRects()));
    return !1;
  }
  ((Fe.prototype.getRootNode = function (t) {
    var e = E(this._fragmentFiber);
    return e === null ? this : tt(e).getRootNode(t);
  }),
    (Fe.prototype.compareDocumentPosition = function (t) {
      var e = E(this._fragmentFiber);
      if (e === null) return Node.DOCUMENT_POSITION_DISCONNECTED;
      var l = [];
      x(this._fragmentFiber.child, !1, ir, l, void 0, void 0);
      var a = tt(e);
      if (l.length === 0) {
        if (((l = a), et(this._fragmentFiber))) {
          t: {
            for (e = this._fragmentFiber.return; e !== null;) {
              if (e.tag === 4) {
                e = e.stateNode.containerInfo;
                break t;
              }
              if (e.tag === 3 || e.tag === 5 || e.tag === 27) break;
              e = e.return;
            }
            e = null;
          }
          e != null && (l = e);
        }
        e = this._fragmentFiber;
        var n = (a = l.compareDocumentPosition(t));
        return (
          l === t
            ? (n = Node.DOCUMENT_POSITION_CONTAINS)
            : a & Node.DOCUMENT_POSITION_CONTAINED_BY &&
              ((l = $(e)[1]),
              l === null
                ? (n = Node.DOCUMENT_POSITION_PRECEDING)
                : ((t = tt(l).compareDocumentPosition(t)),
                  (n =
                    t === 0 || t & Node.DOCUMENT_POSITION_FOLLOWING
                      ? Node.DOCUMENT_POSITION_FOLLOWING
                      : Node.DOCUMENT_POSITION_PRECEDING))),
          (n |= Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC)
        );
      }
      ((e = tt(l[0])), (n = tt(l[l.length - 1])));
      var u = et(this._fragmentFiber) ? e.parentElement : a;
      if (u == null) return Node.DOCUMENT_POSITION_DISCONNECTED;
      ((a = u.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_CONTAINED_BY),
        (u =
          u.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_CONTAINED_BY));
      var c = e.compareDocumentPosition(t),
        f = n.compareDocumentPosition(t),
        h =
          c & Node.DOCUMENT_POSITION_CONTAINED_BY ||
          f & Node.DOCUMENT_POSITION_CONTAINED_BY;
      return (
        (f =
          a &&
          u &&
          c & Node.DOCUMENT_POSITION_FOLLOWING &&
          f & Node.DOCUMENT_POSITION_PRECEDING),
        (e =
          (a && e === t) || (u && n === t) || h || f
            ? Node.DOCUMENT_POSITION_CONTAINED_BY
            : (!a && e === t) || (!u && n === t)
              ? Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC
              : c),
        e & Node.DOCUMENT_POSITION_DISCONNECTED ||
        e & Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC ||
        R1(e, this._fragmentFiber, l[0], l[l.length - 1], t)
          ? e
          : Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC
      );
    }));
  function R1(t, e, l, a, n) {
    var u = r(n);
    if (t & Node.DOCUMENT_POSITION_CONTAINED_BY) {
      if ((l = !!u))
        t: {
          for (; u !== null;) {
            if (u.tag === 7 && (u === e || u.alternate === e)) {
              l = !0;
              break t;
            }
            u = u.return;
          }
          l = !1;
        }
      return l;
    }
    if (t & Node.DOCUMENT_POSITION_CONTAINS) {
      if (u === null)
        return (
          (u = n.ownerDocument),
          n === u || n === u.documentElement || n === u.body
        );
      t: {
        for (u = e, e = E(e); u !== null;) {
          if (!(
            (u.tag !== 5 && u.tag !== 3 && u.tag !== 27) ||
            (u !== e && u.alternate !== e)
          )) {
            u = !0;
            break t;
          }
          u = u.return;
        }
        u = !1;
      }
      return u;
    }
    return t & Node.DOCUMENT_POSITION_PRECEDING
      ? ((e = !!u) &&
          !(e = u === l) &&
          ((e = Z(l, u, ut)),
          e === null
            ? (e = !1)
            : (x(e, !0, ct, u, l), (u = C), (C = null), (e = u !== null))),
        e)
      : t & Node.DOCUMENT_POSITION_FOLLOWING
        ? ((e = !!u) &&
            !(e = u === a) &&
            ((e = Z(a, u, ut)),
            e === null
              ? (e = !1)
              : (x(e, !0, z, u, a), (u = C), (P = C = null), (e = u !== null))),
          e)
        : !1;
  }
  function jm(t, e) {
    var l = t.ownerDocument.createRange();
    (l.selectNodeContents(t),
      (t = l.getBoundingClientRect()),
      window.scrollTo(
        window.scrollX + t.left,
        e
          ? window.scrollY + t.top
          : window.scrollY + t.bottom - window.innerHeight,
      ));
  }
  Fe.prototype.scrollIntoView = function (t) {
    if (typeof t == "object") throw Error(o(566));
    var e = [];
    x(this._fragmentFiber.child, !1, ir, e, void 0, void 0);
    var l = t !== !1;
    if (e.length === 0) {
      var a = $(this._fragmentFiber);
      if (
        ((a = l ? a[1] || a[0] || E(this._fragmentFiber) : a[0] || a[1]),
        a === null)
      )
        return;
      if (a.tag === 6) {
        ((t = tt(a)), jm(t, l));
        return;
      }
      if (((a = tt(a)), a.nodeType !== 9)) {
        if (a.nodeType === 11) {
          ((l = "host" in a ? a.host : null),
            l !== null && l.scrollIntoView(t));
          return;
        }
        a.scrollIntoView(t);
      }
    }
    for (a = l ? e.length - 1 : 0; a !== (l ? -1 : e.length);) {
      var n = e[a];
      (n.tag === 6 ? ((n = tt(n)), jm(n, l)) : tt(n).scrollIntoView(t),
        (a += l ? -1 : 1));
    }
  };
  function U1(t, e) {
    return ((t = tt(t)), Tm(t, e), !1);
  }
  function Tm(t, e) {
    (t.reactFragments == null && (t.reactFragments = new Set()),
      t.reactFragments.add(e));
  }
  function Nm(t, e) {
    var l = e._eventListeners;
    if (l !== null)
      for (var a = 0; a < l.length; a++) {
        var n = l[a];
        t.addEventListener(
          n.type,
          n.attachedListener,
          Fn(n.optionsOrUseCapture),
        );
      }
    t.nodeType !== 3 &&
      ((l = e._observers),
      l !== null &&
        l.forEach(function (u) {
          for (var c = 0, f = 0; f < pl.length; f++) {
            var h = pl[f];
            (h.fragmentInstance !== e ||
              h.observer !== u ||
              h.instance !== t) &&
              (pl[c++] = h);
          }
          ((pl.length = c), u.observe(t));
        }),
      Tm(t, e));
  }
  function H1(t, e) {
    var l = e._eventListeners;
    if (l !== null)
      for (var a = 0; a < l.length; a++) {
        var n = l[a];
        t.removeEventListener(
          n.type,
          n.attachedListener,
          Fn(n.optionsOrUseCapture),
        );
      }
    t.nodeType !== 3 &&
      ((l = e._observers),
      l !== null &&
        l.forEach(function (u) {
          typeof u.rootMargin == "string" ? w1(e, u, t) : u.unobserve(t);
        }),
      t.reactFragments != null && t.reactFragments.delete(e));
  }
  function sr(t) {
    var e = t.firstChild;
    for (e && e.nodeType === 10 && (e = e.nextSibling); e;) {
      var l = e;
      switch (((e = e.nextSibling), l.nodeName)) {
        case "HTML":
        case "HEAD":
        case "BODY":
          (sr(l), vn(l));
          continue;
        case "SCRIPT":
        case "STYLE":
          continue;
        case "LINK":
          if (l.rel.toLowerCase() === "stylesheet") continue;
      }
      t.removeChild(l);
    }
  }
  function q1(t, e, l, a) {
    for (; t.nodeType === 1;) {
      var n = l;
      if (t.nodeName.toLowerCase() !== e.toLowerCase()) {
        if (!a && (t.nodeName !== "INPUT" || t.type !== "hidden")) break;
      } else if (a) {
        if (!t[Ml])
          switch (e) {
            case "meta":
              if (!t.hasAttribute("itemprop")) break;
              return t;
            case "link":
              if (
                ((u = t.getAttribute("rel")),
                u === "stylesheet" && t.hasAttribute("data-precedence"))
              )
                break;
              if (
                u !== n.rel ||
                t.getAttribute("href") !==
                  (n.href == null || n.href === "" ? null : n.href) ||
                t.getAttribute("crossorigin") !==
                  (n.crossOrigin == null ? null : n.crossOrigin) ||
                t.getAttribute("title") !== (n.title == null ? null : n.title)
              )
                break;
              return t;
            case "style":
              if (t.hasAttribute("data-precedence")) break;
              return t;
            case "script":
              if (
                ((u = t.getAttribute("src")),
                (u !== (n.src == null ? null : n.src) ||
                  t.getAttribute("type") !== (n.type == null ? null : n.type) ||
                  t.getAttribute("crossorigin") !==
                    (n.crossOrigin == null ? null : n.crossOrigin)) &&
                  u &&
                  t.hasAttribute("async") &&
                  !t.hasAttribute("itemprop"))
              )
                break;
              return t;
            default:
              return t;
          }
      } else if (e === "input" && t.type === "hidden") {
        var u = n.name == null ? null : "" + n.name;
        if (n.type === "hidden" && t.getAttribute("name") === u) return t;
      } else return t;
      if (((t = sl(t.nextSibling)), t === null)) break;
    }
    return null;
  }
  function Y1(t, e, l) {
    if (e === "") return null;
    for (; t.nodeType !== 3;)
      if (
        ((t.nodeType !== 1 || t.nodeName !== "INPUT" || t.type !== "hidden") &&
          !l) ||
        ((t = sl(t.nextSibling)), t === null)
      )
        return null;
    return t;
  }
  function Em(t, e) {
    for (; t.nodeType !== 8;)
      if (
        ((t.nodeType !== 1 || t.nodeName !== "INPUT" || t.type !== "hidden") &&
          !e) ||
        ((t = sl(t.nextSibling)), t === null)
      )
        return null;
    return t;
  }
  function fr(t) {
    return t.data === "$?" || t.data === "$~";
  }
  function rr(t) {
    return (
      t.data === "$!" ||
      (t.data === "$?" && t.ownerDocument.readyState !== "loading")
    );
  }
  function k1(t, e) {
    var l = t.ownerDocument;
    if (t.data === "$~") t._reactRetry = e;
    else if (t.data !== "$?" || l.readyState !== "loading") e();
    else {
      var a = function () {
        (e(), l.removeEventListener("DOMContentLoaded", a));
      };
      (l.addEventListener("DOMContentLoaded", a), (t._reactRetry = a));
    }
  }
  function sl(t) {
    for (; t != null; t = t.nextSibling) {
      var e = t.nodeType;
      if (e === 1 || e === 3) break;
      if (e === 8) {
        if (
          ((e = t.data),
          e === "$" ||
            e === "$!" ||
            e === "$?" ||
            e === "$~" ||
            e === "&" ||
            e === "F!" ||
            e === "F")
        )
          break;
        if (e === "/$" || e === "/&") return null;
      }
    }
    return t;
  }
  var or = null;
  function zm(t) {
    t = t.nextSibling;
    for (var e = 0; t;) {
      if (t.nodeType === 8) {
        var l = t.data;
        if (l === "/$" || l === "/&") {
          if (e === 0) return sl(t.nextSibling);
          e--;
        } else
          (l !== "$" && l !== "$!" && l !== "$?" && l !== "$~" && l !== "&") ||
            e++;
      }
      t = t.nextSibling;
    }
    return null;
  }
  function Mm(t) {
    t = t.previousSibling;
    for (var e = 0; t;) {
      if (t.nodeType === 8) {
        var l = t.data;
        if (l === "$" || l === "$!" || l === "$?" || l === "$~" || l === "&") {
          if (e === 0) return t;
          e--;
        } else (l !== "/$" && l !== "/&") || e++;
      }
      t = t.previousSibling;
    }
    return null;
  }
  function B1(t, e) {
    function l() {
      a = !0;
    }
    if (t.ownerDocument.activeElement === t) return !0;
    var a = !1;
    try {
      (t.ownerDocument.addEventListener("focus", l, !0),
        (t.focus || HTMLElement.prototype.focus).call(t, e));
    } finally {
      t.ownerDocument.removeEventListener("focus", l, !0);
    }
    return a;
  }
  function G1(t) {
    hm(function () {
      hm(function (e) {
        return t(e);
      });
    });
  }
  function Cm(t, e, l) {
    switch (((e = Pu(l)), t)) {
      case "html":
        if (((t = e.documentElement), !t)) throw Error(o(452));
        return t;
      case "head":
        if (((t = e.head), !t)) throw Error(o(453));
        return t;
      case "body":
        if (((t = e.body), !t)) throw Error(o(454));
        return t;
      default:
        throw Error(o(451));
    }
  }
  function Om(t, e, l) {
    for (var a in l) {
      var n = l[a];
      l.hasOwnProperty(a) && n != null && Zt(t, e, a, null, g1, n);
    }
    (l.dangerouslySetInnerHTML != null && (t.textContent = ""),
      t.onclick === Cl && (t.onclick = null),
      vn(t));
  }
  function dr(t) {
    for (var e = t.attributes; e.length;) t.removeAttributeNode(e[0]);
    vn(t);
  }
  var fl = new Map(),
    _m = new Set();
  function ti(t) {
    if (typeof t.getRootNode == "function") {
      var e = t.getRootNode();
      if (e.nodeType === 9 || e.nodeType === 11) return e;
    }
    return t.nodeType === 9 ? t : t.ownerDocument;
  }
  var aa = pt.d;
  pt.d = { f: X1, r: L1, D: V1, C: Q1, L: Z1, m: K1, X: $1, S: J1, M: W1 };
  function X1() {
    var t = aa.f(),
      e = Sc();
    return t || e;
  }
  function L1(t) {
    var e = p(t);
    e !== null && e.tag === 5 && e.type === "form" ? wd(e) : aa.r(t);
  }
  var In = typeof document > "u" ? null : document;
  function Am(t, e, l) {
    var a = In;
    if (a && typeof e == "string" && e) {
      var n = el(e);
      ((n = 'link[rel="' + t + '"][href="' + n + '"]'),
        typeof l == "string" && (n += '[crossorigin="' + l + '"]'),
        _m.has(n) ||
          (_m.add(n),
          (t = { rel: t, crossOrigin: l, href: e }),
          a.querySelector(n) === null &&
            ((e = a.createElement("link")),
            Me(e, "link", t),
            St(e),
            a.head.appendChild(e))));
    }
  }
  function V1(t) {
    (aa.D(t), Am("dns-prefetch", t, null));
  }
  function Q1(t, e) {
    (aa.C(t, e), Am("preconnect", t, e));
  }
  function Z1(t, e, l) {
    aa.L(t, e, l);
    var a = In;
    if (a && t && e) {
      var n = 'link[rel="preload"][as="' + el(e) + '"]';
      e === "image" && l && l.imageSrcSet
        ? ((n += '[imagesrcset="' + el(l.imageSrcSet) + '"]'),
          typeof l.imageSizes == "string" &&
            (n += '[imagesizes="' + el(l.imageSizes) + '"]'))
        : (n += '[href="' + el(t) + '"]');
      var u = n;
      switch (e) {
        case "style":
          u = Pn(t);
          break;
        case "script":
          u = tu(t);
      }
      if (!(
        fl.has(u) ||
        ((t = w(
          {
            rel: "preload",
            href: e === "image" && l && l.imageSrcSet ? void 0 : t,
            as: e,
          },
          l,
        )),
        fl.set(u, t),
        a.querySelector(n) !== null ||
          (e === "style" && a.querySelector(ei(u))) ||
          (e === "script" && a.querySelector(li(u))))
      )) {
        var c = a.createElement("link");
        (Me(c, "link", t),
          e === "style" &&
            ((c[Xa] = !0),
            (c.onload = c.onerror =
              function () {
                jt(c);
              })),
          St(c),
          a.head.appendChild(c));
      }
    }
  }
  function K1(t, e) {
    aa.m(t, e);
    var l = In;
    if (l && t) {
      var a = e && typeof e.as == "string" ? e.as : "script",
        n =
          'link[rel="modulepreload"][as="' + el(a) + '"][href="' + el(t) + '"]',
        u = n;
      switch (a) {
        case "audioworklet":
        case "paintworklet":
        case "serviceworker":
        case "sharedworker":
        case "worker":
        case "script":
          u = tu(t);
      }
      if (
        !fl.has(u) &&
        ((t = w({ rel: "modulepreload", href: t }, e)),
        fl.set(u, t),
        l.querySelector(n) === null)
      ) {
        switch (a) {
          case "audioworklet":
          case "paintworklet":
          case "serviceworker":
          case "sharedworker":
          case "worker":
          case "script":
            if (l.querySelector(li(u))) return;
        }
        ((a = l.createElement("link")),
          Me(a, "link", t),
          St(a),
          l.head.appendChild(a));
      }
    }
  }
  function J1(t, e, l) {
    aa.S(t, e, l);
    var a = In;
    if (a && t) {
      var n = mt(a).hoistableStyles,
        u = Pn(t);
      e = e || "default";
      var c = n.get(u);
      if (!c) {
        var f = { loading: 0, preload: null };
        if ((c = a.querySelector(ei(u)))) f.loading = 5;
        else {
          ((t = w({ rel: "stylesheet", href: t, "data-precedence": e }, l)),
            (l = fl.get(u)) && hr(t, l));
          var h = (c = a.createElement("link"));
          (St(h),
            Me(h, "link", t),
            (h._p = new Promise(function (T, _) {
              ((h.onload = T), (h.onerror = _));
            })),
            h.addEventListener("load", function () {
              f.loading |= 1;
            }),
            h.addEventListener("error", function () {
              f.loading |= 2;
            }),
            (f.loading |= 4),
            Cc(c, e, a));
        }
        ((c = { type: "stylesheet", instance: c, count: 1, state: f }),
          n.set(u, c));
      }
    }
  }
  function $1(t, e) {
    aa.X(t, e);
    var l = In;
    if (l && t) {
      var a = mt(l).hoistableScripts,
        n = tu(t),
        u = a.get(n);
      u ||
        ((u = l.querySelector(li(n))),
        u ||
          ((t = w({ src: t, async: !0 }, e)),
          (e = fl.get(n)) && mr(t, e),
          (u = l.createElement("script")),
          St(u),
          Me(u, "link", t),
          l.head.appendChild(u)),
        (u = { type: "script", instance: u, count: 1, state: null }),
        a.set(n, u));
    }
  }
  function W1(t, e) {
    aa.M(t, e);
    var l = In;
    if (l && t) {
      var a = mt(l).hoistableScripts,
        n = tu(t),
        u = a.get(n);
      u ||
        ((u = l.querySelector(li(n))),
        u ||
          ((t = w({ src: t, async: !0, type: "module" }, e)),
          (e = fl.get(n)) && mr(t, e),
          (u = l.createElement("script")),
          St(u),
          Me(u, "link", t),
          l.head.appendChild(u)),
        (u = { type: "script", instance: u, count: 1, state: null }),
        a.set(n, u));
    }
  }
  function wm(t, e, l, a) {
    var n = (n = Xt.current) ? ti(n) : null;
    if (!n) throw Error(o(446));
    switch (t) {
      case "meta":
      case "title":
        return null;
      case "style":
        return typeof l.precedence == "string" && typeof l.href == "string"
          ? ((l = Pn(l.href)),
            (e = mt(n).hoistableStyles),
            (a = e.get(l)),
            a ||
              ((a = { type: "style", instance: null, count: 0, state: null }),
              e.set(l, a)),
            a)
          : { type: "void", instance: null, count: 0, state: null };
      case "link":
        if (
          l.rel === "stylesheet" &&
          typeof l.href == "string" &&
          typeof l.precedence == "string"
        ) {
          t = Pn(l.href);
          var u = mt(n).hoistableStyles,
            c = u.get(t);
          if (
            (c ||
              ((n = n.ownerDocument || n),
              (c = {
                type: "stylesheet",
                instance: null,
                count: 0,
                state: { loading: 0, preload: null },
              }),
              u.set(t, c),
              (u = n.querySelector(ei(t)))
                ? u._p || ((c.instance = u), (c.state.loading = 5))
                : ((u = fl.get(t)),
                  u ||
                    ((u = {
                      rel: "preload",
                      as: "style",
                      href: l.href,
                      crossOrigin: l.crossOrigin,
                      integrity: l.integrity,
                      media: l.media,
                      hrefLang: l.hrefLang,
                      referrerPolicy: l.referrerPolicy,
                    }),
                    fl.set(t, u)),
                  F1(n, t, u, c.state))),
            e && a === null)
          )
            throw Error(o(528, ""));
          return c;
        }
        if (e && a !== null) throw Error(o(529, ""));
        return null;
      case "script":
        return (
          (e = l.async),
          (l = l.src),
          typeof l == "string" &&
          e &&
          typeof e != "function" &&
          typeof e != "symbol"
            ? ((l = tu(l)),
              (e = mt(n).hoistableScripts),
              (a = e.get(l)),
              a ||
                ((a = {
                  type: "script",
                  instance: null,
                  count: 0,
                  state: null,
                }),
                e.set(l, a)),
              a)
            : { type: "void", instance: null, count: 0, state: null }
        );
      default:
        throw Error(o(444, t));
    }
  }
  function Pn(t) {
    return 'href="' + el(t) + '"';
  }
  function ei(t) {
    return 'link[rel="stylesheet"][' + t + "]";
  }
  function Dm(t) {
    return w({}, t, { "data-precedence": t.precedence, precedence: null });
  }
  function F1(t, e, l, a) {
    if ((e = t.querySelector('link[rel="preload"][as="style"][' + e + "]"))) {
      if (e[Xa] !== !0) {
        a.loading = 1;
        return;
      }
    } else
      ((e = t.createElement("link")),
        (e[Xa] = !0),
        (e.onload = e.onerror = jt.bind(null, e)),
        Me(e, "link", l),
        St(e),
        t.head.appendChild(e));
    ((a.preload = e),
      e.addEventListener("load", function () {
        return (a.loading |= 1);
      }),
      e.addEventListener("error", function () {
        return (a.loading |= 2);
      }));
  }
  function tu(t) {
    return '[src="' + el(t) + '"]';
  }
  function li(t) {
    return "script[async]" + t;
  }
  function Rm(t, e, l) {
    if ((e.count++, e.instance === null))
      switch (e.type) {
        case "style":
          var a = t.querySelector('style[data-href~="' + el(l.href) + '"]');
          if (a) return ((e.instance = a), St(a), a);
          var n = w({}, l, {
            "data-href": l.href,
            "data-precedence": l.precedence,
            href: null,
            precedence: null,
          });
          return (
            (a = (t.ownerDocument || t).createElement("style")),
            St(a),
            Me(a, "style", n),
            Cc(a, l.precedence, t),
            (e.instance = a)
          );
        case "stylesheet":
          n = Pn(l.href);
          var u = t.querySelector(ei(n));
          if (u) return ((e.state.loading |= 4), (e.instance = u), St(u), u);
          ((a = Dm(l)),
            (n = fl.get(n)) && hr(a, n),
            (u = (t.ownerDocument || t).createElement("link")),
            St(u));
          var c = u;
          return (
            (c._p = new Promise(function (f, h) {
              ((c.onload = f), (c.onerror = h));
            })),
            Me(u, "link", a),
            (e.state.loading |= 4),
            Cc(u, l.precedence, t),
            (e.instance = u)
          );
        case "script":
          return (
            (u = tu(l.src)),
            (n = t.querySelector(li(u)))
              ? ((e.instance = n), St(n), n)
              : ((a = l),
                (n = fl.get(u)) && ((a = w({}, l)), mr(a, n)),
                (t = t.ownerDocument || t),
                (n = t.createElement("script")),
                St(n),
                Me(n, "link", a),
                t.head.appendChild(n),
                (e.instance = n))
          );
        case "void":
          return null;
        default:
          throw Error(o(443, e.type));
      }
    else
      e.type === "stylesheet" &&
        (e.state.loading & 4) === 0 &&
        ((a = e.instance), (e.state.loading |= 4), Cc(a, l.precedence, t));
    return e.instance;
  }
  function Cc(t, e, l) {
    for (
      var a = l.querySelectorAll(
          'link[rel="stylesheet"][data-precedence],style[data-precedence]',
        ),
        n = a.length ? a[a.length - 1] : null,
        u = n,
        c = 0;
      c < a.length;
      c++
    ) {
      var f = a[c];
      if (f.dataset.precedence === e) u = f;
      else if (u !== n) break;
    }
    u
      ? u.parentNode.insertBefore(t, u.nextSibling)
      : ((e = l.nodeType === 9 ? l.head : l), e.insertBefore(t, e.firstChild));
  }
  function hr(t, e) {
    (t.crossOrigin == null && (t.crossOrigin = e.crossOrigin),
      t.referrerPolicy == null && (t.referrerPolicy = e.referrerPolicy),
      t.title == null && (t.title = e.title));
  }
  function mr(t, e) {
    (t.crossOrigin == null && (t.crossOrigin = e.crossOrigin),
      t.referrerPolicy == null && (t.referrerPolicy = e.referrerPolicy),
      t.integrity == null && (t.integrity = e.integrity));
  }
  var Oc = null;
  function Um(t, e, l) {
    if (Oc === null) {
      var a = new Map(),
        n = (Oc = new Map());
      n.set(l, a);
    } else ((n = Oc), (a = n.get(l)), a || ((a = new Map()), n.set(l, a)));
    if (a.has(t)) return a;
    for (
      a.set(t, null), l = l.getElementsByTagName(t), n = 0;
      n < l.length;
      n++
    ) {
      var u = l[n];
      if (
        !(
          u[Ml] ||
          u[me] ||
          (t === "link" && u.getAttribute("rel") === "stylesheet")
        ) &&
        u.namespaceURI !== "http://www.w3.org/2000/svg"
      ) {
        var c = u.getAttribute(e) || "";
        c = t + c;
        var f = a.get(c);
        f ? f.push(u) : a.set(c, [u]);
      }
    }
    return a;
  }
  function yr(t, e, l) {
    ((t = t.ownerDocument || t),
      t.head.insertBefore(
        l,
        e === "title" ? t.querySelector("head > title") : null,
      ));
  }
  function I1(t, e, l) {
    if (l === 1 || e.itemProp != null) return !1;
    switch (t) {
      case "meta":
      case "title":
        return !0;
      case "style":
        if (
          typeof e.precedence != "string" ||
          typeof e.href != "string" ||
          e.href === ""
        )
          break;
        return !0;
      case "link":
        if (
          typeof e.rel != "string" ||
          typeof e.href != "string" ||
          e.href === "" ||
          e.onLoad ||
          e.onError
        )
          break;
        return e.rel === "stylesheet"
          ? ((t = e.disabled), typeof e.precedence == "string" && t == null)
          : !0;
      case "script":
        if (
          e.async &&
          typeof e.async != "function" &&
          typeof e.async != "symbol" &&
          !e.onLoad &&
          !e.onError &&
          e.src &&
          typeof e.src == "string"
        )
          return !0;
    }
    return !1;
  }
  function Hm(t, e) {
    return (
      t === "img" &&
      e.src != null &&
      e.src !== "" &&
      e.onLoad == null &&
      e.loading !== "lazy"
    );
  }
  function qm(t) {
    return !(t.type === "stylesheet" && (t.state.loading & 3) === 0);
  }
  function Ym(t) {
    return (
      (t.width || 100) *
      (t.height || 100) *
      (typeof devicePixelRatio == "number" ? devicePixelRatio : 1) *
      0.25
    );
  }
  function km(t, e) {
    typeof e.decode == "function" &&
      (t.imgCount++,
      e.complete || ((t.imgBytes += Ym(e)), t.suspenseyImages.push(e)),
      (t = eg.bind(t)),
      e.decode().then(t, t));
  }
  function P1(t, e, l, a) {
    if (
      l.type === "stylesheet" &&
      (typeof a.media != "string" || matchMedia(a.media).matches !== !1) &&
      (l.state.loading & 4) === 0
    ) {
      if (l.instance === null) {
        var n = Pn(a.href),
          u = e.querySelector(ei(n));
        if (u) {
          ((e = u._p),
            e !== null &&
              typeof e == "object" &&
              typeof e.then == "function" &&
              (t.count++, (t = ai.bind(t)), e.then(t, t)),
            (l.state.loading |= 4),
            (l.instance = u),
            St(u));
          return;
        }
        ((u = e.ownerDocument || e),
          (a = Dm(a)),
          (n = fl.get(n)) && hr(a, n),
          (u = u.createElement("link")),
          St(u));
        var c = u;
        ((c._p = new Promise(function (f, h) {
          ((c.onload = f), (c.onerror = h));
        })),
          Me(u, "link", a),
          (l.instance = u));
      }
      (t.stylesheets === null && (t.stylesheets = new Map()),
        t.stylesheets.set(l, e),
        (e = l.state.preload) &&
          (l.state.loading & 3) === 0 &&
          (t.count++,
          (l = ai.bind(t)),
          e.addEventListener("load", l),
          e.addEventListener("error", l)));
    }
  }
  var _c = 0;
  function tg(t, e) {
    return (
      t.stylesheets && t.count === 0 && wc(t, t.stylesheets),
      0 < t.count || 0 < t.imgCount
        ? function (l) {
            var a = setTimeout(function () {
              if ((t.stylesheets && wc(t, t.stylesheets), t.unsuspend)) {
                var u = t.unsuspend;
                ((t.unsuspend = null), u());
              }
            }, 6e4 + e);
            0 < t.imgBytes && _c === 0 && (_c = 62500 * p1());
            var n = setTimeout(
              function () {
                if (
                  ((t.waitingForImages = !1),
                  t.count === 0 &&
                    (t.stylesheets && wc(t, t.stylesheets), t.unsuspend))
                ) {
                  var u = t.unsuspend;
                  ((t.unsuspend = null), u());
                }
              },
              (t.imgBytes > _c ? 50 : 800) + e,
            );
            return (
              (t.unsuspend = l),
              function () {
                ((t.unsuspend = null), clearTimeout(a), clearTimeout(n));
              }
            );
          }
        : null
    );
  }
  function Bm(t) {
    if (t.count === 0 && (t.imgCount === 0 || !t.waitingForImages)) {
      if (t.stylesheets) wc(t, t.stylesheets);
      else if (t.unsuspend) {
        var e = t.unsuspend;
        ((t.unsuspend = null), e());
      }
    }
  }
  function ai() {
    (this.count--, Bm(this));
  }
  function eg() {
    (this.imgCount--, Bm(this));
  }
  var Ac = null;
  function wc(t, e) {
    ((t.stylesheets = null),
      t.unsuspend !== null &&
        (t.count++,
        (Ac = new Map()),
        e.forEach(lg, t),
        (Ac = null),
        ai.call(t)));
  }
  function lg(t, e) {
    if (!(e.state.loading & 4)) {
      var l = Ac.get(t);
      if (l) var a = l.get(null);
      else {
        ((l = new Map()), Ac.set(t, l));
        for (
          var n = t.querySelectorAll(
              "link[data-precedence],style[data-precedence]",
            ),
            u = 0;
          u < n.length;
          u++
        ) {
          var c = n[u];
          (c.nodeName === "LINK" || c.getAttribute("media") !== "not all") &&
            (l.set(c.dataset.precedence, c), (a = c));
        }
        a && l.set(null, a);
      }
      ((n = e.instance),
        (c = n.getAttribute("data-precedence")),
        (u = l.get(c) || a),
        u === a && l.set(null, n),
        l.set(c, n),
        this.count++,
        (a = ai.bind(this)),
        n.addEventListener("load", a),
        n.addEventListener("error", a),
        u
          ? u.parentNode.insertBefore(n, u.nextSibling)
          : ((t = t.nodeType === 9 ? t.head : t),
            t.insertBefore(n, t.firstChild)),
        (e.state.loading |= 4));
    }
  }
  var eu = {
    $$typeof: st,
    Provider: null,
    Consumer: null,
    _currentValue: Ie,
    _currentValue2: Ie,
    _threadCount: 0,
  };
  function ag(t, e, l, a, n, u, c, f, h) {
    ((this.tag = 1),
      (this.containerInfo = t),
      (this.pingCache = this.current = this.pendingChildren = null),
      (this.timeoutHandle = -1),
      (this.callbackNode =
        this.next =
        this.pendingContext =
        this.context =
        this.cancelPendingCommit =
          null),
      (this.callbackPriority = 0),
      (this.expirationTimes = ia(-1)),
      (this.entangledLanes =
        this.shellSuspendCounter =
        this.errorRecoveryDisabledLanes =
        this.expiredLanes =
        this.warmLanes =
        this.pingedLanes =
        this.suspendedLanes =
        this.pendingLanes =
          0),
      (this.entanglements = ia(0)),
      (this.hiddenUpdates = ia(null)),
      (this.identifierPrefix = a),
      (this.onUncaughtError = n),
      (this.onCaughtError = u),
      (this.onRecoverableError = c),
      (this.pooledCache = null),
      (this.pooledCacheLanes = 0),
      (this.formState = h),
      (this.transitionTypes = null),
      (this.incompleteTransitions = new Map()));
  }
  function Gm(t, e, l, a, n, u, c, f, h, T, _, X) {
    return (
      (t = new ag(t, e, l, c, h, T, _, X, f)),
      (e = 1),
      u === !0 && (e |= 24),
      (u = ke(3, null, null, e)),
      (t.current = u),
      (u.stateNode = t),
      (e = Os()),
      e.refCount++,
      (t.pooledCache = e),
      e.refCount++,
      (u.memoizedState = { element: a, isDehydrated: l, cache: e }),
      Ds(u),
      t
    );
  }
  function Xm(t) {
    return t ? ((t = Mn), t) : Mn;
  }
  function Lm(t, e, l, a, n, u) {
    ((n = Xm(n)),
      a.context === null ? (a.context = n) : (a.pendingContext = n),
      (a = ga(e)),
      (a.payload = { element: l }),
      (u = u === void 0 ? null : u),
      u !== null && (a.callback = u),
      (l = va(t, a, e)),
      l !== null && (Le(l, t, e), Ru(l, t, e)));
  }
  function Vm(t, e) {
    if (((t = t.memoizedState), t !== null && t.dehydrated !== null)) {
      var l = t.retryLane;
      t.retryLane = l !== 0 && l < e ? l : e;
    }
  }
  function gr(t, e) {
    (Vm(t, e), (t = t.alternate) && Vm(t, e));
  }
  function Qm(t) {
    if (t.tag === 13 || t.tag === 31) {
      var e = Za(t, 67108864);
      (e !== null && Le(e, t, 67108864), gr(t, 67108864));
    }
  }
  function Zm(t) {
    if (t.tag === 13 || t.tag === 31) {
      var e = We();
      e = yn(e);
      var l = Za(t, e);
      (l !== null && Le(l, t, e), gr(t, e));
    }
  }
  var lu = !0;
  function ng(t, e, l, a) {
    var n = dt.T;
    dt.T = null;
    var u = pt.p;
    try {
      ((pt.p = 2), vr(t, e, l, a));
    } finally {
      ((pt.p = u), (dt.T = n));
    }
  }
  function ug(t, e, l, a) {
    var n = dt.T;
    dt.T = null;
    var u = pt.p;
    try {
      ((pt.p = 8), vr(t, e, l, a));
    } finally {
      ((pt.p = u), (dt.T = n));
    }
  }
  function vr(t, e, l, a) {
    if (lu) {
      var n = pr(a);
      if (n === null) (If(t, e, a, Dc, l), Jm(t, a));
      else if (cg(n, t, e, l, a)) a.stopPropagation();
      else if ((Jm(t, a), e & 4 && -1 < ig.indexOf(t))) {
        for (; n !== null;) {
          var u = p(n);
          if (u !== null)
            switch (u.tag) {
              case 3:
                if (((u = u.stateNode), u.current.memoizedState.isDehydrated)) {
                  var c = Xl(u.pendingLanes);
                  if (c !== 0) {
                    var f = u;
                    for (f.pendingLanes |= 2, f.entangledLanes |= 2; c;) {
                      var h = 1 << (31 - Ft(c));
                      ((f.entanglements[1] |= h), (c &= ~h));
                    }
                    (Yl(u), (Gt & 6) === 0 && ((pc = De() + 500), Wu(0)));
                  }
                }
                break;
              case 31:
              case 13:
                ((f = Za(u, 2)), f !== null && Le(f, u, 2), Sc(), gr(u, 2));
            }
          if (((u = pr(a)), u === null && If(t, e, a, Dc, l), u === n)) break;
          n = u;
        }
        n !== null && a.stopPropagation();
      } else If(t, e, a, null, l);
    }
  }
  function pr(t) {
    return ((t = ls(t)), br(t));
  }
  var Dc = null;
  function br(t) {
    if (((Dc = null), (t = r(t)), t !== null)) {
      var e = N(t);
      if (e === null) t = null;
      else {
        var l = e.tag;
        if (l === 13) {
          if (((t = U(e)), t !== null)) return t;
          t = null;
        } else if (l === 31) {
          if (((t = D(e)), t !== null)) return t;
          t = null;
        } else if (l === 3) {
          if (e.stateNode.current.memoizedState.isDehydrated)
            return e.tag === 3 ? e.stateNode.containerInfo : null;
          t = null;
        } else e !== t && (t = null);
      }
    }
    return ((Dc = t), null);
  }
  function Km(t) {
    switch (t) {
      case "beforetoggle":
      case "cancel":
      case "click":
      case "close":
      case "contextmenu":
      case "copy":
      case "cut":
      case "auxclick":
      case "dblclick":
      case "dragend":
      case "dragstart":
      case "drop":
      case "focusin":
      case "focusout":
      case "input":
      case "invalid":
      case "keydown":
      case "keypress":
      case "keyup":
      case "mousedown":
      case "mouseup":
      case "paste":
      case "pause":
      case "play":
      case "pointercancel":
      case "pointerdown":
      case "pointerup":
      case "ratechange":
      case "reset":
      case "seeked":
      case "submit":
      case "toggle":
      case "touchcancel":
      case "touchend":
      case "touchstart":
      case "volumechange":
      case "change":
      case "selectionchange":
      case "textInput":
      case "compositionstart":
      case "compositionend":
      case "compositionupdate":
      case "beforeblur":
      case "afterblur":
      case "beforeinput":
      case "blur":
      case "fullscreenchange":
      case "fullscreenerror":
      case "focus":
      case "hashchange":
      case "popstate":
      case "select":
      case "selectstart":
        return 2;
      case "drag":
      case "dragenter":
      case "dragexit":
      case "dragleave":
      case "dragover":
      case "mousemove":
      case "mouseout":
      case "mouseover":
      case "pointermove":
      case "pointerout":
      case "pointerover":
      case "resize":
      case "scroll":
      case "touchmove":
      case "wheel":
      case "mouseenter":
      case "mouseleave":
      case "pointerenter":
      case "pointerleave":
        return 8;
      case "message":
        switch (ol()) {
          case Nl:
            return 2;
          case xe:
            return 8;
          case Bl:
          case yi:
            return 32;
          case Ya:
            return 268435456;
          default:
            return 32;
        }
      default:
        return 32;
    }
  }
  var xr = !1,
    Oa = null,
    _a = null,
    Aa = null,
    ni = new Map(),
    ui = new Map(),
    wa = [],
    ig =
      "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(
        " ",
      );
  function Jm(t, e) {
    switch (t) {
      case "focusin":
      case "focusout":
        Oa = null;
        break;
      case "dragenter":
      case "dragleave":
        _a = null;
        break;
      case "mouseover":
      case "mouseout":
        Aa = null;
        break;
      case "pointerover":
      case "pointerout":
        ni.delete(e.pointerId);
        break;
      case "gotpointercapture":
      case "lostpointercapture":
        ui.delete(e.pointerId);
    }
  }
  function ii(t, e, l, a, n, u) {
    return t === null || t.nativeEvent !== u
      ? ((t = {
          blockedOn: e,
          domEventName: l,
          eventSystemFlags: a,
          nativeEvent: u,
          targetContainers: [n],
        }),
        e !== null && ((e = p(e)), e !== null && Qm(e)),
        t)
      : ((t.eventSystemFlags |= a),
        (e = t.targetContainers),
        n !== null && e.indexOf(n) === -1 && e.push(n),
        t);
  }
  function cg(t, e, l, a, n) {
    switch (e) {
      case "focusin":
        return ((Oa = ii(Oa, t, e, l, a, n)), !0);
      case "dragenter":
        return ((_a = ii(_a, t, e, l, a, n)), !0);
      case "mouseover":
        return ((Aa = ii(Aa, t, e, l, a, n)), !0);
      case "pointerover":
        var u = n.pointerId;
        return (ni.set(u, ii(ni.get(u) || null, t, e, l, a, n)), !0);
      case "gotpointercapture":
        return (
          (u = n.pointerId),
          ui.set(u, ii(ui.get(u) || null, t, e, l, a, n)),
          !0
        );
    }
    return !1;
  }
  function $m(t) {
    var e = r(t.target);
    if (e !== null) {
      var l = N(e);
      if (l !== null) {
        if (((e = l.tag), e === 13)) {
          if (((e = U(l)), e !== null)) {
            ((t.blockedOn = e),
              vi(t.priority, function () {
                Zm(l);
              }));
            return;
          }
        } else if (e === 31) {
          if (((e = D(l)), e !== null)) {
            ((t.blockedOn = e),
              vi(t.priority, function () {
                Zm(l);
              }));
            return;
          }
        } else if (e === 3 && l.stateNode.current.memoizedState.isDehydrated) {
          t.blockedOn = l.tag === 3 ? l.stateNode.containerInfo : null;
          return;
        }
      }
    }
    t.blockedOn = null;
  }
  function Rc(t) {
    if (t.blockedOn !== null) return !1;
    for (var e = t.targetContainers; 0 < e.length;) {
      var l = pr(t.nativeEvent);
      if (l === null) {
        l = t.nativeEvent;
        var a = new l.constructor(l.type, l);
        ((es = a), l.target.dispatchEvent(a), (es = null));
      } else return ((e = p(l)), e !== null && Qm(e), (t.blockedOn = l), !1);
      e.shift();
    }
    return !0;
  }
  function Wm(t, e, l) {
    Rc(t) && l.delete(e);
  }
  function sg() {
    ((xr = !1),
      Oa !== null && Rc(Oa) && (Oa = null),
      _a !== null && Rc(_a) && (_a = null),
      Aa !== null && Rc(Aa) && (Aa = null),
      ni.forEach(Wm),
      ui.forEach(Wm));
  }
  function Uc(t, e) {
    t.blockedOn === e &&
      ((t.blockedOn = null),
      xr ||
        ((xr = !0),
        s.unstable_scheduleCallback(s.unstable_NormalPriority, sg)));
  }
  var Hc = null;
  function Fm(t) {
    Hc !== t &&
      ((Hc = t),
      s.unstable_scheduleCallback(s.unstable_NormalPriority, function () {
        Hc === t && (Hc = null);
        for (var e = 0; e < t.length; e += 3) {
          var l = t[e],
            a = t[e + 1],
            n = t[e + 2];
          if (typeof a != "function") {
            if (br(a || l) === null) continue;
            break;
          }
          var u = p(l);
          u !== null &&
            (t.splice(e, 3),
            (e -= 3),
            tf(u, { pending: !0, data: n, method: l.method, action: a }, a, n));
        }
      }));
  }
  function au(t) {
    function e(h) {
      return Uc(h, t);
    }
    (Oa !== null && Uc(Oa, t),
      _a !== null && Uc(_a, t),
      Aa !== null && Uc(Aa, t),
      ni.forEach(e),
      ui.forEach(e));
    for (var l = 0; l < wa.length; l++) {
      var a = wa[l];
      a.blockedOn === t && (a.blockedOn = null);
    }
    for (; 0 < wa.length && ((l = wa[0]), l.blockedOn === null);)
      ($m(l), l.blockedOn === null && wa.shift());
    if (((l = (t.ownerDocument || t).$$reactFormReplay), l != null))
      for (a = 0; a < l.length; a += 3) {
        var n = l[a],
          u = l[a + 1],
          c = n[je] || null;
        if (typeof u == "function") c || Fm(l);
        else if (c) {
          var f = null;
          if (u && u.hasAttribute("formAction")) {
            if (((n = u), (c = u[je] || null))) f = c.formAction;
            else if (br(n) !== null) continue;
          } else f = c.action;
          (typeof f == "function" ? (l[a + 1] = f) : (l.splice(a, 3), (a -= 3)),
            Fm(l));
        }
      }
  }
  function Im() {
    function t(u) {
      u.canIntercept &&
        u.info === "react-transition" &&
        u.intercept({
          handler: function () {
            return new Promise(function (c) {
              return (n = c);
            });
          },
          focusReset: "manual",
          scroll: "manual",
        });
    }
    function e() {
      (n !== null && (n(), (n = null)), a || setTimeout(l, 20));
    }
    function l() {
      if (!a && !navigation.transition) {
        var u = navigation.currentEntry;
        u &&
          u.url != null &&
          navigation.navigate(u.url, {
            state: u.getState(),
            info: "react-transition",
            history: "replace",
          });
      }
    }
    if (typeof navigation == "object") {
      var a = !1,
        n = null;
      return (
        navigation.addEventListener("navigate", t),
        navigation.addEventListener("navigatesuccess", e),
        navigation.addEventListener("navigateerror", e),
        setTimeout(l, 100),
        function () {
          ((a = !0),
            navigation.removeEventListener("navigate", t),
            navigation.removeEventListener("navigatesuccess", e),
            navigation.removeEventListener("navigateerror", e),
            n !== null && (n(), (n = null)));
        }
      );
    }
  }
  function Sr(t) {
    this._internalRoot = t;
  }
  ((qc.prototype.render = Sr.prototype.render =
    function (t) {
      var e = this._internalRoot;
      if (e === null) throw Error(o(409));
      var l = e.current,
        a = We();
      Lm(l, a, t, e, null, null);
    }),
    (qc.prototype.unmount = Sr.prototype.unmount =
      function () {
        var t = this._internalRoot;
        if (t !== null) {
          this._internalRoot = null;
          var e = t.containerInfo;
          (Lm(t.current, 2, null, t, null, null), Sc(), (e[ca] = null));
        }
      }));
  function qc(t) {
    this._internalRoot = t;
  }
  qc.prototype.unstable_scheduleHydration = function (t) {
    if (t) {
      var e = gi();
      t = { blockedOn: null, target: t, priority: e };
      for (var l = 0; l < wa.length && e !== 0 && e < wa[l].priority; l++);
      (wa.splice(l, 0, t), l === 0 && $m(t));
    }
  };
  var Pm = d.version;
  if (Pm !== "19.3.1") throw Error(o(527, Pm, "19.3.1"));
  pt.findDOMNode = function (t) {
    var e = t._reactInternals;
    if (e === void 0)
      throw typeof t.render == "function"
        ? Error(o(188))
        : ((t = Object.keys(t).join(",")), Error(o(268, t)));
    return (
      (t = H(e)),
      (t = t !== null ? A(t) : null),
      (t = t === null ? null : t.stateNode),
      t
    );
  };
  var fg = {
    bundleType: 0,
    version: "19.3.1",
    rendererPackageName: "react-dom",
    currentDispatcherRef: dt,
    reconcilerVersion: "19.3.1",
  };
  if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u") {
    var Yc = __REACT_DEVTOOLS_GLOBAL_HOOK__;
    if (!Yc.isDisabled && Yc.supportsFiber)
      try {
        ((Gl = Yc.inject(fg)), (Ct = Yc));
      } catch {}
  }
  return (
    (si.createRoot = function (t, e) {
      if (!b(t)) throw Error(o(299));
      var l = !1,
        a = "",
        n = Xd,
        u = Ld,
        c = Vd;
      return (
        e != null &&
          (e.unstable_strictMode === !0 && (l = !0),
          e.identifierPrefix !== void 0 && (a = e.identifierPrefix),
          e.onUncaughtError !== void 0 && (n = e.onUncaughtError),
          e.onCaughtError !== void 0 && (u = e.onCaughtError),
          e.onRecoverableError !== void 0 && (c = e.onRecoverableError)),
        (e = Gm(t, 1, !1, null, null, l, a, null, n, u, c, Im)),
        (t[ca] = e.current),
        Ff(t),
        new Sr(e)
      );
    }),
    (si.hydrateRoot = function (t, e, l) {
      if (!b(t)) throw Error(o(299));
      var a = !1,
        n = "",
        u = Xd,
        c = Ld,
        f = Vd,
        h = null;
      return (
        l != null &&
          (l.unstable_strictMode === !0 && (a = !0),
          l.identifierPrefix !== void 0 && (n = l.identifierPrefix),
          l.onUncaughtError !== void 0 && (u = l.onUncaughtError),
          l.onCaughtError !== void 0 && (c = l.onCaughtError),
          l.onRecoverableError !== void 0 && (f = l.onRecoverableError),
          l.formState !== void 0 && (h = l.formState)),
        (e = Gm(t, 1, !0, e, l ?? null, a, n, h, u, c, f, Im)),
        (e.context = Xm(null)),
        (l = e.current),
        (a = We()),
        (a = yn(a)),
        (n = ga(a)),
        (n.callback = null),
        va(l, n, a),
        (l = a),
        (e.current.lanes = l),
        vt(e, l),
        Yl(e),
        (t[ca] = e.current),
        Ff(t),
        new qc(e)
      );
    }),
    (si.version = "19.3.1"),
    si
  );
}
var f0;
function bg() {
  if (f0) return Tr.exports;
  f0 = 1;
  function s() {
    if (!(
      typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" ||
      typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"
    ))
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(s);
      } catch (d) {
        console.error(d);
      }
  }
  return (s(), (Tr.exports = pg()), Tr.exports);
}
var xg = bg();
const Sg = og(xg);
var Q = Hr();
const jg = (s) => s.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase(),
  N0 = (...s) =>
    s
      .filter((d, m, o) => !!d && d.trim() !== "" && o.indexOf(d) === m)
      .join(" ")
      .trim();
var Tg = {
  xmlns: "http://www.w3.org/2000/svg",
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};
const Ng = Q.forwardRef(
  (
    {
      color: s = "currentColor",
      size: d = 24,
      strokeWidth: m = 2,
      absoluteStrokeWidth: o,
      className: b = "",
      children: N,
      iconNode: U,
      ...D
    },
    R,
  ) =>
    Q.createElement(
      "svg",
      {
        ref: R,
        ...Tg,
        width: d,
        height: d,
        stroke: s,
        strokeWidth: o ? (Number(m) * 24) / Number(d) : m,
        className: N0("lucide", b),
        ...D,
      },
      [
        ...U.map(([H, A]) => Q.createElement(H, A)),
        ...(Array.isArray(N) ? N : [N]),
      ],
    ),
);
const Dt = (s, d) => {
  const m = Q.forwardRef(({ className: o, ...b }, N) =>
    Q.createElement(Ng, {
      ref: N,
      iconNode: d,
      className: N0(`lucide-${jg(s)}`, o),
      ...b,
    }),
  );
  return ((m.displayName = `${s}`), m);
};
const Eg = Dt("ArrowUpFromLine", [
  ["path", { d: "m18 9-6-6-6 6", key: "kcunyi" }],
  ["path", { d: "M12 3v14", key: "7cf3v8" }],
  ["path", { d: "M5 21h14", key: "11awu3" }],
]);
const zg = Dt("ArrowUpRight", [
  ["path", { d: "M7 7h10v10", key: "1tivn9" }],
  ["path", { d: "M7 17 17 7", key: "1vkiza" }],
]);
const E0 = Dt("Building2", [
  ["path", { d: "M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z", key: "1b4qmf" }],
  ["path", { d: "M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2", key: "i71pzd" }],
  ["path", { d: "M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2", key: "10jefs" }],
  ["path", { d: "M10 6h4", key: "1itunk" }],
  ["path", { d: "M10 10h4", key: "tcdvrf" }],
  ["path", { d: "M10 14h4", key: "kelpxr" }],
  ["path", { d: "M10 18h4", key: "1ulq68" }],
]);
const r0 = Dt("Check", [["path", { d: "M20 6 9 17l-5-5", key: "1gmf2c" }]]);
const Mg = Dt("ChevronDown", [["path", { d: "m6 9 6 6 6-6", key: "qrunsl" }]]);
const Cg = Dt("ChevronRight", [
  ["path", { d: "m9 18 6-6-6-6", key: "mthhwq" }],
]);
const o0 = Dt("CircleAlert", [
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
  ["line", { x1: "12", x2: "12", y1: "8", y2: "12", key: "1pkeuh" }],
  ["line", { x1: "12", x2: "12.01", y1: "16", y2: "16", key: "4dfq90" }],
]);
const Og = Dt("Columns3", [
  [
    "rect",
    { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" },
  ],
  ["path", { d: "M9 3v18", key: "fh3hqa" }],
  ["path", { d: "M15 3v18", key: "14nvp0" }],
]);
const d0 = Dt("Copy", [
  [
    "rect",
    {
      width: "14",
      height: "14",
      x: "8",
      y: "8",
      rx: "2",
      ry: "2",
      key: "17jyea",
    },
  ],
  [
    "path",
    {
      d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2",
      key: "zix9uf",
    },
  ],
]);
const _g = Dt("Download", [
  ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", key: "ih7n3h" }],
  ["polyline", { points: "7 10 12 15 17 10", key: "2ggqvy" }],
  ["line", { x1: "12", x2: "12", y1: "15", y2: "3", key: "1vk2je" }],
]);
const h0 = Dt("Expand", [
  ["path", { d: "m21 21-6-6m6 6v-4.8m0 4.8h-4.8", key: "1c15vz" }],
  ["path", { d: "M3 16.2V21m0 0h4.8M3 21l6-6", key: "1fsnz2" }],
  ["path", { d: "M21 7.8V3m0 0h-4.8M21 3l-6 6", key: "hawz9i" }],
  ["path", { d: "M3 7.8V3m0 0h4.8M3 3l6 6", key: "u9ee12" }],
]);
const Ag = Dt("EyeOff", [
  [
    "path",
    {
      d: "M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49",
      key: "ct8e1f",
    },
  ],
  ["path", { d: "M14.084 14.158a3 3 0 0 1-4.242-4.242", key: "151rxh" }],
  [
    "path",
    {
      d: "M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143",
      key: "13bj9a",
    },
  ],
  ["path", { d: "m2 2 20 20", key: "1ooewy" }],
]);
const wg = Dt("Eye", [
  [
    "path",
    {
      d: "M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0",
      key: "1nclc0",
    },
  ],
  ["circle", { cx: "12", cy: "12", r: "3", key: "1v7zrd" }],
]);
const Dg = Dt("FolderOpen", [
  [
    "path",
    {
      d: "m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2",
      key: "usdka0",
    },
  ],
]);
const wr = Dt("Grid2x2", [
  ["path", { d: "M12 3v18", key: "108xh3" }],
  ["path", { d: "M3 12h18", key: "1i2n21" }],
  [
    "rect",
    { x: "3", y: "3", width: "18", height: "18", rx: "2", key: "h1oib" },
  ],
]);
const Rg = Dt("Hand", [
  ["path", { d: "M18 11V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2", key: "1fvzgz" }],
  ["path", { d: "M14 10V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2", key: "1kc0my" }],
  ["path", { d: "M10 10.5V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2v8", key: "10h0bg" }],
  [
    "path",
    {
      d: "M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15",
      key: "1s1gnw",
    },
  ],
]);
const Dr = Dt("Layers", [
  [
    "path",
    {
      d: "M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z",
      key: "zw3jo",
    },
  ],
  [
    "path",
    {
      d: "M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12",
      key: "1wduqc",
    },
  ],
  [
    "path",
    {
      d: "M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17",
      key: "kqbvx6",
    },
  ],
]);
const Cr = Dt("LoaderCircle", [
  ["path", { d: "M21 12a9 9 0 1 1-6.219-8.56", key: "13zald" }],
]);
const m0 = Dt("LockKeyhole", [
  ["circle", { cx: "12", cy: "16", r: "1", key: "1au0dj" }],
  [
    "rect",
    { x: "3", y: "10", width: "18", height: "12", rx: "2", key: "6s8ecr" },
  ],
  ["path", { d: "M7 10V7a5 5 0 0 1 10 0v3", key: "1pqi11" }],
]);
const Bc = Dt("MousePointer2", [
  [
    "path",
    {
      d: "M4.037 4.688a.495.495 0 0 1 .651-.651l16 6.5a.5.5 0 0 1-.063.947l-6.124 1.58a2 2 0 0 0-1.438 1.435l-1.579 6.126a.5.5 0 0 1-.947.063z",
      key: "edeuup",
    },
  ],
]);
const Or = Dt("Plus", [
  ["path", { d: "M5 12h14", key: "1ays0h" }],
  ["path", { d: "M12 5v14", key: "s699le" }],
]);
const Ug = Dt("Redo2", [
  ["path", { d: "m15 14 5-5-5-5", key: "12vg1m" }],
  [
    "path",
    {
      d: "M20 9H9.5A5.5 5.5 0 0 0 4 14.5A5.5 5.5 0 0 0 9.5 20H13",
      key: "6uklza",
    },
  ],
]);
const y0 = Dt("RotateCw", [
  [
    "path",
    { d: "M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8", key: "1p45f6" },
  ],
  ["path", { d: "M21 3v5h-5", key: "1q7to0" }],
]);
const dn = Dt("Route", [
  ["circle", { cx: "6", cy: "19", r: "3", key: "1kj8tv" }],
  [
    "path",
    { d: "M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15", key: "1d8sl" },
  ],
  ["circle", { cx: "18", cy: "5", r: "3", key: "gq8acd" }],
]);
const Hg = Dt("Ruler", [
  [
    "path",
    {
      d: "M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z",
      key: "icamh8",
    },
  ],
  ["path", { d: "m14.5 12.5 2-2", key: "inckbg" }],
  ["path", { d: "m11.5 9.5 2-2", key: "fmmyf7" }],
  ["path", { d: "m8.5 6.5 2-2", key: "vc6u1g" }],
  ["path", { d: "m17.5 15.5 2-2", key: "wo5hmg" }],
]);
const g0 = Dt("Save", [
  [
    "path",
    {
      d: "M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z",
      key: "1c8476",
    },
  ],
  ["path", { d: "M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7", key: "1ydtos" }],
  ["path", { d: "M7 3v4a1 1 0 0 0 1 1h7", key: "t51u73" }],
]);
const fi = Dt("ScanLine", [
  ["path", { d: "M3 7V5a2 2 0 0 1 2-2h2", key: "aa7l1z" }],
  ["path", { d: "M17 3h2a2 2 0 0 1 2 2v2", key: "4qcy5o" }],
  ["path", { d: "M21 17v2a2 2 0 0 1-2 2h-2", key: "6vwrx8" }],
  ["path", { d: "M7 21H5a2 2 0 0 1-2-2v-2", key: "ioqczr" }],
  ["path", { d: "M7 12h10", key: "b7w52i" }],
]);
const qg = Dt("Search", [
  ["circle", { cx: "11", cy: "11", r: "8", key: "4ej97u" }],
  ["path", { d: "m21 21-4.3-4.3", key: "1qie3q" }],
]);
const Yg = Dt("Settings2", [
  ["path", { d: "M20 7h-9", key: "3s1dr2" }],
  ["path", { d: "M14 17H5", key: "gfn3mx" }],
  ["circle", { cx: "17", cy: "17", r: "3", key: "18b49y" }],
  ["circle", { cx: "7", cy: "7", r: "3", key: "dfmy0x" }],
]);
const _r = Dt("ShieldCheck", [
  [
    "path",
    {
      d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
      key: "oel41y",
    },
  ],
  ["path", { d: "m9 12 2 2 4-4", key: "dzmm74" }],
]);
const Rr = Dt("SquareParking", [
  [
    "rect",
    { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" },
  ],
  ["path", { d: "M9 17V7h4a3 3 0 0 1 0 6H9", key: "1dfk2c" }],
]);
const hn = Dt("Square", [
  [
    "rect",
    { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" },
  ],
]);
const kg = Dt("Trash2", [
  ["path", { d: "M3 6h18", key: "d0wm0j" }],
  ["path", { d: "M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6", key: "4alrt4" }],
  ["path", { d: "M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2", key: "v07s0e" }],
  ["line", { x1: "10", x2: "10", y1: "11", y2: "17", key: "1uufr5" }],
  ["line", { x1: "14", x2: "14", y1: "11", y2: "17", key: "xtxkd" }],
]);
const Bg = Dt("Undo2", [
  ["path", { d: "M9 14 4 9l5-5", key: "102s5s" }],
  [
    "path",
    {
      d: "M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11",
      key: "f3b9sd",
    },
  ],
]);
const v0 = Dt("Upload", [
  ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", key: "ih7n3h" }],
  ["polyline", { points: "17 8 12 3 7 8", key: "t8dd8p" }],
  ["line", { x1: "12", x2: "12", y1: "3", y2: "15", key: "widbto" }],
]);
const p0 = Dt("X", [
    ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
    ["path", { d: "m6 6 12 12", key: "d8bk6v" }],
  ]),
  Gc = () => crypto.randomUUID().replaceAll("-", ""),
  bl = (s) => structuredClone(s);
function qr(s, d, m = {}) {
  return {
    id: Gc(),
    kind: s,
    points: d,
    holes: [],
    layer: Ua[s] ?? s,
    closed: ![
      "road",
      "walkway",
      "roomwall",
      "dimension",
      "grid",
      "cad-line",
    ].includes(s),
    locked: !1,
    generated: !1,
    parkingType: "standard",
    width: 0,
    capacity: 1,
    label: "",
    visible: !0,
    role: "",
    ...m,
  };
}
const Ua = {
    mainnonparking: "主楼非停车区域",
    toolroom: "工具间",
    substation: "住宅公变所",
    "nonmotor-mezzanine": "非机动车库夹层",
    walkway: "储藏走道中心线",
    roomwall: "储藏间墙体",
    boundary: "地库边界",
    tower: "塔楼结构轮廓",
    opening: "塔楼开间",
    obstacle: "障碍物区域",
    core: "核心筒",
    equipment: "设备用房",
    ramp: "出入口坡道",
    road: "车道中心线",
    roadmark: "出图圆弧 / 尽端圈",
    column: "结构柱",
    parking: "停车位",
    region: "局部计算区",
    room: "储藏间",
    nonmotor: "非机动车库",
    lightwell: "采光井",
    courtyard: "下沉庭院",
    foyer: "门厅",
    airdefense: "人防分区",
    dimension: "尺寸标注",
    grid: "轴网标注",
    wallline: "外墙线",
    cad: "CAD 底图",
    "cad-line": "普通多段线",
  },
  Gg = {
    standard: "普通车位",
    parallel: "平行车位",
    large: "大型车位",
    mini: "微型车位",
    accessible: "无障碍车位",
    tandem: "子母车位",
    mechanical: "机械车位",
    fast: "快充车位",
    slow: "慢充车位",
    public: "公共车位",
    end: "回车空间",
  },
  Xg = {
    mainnonparking: "#b7a1bc",
    toolroom: "#a2bbad",
    substation: "#d0be92",
    "nonmotor-mezzanine": "#a7bfc5",
    walkway: "#8e9b9a",
    roomwall: "#333333",
    boundary: "#327665",
    tower: "#d3bb95",
    obstacle: "#bb7770",
    core: "#a698ba",
    equipment: "#85a3a0",
    ramp: "#c3a349",
    road: "#94a7aa",
    column: "#4d5961",
    parking: "#2c8a73",
    region: "#8299ba",
    room: "#b6aa82",
    nonmotor: "#83aab5",
    lightwell: "#b1c4a4",
    courtyard: "#a6c299",
    foyer: "#b7a1bc",
    airdefense: "#b67b9b",
    dimension: "#9a7861",
    grid: "#98a0a6",
    wallline: "#4d6c63",
    cad: "#c4c9c6",
  };
function ri(s) {
  const d = new Set();
  return s.items.flatMap((m) => {
    if (!m.family || !m.strokes.length) return [];
    const o = m.family + "::" + m.type;
    if (d.has(o)) return [];
    d.add(o);
    const b = m.position ?? { x: 0, y: 0 },
      N = -(m.angle ?? 0),
      U = m.strokes.map((C) => ({
        ...C,
        points: C.points.map((P) => ({
          x: (P.x - b.x) * Math.cos(N) - (P.y - b.y) * Math.sin(N),
          y: (P.x - b.x) * Math.sin(N) + (P.y - b.y) * Math.cos(N),
        })),
      })),
      D = U.flatMap((C) => C.points);
    if (!D.length) return [];
    const R = {
        minX: Math.min(...D.map((C) => C.x)),
        minY: Math.min(...D.map((C) => C.y)),
        maxX: Math.max(...D.map((C) => C.x)),
        maxY: Math.max(...D.map((C) => C.y)),
      },
      H = m.family,
      A = H + " " + m.type,
      x = /坡道|RAMP/i.test(H)
        ? "ramp"
        : H.includes("柱")
          ? "column"
          : /车位|停车|充电位/.test(H)
            ? "parking"
            : "symbol",
      E = A.includes("机械")
        ? "mechanical"
        : A.includes("无障碍")
          ? "accessible"
          : A.includes("子母")
            ? "tandem"
            : A.includes("微型")
              ? "mini"
              : A.includes("大车位")
                ? "large"
                : A.includes("快充")
                  ? "fast"
                  : A.includes("慢充")
                    ? "slow"
                    : A.includes("公共")
                      ? "public"
                      : "standard",
      et = Math.abs(Number(m.parameters.Width ?? 0)),
      $ = Math.abs(Number(m.parameters.Height ?? 0)),
      I =
        x === "parking" && et
          ? E === "accessible"
            ? et + Number(m.parameters.安全距离 ?? 0)
            : E === "mechanical"
              ? et * Number(m.parameters.首层车位数 ?? 1)
              : et
          : R.maxX - R.minX,
      tt =
        x === "parking" && $ ? $ * (E === "tandem" ? 2 : 1) : R.maxY - R.minY;
    return [
      {
        id: o,
        family: H,
        type: m.type ?? "",
        kind: x,
        parkingType: E,
        strokes: U,
        bounds: R,
        width: I,
        height: tt,
        parameters: m.parameters,
      },
    ];
  });
}
function Zc(s) {
  const d = s.bounds.minX,
    m = s.kind === "parking" ? 0 : s.bounds.minY;
  return {
    minX: d,
    minY: m,
    maxX: d + s.width,
    maxY: m + s.height,
    width: s.width,
    height: s.height,
  };
}
function oi(s, d) {
  return (
    d.find((m) => m.id === s.symbolId) ??
    d.find(
      (m) =>
        m.kind === "parking" &&
        (m.parkingType === s.parkingType ||
          (s.parkingType === "parallel" && m.parkingType === "standard")),
    )
  );
}
function Yr(s, d, m = { x: 1, y: 0 }, o = { x: 0, y: 1 }) {
  const b = Zc(s);
  return [
    [b.minX, b.minY],
    [b.maxX, b.minY],
    [b.maxX, b.maxY],
    [b.minX, b.maxY],
  ].map(([N, U]) => ({
    x: d.x + m.x * N + o.x * U,
    y: d.y + m.y * N + o.y * U,
  }));
}
function Lc(s, d) {
  const [m, o, , b] = s.points,
    N = Zc(d);
  return !b || N.width <= 0 || N.height <= 0
    ? []
    : d.strokes.map((U) => ({
        ...U,
        points: U.points.map((D) => {
          const R = (D.x - N.minX) / N.width,
            H = (D.y - N.minY) / N.height;
          return {
            x: m.x + (o.x - m.x) * R + (b.x - m.x) * H,
            y: m.y + (o.y - m.y) * R + (b.y - m.y) * H,
          };
        }),
      }));
}
function kr(s) {
  if (s.parkingType !== "mechanical") return 1;
  const d = Number(
    s.parameters.机械车位数 ?? s.parameters.机械车位数_Statistics,
  );
  if (!Number.isInteger(d) || d < 1)
    throw new Error("模板机械车位容量不完整，无法放置或替换");
  return d;
}
function Lg(s, d, m) {
  const o = d.find((b) => b.kind === "parking" && b.parkingType === s);
  if (o) return o;
  if (s === "parallel") {
    if (
      ![m.parallelWidth, m.parallelLength].every(
        (N) => Number.isFinite(N) && N > 0,
      )
    )
      throw new Error("请检查平行车位尺寸");
    const b = d.find(
      (N) => N.kind === "parking" && N.parkingType === "standard",
    );
    if (b)
      return {
        ...b,
        id: `停车位_::平行停车位_${m.parallelWidth}*${m.parallelLength}`,
        parkingType: s,
        width: m.parallelWidth,
        height: m.parallelLength,
        bounds: {
          minX: -m.parallelWidth / 2,
          minY: 0,
          maxX: m.parallelWidth / 2,
          maxY: m.parallelLength,
        },
      };
  }
  throw new Error("此车位类型尚无可用图形，请选择已有车位类型");
}
function Vg(s, d, m) {
  if (s.locked) return s;
  if (s.kind !== d.kind) throw new Error("请选择与所选对象相同功能的类型");
  if (
    ![d.width, d.height, d.bounds.minX].every(Number.isFinite) ||
    d.width <= 0 ||
    d.height <= 0
  )
    throw new Error("模板类型尺寸不完整，无法替换");
  const [o, b, N, U] = s.points;
  if (s.points.length !== 4 || !U)
    throw new Error("所选对象不是矩形，无法按类型替换，请先恢复矩形轮廓");
  const D = b.x - o.x,
    R = b.y - o.y,
    H = U.x - o.x,
    A = U.y - o.y,
    x = Math.hypot(D, R),
    E = Math.hypot(H, A);
  if (
    x < 1 ||
    E < 1 ||
    Math.abs(D * H + R * A) > x * E * 1e-6 ||
    Math.hypot(N.x - b.x - U.x + o.x, N.y - b.y - U.y + o.y) > 1
  )
    throw new Error("所选对象不是矩形，无法按类型替换，请先恢复矩形轮廓");
  const et =
      s.kind === "parking"
        ? oi(s, m)
        : m.find((type) => type.id === s.symbolId),
    $ = et ? Zc(et) : null,
    I = $ ? -$.minX / $.width : 0.5,
    tt = $ ? -$.minY / $.height : s.kind === "parking" ? 0 : 0.5,
    C = s.placementPoint ?? {
      x: o.x + D * I + H * tt,
      y: o.y + R * I + A * tt,
    };
  return {
    ...s,
    points: Yr(d, C, { x: D / x, y: R / x }, { x: H / E, y: A / E }),
    holes: [],
    symbolId: d.id,
    placementPoint: C,
    parkingType: d.parkingType ?? s.parkingType,
    capacity: d.kind === "parking" ? kr(d) : s.capacity,
  };
}
const Qg = {
    boundary: ["地库_外墙范围", "地库外墙范围"],
    tower: ["地库_塔楼结构轮廓", "塔楼结构轮廓"],
    opening: ["地库_塔楼开间边界"],
    core: ["地库_核心筒"],
    equipment: ["地库_设备用房", "设备用房"],
    ramp: ["地库_坡道"],
    column: ["地库_结构柱"],
    wallline: ["地库_墙体"],
    obstacle: ["地库_障碍物"],
    region: ["地库_子停车区域"],
    mainnonparking: ["地库_主楼非停车区域"],
    toolroom: ["地库_工具间"],
    substation: ["地库_公变所"],
    nonmotor: ["地库_非机动车库"],
    "nonmotor-mezzanine": ["地库_非机动车库_夹层"],
    foyer: ["地库_单元门厅"],
    lightwell: ["地库_采光井"],
    courtyard: ["地库_下沉庭院"],
    room: ["地库_储藏间_已分隔", "地库_储藏间"],
    airdefense: ["地库_人防分区"],
  },
  Vc = {
    grid: 0,
    cad: 1,
    "cad-line": 1,
    boundary: 2,
    airdefense: 2,
    region: 3,
    road: 3,
    roadedge: 4,
    tower: 5,
    opening: 6,
    core: 6,
    equipment: 6,
    ramp: 6,
    parking: 8,
    column: 9,
    wallline: 10,
    dimension: 11,
  },
  Ra = (s, d = "#000000") =>
    s && /^#[\da-f]{6}$/i.test(s) ? s.toLowerCase() : d;
function Xc(s, d = !1, m = !1) {
  const o = Ra(s);
  return m && !d && o === "#ffffff"
    ? "#000000"
    : d && o === "#000000"
      ? "#dedede"
      : o;
}
function Br(s, d) {
  if (s.kind === "cad" || s.kind === "cad-line")
    return {
      stroke: Ra(s.color),
      fill: s.closed && s.fill ? Ra(s.fill) : "none",
      source: s.layer,
      pattern: void 0,
    };
  const m = Qg[s.kind] ?? [],
    o = d?.filledRegionTypes.find((H) => m.includes(H.name)),
    b = s.kind === "road" || s.kind === "roadmark",
    U = (
      b
        ? [
            s.layer,
            /自定义/.test(s.layer)
              ? "地库_自定义宽度车道中心线"
              : /次车道/.test(s.layer)
                ? "地库_次车道中心线"
                : "地库_主车道中心线",
          ]
        : s.kind === "roomwall"
          ? ["地库_墙体"]
          : m
    )
      .map((H) => d?.lineStyles.find((A) => A.name === H))
      .find(Boolean),
    D = [
      "boundary",
      "opening",
      "parking",
      "region",
      "dimension",
      "grid",
      "walkway",
      "roomwall",
      "road",
      "roadmark",
      "roadedge",
      "symbol",
    ].includes(s.kind),
    R = s.kind === "wallline" ? "#000000" : (Xg[s.kind] ?? "#000000");
  return {
    stroke: Ra(
      U?.color,
      s.kind === "wallline"
        ? "#000000"
        : Ra(s.color, b ? "#ff0000" : "#000000"),
    ),
    fill: D
      ? "none"
      : o
        ? o.foregroundPattern === -1
          ? "none"
          : Ra(o.foreground)
        : m.length
          ? Ra(s.fill, R)
          : s.fill
            ? Ra(s.fill)
            : "none",
    source: U?.name ?? o?.name ?? "",
    pattern: U?.pattern,
  };
}
const rl = (s, d) => s?.parameters.find((m) => m.id === d)?.data?.value,
  uu = (s, d) => (typeof s == "number" && Number.isFinite(s) && s > 0 ? s : d),
  Ur = (s, d) =>
    typeof s == "number" && Number.isInteger(s) && s >= 0 && s <= 16777215
      ? "#" +
        [s & 255, (s >> 8) & 255, (s >> 16) & 255]
          .map((m) => m.toString(16).padStart(2, "0"))
          .join("")
      : d,
  z0 = (s) =>
    typeof s == "string" && /^[\p{L}\p{N}_ .-]{1,100}$/u.test(s)
      ? s
      : "FangSong";
function M0(s) {
  return {
    font: z0(rl(s, -1006300)),
    widthFactor: uu(rl(s, -1006327), 1),
    color: Ur(rl(s, -1006304), "#555555"),
    bold: rl(s, -1006311) === 1,
    italic: rl(s, -1006312) === 1,
  };
}
function Zg(s, d) {
  const m = s?.nativeStyles,
    o = m?.dimensionTypes.find((b) => b.id === m.defaults.linearDimensionType);
  return {
    ...M0(o),
    height: o ? uu(Number(rl(o, -1006301)) * 304.8, 2.5) * d : 430,
    offset: o ? uu(Number(rl(o, -1006401)) * 304.8, 1.75) * d : 220,
    typeName: o?.name ?? "",
    native: !!o,
  };
}
function Kg(s) {
  const d = s?.nativeStyles,
    m = d?.defaults.numberTextType ?? d?.defaults.firstTextType,
    o = d?.textTypes.find((b) => b.record.id === m)?.record;
  return { ...M0(o), native: !!o, typeName: o?.name ?? "" };
}
function Gr(s, d, m) {
  if (d === -3000010) return [];
  const o = s?.nativeStyles?.linePatterns.find((N) => N.id === d);
  if (
    !o ||
    !Number.isFinite(m) ||
    m <= 0 ||
    !o.segments.length ||
    o.segments.length % 2 !== 0 ||
    o.segments.some(
      (N, U) =>
        (U % 2 === 1
          ? N.type !== "Space"
          : !["Dash", "Dot"].includes(N.type)) ||
        !Number.isFinite(N.lengthMm) ||
        N.lengthMm < 0,
    )
  )
    return null;
  const b = o.segments.map((N) => (N.type === "Dot" ? 0 : N.lengthMm * m));
  return b.some((N) => N > 0) ? b : null;
}
function Kc(s, d) {
  const m = s?.nativeStyles,
    o = m?.gridTypes.find((H) => H.id === m.defaults.gridType),
    b = o?.parameters.find((H) => H.id === -1006700)?.data?.name,
    N = s?.families.find((H) => H.category === "Grid Heads" && H.type === b),
    U = uu(Number(N?.parameters.半径), 0) * d,
    D =
      m?.details?.sourceSha256 === m?.sourceSha256 &&
      m?.details?.grid.typeId === o?.id
        ? m?.details?.grid.text
        : void 0,
    R = {
      font: z0(D?.font),
      widthFactor: uu(D?.widthFactor, 1),
      color:
        D && /^#[0-9a-f]{6}$/i.test(D.color)
          ? D.color
          : Ur(rl(o, -1006709), "#aeb6bb"),
      bold: D?.bold ?? !1,
      italic: D?.italic ?? !1,
      height: D ? uu(D.heightMm, 4.5) * d : 500,
      offset: D
        ? { x: D.offsetMm.x * d, y: D.offsetMm.y * d }
        : { x: 0, y: -180 },
      middle: !!D,
      native: !!D,
    };
  return {
    native: !!o,
    typeName: o?.name ?? "",
    color: Ur(rl(o, -1006709), "#aeb6bb"),
    radius: U || 580,
    ends: o ? [rl(o, -1008004) === 1, rl(o, -1008005) === 1] : [!0, !0],
    dash: Gr(s, Number(rl(o, -1006710)), d) ?? [1400, 280, 120, 280],
    label: R,
  };
}
function Xr(s, d, m = 500) {
  const [o, b] = s.points,
    N = Math.hypot(b.x - o.x, b.y - o.y);
  if (N < 0.001) return null;
  const U = { x: (b.x - o.x) / N, y: (b.y - o.y) / N },
    D = { x: -U.y, y: U.x },
    R = [[o, b]];
  for (const E of [o, b])
    (R.push([
      { x: E.x - D.x * 280, y: E.y - D.y * 280 },
      { x: E.x + D.x * 280, y: E.y + D.y * 280 },
    ]),
      R.push([
        { x: E.x - (U.x + D.x) * 220, y: E.y - (U.y + D.y) * 220 },
        { x: E.x + (U.x + D.x) * 220, y: E.y + (U.y + D.y) * 220 },
      ]));
  let H = Math.atan2(U.y, U.x);
  for (; H > Math.PI / 2;) H -= Math.PI;
  for (; H <= -Math.PI / 2;) H += Math.PI;
  const A = { x: -Math.sin(H), y: Math.cos(H) },
    x = Zg(d, m);
  return {
    lines: R,
    position: {
      x: (o.x + b.x) / 2 + A.x * x.offset,
      y: (o.y + b.y) / 2 + A.y * x.offset,
    },
    angle: H,
    text: s.label,
    textHeight: x.height,
    style: x,
  };
}
const Lr = (s, d) => {
  const m = Kc(d, 500);
  return [s.points[0], s.points.at(-1)].filter((o, b) => m.ends[b]);
};
function Vr(s, d, m, o = d?.drawingScale ?? 500, b) {
  const [N, U, , D] = s.points;
  if (!N || !U || !D) return null;
  const R = D.x - N.x,
    H = D.y - N.y,
    A = Math.hypot(R, H);
  if (A < 0.001) return null;
  const x = oi(s, b ?? (m ? ri(m) : [])),
    E = x ? Zc(x) : null,
    et =
      s.placementPoint ??
      (E
        ? {
            x:
              N.x +
              (U.x - N.x) * (-E.minX / E.width) +
              (D.x - N.x) * (-E.minY / E.height),
            y:
              N.y +
              (U.y - N.y) * (-E.minX / E.width) +
              (D.y - N.y) * (-E.minY / E.height),
          }
        : { x: (N.x + U.x) / 2, y: (N.y + U.y) / 2 }),
    $ = d?.bayLength ?? 6e3,
    I = { x: et.x + ((R / A) * $) / 2, y: et.y + ((H / A) * $) / 2 };
  return {
    center: I,
    position: { x: I.x - 609.6, y: I.y + 609.6 },
    height: (d?.numberTextSize ?? 1.5) * o,
    style: Kg(m),
  };
}
function Jg(s, d, m, o, b, N, U, D = !0, R, H = []) {
  const drawingContext = s;
  const A = U ? ri(U) : [],
    x = (C) => ({ x: m.x + C.x * m.s, y: m.y - C.y * m.s }),
    E = (C, P = !1) => Xc(C, D, P),
    et = (C, P = !1) => {
      if (!C.length) return;
      const ct = x(C[0]);
      (s.moveTo(ct.x, ct.y),
        C.slice(1).forEach((z) => {
          const ut = x(z);
          s.lineTo(ut.x, ut.y);
        }),
        P && s.closePath());
    },
    $ = (C) => {
      (et(C.points, C.closed), C.holes.forEach((P) => et(P, !0)));
    },
    I = R?.drawingScale ?? 500,
    tt = (C, P, ct, z, ut = 0, Z, w = !1, L = !1) => {
      const B = x(C);
      (s.save(),
        s.translate(B.x, B.y),
        s.rotate(-ut),
        s.scale(Z?.widthFactor ?? 1, 1),
        (s.fillStyle = E(z)),
        (s.font = `${Z?.italic ? "italic " : ""}${Z?.bold ? "bold " : ""}${ct * m.s}px "${Z?.font ?? "FangSong"}",Microsoft YaHei,sans-serif`),
        (s.textAlign = w ? "left" : "center"),
        (s.textBaseline = w ? "top" : L ? "middle" : "alphabetic"),
        s.fillText(P, 0, 0),
        s.restore());
    };
  // Paint boundary backgrounds first so CAD lines and grid annotations stay visible.
  s.save();
  s.fillStyle = D ? "#1c1c1c" : "#f3f3f3";
  for (const boundary of d.filter(
    (shape) =>
      shape.kind === "boundary" &&
      shape.closed &&
      shape.visible &&
      !N.has(shape.layer) &&
      !shape.fill &&
      (!shape.appearance?.fillType || shape.appearance.fillType === "inherit"),
  )) {
    s.beginPath();
    $(boundary);
    s.fill("evenodd");
  }
  s.restore();
  for (const boundary of d.filter(
    (shape) =>
      shape.kind === "boundary" &&
      shape.visible &&
      !N.has(shape.layer) &&
      shape.appearance,
  )) {
    paintAppearanceFill(s, boundary, x, I, m.s);
  }
  for (const C of d
    .filter((P) => P.visible && !N.has(P.layer))
    .sort((P, ct) => (Vc[P.kind] ?? 6) - (Vc[ct.kind] ?? 6))) {
    if (C.points.length < 2) continue;
    s = drawingContext;
    s.save();
    const P = o.includes(C.id),
      ct = b.has(C.id),
      z = Br(C, U),
      ut = C.kind === "cad" || C.kind === "cad-line",
      Z =
        C.kind === "parking"
          ? oi(C, A)
          : ["ramp", "column", "symbol"].includes(C.kind)
            ? A.find((w) => w.id === C.symbolId)
            : void 0;
    if (C.appearance) {
      if (C.kind !== "boundary") paintAppearanceFill(s, C, x, I, m.s);
      s = appearanceContext(drawingContext, C, I, m.s);
    }
    if (ut && C.label) {
      const w = x(C.points[0]);
      (s.translate(w.x, w.y),
        s.rotate(-(C.rotation ?? 0)),
        (s.fillStyle = E(z.stroke, !0)),
        (s.font = `${(C.textHeight || 400) * m.s}px Arial,Microsoft YaHei,sans-serif`),
        s.fillText(C.label, 0, 0),
        s.restore());
      continue;
    }
    if (
      (s.beginPath(),
      $(C.kind === "road" ? { ...C, points: roadCenterlinePoints(C) } : C),
      (s.lineWidth = 0.9),
      (s.strokeStyle = E(z.stroke, ut)),
      C.kind === "roadmark" && C.arcCenter && C.arcRadius)
    ) {
      const w = x(C.arcCenter);
      (s.beginPath(),
        s.arc(
          w.x,
          w.y,
          C.arcRadius * m.s,
          -(C.arcStart ?? 0),
          -(C.arcStart ?? 0) - (C.arcSweep ?? Math.PI * 2),
          (C.arcSweep ?? 0) > 0,
        ),
        s.stroke());
    } else if (C.kind === "road")
      (s.setLineDash((Gr(U, z.pattern, I) ?? [950, 450]).map((w) => w * m.s)),
        (s.lineCap = "round"),
        s.stroke());
    else if (C.kind === "walkway")
      ((s.strokeStyle = "#829494"),
        s.setLineDash([900 * m.s, 350 * m.s]),
        s.stroke());
    else if (C.kind === "roomwall")
      ((s.lineWidth = Math.max(0.8, (C.width || 200) * m.s)),
        (s.lineJoin = "miter"),
        s.stroke());
    else if (C.kind === "dimension") {
      const w = Xr(C, U, I);
      w &&
        (s.beginPath(),
        w.lines.forEach((L) => et(L)),
        (s.strokeStyle = E(w.style.native ? w.style.color : "#626b70")),
        (s.lineWidth = 0.8),
        s.stroke(),
        tt(w.position, w.text, w.textHeight, w.style.color, w.angle, w.style));
    } else if (C.kind === "grid") {
      const w = Kc(U, I);
      (s.setLineDash(w.dash.map((L) => L * m.s)),
        (s.strokeStyle = E(w.color)),
        s.stroke(),
        s.setLineDash([]));
      for (const L of Lr(C, U)) {
        const B = x(L);
        (s.beginPath(),
          s.arc(B.x, B.y, w.radius * m.s, 0, Math.PI * 2),
          (s.fillStyle = D ? "#050505" : "white"),
          s.fill(),
          (s.strokeStyle = E(w.color)),
          s.stroke(),
          tt(
            { x: L.x + w.label.offset.x, y: L.y + w.label.offset.y },
            C.label,
            w.label.height,
            w.label.color,
            0,
            w.label,
            !1,
            w.label.middle,
          ));
      }
    } else if (Z)
      for (const w of Lc(C, Z))
        (s.beginPath(),
          et(w.points, w.closed),
          (s.strokeStyle = E(w.color)),
          (s.lineWidth = 0.85),
          s.stroke());
    else {
      if (C.kind === "opening") {
        (s.save(), s.beginPath());
        for (const w of d.filter((L) => L.kind === "tower")) $(w);
        (s.clip("evenodd"),
          s.beginPath(),
          $(C),
          (s.fillStyle = D ? "#050505" : "white"),
          s.fill("evenodd"),
          s.restore(),
          s.beginPath(),
          $(C));
      } else
        C.closed &&
          z.fill !== "none" &&
          ((s.fillStyle = z.fill), s.fill("evenodd"));
      (C.kind === "region" && s.setLineDash([8, 4]), s.stroke());
    }
    s = drawingContext;
    if (C.label && !["dimension", "grid"].includes(C.kind)) {
      const w = C.points.reduce(
        (L, B) => ({
          x: L.x + B.x / C.points.length,
          y: L.y + B.y / C.points.length,
        }),
        { x: 0, y: 0 },
      );
      if (C.kind === "parking") {
        const L = Vr(C, R, U, I, A);
        if ((s.setLineDash([]), L)) {
          if (R?.numberCircles ?? !0) {
            const B = x(L.center);
            (s.beginPath(),
              s.arc(B.x, B.y, (R?.numberRadius ?? 1200) * m.s, 0, Math.PI * 2),
              (s.strokeStyle = E(L.style.color)),
              (s.lineWidth = 0.5),
              s.stroke());
          }
          tt(L.position, C.label, L.height, L.style.color, 0, L.style, !0);
        }
      } else C.kind !== "wallline" && tt(w, C.label, 550, "#444444");
    }
    if (C.locked && C.kind === "parking") {
      const w = x(C.points[0]);
      ((s.fillStyle = "#49a5ff"), s.fillRect(w.x - 2, w.y - 2, 4, 4));
    }
    if (ct) {
      const location = x(C.points[0]);
      s.save();
      s.setLineDash([]);
      s.beginPath();
      s.arc(location.x + 12, location.y - 12, 6, 0, Math.PI * 2);
      s.fillStyle = "#e15141";
      s.fill();
      s.fillStyle = "#ffffff";
      s.font = "bold 10px sans-serif";
      s.textAlign = "center";
      s.textBaseline = "middle";
      s.fillText("!", location.x + 12, location.y - 12);
      s.restore();
    }
    (P &&
      (C.locked ||
        C.points.forEach((w) => {
          const L = x(w);
          ((s.fillStyle = "#67bfff"), s.fillRect(L.x - 3, L.y - 3, 6, 6));
        })),
      s.restore());
  }
  s = drawingContext;
  for (const C of H.filter((P) => P.code.startsWith("RETURN_") && P.location)) {
    const P = x(C.location);
    (s.save(),
      s.beginPath(),
      s.arc(
        P.x,
        P.y,
        Math.max(4, (R?.numberRadius ?? 1200) * m.s),
        0,
        Math.PI * 2,
      ),
      (s.strokeStyle = "#d64235"),
      (s.lineWidth = 1.4),
      s.setLineDash([4, 2]),
      s.stroke(),
      s.restore());
  }
}
const $g = Q.forwardRef(function (d, m) {
    const o = Q.useRef(null),
      b = Q.useRef(null),
      [N, U] = Q.useState({ w: 0, h: 0 }),
      [D, R] = Q.useState({ x: 30, y: 650, s: 0.0075 }),
      [H, A] = Q.useState([]),
      [x, E] = Q.useState(null),
      et = Q.useRef(H),
      $ = Q.useRef(d);
    ((et.current = H), ($.current = d));
    const minimumViewScale = Q.useMemo(() => {
      let minX = Infinity,
        minY = Infinity,
        maxX = -Infinity,
        maxY = -Infinity;
      for (const shape of d.scheme.shapes) {
        for (const point of shape.points) {
          minX = Math.min(minX, point.x);
          minY = Math.min(minY, point.y);
          maxX = Math.max(maxX, point.x);
          maxY = Math.max(maxY, point.y);
        }
      }
      if (!Number.isFinite(minX) || !N.w || !N.h) return 1e-4;
      // Allow large imported drawings to shrink well beyond their fitted view.
      const fitScale = Math.min(
        Math.max(1, N.w - 140) / Math.max(1e4, maxX - minX),
        Math.max(1, N.h - 150) / Math.max(1e4, maxY - minY),
      );
      return Math.max(1e-12, Math.min(1e-4, fitScale / 100));
    }, [d.scheme.shapes, N.w, N.h]);
    const I = Q.useRef(null),
      tt = Q.useRef(!1),
      C = Q.useRef(null),
      P = (B, K) => ({ x: (B - D.x) / D.s, y: (D.y - K) / D.s }),
      ct = (B) => ({ x: D.x + B.x * D.s, y: D.y - B.y * D.s }),
      z = () => {
        const B = d.scheme.shapes
            .filter((q) => q.kind === "boundary")
            .flatMap((q) => q.points),
          K = B.length ? B : d.scheme.shapes.flatMap((q) => q.points);
        if (!K.length) return;
        const Y = K.map((q) => q.x),
          F = K.map((q) => q.y),
          W = Math.min(...Y),
          xt = Math.max(...Y),
          st = Math.min(...F),
          J = Math.max(...F),
          y = Math.min(
            (N.w - 140) / Math.max(1e4, xt - W),
            (N.h - 150) / Math.max(1e4, J - st),
          );
        R({
          s: y,
          x: (N.w - (xt - W) * y) / 2 - W * y,
          y: (N.h + (J - st) * y) / 2 + st * y,
        });
      };
    const lastCommand = Q.useRef(null);
    Q.useEffect(() => {
      if (!["select", "pan"].includes(d.tool)) {
        lastCommand.current = { source: "canvas", tool: d.tool };
      }
    }, [d.tool]);
    const cad = useCadEditor(
      Q,
      {
        ...d,
        onCommand: (tool) => {
          lastCommand.current = { source: "cad", tool };
        },
      },
      { ...D, w: N.w, h: N.h },
      qr,
    );
    const cadLive = Q.useRef(cad),
      spaceGesture = Q.useRef({ pending: false, dragged: false });
    cadLive.current = cad;
    (Q.useImperativeHandle(m, () => ({
      fit: z,
      zoom: (B) =>
        R((K) => ({
          s: K.s * B,
          x: N.w / 2 + (K.x - N.w / 2) * B,
          y: N.h / 2 + (K.y - N.h / 2) * B,
        })),
      center: (B) =>
        R((K) => ({ ...K, x: N.w / 2 - B.x * K.s, y: N.h / 2 + B.y * K.s })),
      png: () => {
        o.current?.toBlob((B) => {
          if (!B) return;
          const K = document.createElement("a"),
            Y = URL.createObjectURL(B);
          ((K.href = Y),
            (K.download = d.scheme.name + ".png"),
            K.click(),
            setTimeout(() => URL.revokeObjectURL(Y), 1e4));
        });
      },
    })),
      Q.useEffect(() => {
        const B = new ResizeObserver((K) => {
          const Y = K[0].contentRect;
          U({ w: Y.width, h: Y.height });
        });
        return (b.current && B.observe(b.current), () => B.disconnect());
      }, []),
      Q.useEffect(() => {
        N.w > 300 &&
          N.h > 150 &&
          C.current !== d.scheme.id &&
          d.scheme.shapes.length &&
          (z(), (C.current = d.scheme.id));
      }, [N, d.scheme.id, d.scheme.shapes.length]),
      Q.useEffect(() => {
        A([]);
      }, [d.tool, d.scheme.id]));
    const ut = () => {
      const B = $.current,
        K = et.current;
      if (B.tool === "line-array") {
        K.length >= 2 && (B.onLineArray?.(K[0], K[1]), A([]), B.onFinish());
        return;
      }
      if (B.tool === "mark-region") {
        K.length >= 3 && (A([]), B.onMarkRegion?.(K));
        return;
      }
      if (K.length >= (["road", "walkway"].includes(B.tool) ? 2 : 3)) {
        const created = qr(B.tool, K, {
          width:
            B.tool === "road"
              ? B.scheme.parameters.roadWidth
              : B.tool === "walkway"
                ? B.scheme.parameters.walkwayWidth
                : 0,
        });
        B.onChange([...B.scheme.shapes, created]);
        A([]);
        B.onFinish(created);
      }
    };
    (Q.useEffect(() => {
      const B = (Y) => {
          if (
            Y.defaultPrevented ||
            Y.isComposing ||
            Y.target.closest?.(
              "input,textarea,select,[contenteditable=true],.canvas-context-menu,.file-menu-container",
            ) ||
            document.querySelector(
              ".modal-backdrop,.sheet-preview-dialog[open]",
            )
          )
            return;
          if (
            (Y.code === "Space" || Y.key === " ") &&
            !Y.ctrlKey &&
            !Y.metaKey &&
            !Y.altKey
          ) {
            Y.preventDefault();
            tt.current = true;
            if (!Y.repeat)
              spaceGesture.current = { pending: true, dragged: false };
            return;
          }
          if (Y.key === "Escape") {
            A([]);
            $.current.onFinish();
          }
          if (Y.key === "Enter") {
            Y.preventDefault();
            ut();
          }
        },
        K = (Y) => {
          if (Y.code !== "Space" && Y.key !== " ") return;
          tt.current = false;
          const action = spaceGesture.current;
          spaceGesture.current = { pending: false, dragged: false };
          if (!action.pending) return;
          Y.preventDefault();
          if (
            !action.dragged &&
            !document.querySelector(
              ".modal-backdrop,.sheet-preview-dialog[open]",
            )
          ) {
            if (cadLive.current.complete()) return;
            if (!["select", "pan"].includes($.current.tool)) {
              ut();
              return;
            }
            const previous = lastCommand.current;
            if (previous?.source === "cad")
              cadLive.current.choose(previous.tool);
            else if (previous) $.current.setTool(previous.tool);
          }
        },
        cancelSpace = () => {
          tt.current = false;
          spaceGesture.current = { pending: false, dragged: false };
          I.current = null;
        };
      return (
        window.addEventListener("keydown", B),
        window.addEventListener("keyup", K),
        window.addEventListener("blur", cancelSpace),
        () => {
          (window.removeEventListener("keydown", B),
            window.removeEventListener("keyup", K),
            window.removeEventListener("blur", cancelSpace));
        }
      );
    }, []),
      Q.useEffect(() => {
        const B = o.current;
        if (!B) return;
        const K = Math.min(devicePixelRatio || 1, 2);
        ((B.width = N.w * K), (B.height = N.h * K));
        const Y = B.getContext("2d");
        if (
          (Y.scale(K, K),
          (Y.fillStyle = d.dark === !1 ? "#ffffff" : "#050505"),
          Y.fillRect(0, 0, N.w, N.h),
          d.grid)
        ) {
          const W = D.s < 0.004 ? 1e4 : 5e3;
          Y.fillStyle = d.dark === !1 ? "#d8d8d8" : "#202020";
          for (
            let xt = ((D.x % (W * D.s)) + W * D.s) % (W * D.s);
            xt < N.w;
            xt += W * D.s
          )
            for (
              let st = ((D.y % (W * D.s)) + W * D.s) % (W * D.s);
              st < N.h;
              st += W * D.s
            )
              (Y.beginPath(), Y.arc(xt, st, 1, 0, Math.PI * 2), Y.fill());
        }
        const F = (W, xt) => {
          W.length &&
            (Y.moveTo(ct(W[0]).x, ct(W[0]).y),
            W.slice(1).forEach((st) => Y.lineTo(ct(st).x, ct(st).y)));
        };
        if (
          (Jg(
            Y,
            d.scheme.shapes,
            D,
            d.selected,
            d.errorIds,
            d.hidden,
            d.template,
            d.dark ?? !0,
            d.scheme.parameters,
            d.reviewIssues,
          ),
          H.length &&
            x &&
            (Y.beginPath(),
            F([...H, x]),
            (Y.strokeStyle = "#22765d"),
            (Y.lineWidth = 1.5),
            Y.setLineDash([4, 4]),
            Y.stroke(),
            H.forEach((W) => {
              const xt = ct(W);
              ((Y.fillStyle = "#256f57"), Y.fillRect(xt.x - 3, xt.y - 3, 6, 6));
            })),
          I.current?.type === "box" && x)
        ) {
          const W = ct(I.current.world),
            xt = ct(x);
          ((Y.fillStyle = "#377a6020"),
            (Y.strokeStyle = "#377a60"),
            Y.setLineDash([4, 3]),
            Y.fillRect(W.x, W.y, xt.x - W.x, xt.y - W.y),
            Y.strokeRect(W.x, W.y, xt.x - W.x, xt.y - W.y));
        }
        cad.paint(Y);
      }, [
        d.scheme,
        d.selected,
        d.hidden,
        d.errorIds,
        N,
        D,
        H,
        x,
        d.grid,
        d.template,
        d.dark,
        d.reviewIssues,
        cad.revision,
      ]));
    const Z = (B) => {
        return cad.resolve(B, H.at(-1)).point;
      },
      w = (B) => {
        const K = o.current.getBoundingClientRect();
        return { x: B.clientX - K.left, y: B.clientY - K.top };
      },
      L = (B, regionsOnly = false) => {
        const K = d.scheme.shapes
            .filter(
              (F) =>
                F.visible &&
                !d.hidden.has(F.layer) &&
                (!regionsOnly || (F.kind === "region" && F.closed)),
            )
            .sort(
              (a, b) =>
                Number(b.kind === "boundary") - Number(a.kind === "boundary"),
            ),
          Y = (F) => {
            let W = !1;
            for (
              let xt = 0, st = F.points.length - 1;
              xt < F.points.length;
              st = xt++
            ) {
              const J = F.points[xt],
                y = F.points[st];
              J.y > B.y != y.y > B.y &&
                B.x < ((y.x - J.x) * (B.y - J.y)) / (y.y - J.y) + J.x &&
                (W = !W);
            }
            return W;
          };
        return K.reverse().find((F) =>
          F.closed && F.kind !== "boundary"
            ? Y(F)
            : (F.closed ? [...F.points, F.points[0]] : F.points)
                .slice(1)
                .some((W, xt) => {
                  const st = F.points[xt],
                    J = W.x - st.x,
                    y = W.y - st.y,
                    q = Math.max(
                      0,
                      Math.min(
                        1,
                        ((B.x - st.x) * J + (B.y - st.y) * y) / (J * J + y * y),
                      ),
                    );
                  return (
                    Math.hypot(B.x - st.x - q * J, B.y - st.y - q * y) <
                    Math.max(8 / D.s, (F.width || 0) / 2)
                  );
                }),
        );
      };
    return i.jsxs("div", {
      className: "drawing-canvas tool-" + d.tool,
      ref: b,
      children: [
        i.jsx("canvas", {
          ref: o,
          style: { width: N.w, height: N.h },
          "data-cad-view": JSON.stringify(D),
          "aria-label": "地库平面编辑画布",
          onContextMenu: (event) => {
            event.preventDefault();
            const point = w(event);
            const target = cad.hit(P(point.x, point.y));
            I.current = null;
            cad.cancel();
            d.onObjectContextMenu?.(
              target?.shape,
              event.clientX,
              event.clientY,
            );
          },
          onDoubleClick: (B) => {
            if (cad.active) {
              B.preventDefault();
              if (cad.drawing) cad.finish();
              return;
            }
            (B.preventDefault(), ut());
          },
          onWheel: (B) => {
            const K = w(B),
              Y = B.deltaY < 0 ? 1.12 : 1 / 1.12;
            R((F) => {
              const scale = Math.min(0.2, Math.max(minimumViewScale, F.s * Y));
              // Anchor the cursor using the effective factor after clamping.
              const factor = scale / F.s;
              return {
                s: scale,
                x: K.x + (F.x - K.x) * factor,
                y: K.y + (F.y - K.y) * factor,
              };
            });
          },
          onPointerDown: (B) => {
            if (B.button === 2) return;
            const K = w(B),
              Y = Z(P(K.x, K.y));
            if (
              (o.current?.setPointerCapture(B.pointerId),
              tt.current || B.button === 1 || d.tool === "pan")
            ) {
              I.current = {
                screen: K,
                world: Y,
                type: "pan",
                view: D,
                items: [],
                ids: [],
              };
              return;
            }
            if (d.tool === "local-route-select") {
              const region = L(Y, true);
              if (region) d.onLocalRouteRegion?.(region.id);
              return;
            }
            if (
              cad.pointerDown(
                P(K.x, K.y),
                B,
                cad.resolve(P(K.x, K.y), H.at(-1)),
              )
            )
              return;
            if (d.tool === "place-symbol") {
              d.onPlace?.(Y);
              return;
            }
            if (d.tool === "mark-location") {
              d.onMarkLocation?.(Y);
              return;
            }
            if (d.tool === "adjust-start") {
              d.onAdjustStart?.(Y);
              return;
            }
            if (d.tool !== "select") {
              A((W) =>
                W.length &&
                Math.hypot(W.at(-1).x - Y.x, W.at(-1).y - Y.y) < 0.001
                  ? W
                  : [...W, Y],
              );
              return;
            }
            const F = L(Y);
            if (F) {
              const W = B.shiftKey
                ? [...new Set([...d.selected, F.id])]
                : d.selected.includes(F.id)
                  ? d.selected
                  : [F.id];
              (d.onSelect(W),
                (I.current = {
                  screen: K,
                  world: Y,
                  type: "move",
                  view: D,
                  items: d.scheme.shapes,
                  ids: W,
                }));
            } else
              (d.onSelect([]),
                (I.current = {
                  screen: K,
                  world: Y,
                  type: "box",
                  view: D,
                  items: [],
                  ids: [],
                }));
          },
          onPointerMove: (B) => {
            const K = w(B),
              Y = Z(P(K.x, K.y));
            (E(Y), d.onPosition(Y));
            cad.pointerMove(P(K.x, K.y), cad.resolve(P(K.x, K.y), H.at(-1)));
            const F = I.current;
            if (
              F?.type === "pan" &&
              spaceGesture.current.pending &&
              Math.hypot(K.x - F.screen.x, K.y - F.screen.y) > 3
            )
              spaceGesture.current.dragged = true;
            F?.type === "pan" &&
              R({
                ...F.view,
                x: F.view.x + K.x - F.screen.x,
                y: F.view.y + K.y - F.screen.y,
              });
          },
          onPointerUp: (B) => {
            const raw = w(B),
              world = P(raw.x, raw.y);
            if (cad.pointerUp(world, cad.resolve(world, H.at(-1)))) return;
            const K = I.current;
            if (((I.current = null), !K)) return;
            const Y = w(B),
              F = Z(P(Y.x, Y.y));
            if (
              K.type === "move" &&
              Math.hypot(Y.x - K.screen.x, Y.y - K.screen.y) > 3
            ) {
              const W = F.x - K.world.x,
                xt = F.y - K.world.y;
              d.onChange(
                K.items.map((st) =>
                  K.ids.includes(st.id) && !st.locked
                    ? {
                        ...st,
                        points: st.points.map((J) => ({
                          x: J.x + W,
                          y: J.y + xt,
                        })),
                        holes: st.holes.map((J) =>
                          J.map((y) => ({ x: y.x + W, y: y.y + xt })),
                        ),
                        placementPoint: st.placementPoint
                          ? {
                              x: st.placementPoint.x + W,
                              y: st.placementPoint.y + xt,
                            }
                          : st.placementPoint,
                        arcCenter: st.arcCenter
                          ? { x: st.arcCenter.x + W, y: st.arcCenter.y + xt }
                          : st.arcCenter,
                      }
                    : st,
                ),
              );
            }
            if (K.type === "box") {
              const W = Math.min(K.world.x, F.x),
                xt = Math.max(K.world.x, F.x),
                st = Math.min(K.world.y, F.y),
                J = Math.max(K.world.y, F.y);
              d.onSelect(
                d.scheme.shapes
                  .filter(
                    (y) =>
                      y.visible &&
                      !d.hidden.has(y.layer) &&
                      y.kind !== "boundary" &&
                      y.points.every(
                        (q) => q.x >= W && q.x <= xt && q.y >= st && q.y <= J,
                      ),
                  )
                  .map((y) => y.id),
              );
            }
          },
          onPointerCancel: () => {
            I.current = null;
            cad.cancel();
          },
        }),
        cad.panel,
        i.jsx(IssueMarkerTooltip, {
          React: Q,
          canvas: o,
          shapes: d.scheme.shapes,
          issues: d.issues,
          hidden: d.hidden,
          view: D,
          size: N,
        }),
        i.jsxs("div", {
          className: "canvas-view-info",
          children: [
            i.jsxs("div", {
              className: "north",
              children: [
                i.jsx("span", { children: "北" }),
                i.jsx("i", { children: "↑" }),
                i.jsx("small", { children: "N" }),
              ],
            }),
            i.jsxs("aside", {
              className: "ribbon-scale-note",
              "aria-label": "比例尺说明",
              children: [
                i.jsxs("strong", {
                  children: [
                    "视图比例 ≈ 1:",
                    D.s > 0
                      ? (96 / 25.4 / D.s).toLocaleString("zh-CN", {
                          maximumFractionDigits: 1,
                        })
                      : "—",
                  ],
                }),
                i.jsxs("span", {
                  children: [
                    "屏幕 100 px = 实际 ",
                    D.s > 0
                      ? (100 / D.s).toLocaleString("zh-CN", {
                          maximumFractionDigits: 1,
                        })
                      : "—",
                    " mm",
                  ],
                }),
                i.jsx("span", {
                  children: "按 96 DPI 换算 · 随画布缩放更新",
                }),
              ],
            }),
          ],
        }),
        ["place-symbol", "adjust-start", "mark-location"].includes(d.tool)
          ? i.jsxs("div", {
              className: "draw-hint",
              children: [
                d.tool === "place-symbol"
                  ? "点击放置构件"
                  : d.tool === "mark-location"
                    ? "点击尺寸或轴网的定位点"
                    : "点击目标一排停车区域，靠近起点的一端",
                " · Esc 结束",
              ],
            })
          : d.tool === "local-route-select"
            ? i.jsxs("div", {
                className: "draw-hint",
                children: [
                  "请点击画布上的局部计算区 · Esc 取消",
                  i.jsx("button", {
                    onClick: () => d.onFinish(),
                    children: "取消选择",
                  }),
                ],
              })
            : d.tool !== "select" &&
              d.tool !== "pan" &&
              i.jsxs("div", {
                className: "draw-hint",
                children: [
                  d.tool === "line-array"
                    ? "两点阵列（取前两点）"
                    : d.tool === "mark-region"
                      ? "圈选需要标注的柱区"
                      : (Ua[d.tool] ?? d.tool),
                  " · 点击绘制，Enter 完成，Esc 取消 ",
                  i.jsx("button", { onClick: ut, children: "完成绘制" }),
                ],
              }),
      ],
    });
  }),
  Jc = sessionStorage.getItem("garage-editor") ?? crypto.randomUUID();
sessionStorage.setItem("garage-editor", Jc);
async function Wt(s, d = "GET", m, signal) {
  const o = m instanceof FormData,
    b = await fetch("/api" + s, {
      signal,
      method: d,
      headers: {
        "X-Editor-Id": Jc,
        ...(sessionStorage.getItem("garage-key")
          ? { "X-Garage-Key": sessionStorage.getItem("garage-key") }
          : {}),
        ...(m && !o ? { "Content-Type": "application/json" } : {}),
      },
      ...(m ? { body: o ? m : JSON.stringify(m) } : {}),
    });
  if (!b.ok) {
    const N = await b.json().catch(() => ({ message: b.statusText }));
    const error = new Error(N.message ?? "操作失败");
    error.code = N.code; error.status = b.status;
    throw error;
  }
  if (
    !(b.status === 204 || b.headers.get("content-length") === "0") &&
    b.headers.get("content-type")?.includes("application/json")
  )
    return b.json();
}
const CAD_IMPORT_UNITS = [
  ["mm", "毫米（原始坐标 1:1，默认）", 1],
  ["cm", "厘米（1 单位 = 10 mm）", 10],
  ["m", "米（1 单位 = 1000 mm）", 1000],
  ["inch", "英寸（1 单位 = 25.4 mm）", 25.4],
  ["auto", "按文件声明自动换算", null],
];
const CAD_DECLARED_UNITS = {
  0: ["未声明", 1],
  1: ["英寸", 25.4],
  2: ["英尺", 304.8],
  4: ["毫米", 1],
  5: ["厘米", 10],
  6: ["米", 1000],
  14: ["分米", 100],
};
function cadDeclaredUnit(code) {
  return CAD_DECLARED_UNITS[code] ?? ["其他单位", null];
}
function cadImportScale(inputUnits, declaredCode) {
  if (inputUnits === "auto") return cadDeclaredUnit(declaredCode)[1] ?? 1;
  return CAD_IMPORT_UNITS.find(([value]) => value === inputUnits)?.[2] ?? 1;
}
function cadUnitMismatch(inputUnits, declaredCode) {
  const declaredScale = cadDeclaredUnit(declaredCode)[1];
  if (declaredScale == null) return false;
  return cadImportScale(inputUnits, declaredCode) !== declaredScale;
}
function cadUnitNotice(inputUnits, declaredCode) {
  const [name, declaredScale] = cadDeclaredUnit(declaredCode);
  const scale = cadImportScale(inputUnits, declaredCode);
  const chosen =
    CAD_IMPORT_UNITS.find(([value]) => value === inputUnits)?.[1] ?? inputUnits;
  if (declaredScale != null && scale !== declaredScale)
    return `原文件声明：${name}（按声明换算会 ×${declaredScale}）。当前选择${chosen.split("（")[0]}，1 绘图单位 = ${scale} mm。若图形按毫米数值绘制、文件头却写成其他单位，请保持毫米，避免长度被放大。`;
  return `原文件声明：${name}。当前选择${chosen.split("（")[0]}，1 绘图单位 = ${Number(scale.toPrecision(9))} mm。请与 CAD 属性中的已知长度核对。`;
}
async function kc(s, d, m) {
  const o = await fetch("/api" + s, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Editor-Id": Jc,
      "X-Garage-Key": sessionStorage.getItem("garage-key") ?? "",
    },
    body: JSON.stringify(d),
  });
  if (!o.ok) {
    const b = await o.json();
    throw new Error(b.message);
  }
  Qc(await o.blob(), m);
}
function Qc(s, d) {
  const m = URL.createObjectURL(s),
    o = document.createElement("a");
  ((o.href = m),
    (o.download = d),
    o.click(),
    setTimeout(() => URL.revokeObjectURL(m), 1e4));
}
function Fg({ symbol: s }) {
  const d = s.bounds,
    m = Math.max(1, d.maxX - d.minX),
    o = Math.max(1, d.maxY - d.minY),
    b = Math.max(m, o) * 0.08;
  return i.jsx("svg", {
    viewBox: `${d.minX - b} ${-d.maxY - b} ${m + b * 2} ${o + b * 2}`,
    "aria-label": s.family + " " + s.type,
    children: s.strokes.map((N, U) =>
      i.jsx(
        "polyline",
        {
          points: N.points.map((D) => `${D.x},${-D.y}`).join(" "),
          fill: "none",
          stroke: N.color === "#000000" ? "#fff" : N.color,
          strokeWidth: Math.max(m, o) / 180,
        },
        U,
      ),
    ),
  });
}
function Pg({
  save: s,
  run: d,
  setTool: m,
  importDwg: o,
  importNingbo: b,
  dirty: D,
  name: R,
  array: K,
  arc: J,
  bar: b1,
  filePanelRef,
  drawingPanelRef,
  previewOpen,
}) {
  const [ribbonOpen, setRibbonOpen] = Q.useState(true),
    [ribbonTab, setRibbonTab] = Q.useState("smart"),
    [fileOpen, setFileOpen] = Q.useState(false),
    fileRef = Q.useRef(null);
  Q.useEffect(() => {
    if (previewOpen) setFileOpen(false);
  }, [previewOpen]);
  Q.useEffect(() => {
    if (!fileOpen) return;
    const dismiss = (event) => {
      if (event.type === "keydown") {
        if (event.key !== "Escape") return;
        fileRef.current?.querySelector(".file-menu")?.focus();
      } else if (fileRef.current?.contains(event.target)) return;
      setFileOpen(false);
    };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", dismiss);
    };
  }, [fileOpen]);
  const $ = [
    {
      title: "排布",
      items: [
        ["adjust-start", Bc, "调整起点"],
        ["@routes", dn, "全局寻路"],
        ["@local-routes", fi, "局部寻路"],
        ["@columns", wr, "点柱子"],
        ["@check", fi, "碰撞检查"],
        ["@return-query", fi, "回车查询"],
      ],
    },
    {
      title: "标注与表达",
      items: [
        ["@dimensions", Hg, "尺寸标注"],
        ["@grid", wr, "轴网标注"],
        ["@outline", hn, "绘制外墙"],
        ["@number", Rr, "添加序号"],
        ["@chamfer", dn, "出图倒角"],
        ["@reset-chamfer", dn, "倒角复原"],
      ],
    },
  ];
  return i.jsxs(i.Fragment, {
    children: [
      i.jsxs("div", {
        className: "app-titlebar",
        children: [
          i.jsxs("span", {
            className: "brand-lockup",
            children: [
              i.jsx("span", { className: "brand-mark", children: "SP" }),
              i.jsxs("span", {
                className: "brand-copy",
                children: [
                  i.jsx("span", {
                    className: "brand-zh",
                    children: "地库智排",
                  }),
                  i.jsx("span", {
                    className: "brand-en",
                    children: "SmartParking",
                  }),
                ],
              }),
            ],
          }),
          i.jsxs("span", {
            className: "app-document",
            children: [R, D ? " *" : ""],
          }),
        ],
      }),
      i.jsxs("nav", {
        className: "app-menu",
        children: [
          i.jsxs("div", {
            className: "file-menu-container",
            ref: fileRef,
            children: [
              i.jsx("button", {
                className: "file-menu",
                "aria-expanded": fileOpen,
                "aria-controls": "file-dropdown",
                onClick: () => setFileOpen(!fileOpen),
                children: "文件 ▾",
              }),
              i.jsxs("div", {
                id: "file-dropdown",
                className: "file-dropdown",
                hidden: !fileOpen,
                children: [
                  i.jsx("button", {
                    onClick: () => {
                      setFileOpen(false);
                      s();
                    },
                    children: "保存方案",
                  }),
                  i.jsx("button", {
                    onClick: () => {
                      setFileOpen(false);
                      o();
                    },
                    children: "导入 DWG / DXF",
                  }),
                  i.jsx("div", { ref: filePanelRef }),
                ],
              }),
            ],
          }),
          i.jsx("button", {
            className: ribbonTab === "drawing" ? "active" : "",
            "aria-controls": "drawing-ribbon-panel",
            "aria-expanded": ribbonOpen && ribbonTab === "drawing",
            onClick: () => {
              setRibbonTab("drawing");
              setRibbonOpen(true);
            },
            children: "绘图工具",
          }),
          i.jsx("button", {
            className: ribbonTab === "smart" ? "active" : "",
            "aria-controls": "ribbon-panel",
            "aria-expanded": ribbonOpen && ribbonTab === "smart",
            onClick: () => {
              setRibbonTab("smart");
              setRibbonOpen(true);
            },
            children: "智排工具",
          }),
          i.jsx("button", {
            className: "ribbon-toggle",
            title: ribbonOpen ? "收起功能区" : "展开功能区",
            "aria-label": ribbonOpen ? "收起功能区" : "展开功能区",
            "aria-expanded": ribbonOpen,
            "aria-controls": "ribbon-panel drawing-ribbon-panel",
            onClick: () => {
              setRibbonOpen((open) => !open);
            },
            children: i.jsx("span", {
              "aria-hidden": true,
            }),
          }),
          b1,
        ],
      }),
      i.jsx("div", {
        id: "drawing-ribbon-panel",
        className: "drawing-tools-ribbon",
        ref: drawingPanelRef,
        hidden: !ribbonOpen || ribbonTab !== "drawing",
      }),
      i.jsxs("div", {
        className: "app-ribbon",
        id: "ribbon-panel",
        hidden: !ribbonOpen || ribbonTab !== "smart",
        children: [
          i.jsxs("div", {
            className: "ribbon-group",
            children: [
              i.jsxs("div", {
                className: "ribbon-items",
                children: [
                  i.jsxs("button", {
                    onClick: K,
                    children: [
                      toolIcon(Q, "linear-array", 23),
                      i.jsx("span", { children: "直线阵列" }),
                    ],
                  }),
                  i.jsxs("button", {
                    onClick: J,
                    children: [
                      toolIcon(Q, "arc-array", 23),
                      i.jsx("span", { children: "弧线阵列" }),
                    ],
                  }),
                ],
              }),
              i.jsx("small", { children: "阵列" }),
            ],
          }),
          b &&
            i.jsxs("div", {
              className: "ribbon-group",
              children: [
                i.jsxs("div", {
                  className: "ribbon-items",
                  children: [
                    i.jsxs("button", {
                      onClick: b,
                      children: [
                        i.jsx(v0, { size: 23 }),
                        i.jsxs("span", {
                          children: ["宁波江北", i.jsx("br", {}), "DWG 实测"],
                        }),
                      ],
                    }),
                  ],
                }),
                i.jsx("small", { children: "项目条件" }),
              ],
            }),
          $.map((I) =>
            i.jsxs(
              "div",
              {
                className: "ribbon-group",
                children: [
                  i.jsx("div", {
                    className: "ribbon-items",
                    children: I.items.map(([tt, C, P]) => {
                      const ct = C;
                      return i.jsxs(
                        "button",
                        {
                          onClick: () =>
                            String(tt).startsWith("@")
                              ? d(String(tt).slice(1))
                              : m(tt),
                          children: [
                            i.jsx(ct, { size: 23 }),
                            i.jsx("span", { children: P }),
                          ],
                        },
                        tt,
                      );
                    }),
                  }),
                  i.jsx("small", { children: I.title }),
                ],
              },
              I.title,
            ),
          ),

          i.jsxs("div", {
            className: "ribbon-group",
            children: [
              i.jsx("div", {
                className: "ribbon-items",
                children: i.jsxs("button", {
                  onClick: s,
                  children: [
                    i.jsx(g0, { size: 23 }),
                    i.jsx("span", { children: "保存方案" }),
                  ],
                }),
              }),
              i.jsx("small", { children: "方案" }),
            ],
          }),
        ],
      }),
    ],
  });
}

function tv({ library: d, onChoose: m, selected: o, kind, disabled }) {
  const [b, N] = Q.useState("");
  return i.jsxs("div", {
    className: "template-palette",
    children: [
      i.jsxs("div", { className: "palette-label", children: "类型选择器" }),
      i.jsx("input", {
        placeholder: "筛选类型名称",
        value: b,
        onChange: (R) => N(R.target.value),
      }),
      i.jsx("div", {
        className: "symbol-list",
        children: d
          .filter((R) => R.kind === kind && (R.family + R.type).includes(b))
          .map((R) =>
            i.jsxs(
              "button",
              {
                className: o?.id === R.id ? "selected" : "",
                disabled,
                "aria-pressed": o?.id === R.id,
                onClick: () => m(R),
                children: [
                  i.jsx(Fg, { symbol: R }),
                  i.jsxs("span", {
                    children: [
                      R.family,
                      i.jsx("small", { children: R.type }),
                      i.jsxs("small", {
                        className: "sample-size",
                        children: [
                          Math.round(R.width),
                          " × ",
                          Math.round(R.height),
                          " mm",
                        ],
                      }),
                    ],
                  }),
                ],
              },
              R.id,
            ),
          ),
      }),
    ],
  });
}
function ev({
  scheme: s,
  schemes: d,
  onScheme: m,
  run: o,
  clear: b,
  fit: N,
  rename: U,
  copy: D,
}) {
  const R = Q.useRef(null);
  return (
    Q.useEffect(() => {
      R.current?.scrollIntoView({ block: "nearest" });
    }, [s.id]),
    i.jsxs("div", {
      className: "original-plugin-header",
      children: [
        i.jsxs("div", {
          className: "plugin-title",
          children: [
            i.jsxs("span", {
              className: "plugin-brand",
              children: [
                i.jsx("span", { className: "plugin-zh", children: "地库智排" }),
                i.jsx("span", {
                  className: "plugin-en",
                  children: "SmartParking",
                }),
              ],
            }),
            i.jsx("small", { children: "Web 0.7.0" }),
          ],
        }),
        i.jsxs("fieldset", {
          children: [
            i.jsx("legend", { children: "方案列表 *" }),
            i.jsx("div", {
              className: "original-schemes",
              children: d.map((H) =>
                i.jsxs(
                  "label",
                  {
                    ref: H.id === s.id ? R : void 0,
                    children: [
                      i.jsx("input", {
                        type: "checkbox",
                        checked: H.id === s.id,
                        onChange: () => m(H.id),
                      }),
                      H.id === s.id ? s.name : H.name,
                    ],
                  },
                  H.id,
                ),
              ),
            }),
            i.jsxs("div", {
              className: "original-small-actions",
              children: [
                i.jsx("button", { onClick: U, children: "R" }),
                i.jsx("button", { onClick: D, children: "＋" }),
                i.jsx("button", { onClick: N, children: "显示" }),
              ],
            }),
            i.jsxs("div", {
              className: "original-command-row",
              children: [
                i.jsx("button", { onClick: b, children: "清空" }),
                i.jsx("button", {
                  onClick: () => o("routes"),
                  children: "全局寻路",
                }),
                i.jsx("button", {
                  className: "refresh-original",
                  onClick: () => o("layout"),
                  children: "刷新",
                }),
              ],
            }),
          ],
        }),
      ],
    })
  );
}
function lv({ run: s, setTool: d, array: m, arc: o, importDwg: b }) {
  return i.jsxs("fieldset", {
    className: "original-basic-tools",
    children: [
      i.jsx("legend", { children: "设计工具" }),
      i.jsx("div", {
        children: [
          ["点柱子", () => s("columns")],
          ["回车查询", () => s("return-query")],
          ["提取 CAD", b],
          ["两点阵列", m],
          ["弧线阵列", o],
          ["碰撞检查", () => s("check")],
          ["储藏走道", () => d("walkway")],
          ["调整起点", () => d("adjust-start")],
          ["绘制范围", () => d("boundary")],
          ["绘制车道", () => d("road")],
        ].map(([N, U]) => i.jsx("button", { onClick: U, children: N }, N)),
      }),
    ],
  });
}
var b0 = T0();
const Ye = (s, d = 2) =>
    s == null ? "—" : s.toLocaleString("zh-CN", { maximumFractionDigits: d }),
  av = (s) =>
    s.requirementStatus === "short"
      ? "低于应配数量"
      : s.requirementStatus === "excess"
        ? "超过原设定预留上限"
        : s.requirementStatus === "within"
          ? "处于原设定数量区间"
          : "应配数量待设定";
function nv(s, d) {
  const m = (d.indicators ?? [])
      .filter((b) => !["PAllocated", "P4Allocated"].includes(b.code))
      .map((b) => ({
        code: b.code,
        name: b.name + " " + b.code,
        value: Ye(b.value, b.decimals) + (b.unit ? " " + b.unit : ""),
        formula: b.formula,
      })),
    o = (b, N, U, D = "") => m.push({ code: b, name: N, value: U, formula: D });
  o("Instances", "实物车位（个 / 组）", Ye(d.physicalCount, 0));
  for (const b of d.breakdown ?? [])
    o(
      "Type-" + b.key,
      b.name + (b.key === "mechanical" ? "（组 / 辆）" : "（个）"),
      b.key === "mechanical"
        ? `${b.instances} / ${b.capacity}`
        : Ye(b.instances, 0),
      "数量/N占比 " + Ye(b.share, 2) + "%",
    );
  return (
    o("Loss", "折损率", Ye(s.parameters.lossPercent, 1) + "%"),
    o("AfterLoss", "折损后车位（个）", Ye(d.afterLoss, 0)),
    o("Required", "应配车位（个）", d.required ? Ye(d.required, 0) : "待设定"),
    o(
      "Columns",
      "柱（根）",
      Ye(s.shapes.filter((b) => b.kind === "column").length, 0),
    ),
    o(
      "Roads",
      "设计车道（条）",
      Ye(
        (s.roadSnapshot ?? s.shapes.filter((b) => b.kind === "road")).length,
        0,
      ),
    ),
    m
  );
}
const Ar = { A3: [420, 297], A2: [594, 420], A1: [841, 594], A0: [1189, 841] },
  nu = 420 / 1600;
function uv(s, d, m = s.parameters.drawingScale) {
  const o = d ? ri(d) : [],
    b = [];
  function N(E, et, $, I = 0, tt = !0) {
    const C = Math.cos(I),
      P = Math.sin(I),
      ct = tt ? -et / 2 : 0;
    for (const [z, ut] of [
      [ct, -$ * 0.3],
      [ct + et, -$ * 0.3],
      [ct + et, $],
      [ct, $],
    ])
      b.push({ x: E.x + C * z - P * ut, y: E.y + P * z + C * ut });
  }
  function U(E, et) {
    b.push({ x: E.x - et, y: E.y - et }, { x: E.x + et, y: E.y + et });
  }
  for (const E of s.shapes.filter((et) => et.visible && et.kind !== "region")) {
    b.push(...E.points, ...E.holes.flat());
    const et =
      E.kind === "parking" ? oi(E, o) : o.find(($) => $.id === E.symbolId);
    if (
      (et &&
        E.points.length >= 4 &&
        b.push(...Lc(E, et).flatMap(($) => $.points)),
      E.kind === "roadmark" && E.arcCenter && E.arcRadius)
    ) {
      const $ = E.arcStart ?? 0,
        I = E.arcSweep ?? 0,
        tt = Math.PI * 2,
        C = (ct) => ((ct % tt) + tt) % tt,
        P = [
          $,
          $ + I,
          ...[0, Math.PI / 2, Math.PI, Math.PI * 1.5].filter(
            (ct) =>
              Math.abs(I) >= tt - 1e-9 ||
              C(I >= 0 ? ct - $ : $ - ct) <= Math.abs(I) + 1e-9,
          ),
        ];
      b.push(
        ...P.map((ct) => ({
          x: E.arcCenter.x + E.arcRadius * Math.cos(ct),
          y: E.arcCenter.y + E.arcRadius * Math.sin(ct),
        })),
      );
    }
    if (E.kind === "grid") {
      const $ = Kc(d, m);
      Lr(E, d).forEach((I) => {
        U(I, $.radius);
        const tt = { x: I.x + $.label.offset.x, y: I.y + $.label.offset.y };
        if ($.label.middle)
          for (const C of [-1, 1])
            for (const P of [-1, 1])
              b.push({
                x:
                  tt.x +
                  (C *
                    [...E.label].length *
                    $.label.height *
                    $.label.widthFactor) /
                    2,
                y: tt.y + (P * $.label.height) / 2,
              });
        else
          N(
            tt,
            [...E.label].length * $.label.height * $.label.widthFactor,
            $.label.height,
          );
      });
    } else if (E.kind === "dimension") {
      const $ = Xr(E, d, m);
      $ &&
        (b.push(...$.lines.flat()),
        N(
          $.position,
          $.text.length * $.textHeight * $.style.widthFactor,
          $.textHeight,
          $.angle,
        ));
    } else if (E.label && E.points.length) {
      const $ = E.kind === "cad" || E.kind === "cad-line",
        I = $
          ? E.points[0]
          : E.points.reduce(
              (C, P) => ({
                x: C.x + P.x / E.points.length,
                y: C.y + P.y / E.points.length,
              }),
              { x: 0, y: 0 },
            );
      if (E.kind === "parking") {
        const C = Vr(E, s.parameters, d, m, o);
        C &&
          (s.parameters.numberCircles && U(C.center, s.parameters.numberRadius),
          N(
            { x: C.position.x, y: C.position.y - C.height },
            [...E.label].length * C.height * C.style.widthFactor,
            C.height,
            0,
            !1,
          ));
        continue;
      }
      const tt = $
        ? E.textHeight || 400
        : E.kind === "parking"
          ? s.parameters.numberTextSize * m
          : 550;
      N(I, [...E.label].length * tt, tt, $ ? (E.rotation ?? 0) : 0, !$);
    }
  }
  const D = b.filter((E) => Number.isFinite(E.x) && Number.isFinite(E.y));
  if (!D.length)
    return { minX: 0, minY: 0, maxX: 1e4, maxY: 1e4, width: 1e4, height: 1e4 };
  let R = 1 / 0,
    H = 1 / 0,
    A = -1 / 0,
    x = -1 / 0;
  for (const E of D)
    ((R = Math.min(R, E.x)),
      (A = Math.max(A, E.x)),
      (H = Math.min(H, E.y)),
      (x = Math.max(x, E.y)));
  return (
    (R -= 2500),
    (H -= 2500),
    (A += 2500),
    (x += 2500),
    { minX: R, minY: H, maxX: A, maxY: x, width: A - R, height: x - H }
  );
}
function C0(s, d, m) {
  const o = Number.isInteger(m.scale) && m.scale >= 1 && m.scale <= 1e4,
    b = o ? m.scale : 500,
    N = uv(s, d, b),
    U = m.paper === "auto" ? Object.keys(Ar) : [m.paper],
    D = m.orientation === "auto" ? ["landscape", "portrait"] : [m.orientation];
  function R(x, E) {
    const et = Ar[x] ?? Ar.A3,
      [$, I] = E === "portrait" ? [et[1], et[0]] : et,
      tt = $ - 450 * nu,
      C = 54 * nu,
      P = 92 * nu,
      ct = tt - 36 * nu - C,
      z = I - 280 * nu,
      ut = N.width / b,
      Z = N.height / b,
      w = o && ut <= ct + 1e-6 && Z <= z + 1e-6;
    return {
      paper: x,
      orientation: E,
      width: $,
      height: I,
      sidebarX: tt,
      x: C,
      y: P,
      planWidth: ct,
      planHeight: z,
      requiredWidth: ut,
      requiredHeight: Z,
      fits: w,
      scale: b,
      extent: N,
      tx: C + (ct - ut) / 2 - N.minX / b,
      ty: P + (z - Z) / 2 + N.maxY / b,
    };
  }
  const H = U.flatMap((x) => D.map((E) => R(x, E))),
    A = H.find((x) => x.fits) ?? H.at(-1);
  return {
    ...A,
    error: o
      ? A.fits
        ? ""
        : `1:${b} 需要 ${A.requiredWidth.toFixed(1)} × ${A.requiredHeight.toFixed(1)} mm 绘图区，${A.paper}${A.orientation === "portrait" ? "竖向" : "横向"}可用 ${A.planWidth.toFixed(1)} × ${A.planHeight.toFixed(1)} mm。请选择更大图幅或调整比例。`
      : "比例分母须为 1–10000 的整数",
  };
}
const na = (s) =>
    String(s ?? "").replace(
      /[&<>"']/g,
      (d) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&apos;",
        })[d],
    ),
  on = (s, d = 0) => s.toLocaleString("zh-CN", { maximumFractionDigits: d }),
  ae = (s, d, m, o = 14, b = "") =>
    `<text x="${s}" y="${d}" font-size="${o}" ${b}>${na(m)}</text>`;
function x0(s, ...args) {
  return applyDrawingFonts(renderDrawingSvg(s, ...args), s.parameters);
}
function renderDrawingSvg(s, d, m, o = [], b = !1, N, U = "source", D = !1) {
  const R = N ? C0(s, m, N) : null,
    H = /^[a-zA-Z0-9_-]+$/.test(U) ? U + "-towers" : "source-towers",
    A = (y, q = !1) =>
      y
        .map(
          (ot, nt) =>
            `${nt ? "L" : "M"}${ot.x.toFixed(2)},${(-ot.y).toFixed(2)}`,
        )
        .join(" ") + (q ? "Z" : ""),
    x = s.shapes
      .filter((y) => ["boundary", "dimension", "grid"].includes(y.kind))
      .flatMap((y) => y.points),
    E = x.length ? x : s.shapes.flatMap((y) => y.points);
  if (!E.length) return "";
  const et = Math.min(...E.map((y) => y.x)) - 2500,
    $ = Math.max(...E.map((y) => y.x)) + 2500,
    I = Math.min(...E.map((y) => y.y)) - 2500,
    tt = Math.max(...E.map((y) => y.y)) + 2500,
    C = Math.min(1060 / ($ - et), 850 / (tt - I)),
    P = 54 + (1060 - ($ - et) * C) / 2 - et * C,
    ct = 92 + (850 - (tt - I) * C) / 2 + tt * C,
    z = m ? ri(m) : [],
    ut = [],
    Z = R?.scale ?? s.parameters.drawingScale ?? 500,
    w = (y, q, ot, nt, Ut, at = 0, gt = !1, g = !1) =>
      `<g transform="translate(${y},${q}) rotate(${at}) scale(${Ut.widthFactor},1)">${ae(0, 0, ot, nt, `font-family="${na(Ut.font)},FangSong,sans-serif" font-weight="${Ut.bold ? "bold" : "normal"}" font-style="${Ut.italic ? "italic" : "normal"}" fill="${Ut.color}" text-anchor="${gt ? "start" : "middle"}"${gt ? ' dominant-baseline="text-before-edge"' : g ? ' dominant-baseline="central"' : ""}`)}</g>`,
    L = (y, q, ot = 120, nt = "none", Ut = "") =>
      `<path d="${A(y.points, y.closed) + y.holes.map((at) => A(at, !0)).join("")}" fill="${nt}" fill-rule="evenodd" stroke="${q}" stroke-width="${ot}" ${Ut}/>`;
  for (const boundary of s.shapes.filter(
    (shape) => shape.visible && shape.kind === "boundary" && shape.appearance,
  )) {
    ut.push(svgAppearance(boundary, "", Z, `${U}-boundary-fill-${ut.length}`));
  }
  for (const y of s.shapes
    .filter((q) => q.visible && (q.kind !== "region" || q.appearance))
    .sort((q, ot) => (Vc[q.kind] ?? 6) - (Vc[ot.kind] ?? 6))) {
    const q = Br(y, m),
      ot = (() => {
        const nt = [];
        if (y.kind === "cad" || y.kind === "cad-line") {
          const at = Xc(q.stroke, !1, !0);
          return (
            y.label
              ? nt.push(
                  ae(
                    y.points[0].x,
                    -y.points[0].y,
                    y.label,
                    y.textHeight || 400,
                    `fill="${at}" transform="rotate(${(-(y.rotation ?? 0) * 180) / Math.PI},${y.points[0].x},${-y.points[0].y})"`,
                  ),
                )
              : nt.push(L(y, at, 65, q.fill)),
            nt.join("")
          );
        }
        if (y.kind === "roadmark" && y.arcCenter && y.arcRadius) {
          const at = y.arcCenter,
            gt = y.arcRadius,
            g = y.arcStart ?? 0,
            G = y.arcSweep ?? 0;
          if (Math.abs(G) > Math.PI * 2 - 0.001)
            nt.push(
              `<circle cx="${at.x}" cy="${-at.y}" r="${gt}" fill="none" stroke="${q.stroke}" stroke-width="80"/>`,
            );
          else {
            const ft = {
                x: at.x + gt * Math.cos(g),
                y: at.y + gt * Math.sin(g),
              },
              ht = {
                x: at.x + gt * Math.cos(g + G),
                y: at.y + gt * Math.sin(g + G),
              };
            nt.push(
              `<path d="M${ft.x},${-ft.y}A${gt},${gt} 0 ${Math.abs(G) > Math.PI ? 1 : 0} ${G > 0 ? 0 : 1} ${ht.x},${-ht.y}" fill="none" stroke="${q.stroke}" stroke-width="80"/>`,
            );
          }
          return nt.join("");
        }
        if (y.kind === "opening")
          return (
            nt.push(
              `<g clip-path="url(#${H})">${L(y, q.stroke, 65, "white")}</g>`,
            ),
            nt.join("")
          );
        if (y.kind === "parking") {
          const at = oi(y, z);
          if (at && y.points[3])
            for (const gt of Lc(y, at))
              nt.push(
                `<path data-symbol-stroke="${na(gt.style)}" d="${A(gt.points, gt.closed)}" fill="none" stroke="${Xc(gt.color)}" stroke-width="65"/>`,
              );
          else nt.push(L(y, q.stroke, 65));
          if (y.label) {
            const gt = Vr(y, s.parameters, m, Z, z);
            gt &&
              ((s.parameters.numberCircles ?? !0) &&
                nt.push(
                  `<circle data-number-circle="true" cx="${gt.center.x}" cy="${-gt.center.y}" r="${s.parameters.numberRadius ?? 1200}" fill="none" stroke="${gt.style.color}" stroke-width="45"/>`,
                ),
              nt.push(
                `<g data-number-label="true">${w(gt.position.x, -gt.position.y, y.label, gt.height, gt.style, 0, !0)}</g>`,
              ));
          }
          return nt.join("");
        }
        if (y.kind === "grid") {
          const at = Kc(m, Z);
          nt.push(
            L(
              y,
              at.color,
              35,
              "none",
              `stroke-dasharray="${at.dash.join(" ")}"`,
            ),
          );
          for (const gt of Lr(y, m))
            nt.push(
              `<circle cx="${gt.x}" cy="${-gt.y}" r="${at.radius}" fill="white" stroke="${at.color}" stroke-width="65"/><g data-grid-label="true">${w(gt.x + at.label.offset.x, -gt.y - at.label.offset.y, y.label, at.label.height, at.label, 0, !1, at.label.middle)}</g>`,
            );
          return nt.join("");
        }
        if (y.kind === "dimension") {
          const at = Xr(y, m, Z);
          if (!at) return "";
          for (const gt of at.lines)
            nt.push(
              `<path d="${A(gt)}" fill="none" stroke="${at.style.native ? at.style.color : "#626b70"}" stroke-width="55"/>`,
            );
          return (
            nt.push(
              w(
                at.position.x,
                -at.position.y,
                at.text,
                at.textHeight,
                at.style,
                (-at.angle * 180) / Math.PI,
              ),
            ),
            nt.join("")
          );
        }
        if (y.kind === "roomwall")
          return (nt.push(L(y, q.stroke, y.width || 200)), nt.join(""));
        if (y.kind === "walkway")
          return (
            nt.push(L(y, "#829494", 60, "none", 'stroke-dasharray="900 350"')),
            nt.join("")
          );
        if (y.kind === "road") {
          const at = Gr(m, q.pattern, Z) ?? [950, 450];
          return (
            nt.push(
              L(
                { ...y, points: roadCenterlinePoints(y) },
                q.stroke,
                45,
                "none",
                at.length
                  ? `stroke-dasharray="${at.join(" ")}" stroke-linecap="round"`
                  : "",
              ),
            ),
            nt.join("")
          );
        }
        const Ut = z.find((at) => at.id === y.symbolId);
        if (Ut && y.points.length >= 4)
          for (const at of Lc(y, Ut))
            nt.push(
              `<path data-symbol-stroke="${na(at.style)}" d="${A(at.points, at.closed)}" fill="none" stroke="${Xc(at.color)}" stroke-width="65"/>`,
            );
        else nt.push(L(y, q.stroke, y.kind === "wallline" ? 40 : 90, q.fill));
        if (y.label && y.kind !== "wallline") {
          const at = y.points.reduce(
            (gt, g) => ({
              x: gt.x + g.x / y.points.length,
              y: gt.y + g.y / y.points.length,
            }),
            { x: 0, y: 0 },
          );
          nt.push(
            ae(at.x, -at.y, y.label, 550, 'text-anchor="middle" fill="#444"'),
          );
        }
        return nt.join("");
      })();
    ut.push(
      `<g data-shape-id="${na(y.id)}" data-style-source="${na(q.source)}">${svgAppearance(y, ot, Z, `${U}-appearance-${ut.length}`, y.kind !== "boundary")}</g>`,
    );
  }
  for (const y of o.filter((q) => q.code.startsWith("RETURN_") && q.location)) {
    const q = y.location;
    ut.push(
      `<circle data-return-review="${na(y.code)}" cx="${q.x}" cy="${-q.y}" r="${s.parameters.numberRadius ?? 1200}" fill="none" stroke="#d64235" stroke-width="130" stroke-dasharray="550 250"/>`,
    );
  }
  const B = nv(s, d),
    K = Math.min(26, 690 / (B.length + 1)),
    Y = 294;
  let F =
    `<rect x="1150" y="${Y}" width="396" height="${K}" fill="#dde7eb"/>` +
    ae(1162, Y + K * 0.72, "各项指标统计", 14, 'font-weight="bold"');
  B.forEach((y, q) => {
    const ot = Y + (q + 1) * K;
    F +=
      `<g data-indicator-code="${na(y.code)}"><title>${na(y.formula)}</title><rect x="1150" y="${ot}" width="396" height="${K}" fill="${q % 2 ? "#fafafa" : "#fff"}" stroke="#86959b" stroke-width=".6"/><path d="M1450 ${ot}v${K}" stroke="#86959b" stroke-width=".6"/>` +
      ae(1158, ot + K * 0.7, y.name, 11) +
      ae(1536, ot + K * 0.7, y.value, 11, 'text-anchor="end"') +
      "</g>";
  });
  const W = Object.entries(
      o.reduce((y, q) => ((y[q.message] = (y[q.message] ?? 0) + 1), y), {}),
    ),
    xt = [
      "配建与排布参数",
      `普通车位：${on(s.parameters.bayWidth)} × ${on(s.parameters.bayLength)} mm`,
      `主 / 次车道：${on(s.parameters.roadWidth)} / ${on(s.parameters.secondaryRoadWidth)} mm`,
      `柱：${on(s.parameters.columnSize)} mm；每 ${s.parameters.baysPerColumn} 位预留柱间隙`,
      `折算系数：微型 ${s.parameters.miniWeight}，子母 ${s.parameters.tandemWeight}`,
      "车位、柱、编号、面积统计由同一方案生成。",
      "用途、规范与转弯包络由设计师按项目复核。",
    ],
    st = s.parameters.note.startsWith("试排假设："),
    J = `<defs><clipPath id="${H}">${s.shapes
      .filter((y) => y.kind === "tower")
      .map(
        (y) =>
          `<path d="${A(y.points, !0) + y.holes.map((q) => A(q, !0)).join("")}" clip-rule="evenodd"/>`,
      )
      .join("")}</clipPath></defs>`;
  if (R) {
    const y = nu,
      q = R.width,
      ot = R.height,
      nt = R.x + R.planWidth / 2,
      Ut = ot - 100 * y,
      at = s.parameters.drawingTitle ?? "地下一层平面图",
      gt = b
        ? o.length
          ? `待检查：${o.length} 项（详见问题列表）`
          : "几何检查：未发现列出的碰撞问题"
        : "几何检查：等待当前方案检查";
    return R.fits
      ? `<svg xmlns="http://www.w3.org/2000/svg" width="${q}mm" height="${ot}mm" viewBox="0 0 ${q} ${ot}" data-plot-scale="${R.scale}" data-plot-valid="true" data-paper="${R.paper}" data-orientation="${R.orientation}">${J}<rect width="${q}" height="${ot}" fill="white"/><g font-family="FangSong,仿宋,Microsoft YaHei,Arial,sans-serif" fill="#222"><rect x="${24 * y}" y="${24 * y}" width="${q - 48 * y}" height="${ot - 48 * y}" fill="none" stroke="#999" stroke-width="${0.7 * y}"/>${ae(48 * y, 58 * y, s.name, 16 * y)}${ae(q - 52 * y, 58 * y, "地库半辅助强排 · 方案成果", 13 * y, 'text-anchor="end" fill="#777"')}<g data-plan-graphics="true" transform="translate(${R.tx},${R.ty}) scale(${1 / R.scale})">${ut.join("")}</g>${ae(nt, Ut, at, 24 * y, 'text-anchor="middle"')}<path d="M${nt - 194 * y} ${Ut + 12 * y}h${388 * y}M${nt - 194 * y} ${Ut + 17 * y}h${388 * y}" stroke="#333" stroke-width="${y}"/>${ae(nt, ot - 59 * y, "比例 1:" + R.scale + "　｜　" + R.paper + (R.orientation === "portrait" ? "竖向" : "横向") + "　｜　方案 r" + s.revision + (D ? "（未保存编辑）" : "") + "　｜　车位 " + on(d.physicalCount), 13 * y, 'text-anchor="middle" fill="#666"')}<g transform="translate(${R.sidebarX - 1150 * y},0) scale(${y})">${xt.map((g, G) => ae(1150, 100 + G * 27, g, G === 0 ? 18 : 13, G === 0 ? 'font-weight="bold"' : "")).join("")}${F}${ae(1150, 1010, gt, 14, `fill="${!b || o.length ? "#9c5d17" : "#416549"}"`)}${W.slice(
          0,
          3,
        )
          .map(([g, G], ft) =>
            ae(
              1150,
              1031 + ft * 17,
              g.slice(0, 24) + " ×" + G,
              11,
              'fill="#805c37"',
            ),
          )
          .join(
            "",
          )}</g>${ae(48 * y, ot - 40 * y, st ? "试排范围与条件待确认；此图用于方案调整，不作为已完成设计。" : "方案图；设计条件、配建参数和专项设计由设计师复核。", 11 * y, 'fill="#777"')}</g></svg>`
      : `<svg xmlns="http://www.w3.org/2000/svg" width="${q}mm" height="${ot}mm" viewBox="0 0 ${q} ${ot}" data-plot-scale="${R.scale}" data-plot-valid="false"><rect width="${q}" height="${ot}" fill="white"/><text x="15" y="25" font-family="Microsoft YaHei,sans-serif" font-size="5" fill="#a43a26">图幅不足，无法按指定比例出图</text>${ae(15, 37, R.error, 3, 'fill="#a43a26"')}</svg>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1130" viewBox="0 0 1600 1130"><defs><clipPath id="${H}">${s.shapes
    .filter((y) => y.kind === "tower")
    .map(
      (y) =>
        `<path d="${A(y.points, !0) + y.holes.map((q) => A(q, !0)).join("")}" clip-rule="evenodd"/>`,
    )
    .join(
      "",
    )}</clipPath></defs><rect width="1600" height="1130" fill="white"/><g font-family="FangSong,仿宋,Microsoft YaHei,Arial,sans-serif" fill="#222"><rect x="24" y="24" width="1552" height="1082" fill="none" stroke="#999" stroke-width=".7"/>${ae(48, 58, s.name, 16)}${ae(1548, 58, "地库半辅助强排 · 方案成果", 13, 'text-anchor="end" fill="#777"')}<g data-plan-graphics="true" transform="translate(${P},${ct}) scale(${C})">${ut.join("")}</g>${ae(584, 1030, s.parameters.drawingTitle ?? "地下一层平面图", 24, 'text-anchor="middle"')}<path d="M390 1042h388" stroke="#333"/><path d="M390 1047h388" stroke="#333" stroke-width="2"/>${ae(584, 1071, "单位：mm　｜　方案 r" + s.revision + (D ? "（未保存编辑）" : "") + "　｜　车位 " + on(d.physicalCount), 13, 'text-anchor="middle" fill="#666"')}${xt.map((y, q) => ae(1150, 100 + q * 27, y, q === 0 ? 18 : 13, q === 0 ? 'font-weight="bold"' : "")).join("")}${F}${ae(1150, 1010, b ? (o.length ? `待检查：${o.length} 项（详见问题列表）` : "几何检查：未发现列出的碰撞问题") : "几何检查：等待当前方案检查", 14, `fill="${!b || o.length ? "#9c5d17" : "#416549"}"`)}${W.slice(
    0,
    3,
  )
    .map(([y, q], ot) =>
      ae(1150, 1031 + ot * 17, y.slice(0, 24) + " ×" + q, 11, 'fill="#805c37"'),
    )
    .join(
      "",
    )}${ae(48, 1090, st ? "试排范围与条件待确认；此图用于方案调整，不作为已完成设计。" : "方案图；设计条件、配建参数和专项设计由设计师复核。", 11, 'fill="#777"')}</g></svg>`;
}
async function iv(s, d) {
  if (![150, 300].includes(d)) throw new Error("不支持的PNG精度");
  const m = new Uint8Array(await s.arrayBuffer()),
    o = new DataView(m.buffer);
  if (
    m.length < 33 ||
    o.getUint32(0) !== 2303741511 ||
    o.getUint32(4) !== 218765834
  )
    throw new Error("PNG图像无效");
  const b = new Uint8Array(21),
    N = new DataView(b.buffer),
    U = Math.round(d / 0.0254);
  (N.setUint32(0, 9),
    b.set([112, 72, 89, 115], 4),
    N.setUint32(8, U),
    N.setUint32(12, U),
    (b[16] = 1));
  let D = 4294967295;
  for (const A of b.slice(4, 17)) {
    D ^= A;
    for (let x = 0; x < 8; x++) D = D & 1 ? (D >>> 1) ^ 3988292384 : D >>> 1;
  }
  N.setUint32(17, (D ^ 4294967295) >>> 0);
  const R = [m.slice(0, 8)];
  let H = !1;
  for (let A = 8; A < m.length;) {
    if (A + 12 > m.length) throw new Error("PNG数据不完整");
    const x = o.getUint32(A),
      E = A + x + 12;
    if (E > m.length) throw new Error("PNG数据不完整");
    const et = String.fromCharCode(...m.slice(A + 4, A + 8));
    (!H && (et === "pHYs" || et === "IDAT") && (R.push(b), (H = !0)),
      et !== "pHYs" && R.push(m.slice(A, E)),
      (A = E));
  }
  return new Blob(R, { type: "image/png" });
}
function cv(s) {
  const d = s.indexOf(">"),
    m = s.lastIndexOf("</svg>");
  return d < 0 || m < d
    ? s
    : s.slice(0, d).replace(/\sviewBox="[^"]*"/, "") +
        ` data-print-pixels-per-mm="${96 / 25.4}"><g transform="scale(${96 / 25.4})">` +
        s.slice(d + 1, m) +
        "</g></svg>";
}
function sv({
  scheme: s,
  metrics: d,
  scene: m,
  issues: o,
  checked: b = !1,
  dirty: N = !1,
  reviewedCad: U,
  filePanel,
  fileActions = [],
  visible = true,
  showPreview,
  closePreview,
  onTextStyleChange,
}) {
  const previewDialog = Q.useRef(null);
  Q.useEffect(() => {
    if (!visible || !previewDialog.current) return;
    const dialog = previewDialog.current;
    dialog.showModal();
    return () => {
      dialog.close();
      filePanel
        ?.closest(".file-menu-container")
        ?.querySelector(".file-menu")
        ?.focus();
    };
  }, [visible]);
  const [fontSizeDraft, setFontSizeDraft] = Q.useState(
    String(s.parameters.drawingFontSize ?? 13),
  );
  Q.useEffect(
    () => setFontSizeDraft(String(s.parameters.drawingFontSize ?? 13)),
    [s.id, s.parameters.drawingFontSize],
  );
  const [D, R] = Q.useState("fit"),
    [H, A] = Q.useState({
      paper: "auto",
      orientation: "auto",
      scale: s.parameters.drawingScale || 500,
    }),
    [x, E] = Q.useState(150),
    [et, $] = Q.useState(""),
    [I, tt] = Q.useState(null);
  Q.useEffect(() => {
    (A((Y) => ({ ...Y, scale: s.parameters.drawingScale || 500 })), tt(null));
  }, [s.id, s.parameters.drawingScale]);
  const C = Q.useMemo(() => C0(s, m, H), [s, m, H]),
    P = Q.useMemo(
      () =>
        d ? x0(s, d, m, o, b, D === "scale" ? H : void 0, "preview", N) : "",
      [s, d, m, o, b, D, H, N],
    ),
    ct = Q.useMemo(
      () => (d ? x0(s, d, m, o, b, H, "print", N) : ""),
      [s, d, m, o, b, H, N],
    ),
    z = Q.useRef({ svg: ct, layout: C, metrics: d }),
    ut = Q.useRef(I);
  ((z.current = { svg: ct, layout: C, metrics: d }),
    (ut.current = I),
    Q.useEffect(() => {
      const Y = () => {
          if (!ut.current && visible) {
            const W = z.current;
            b0.flushSync(() =>
              tt({
                svg: W.metrics
                  ? W.svg
                  : `<svg xmlns="http://www.w3.org/2000/svg" width="${W.layout.width}mm" height="${W.layout.height}mm" viewBox="0 0 ${W.layout.width} ${W.layout.height}"><text x="15" y="25" font-size="5" fill="#a43a26">统计正在更新，本次未输出图纸。</text></svg>`,
                layout: W.layout,
              }),
            );
          }
        },
        F = () => tt(null);
      return (
        window.addEventListener("beforeprint", Y),
        window.addEventListener("afterprint", F),
        () => {
          (window.removeEventListener("beforeprint", Y),
            window.removeEventListener("afterprint", F));
        }
      );
    }, [visible]));
  const Z = (Y) => {
      (A(Y), R("scale"), tt(null), $(""));
    },
    w = async () => {
      if (!d || !C.fits) return;
      const Y = { svg: ct, layout: C };
      (tt(Y), R("scale"));
      try {
        (await document.fonts.ready,
          await new Promise((F) =>
            requestAnimationFrame(() => requestAnimationFrame(() => F())),
          ),
          ut.current === Y && window.print());
      } catch (F) {
        ($(F.message), tt(null));
      }
    },
    L = s.name + (D === "scale" ? `-${C.paper}-1比${C.scale}` : "-成果图"),
    B = !!d && !!P && (D === "fit" || C.fits),
    K = async () => {
      if (B)
        try {
          const Y = URL.createObjectURL(
              new Blob([P], { type: "image/svg+xml" }),
            ),
            F = new Image();
          try {
            await new Promise((J, y) => {
              ((F.onload = () => J()),
                (F.onerror = () => y(Error("图纸渲染失败"))),
                (F.src = Y));
            });
            const W = document.createElement("canvas");
            ((W.width =
              D === "scale" ? Math.round((C.width / 25.4) * x) : 4800),
              (W.height =
                D === "scale" ? Math.round((C.height / 25.4) * x) : 3390));
            const xt = W.getContext("2d");
            if (!xt) throw Error("图像过大，请选择150 dpi或导出矢量SVG / PDF");
            xt.drawImage(F, 0, 0, W.width, W.height);
            const st = await new Promise((J, y) =>
              W.toBlob(
                (q) => (q ? J(q) : y(Error("PNG生成失败，请改用SVG / PDF"))),
                "image/png",
              ),
            );
            Qc(D === "scale" ? await iv(st, x) : st, L + ".png");
          } finally {
            URL.revokeObjectURL(Y);
          }
        } catch (Y) {
          $(Y.message);
        }
    };
  const exportOptions = (includeFileActions = false) =>
    i.jsxs("details", {
      className: "file-export-options",
      children: [
        i.jsx("summary", { children: "导出" }),
        includeFileActions &&
          i.jsx("div", {
            className: "file-export-actions",
            children: fileActions.map(([label, action]) =>
              i.jsx(
                "button",
                {
                  onClick: action,
                  children: label,
                },
                label,
              ),
            ),
          }),
        i.jsxs("div", {
          className: "sheet-print-settings",
          children: [
            i.jsxs("label", {
              children: [
                "出图方式",
                i.jsxs("select", {
                  "aria-label": "出图方式",
                  value: D,
                  onChange: (Y) => R(Y.target.value),
                  children: [
                    i.jsx("option", {
                      value: "fit",
                      children: "概览（自动缩放）",
                    }),
                    i.jsx("option", {
                      value: "scale",
                      children: "按比例出图",
                    }),
                  ],
                }),
              ],
            }),
            i.jsxs("label", {
              children: [
                "图幅",
                i.jsx("select", {
                  "aria-label": "打印图幅",
                  value: H.paper,
                  onChange: (Y) => Z({ ...H, paper: Y.target.value }),
                  children: ["auto", "A3", "A2", "A1", "A0"].map((Y) =>
                    i.jsx(
                      "option",
                      {
                        value: Y,
                        children: Y === "auto" ? "自动选图幅" : Y,
                      },
                      Y,
                    ),
                  ),
                }),
              ],
            }),
            i.jsxs("label", {
              children: [
                "方向",
                i.jsxs("select", {
                  "aria-label": "打印方向",
                  value: H.orientation,
                  onChange: (Y) => Z({ ...H, orientation: Y.target.value }),
                  children: [
                    i.jsx("option", {
                      value: "auto",
                      children: "自动",
                    }),
                    i.jsx("option", {
                      value: "landscape",
                      children: "横向",
                    }),
                    i.jsx("option", {
                      value: "portrait",
                      children: "竖向",
                    }),
                  ],
                }),
              ],
            }),
            i.jsxs("label", {
              children: [
                "比例 1:",
                i.jsx("input", {
                  "aria-label": "打印比例分母",
                  type: "number",
                  min: "1",
                  max: "10000",
                  step: "1",
                  value: H.scale,
                  onChange: (Y) => Z({ ...H, scale: Number(Y.target.value) }),
                }),
              ],
            }),
            i.jsxs("label", {
              children: [
                "PNG精度",
                i.jsxs("select", {
                  "aria-label": "PNG精度",
                  value: x,
                  onChange: (Y) => E(Number(Y.target.value)),
                  children: [
                    i.jsx("option", {
                      value: "150",
                      children: "150 dpi",
                    }),
                    i.jsx("option", {
                      value: "300",
                      children: "300 dpi",
                    }),
                  ],
                }),
              ],
            }),
            i.jsx("span", {
              className: C.fits ? "" : "plot-error",
              children: d
                ? C.fits
                  ? `${C.paper}${C.orientation === "portrait" ? "竖向" : "横向"} · ${C.width} × ${C.height} mm · 1:${C.scale}`
                  : C.error
                : "统计正在更新，完成后可导出",
            }),
          ],
        }),
        i.jsxs("div", {
          className: "file-export-actions",
          children: [
            U &&
              i.jsx("button", {
                title:
                  "固定试排D r6；已由本机AutoCAD重开校核。编辑后需重新导出。",
                onClick: U,
                children: "下载试排D r6 CAD校核稿",
              }),
            i.jsx("button", {
              disabled: !B,
              onClick: () =>
                Qc(new Blob([P], { type: "image/svg+xml" }), L + ".svg"),
              children: "导出矢量 SVG",
            }),
            i.jsx("button", {
              disabled: !B,
              onClick: () => {
                K();
              },
              children: "导出图纸 PNG",
            }),
            i.jsx("button", {
              disabled: !d || !C.fits,
              title: "按指定纸张和比例打印，打印对话框选择实际大小 / 100%",
              onClick: () => {
                w();
              },
              children: "打印 / PDF",
            }),
          ],
        }),
        et && i.jsx("p", { role: "alert", children: et }),
        D === "scale" &&
          i.jsx("p", {
            className: "sheet-print-note",
            children:
              "打印选择“实际大小 / 100%”，关闭浏览器页眉页脚；PNG按所选精度输出；精确比例优先使用PDF / SVG。图幅不足时不缩小模型比例。",
          }),
      ],
    });
  return i.jsxs(i.Fragment, {
    children: [
      filePanel &&
        b0.createPortal(
          i.jsxs("div", {
            className: "file-sheet-options",
            children: [
              i.jsxs("button", {
                className: "file-preview",
                onClick: showPreview,
                children: [
                  i.jsx("b", { children: "成果图预览" }),
                  i.jsx("small", {
                    children: "白底平面 · 编号 · 柱网 · 尺寸 · 指标表",
                  }),
                ],
              }),
              exportOptions(true),
            ],
          }),
          filePanel,
        ),
      visible &&
        b0.createPortal(
          i.jsxs("dialog", {
            ref: previewDialog,
            className: "sheet-preview-dialog",
            "aria-labelledby": "sheet-preview-title",
            onCancel: (event) => {
              event.preventDefault();
              closePreview();
            },
            onClose: closePreview,
            onKeyDown: (event) => {
              event.stopPropagation();
              if (event.key !== "Tab") return;
              const controls = [
                ...event.currentTarget.querySelectorAll(
                  'button:not([disabled]), input:not([disabled]), select:not([disabled]), summary, [tabindex]:not([tabindex="-1"])',
                ),
              ].filter((element) => element.getClientRects().length > 0);
              const first = controls[0],
                last = controls.at(-1);
              if (
                event.shiftKey &&
                (document.activeElement === first ||
                  !controls.includes(document.activeElement))
              ) {
                event.preventDefault();
                last?.focus();
              } else if (
                !event.shiftKey &&
                (document.activeElement === last ||
                  !controls.includes(document.activeElement))
              ) {
                event.preventDefault();
                first?.focus();
              }
            },
            onClick: (event) => {
              if (event.target !== event.currentTarget) return;
              const bounds = event.currentTarget.getBoundingClientRect();
              if (
                event.clientX < bounds.left ||
                event.clientX > bounds.right ||
                event.clientY < bounds.top ||
                event.clientY > bounds.bottom
              )
                closePreview();
            },
            children: [
              i.jsxs("header", {
                className: "sheet-preview-header",
                children: [
                  i.jsxs("div", {
                    children: [
                      i.jsx("h2", {
                        id: "sheet-preview-title",
                        children: "成果图预览",
                      }),
                      i.jsx("p", {
                        children:
                          s.name + " · 白底平面 · 编号 · 柱网 · 尺寸 · 指标表",
                      }),
                    ],
                  }),
                  i.jsx("button", {
                    className: "sheet-preview-close",
                    "aria-label": "关闭成果图预览",
                    onClick: closePreview,
                    children: "×",
                  }),
                ],
              }),
              i.jsxs("div", {
                className: "sheet-preview-options",
                children: [
                  exportOptions(),
                  i.jsxs("div", {
                    className: "preview-font-options",
                    children: [
                      i.jsxs("label", {
                        children: [
                          "字体",
                          i.jsx("select", {
                            "aria-label": "成果图字体",
                            value: s.parameters.drawingFontFamily ?? "",
                            onChange: (event) =>
                              onTextStyleChange({
                                drawingFontFamily: event.target.value,
                              }),
                            children: [
                              ["", "沿用原图"],
                              ["Microsoft YaHei", "微软雅黑"],
                              ["SimSun", "宋体"],
                              ["SimHei", "黑体"],
                              ["FangSong", "仿宋"],
                              ["Arial", "Arial"],
                            ].map(([value, label]) =>
                              i.jsx(
                                "option",
                                { value, children: label },
                                value,
                              ),
                            ),
                          }),
                        ],
                      }),
                      i.jsxs("label", {
                        children: [
                          "字号",
                          i.jsx("input", {
                            "aria-label": "成果图字号",
                            type: "number",
                            min: 6,
                            max: 36,
                            step: 1,
                            title: "正文基准字号，标题按相同比例调整",
                            value: fontSizeDraft,
                            onChange: (event) =>
                              setFontSizeDraft(event.target.value),
                            onBlur: () => {
                              const value = Number(fontSizeDraft);
                              if (value >= 6 && value <= 36)
                                onTextStyleChange({ drawingFontSize: value });
                              else
                                setFontSizeDraft(
                                  String(s.parameters.drawingFontSize ?? 13),
                                );
                            },
                            onKeyDown: (event) => {
                              if (event.key === "Enter") {
                                event.preventDefault();
                                event.currentTarget.blur();
                              }
                            },
                          }),
                        ],
                      }),
                      i.jsxs("label", {
                        children: [
                          "粗细",
                          i.jsx("select", {
                            "aria-label": "成果图字体粗细",
                            value: s.parameters.drawingFontWeight ?? "",
                            onChange: (event) =>
                              onTextStyleChange({
                                drawingFontWeight: event.target.value,
                              }),
                            children: [
                              ["", "沿用原图"],
                              ["400", "常规"],
                              ["500", "中等"],
                              ["700", "加粗"],
                            ].map(([value, label]) =>
                              i.jsx(
                                "option",
                                { value, children: label },
                                value,
                              ),
                            ),
                          }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
              d
                ? i.jsx(DrawingPreview, { React: Q, markup: P })
                : i.jsx("p", {
                    role: "status",
                    className: "sheet-preview-loading",
                    children: "正在更新成果图与统计…",
                  }),
            ],
          }),
          document.body,
        ),
      I &&
        b0.createPortal(
          i.jsxs("div", {
            className: "garage-print-surface",
            "data-print-snapshot": "true",
            children: [
              i.jsx("style", {
                children: `@media print{@page{size:${I.layout.width}mm ${I.layout.height}mm;margin:0}html,body{margin:0!important;padding:0!important;width:auto!important;height:auto!important;background:white!important}body>#root{display:none!important}.garage-print-surface{display:block!important;margin:0!important;padding:0!important;line-height:0!important;width:${I.layout.width}mm!important;height:${I.layout.height}mm!important;break-inside:avoid}.garage-print-surface svg{display:block!important;width:${I.layout.width}mm!important;height:${I.layout.height}mm!important}}`,
              }),
              i.jsx("div", { dangerouslySetInnerHTML: { __html: cv(I.svg) } }),
            ],
          }),
          document.body,
        ),
    ],
  });
}
function fv({ metrics: s }) {
  return s
    ? i.jsxs("section", {
        className: "original-indicators",
        "aria-label": "车位指标",
        children: [
          i.jsx("h4", { children: "车位指标" }),
          i.jsxs("p", {
            children: [
              s.hasBoundary
                ? "按当前地库边界统计。"
                : "未指定地库边界，当前仅预览实例数量。",
              (s.outOfScopeParking?.length ?? 0) > 0 &&
                `${s.outOfScopeParking.length} 个停车实例的定位点在统计范围外，未计入；图形保留。`,
            ],
          }),
          i.jsxs("div", {
            className: "required-status " + (s.requirementStatus ?? "unset"),
            children: [
              i.jsx("b", { children: av(s) }),
              s.required > 0 &&
                i.jsxs("small", {
                  children: [
                    "N ",
                    Ye(s.weightedCount),
                    " / 应配 ",
                    Ye(s.required, 0),
                    " · 原预留上限 ",
                    Ye(s.requiredUpper),
                  ],
                }),
            ],
          }),
          i.jsxs("table", {
            children: [
              i.jsx("thead", {
                children: i.jsxs("tr", {
                  children: [
                    i.jsx("th", { children: "代号 / 项目" }),
                    i.jsx("th", { children: "数值" }),
                  ],
                }),
              }),
              i.jsx("tbody", {
                children: (s.indicators ?? []).map((d) =>
                  i.jsxs(
                    "tr",
                    {
                      "data-indicator-code": d.code,
                      title: d.formula,
                      children: [
                        i.jsxs("td", {
                          children: [
                            i.jsx("b", { children: d.code }),
                            " ",
                            d.name,
                          ],
                        }),
                        i.jsxs("td", {
                          children: [
                            Ye(d.value, d.decimals),
                            d.unit &&
                              i.jsxs("small", {
                                className: "indicator-unit",
                                children: [" ", d.unit],
                              }),
                          ],
                        }),
                      ],
                    },
                    d.code,
                  ),
                ),
              }),
            ],
          }),
          i.jsx("h4", { children: "各类型停车单项统计" }),
          i.jsxs("table", {
            className: "parking-breakdown",
            children: [
              i.jsx("thead", {
                children: i.jsxs("tr", {
                  children: [
                    i.jsx("th", { children: "类型" }),
                    i.jsx("th", { children: "个/组" }),
                    i.jsx("th", { children: "折算" }),
                    i.jsx("th", { children: "数量/N" }),
                  ],
                }),
              }),
              i.jsx("tbody", {
                children: (s.breakdown ?? []).map((d) =>
                  i.jsxs(
                    "tr",
                    {
                      "data-parking-type": d.key,
                      children: [
                        i.jsxs("td", {
                          children: [
                            d.name,
                            d.key === "mechanical" &&
                              i.jsxs("small", {
                                children: ["容量 ", d.capacity, " 辆"],
                              }),
                          ],
                        }),
                        i.jsx("td", { children: d.instances }),
                        i.jsx("td", { children: Ye(d.weighted) }),
                        i.jsxs("td", { children: [Ye(d.share), "%"] }),
                      ],
                    },
                    d.key,
                  ),
                ),
              }),
            ],
          }),
          i.jsx("p", {
            children:
              "占比沿用原公式：该类数量/N，机械数量使用容量。回车不计入有效 N；微型、子母按设定系数折算。",
          }),
        ],
      })
    : null;
}
function S0(s) {
  if (!s) return "";
  const {
      drawingScale: d,
      numberCircles: m,
      numberRadius: o,
      numberTextSize: b,
      drawingTitle: N,
      note: U,
      ...D
    } = s.parameters,
    R =
      Number.isFinite(d) &&
      d >= 1 &&
      d <= 5e3 &&
      Number.isFinite(o) &&
      o >= 0 &&
      o <= 5e3 &&
      Number.isFinite(b) &&
      b >= 0.1 &&
      b <= 20;
  return JSON.stringify({
    schemeId: s.id,
    parameters: R ? D : s.parameters,
    shapes: s.shapes,
    sources: s.sources,
    roadSnapshot: s.roadSnapshot,
  });
}
const j0 = (s) => new Promise((d) => setTimeout(d, s)),
  he = (s, d = 0) =>
    s == null ? "—" : s.toLocaleString("zh-CN", { maximumFractionDigits: d });
function RecycleBin({ scope, onClose, onRestore }) {
  const [entries, setEntries] = Q.useState(null);
  const [error, setError] = Q.useState("");
  const [busy, setBusy] = Q.useState(false);
  const closeRef = Q.useRef(null);
  const project = scope.type === "project";
  const url = project
    ? "/trash/projects"
    : `/projects/${scope.projectId}/trash`;
  Q.useEffect(() => {
    let active = true;
    closeRef.current?.focus();
    Wt(url)
      .then((items) => active && setEntries(items))
      .catch((err) => active && setError(err.message));
    return () => {
      active = false;
    };
  }, [url]);
  return i.jsx("div", {
    className: "modal-backdrop",
    onKeyDown: (event) => {
      if (event.key === "Escape" && !busy) onClose();
      if (event.key === "Tab") {
        const buttons = [
          ...event.currentTarget.querySelectorAll("button:not(:disabled)"),
        ];
        if (!buttons.length) {
          event.preventDefault();
          return;
        }
        if (
          document.activeElement ===
          (event.shiftKey ? buttons[0] : buttons.at(-1))
        ) {
          event.preventDefault();
          (event.shiftKey ? buttons.at(-1) : buttons[0]).focus();
        }
      }
    },
    children: i.jsxs("div", {
      className: "modal large recycle-bin",
      role: "dialog",
      "aria-modal": "true",
      "aria-labelledby": "recycle-title",
      "aria-busy": busy,
      children: [
        i.jsx("h2", {
          id: "recycle-title",
          children: project ? "项目回收站" : "方案回收站 · " + scope.name,
        }),
        i.jsx("p", {
          children: project
            ? "恢复项目时，会同时恢复项目中的方案，以及该项目原有的方案回收站。"
            : "这里只显示当前项目删除的方案，恢复后仍归属当前项目。",
        }),
        error && i.jsx("p", { role: "alert", children: error }),
        !entries && !error && i.jsx("p", { children: "正在读取回收站…" }),
        entries?.length === 0 && i.jsx("p", { children: "回收站为空" }),
        entries?.length > 0 &&
          i.jsx("div", {
            className: "recycle-list",
            children: entries.map((entry) =>
              i.jsxs(
                "div",
                {
                  className: "recycle-row",
                  children: [
                    i.jsxs("div", {
                      children: [
                        i.jsx("b", { children: entry.name }),
                        i.jsx("small", {
                          children:
                            "删除于 " +
                            new Date(entry.deletedAt).toLocaleString("zh-CN"),
                        }),
                        project &&
                          i.jsx("small", {
                            children: `${entry.schemeCount} 个方案 · 方案回收站 ${entry.trashCount} 项`,
                          }),
                      ],
                    }),
                    i.jsx("button", {
                      disabled: busy,
                      "aria-label": "恢复「" + entry.name + "」",
                      onClick: async () => {
                        if (busy) return;
                        setBusy(true);
                        setError("");
                        try {
                          await onRestore(url + "/" + entry.id + "/restore");
                          setEntries(await Wt(url));
                        } catch (err) {
                          setError(err.message);
                        } finally {
                          setBusy(false);
                        }
                      },
                      children: "恢复",
                    }),
                  ],
                },
                entry.id,
              ),
            ),
          }),
        i.jsx("button", {
          ref: closeRef,
          className: "quiet wide",
          disabled: busy,
          onClick: onClose,
          children: "关闭回收站",
        }),
      ],
    }),
  });
}
function DeleteConfirmation({ target, busy, last, dirty, onClose, onConfirm }) {
  const cancelRef = Q.useRef(null);
  Q.useEffect(() => {
    const previous = document.activeElement;
    cancelRef.current?.focus();
    return () => previous?.isConnected && previous.focus();
  }, []);
  const project = target.type === "project";
  return i.jsx("div", {
    className: "modal-backdrop",
    onKeyDown: (event) => {
      if (event.key === "Escape" && !busy) onClose();
      if (event.key === "Tab") {
        const buttons = [
          ...event.currentTarget.querySelectorAll("button:not(:disabled)"),
        ];
        if (!buttons.length) {
          event.preventDefault();
          return;
        }
        const next = event.shiftKey ? buttons.at(-1) : buttons[0];
        if (
          document.activeElement ===
          (event.shiftKey ? buttons[0] : buttons.at(-1))
        ) {
          event.preventDefault();
          next.focus();
        }
      }
    },
    children: i.jsxs("div", {
      className: "modal",
      role: "alertdialog",
      "aria-modal": "true",
      "aria-labelledby": "delete-title",
      "aria-describedby": "delete-description",
      "aria-busy": busy,
      children: [
        i.jsx("h2", {
          id: "delete-title",
          children: project ? "确认删除项目？" : "确认删除方案？",
        }),
        i.jsxs("p", {
          id: "delete-description",
          children: [
            `将${project ? "项目" : "方案"}「${target.name}」移入${project ? "项目" : "当前项目的方案"}回收站。${project ? "其中的全部方案和方案回收站将一并保留。" : "之后可以恢复。"}`,
            dirty ? "未保存的修改也会丢弃。" : "",
            last
              ? project
                ? "删除后会自动新建一个空白项目。"
                : "删除后会自动新建一个空白方案。"
              : "",
          ],
        }),
        i.jsx("button", {
          ref: cancelRef,
          className: "quiet wide",
          disabled: busy,
          onClick: onClose,
          children: "取消",
        }),
        i.jsx("button", {
          className: "primary wide",
          disabled: busy,
          onClick: onConfirm,
          children: busy ? "正在删除…" : "确认删除",
        }),
      ],
    }),
  });
}
function SchemeTabMenu({ menu, onClose, onAction }) {
  const ref = Q.useRef(null);
  Q.useEffect(() => {
    ref.current?.querySelector("button")?.focus();
    const dismiss = (event) => {
      if (!ref.current?.contains(event.target)) onClose();
    };
    const escape = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener("pointerdown", dismiss);
    window.addEventListener("keydown", escape);
    window.addEventListener("resize", onClose);
    window.addEventListener("blur", onClose);
    return () => {
      window.removeEventListener("pointerdown", dismiss);
      window.removeEventListener("keydown", escape);
      window.removeEventListener("resize", onClose);
      window.removeEventListener("blur", onClose);
    };
  }, [menu, onClose]);
  return i.jsx("div", {
    ref,
    className: "scheme-tab-menu",
    role: "menu",
    "aria-label": "方案操作",
    style: { left: menu.x, top: menu.y },
    onContextMenu: (event) => event.preventDefault(),
    onKeyDown: (event) => {
      if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      const buttons = [...ref.current.querySelectorAll("button")];
      const index = buttons.indexOf(document.activeElement);
      const next =
        event.key === "Home"
          ? 0
          : event.key === "End"
            ? buttons.length - 1
            : (index + (event.key === "ArrowDown" ? 1 : -1) + buttons.length) %
              buttons.length;
      buttons[next].focus();
    },
    children: [
      ["rename", "重命名"],
      ["copy", "复制方案"],
      ["compare", "对比"],
      ["delete", "删除方案"],
    ].map(([action, label]) =>
      i.jsx(
        "button",
        { role: "menuitem", onClick: () => onAction(action), children: label },
        action,
      ),
    ),
  });
}
function ov() {
  const [s, d] = Q.useState("dimensions"),
    [m, o] = Q.useState(!1),
    [b, N] = Q.useState(null),
    [U, D] = Q.useState(null),
    [R, H] = Q.useState("design"),
    [previewOpen, setPreviewOpen] = Q.useState(
      new URLSearchParams(location.search).get("view") === "sheet",
    ),
    [A, x] = Q.useState(null),
    [filePanel, setFilePanel] = Q.useState(null),
    [drawingPanel, setDrawingPanel] = Q.useState(null),
    [openedSchemes, setOpenedSchemes] = Q.useState({
      projectId: null,
      ids: [],
    }),
    schemeTabsRef = Q.useRef(null),
    [schemeMenu, setSchemeMenu] = Q.useState(null),
    [deleteTarget, setDeleteTarget] = Q.useState(null),
    [recycleScope, setRecycleScope] = Q.useState(null),
    [deleting, setDeleting] = Q.useState(false),
    closeSchemeMenu = Q.useCallback(() => setSchemeMenu(null), []),
    [E, et] = Q.useState(!1),
    [$, I] = Q.useState("");
  Q.useEffect(() => {
    Wt("/references/template")
      .then((r) => {
        if (r.units !== "mm" || !r.items?.length || !r.families?.length)
          throw Error("模板资源不完整");
        D(r);
      })
      .catch((r) => I(r.message));
  }, []);
  const [tt, C] = Q.useState([]),
    [P, ct] = Q.useState(null),
    [z, ut] = Q.useState(null),
    [Z, w] = Q.useState(!1),
    [L, B] = Q.useState(null),
    [K, Y] = Q.useState([]),
    [F, W] = Q.useState(null),
    [xt, st] = Q.useState(null),
    J = Q.useMemo(() => S0(z), [z]),
    y = L?.key === J ? L.value : null,
    q = (r, p) => B(r && p ? { key: S0(p), value: r } : null),
    [ot, nt] = Q.useState([]),
    Ut = Q.useMemo(() => [...K, ...ot], [K, ot]);
  Q.useEffect(() => {
    nt([]);
  }, [z]);
  const [at, gt] = Q.useState([]),
    [showIssueMarkers, setShowIssueMarkers] = Q.useState(true),
    [g, G] = Q.useState("select"),
    [ft, ht] = Q.useState(!1),
    [Mt, Ht] = Q.useState(!0),
    [Rt, dt] = Q.useState(new Set()),
    [Ha, Ae] = Q.useState("object"),
    [inspectorOpen, setInspectorOpen] = Q.useState(false),
    [objectMenu, setObjectMenu] = Q.useState(null),
    [routeGroupDialog, setRouteGroupDialog] = Q.useState(null),
    [ne, qt] = Q.useState(null),
    [Bt, ge] = Q.useState(""),
    [qa, Xt] = Q.useState("正在连接内部服务…"),
    [kl, we] = Q.useState(""),
    [ee, xl] = Q.useState(!1),
    [Sl, jl] = Q.useState(!1),
    [iu, Tl] = Q.useState({ x: 0, y: 0 }),
    [ru, ou] = Q.useState([]),
    [pendingDwgSource, setPendingDwgSource] = Q.useState(null),
    [ua, hi] = Q.useState({}),
    [arrayTypeId, setArrayTypeId] = Q.useState(""),
    ol = Q.useRef([]),
    Nl = Q.useRef([]),
    xe = Q.useRef(null),
    Bl = Q.useRef(null),
    yi = Q.useRef(null),
    Ya = Q.useRef(""),
    Se = Q.useRef(z);
  Se.current = z;
  const closeObjectMenu = Q.useCallback(() => setObjectMenu(null), []);
  Q.useEffect(closeObjectMenu, [z?.id, previewOpen, closeObjectMenu]);
  Q.useEffect(() => setRouteGroupDialog(null), [z?.id]);
  Q.useEffect(() => {
    if (!P || !z) return;
    setOpenedSchemes((previous) => {
      const ids =
        previous.projectId === P.id
          ? previous.ids
          : P.schemes.map((scheme) => scheme.id);
      if (previous.projectId === P.id && ids.includes(z.id)) return previous;
      return {
        projectId: P.id,
        ids: ids.includes(z.id) ? ids : [...ids, z.id],
      };
    });
  }, [P?.id, z?.id]);
  Q.useEffect(() => {
    schemeTabsRef.current
      ?.querySelector(".view-tab.active")
      ?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [openedSchemes, R, z?.id]);
  Q.useEffect(closeSchemeMenu, [P?.id, closeSchemeMenu]);
  const du = Q.useRef(!1),
    Gl = () => `/projects/${P.id}/schemes/${Se.current.id}`,
    Ct = async (r) => {
      we("");
      try {
        await r();
      } catch (p) {
        we(p.message);
      } finally {
        jl(!1);
      }
    },
    Oe = (r) => {
      (ut(r),
        B(null),
        xl(!1),
        gt([]),
        dt(new Set()),
        (ol.current = []),
        (Nl.current = []),
        Y([]),
        w(!1),
        W(null));
    };
  Q.useEffect(() => {
    if (!P || !z || ee) return;
    let r = !0;
    return (
      Wt(`/projects/${P.id}/schemes/${z.id}/metrics`)
        .then((p) => {
          r && (Y(p.issues), w(!0));
        })
        .catch(() => {}),
      () => {
        r = !1;
      }
    );
  }, [P?.id, z?.id, z?.revision, ee]);
  const jobPanel = useDraggablePanel(Q, F?.id);
  const Ft = (r) => {
      Se.current &&
        JSON.stringify(Se.current) !== JSON.stringify(r) &&
        (ol.current.push(bl(Se.current)),
        ol.current.length > 60 && ol.current.shift(),
        (Nl.current = []),
        ut(r),
        xl(!0),
        Y([]),
        w(!1));
    },
    Pe = (r) => {
      Se.current && Ft({ ...Se.current, shapes: r });
    },
    tl = async () => {
      if (!Se.current || !P) return null;
      if (du.current) throw new Error("正在保存，请稍候");
      du.current = !0;
      const r = bl(Se.current);
      try {
        const p = await Wt(Gl(), "PUT", r);
        const unchangedSinceSave =
          JSON.stringify(Se.current) === JSON.stringify(r);
        return (
          ut((V) =>
            V && JSON.stringify(V) === JSON.stringify(r)
              ? p
              : { ...V, revision: p.revision },
          ),
          xl((V) => (unchangedSinceSave ? !1 : V)),
          Xt("已保存到内部服务器 · r" + p.revision),
          ct(
            (V) =>
              V && {
                ...V,
                schemes: V.schemes.map((mt) => (mt.id === p.id ? p : mt)),
              },
          ),
          p
        );
      } finally {
        du.current = !1;
      }
    };
  (Q.useEffect(() => {
    Ct(async () => {
      const r = await Wt("/health");
      (st(r.dwg), o(r.references.ningboAvailable));
      let p = await Wt("/projects");
      p.length || (p = [await Wt("/projects", "POST", { name: "新地库项目" })]);
      const V = p.findIndex((jt) => jt.name.includes("宁波江北"));
      V > 0 && (p = [p[V], ...p.filter((jt, Jt) => Jt !== V)]);
      const mt = new URLSearchParams(location.search),
        St = p.find((jt) => jt.id === mt.get("project")) ?? p[0];
      (C(p),
        ct(St),
        Oe(
          St.schemes.find((jt) => jt.id === mt.get("scheme")) ?? St.schemes[0],
        ),
        Xt("内部工作区已就绪 · 图纸与计算保存在本机"));
    });
  }, []),
    Q.useEffect(() => {
      if (!z) return;
      let r = !0;
      const p = setTimeout(() => {
        Wt("/analyze", "POST", z)
          .then((V) => {
            r && q(V, z);
          })
          .catch((V) => {
            r && we(V.message);
          });
      }, 350);
      return () => {
        ((r = !1), clearTimeout(p));
      };
    }, [J]),
    Q.useEffect(() => {
      const r = (p) => {
        ee && (p.preventDefault(), (p.returnValue = ""));
      };
      return (
        window.addEventListener("beforeunload", r),
        () => window.removeEventListener("beforeunload", r)
      );
    }, [ee]));
  const mn = (r = !1) => {
      const p = r ? Nl : ol,
        V = r ? ol : Nl,
        mt = p.current.pop();
      mt &&
        Se.current &&
        (V.current.push(bl(Se.current)),
        (mt.revision = Se.current.revision),
        ut(mt),
        xl(!0),
        Y([]),
        w(!1));
    },
    ka = () => {
      z && (Pe(z.shapes.filter((r) => !at.includes(r.id) || r.locked)), gt([]));
    };
  Q.useEffect(() => {
    const r = (p) => {
      p.target.matches("input,textarea,select") ||
        ((p.ctrlKey || p.metaKey) &&
          p.key.toLowerCase() === "s" &&
          (p.preventDefault(), Ct(tl)),
        (p.ctrlKey || p.metaKey) &&
          p.key.toLowerCase() === "z" &&
          (p.preventDefault(), mn(p.shiftKey)),
        (p.ctrlKey || p.metaKey) &&
          p.key.toLowerCase() === "y" &&
          (p.preventDefault(), mn(!0)),
        p.key === "Delete" && ka(),
        p.key === "v" && G("select"),
        p.key === "h" && G("pan"),
        p.key === "Escape" && gt([]));
    };
    return (
      window.addEventListener("keydown", r),
      () => window.removeEventListener("keydown", r)
    );
  });
  const watchJob = (job) => {
    Ya.current = job.id;
    return pollJob({ id: job.id, initial: job, request: (url) => Wt(url, "GET", undefined, AbortSignal.timeout(15000)), onUpdate: W,
      isCurrent: () => Ya.current === job.id, wait: j0 });
  };
  const ce = (r, p = 0, V, mt, boundaryGroup, targetId, preserveRoads, perimeterRoadOffset) => {
      const groups = boundaryGroups(Se.current?.shapes ?? []);
      if (["routes", "local-routes"].includes(r) && preserveRoads == null) {
        setRouteGroupDialog({
          operation: r,
          value: p,
          location: V,
          regionPoints: mt,
          boundaryGroup,
          targetId,
        });
        return;
      }
      Ct(async () => {
        if ((jl(!0), !z || !P)) return;
        const St = await tl();
        if (!St) return;
        const jt = await Wt(Gl() + "/jobs", "POST", {
          operation: r,
          preserveRoads,
          perimeterRoadOffset,
          boundaryGroup:
            r === "routes" ? (boundaryGroup ?? groups[0]?.id) : undefined,
          revision: St.revision,
          targetId:
            targetId ??
            (["offset", "local-routes", "hole", "dimensions", "grid"].includes(
              r,
            ) ||
            (r === "layout" &&
              at.length === 1 &&
              z.shapes.find((Jt) => Jt.id === at[0])?.kind === "region")
              ? at[0]
              : null),
          value: p,
          location: V,
          selectionIds: at,
          regionPoints: mt,
        });
        W(jt); Ae("results");
        const completed = await watchJob(jt);
        if (completed?.status === "failed") we("");
        if (completed?.status === "completed") Xt("计算完成，请检查候选指标后应用");
      });
    },
    Ba = () => {
      Ct(async () => {
        if (!z || !P) return;
        jl(!0);
        const r = await tl();
        if (!r) return;
        const p = await Wt(Gl() + "/jobs", "POST", {
          operation: "document",
          revision: r.revision,
        });
        W(p); Xt("正在根据设计师车道生成排布、柱、编号、外墙与统计…");
        const V = await watchJob(p);
        if (!V) return;
          if (V.status === "completed") {
            if (JSON.stringify(Se.current) !== JSON.stringify(r)) {
              (Ae("results"),
                Xt("计算期间方案有新编辑，结果保留为候选，请重新生成"));
              return;
            }
            const mt = await Wt("/jobs/" + V.id + "/apply", "POST");
            (ol.current.push(bl(r)),
              (Nl.current = []),
              ut(mt),
              xl(!1),
              Y(V.issues),
              w(!0),
              q(V.metrics, mt),
              W({ ...V, status: "applied" }),
              ct(
                (St) =>
                  St && {
                    ...St,
                    schemes: St.schemes.map((jt) =>
                      jt.id === mt.id ? mt : jt,
                    ),
                  },
              ),
              setPreviewOpen(true),
              Xt(
                "成果图已生成 · " +
                  V.metrics?.physicalCount +
                  " 个 / 组车位 · " +
                  V.issues.length +
                  " 项待检查",
              ));
            return;
          }
          if (["failed", "cancelled"].includes(V.status)) {
            if (V.status === "failed") throw new Error(V.message);
            Xt(V.message);
            return;
          }
      });
    },
    Xl = () => {
      Ct(async () => {
        if (!z) return;
        const r = bl(z);
        (jl(!0), Xt("正在查询回车候选…"));
        const p = await Wt("/analyze/return", "POST", r);
        if (JSON.stringify(Se.current) !== JSON.stringify(r)) {
          Xt("查询期间方案有新编辑，请重新查询");
          return;
        }
        (nt(p.issues),
          Ae("results"),
          H("design"),
          Xt(
            "查询完成 · " +
              p.issues.length +
              " 处回车候选 · 图形与数量保持原方案",
          ));
      });
    },
    El = (r) => {
      if (r === "local-routes") {
        const regions = z.shapes.filter(
          (object) =>
            at.includes(object.id) && object.kind === "region" && object.closed,
        );
        if (regions.length === 1) {
          G("select");
          ce("local-routes", 0, undefined, undefined, undefined, regions[0].id);
        } else {
          H("design");
          G("local-route-select");
          Xt("请点击局部计算区；可通过区域属性将闭合范围设为局部计算区");
        }
        return;
      }
      if (r === "return-query") {
        Xl();
        return;
      }
      if (r === "layout") {
        Ba();
        return;
      }
      if (r === "dimensions" || r === "grid") {
        (d(r), N(null));
        const p = z?.shapes.find(
          (V) => at.includes(V.id) && V.closed && V.kind === "region",
        );
        (gt(p ? [p.id] : []),
          G(p ? "mark-location" : "mark-region"),
          H("design"),
          Xt(
            p
              ? "已选择局部柱区，请点取标注定位点"
              : "先圈选需要标注的柱区，Enter 完成；再点取定位点",
          ));
        return;
      }
      ce(r);
    },
    Ga = () => {
      Ct(async () => {
        if (!F) return;
        if (ee)
          throw new Error(
            "方案在计算后有新编辑，请保存并重新计算，避免覆盖修改",
          );
        const selectedAlternativeIds = F.alternatives?.length
          ? (F.selectedAlternativeIds ?? [F.alternatives[0].id])
          : undefined;
        const r = await Wt("/jobs/" + F.id + "/apply", "POST", {
          selectedAlternativeIds,
        });
        (ol.current.push(bl(z)),
          (Nl.current = []),
          ut(r),
          xl(!1),
          Y(selectedAlternativeIds ? [] : F.issues),
          w(!0),
          q(selectedAlternativeIds ? null : F.metrics, r),
          W({ ...F, status: "applied" }),
          Xt("计算结果已应用 · r" + r.revision));
        if (selectedAlternativeIds) {
          const summary = await Wt(`/projects/${P.id}/schemes/${r.id}/metrics`);
          Y(summary.issues);
          q(summary.metrics, r);
        }
      });
    },
    hu = async (r) => {
      if (r === z.id) {
        H("design");
        return;
      }
      ee && (await tl());
      const p = await Wt("/projects/" + P.id);
      (ct(p),
        Oe(p.schemes.find((V) => V.id === r)),
        H("design"),
        setTimeout(() => xe.current?.fit(), 20));
    },
    $c = (r) => {
      Ct(async () => {
        ee && (await tl());
        const p = await Wt("/projects/" + r);
        (ct(p), Oe(p.schemes[0]), setTimeout(() => xe.current?.fit(), 20));
      });
    },
    mu = () => {
      Ct(async () => {
        if (ne === "new-project") {
          ee && (await tl());
          const r = await Wt("/projects", "POST", { name: Bt });
          (C((p) => [r, ...p]), ct(r), Oe(r.schemes[0]));
        }
        if (ne === "new-scheme") {
          ee && (await tl());
          const r = await Wt(`/projects/${P.id}/schemes`, "POST", {
            name: Bt,
            copyId: z.id,
          });
          (ct((p) => ({ ...p, schemes: [...p.schemes, r] })),
            Oe(r),
            H("design"));
        }
        (ne === "rename" &&
          z &&
          Ft({
            ...z,
            name: uniqueName(
              Bt,
              P.schemes.filter((item) => item.id !== z.id),
            ),
          }),
          qt(null));
      });
    },
    inspectorSelectionIds = new Set(at),
    ia = z?.shapes.filter((r) => inspectorSelectionIds.has(r.id)) ?? [],
    vt = ia.length === 1 ? ia[0] : null,
    zl = (r, p = !1) => {
      z &&
        Pe(
          z.shapes.map((V) =>
            inspectorSelectionIds.has(V.id) && (p || !V.locked) ? r(bl(V)) : V,
          ),
        );
    },
    yu = (r) => {
      const p = ia.flatMap((jt) => jt.points);
      if (!p.length) return;
      const V = {
          x: p.reduce((jt, Jt) => jt + Jt.x, 0) / p.length,
          y: p.reduce((jt, Jt) => jt + Jt.y, 0) / p.length,
        },
        mt = (r * Math.PI) / 180,
        St = (jt) => ({
          x: V.x + (jt.x - V.x) * Math.cos(mt) - (jt.y - V.y) * Math.sin(mt),
          y: V.y + (jt.x - V.x) * Math.sin(mt) + (jt.y - V.y) * Math.cos(mt),
        });
      zl((jt) => ({
        ...jt,
        points: jt.points.map(St),
        holes: jt.holes.map((Jt) => Jt.map(St)),
        placementPoint: jt.placementPoint
          ? St(jt.placementPoint)
          : jt.placementPoint,
        arcCenter: jt.arcCenter ? St(jt.arcCenter) : jt.arcCenter,
        arcStart: jt.arcCenter ? (jt.arcStart ?? 0) + mt : jt.arcStart,
      }));
    },
    copySelection = () => {
      const r = ia.map((p) => ({
        ...bl(p),
        id: Gc(),
        locked: !1,
        generated: !1,
        points: p.points.map((V) => ({
          x: V.x + 1e3,
          y: V.y + 1e3,
        })),
        holes: p.holes.map((V) =>
          V.map((mt) => ({
            x: mt.x + 1e3,
            y: mt.y + 1e3,
          })),
        ),
        placementPoint: p.placementPoint
          ? {
              x: p.placementPoint.x + 1e3,
              y: p.placementPoint.y + 1e3,
            }
          : p.placementPoint,
        arcCenter: p.arcCenter
          ? {
              x: p.arcCenter.x + 1e3,
              y: p.arcCenter.y + 1e3,
            }
          : p.arcCenter,
      }));
      (Pe([...z.shapes, ...r]), gt(r.map((p) => p.id)));
    },
    gu = () => {
      z &&
        (Pe(
          z.shapes.filter(
            (r) => r.kind !== "parking" || !r.generated || r.locked,
          ),
        ),
        Xt("已清除自动生成的未锁定车位"));
    },
    vu = (r, p) => {
      Ct(async () => {
        if (!z || !U) throw new Error("模板尚未载入");
        const V = buildParkingArray(r, p, z.parameters, arrayParkingType).map(
          (item) =>
            qr("parking", item.points, {
              ...item,
              capacity: kr(arrayParkingType),
            }),
        );
        if (!V.length) throw new Error("所选线段不足以放置一个车位及柱间隙");
        (Pe([...z.shapes, ...V]),
          qt(null),
          Xt("已按原两点阵列布置 " + V.length + " 个 / 组 · 请检查碰撞"));
      });
    },
    yn = () => we("弧线阵列暂未实现排布。"),
    cancelCadImport = () => {
      setPendingDwgSource(null);
      ou([]);
      hi({});
      qt(null);
    },
    pu = (r) => {
      Ct(async () => {
        jl(!0);
        setPendingDwgSource(null);
        const p = new FormData();
        p.append("file", r);
        const V = await Wt("/sources", "POST", p);
        Xt("正在读取 CAD：" + V.name);
        const mt = await Wt("/sources/" + V.id + "/read", "POST", { inputUnits: "mm" });
        setPendingDwgSource({ source: mt.source ?? V, schemeId: z?.id, inputUnits: "mm" });
        (ou(mt.shapes),
          hi(
            Object.fromEntries(
              [...new Set(mt.shapes.map((St) => St.layer))].map((St) => [
                St,
                "cad",
              ]),
            ),
          ),
          mt.warnings?.length && we(mt.warnings.join("；")),
          qt("mapping"));
      });
    },
    gi = (r) => {
      Ct(async () => {
        const p = JSON.parse(await r.text());
        if (!Array.isArray(p.shapes) || !p.parameters)
          throw new Error("不是有效的地库方案文件");
        z &&
          ((p.id = z.id),
          (p.revision = z.revision),
          await Wt("/analyze", "POST", p),
          Ft(p),
          setTimeout(() => xe.current?.fit(), 20));
      });
    },
    vi = () => {
      Ct(async () => {
        (jl(!0), ee && (await tl()));
        const r = tt.find((p) => p.name === "宁波江北 · DWG 实测");
        if (r) {
          const p = await Wt("/projects/" + r.id);
          (ct(p), Oe(p.schemes[0]));
        } else {
          const p = await Wt("/references/ningbo/import", "POST", {
            millimetersPerUnit: 1e3,
            confirmed: !0,
          });
          (C((V) => [p, ...V]), ct(p), Oe(p.schemes[0]));
        }
        (H("design"),
          Xt(
            "宁波江北原始 DWG · 1 绘图单位=1米（已确认） · 请指定地库范围与塔楼用途",
          ),
          setTimeout(() => xe.current?.fit(), 50));
      });
    },
    me = (r) => {
      if (!z || !A) return;
      const p = qr(A.kind, Yr(A, r), {
        placementPoint: r,
        symbolId: A.id,
        parkingType: A.parkingType,
        layer: A.type || Ua[A.kind] || A.kind,
        label: "",
        capacity: kr(A),
      });
      Pe([...z.shapes, p]);
    },
    je = (r) => {
      if (!z) return;
      const p = z.shapes.map((V) => (at.includes(V.id) ? Vg(V, r, Ll) : V));
      p.every((V, mt) => V === z.shapes[mt]) ||
        (Pe(p), Xt("已按类型替换 · " + r.type + " · 请重新检查碰撞"));
    },
    ca = (r) => {
      Ct(async () => {
        z && je(Lg(r, Ll, z.parameters));
      });
    },
    pi = (r) => {
      if (!z || !vt) return;
      const p = bl(vt.points),
        V = Math.hypot(p[0].x - p.at(-1).x, p[0].y - p.at(-1).y);
      const isLine = lineKinds.includes(r);
      if (!isLine && !vt.closed) {
        if (p.length < 4 || V > 1) {
          we(
            "所选 CAD 图元不是闭合区域，请选择闭合多段线（端点允许 1mm 闭合误差）",
          );
          return;
        }
        p.pop();
      }
      isLine && vt.closed && p.push(bl(p[0]));
      const mt = {
          boundary: "地库_外墙范围",
          tower: "地库_塔楼结构轮廓",
          opening: "地库_住宅开间",
          core: "地库_核心筒",
          equipment: "地库_设备用房",
          obstacle: "地库_障碍物",
          road: "地库_主车道中心线",
        },
        St = {
          ...bl(vt),
          id: Gc(),
          kind: r,
          points: p,
          closed: !isLine,
          layer: Ua[r] ?? mt[r] ?? Qg[r]?.[0] ?? r,
          locked: !1,
          generated: !1,
          color: "",
          fill: "",
          label: "",
          symbolId: "",
          width:
            r === "road"
              ? z.parameters.roadWidth
              : r === "walkway"
                ? z.parameters.walkwayWidth
                : r === "roomwall"
                  ? z.parameters.wallThickness
                  : 0,
          role: "由 CAD 图元 " + vt.sourceHandle + " 指定",
        };
      (Pe([...z.shapes, St]),
        gt([St.id]),
        Xt("已从原 CAD 复制为设计条件；底图保持锁定"));
    },
    Wc = (r) => {
      (ce("adjust-start", 0, r), G("select"));
    },
    Ll = U ? ri(U) : [],
    arrayParkingTypes = Ll.filter(
      (type) =>
        type.kind === "parking" &&
        [type.width, type.height].every(
          (value) => Number.isFinite(value) && value > 0,
        ),
    ),
    arrayParkingType =
      arrayParkingTypes.find((type) => type.id === arrayTypeId) ??
      arrayParkingTypes.find(
        (type) =>
          type.parkingType === "standard" &&
          type.width === z?.parameters.bayWidth &&
          type.height === z?.parameters.bayLength,
      ) ??
      arrayParkingTypes[0],
    gn = (r) => {
      const p = Br(r, U);
      return p.fill === "none" ? p.stroke : p.fill;
    };
  if (z && P && !U)
    return i.jsxs("div", {
      className: "loading",
      children: [
        i.jsx("div", { className: "brandmark", children: "SP" }),
        i.jsxs("h2", {
          className: "load-title",
          children: [
            i.jsx("span", { children: "地库智排" }),
            i.jsx("span", { className: "load-en", children: "SmartParking" }),
          ],
        }),
        $
          ? i.jsxs(i.Fragment, {
              children: [
                i.jsxs("p", {
                  className: "error",
                  children: ["模板加载失败：", $],
                }),
                i.jsx("button", {
                  onClick: () => location.reload(),
                  children: "重新加载模板",
                }),
              ],
            })
          : i.jsxs(i.Fragment, {
              children: [
                i.jsx(Cr, { className: "spin" }),
                i.jsx("p", { children: "正在载入构件与样式…" }),
              ],
            }),
      ],
    });
  const Xa = z ? [...new Set(z.shapes.map((r) => r.layer))] : [],
    vn = [
      [
        "车位与车道",
        [
          ["bayWidth", "普通车位宽", "mm"],
          ["bayLength", "普通车位长", "mm"],
          ["roadWidth", "主车道宽", "mm"],
        ],
      ],
      [
        "微型与平行车位",
        [
          ["miniWidth", "微型车位宽", "mm"],
          ["miniLength", "微型车位长", "mm"],
          ["parallelWidth", "平行车位宽", "mm"],
          ["parallelLength", "平行车位长", "mm"],
        ],
      ],
      [
        "结构与净距",
        [
          ["columnSize", "柱宽", "mm"],
          ["baysPerColumn", "柱间车位数", "个"],
          ["columnSetback", "柱后退车头", "mm"],
          ["wallThickness", "外墙厚度", "mm"],
          ["clearance", "柱缓冲宽度", "mm"],
        ],
      ],
      [
        "指标与出图",
        [
          ["required", "应配车位数", "个"],
          ["lossPercent", "折损比例", "%"],
          ["miniWeight", "微型折算系数", ""],
          ["tandemWeight", "子母折算系数", ""],
          [
            "endLength",
            "尽端检查长度",
            "mm",
            "道路分段至少一端没有连接其他道路，且长度达到此设定值时，提示检查回车空间。",
          ],
          [
            "loopReturnLength",
            "环道检查长度",
            "mm",
            "道路分段两端都有连接，且长度超过此设定值时，在该段上提示检查回车位置。",
          ],
          ["chamferRadius", "出图倒角半径", "mm"],
          ["endCircleOffset", "尽端圆圈定位", "mm"],
          ["endCircleRadius", "尽端圆圈半径", "mm"],
        ],
      ],
    ];
  return !z || !P
    ? i.jsxs("div", {
        className: "loading",
        children: [
          i.jsx("div", { className: "brandmark", children: "SP" }),
          i.jsxs("h2", {
            className: "load-title",
            children: [
              i.jsx("span", { children: "地库智排" }),
              i.jsx("span", { className: "load-en", children: "SmartParking" }),
            ],
          }),
          kl
            ? i.jsxs(i.Fragment, {
                children: [
                  i.jsx("p", { className: "error", children: kl }),
                  i.jsx("button", {
                    onClick: () => {
                      const r = prompt("请输入内部访问密钥");
                      r &&
                        (sessionStorage.setItem("garage-key", r),
                        location.reload());
                    },
                    children: "输入访问密钥",
                  }),
                ],
              })
            : i.jsxs(i.Fragment, {
                children: [
                  i.jsx(Cr, { className: "spin" }),
                  i.jsx("p", { children: "正在准备内部工作区与演示方案" }),
                ],
              }),
        ],
      })
    : i.jsxs("div", {
        className: "app app-workbench",
        children: [
          routeGroupDialog &&
            i.jsx(RoutingOptionsDialog, {
              React: Q,
              groups: boundaryGroups(z.shapes),
              request: routeGroupDialog,
              roadCount: z.shapes.filter((shape) => shape.kind === "road").length,
              parameters: z.parameters,
              onClose: () => setRouteGroupDialog(null),
              onConfirm: ({ boundaryGroup: group, preserveRoads, perimeterRoadOffset }) => {
                const request = routeGroupDialog;
                setRouteGroupDialog(null);
                ce(
                  request.operation,
                  request.value,
                  request.location,
                  request.regionPoints,
                  group,
                  request.targetId,
                  preserveRoads,
                  perimeterRoadOffset,
                );
              },
            }),
          objectMenu &&
            ia.length > 0 &&
            i.jsx(CanvasContextMenu, {
              React: Q,
              menu: objectMenu,
              selected: ia,
              library: Ll,
              labels: Ua,
              groups: boundaryGroups(z.shapes),
              onBoundaryGroup: (group) =>
                zl(
                  (object) =>
                    object.kind === "boundary"
                      ? { ...object, boundaryGroup: group }
                      : object,
                  true,
                ),
              onClose: closeObjectMenu,
              onKind: (kind) =>
                Ct(() =>
                  zl((object) =>
                    changeGeometryType(object, kind, z.parameters, Ua, Qg),
                  ),
                ),
              onType: (type) => Ct(() => je(type)),
              onAction: (action) => {
                if (action === "join-area") Ct(() => {
                  const region = joinToArea(ia);
                  const ids = new Set(ia.map((object) => object.id));
                  Pe([...z.shapes.filter((object) => !ids.has(object.id)), region]);
                  gt([region.id]);
                  Xt("已合并为局部计算区，可在区域用途中修改用途");
                });
                if (action === "to-area") Ct(() => {
                  zl((object) => canConvertToArea(object) ? convertToArea(object) : object);
                  Xt("已封闭为局部计算区，可在区域用途中改为地库边界等用途");
                });
                if (action === "lock")
                  zl((object) => ({ ...object, locked: !object.locked }), true);
                if (action === "rotate") yu(90);
                if (action === "copy") copySelection();
                if (action === "delete") ka();
              },
            }),
          i.jsx(Pg, {
            filePanelRef: setFilePanel,
            drawingPanelRef: setDrawingPanel,
            previewOpen,
            save: () => {
              Ct(tl);
            },
            run: El,
            setTool: (r) => {
              (G(r), H("design"));
            },
            importDwg: () => Bl.current?.click(),
            importNingbo: m ? vi : void 0,
            dirty: ee,
            name: P.name + " / " + z.name,
            array: () => qt("array"),
            arc: yn,
            bar: i.jsxs("div", {
              className: "projectbar",
              children: [
                i.jsxs("div", {
                  className: "project-picker",
                  children: [
                    i.jsx(Dg, { size: 14 }),
                    i.jsx("select", {
                      "aria-label": "选择项目",
                      value: P.id,
                      onChange: (r) => $c(r.target.value),
                      children: tt.map((r) =>
                        i.jsx(
                          "option",
                          { value: r.id, children: r.name },
                          r.id,
                        ),
                      ),
                    }),
                    i.jsx("button", {
                      className: "icon-button",
                      title: "新建项目",
                      onClick: () => {
                        (ge(uniqueName("新地库项目", tt)), qt("new-project"));
                      },
                      children: i.jsx(Or, { size: 14 }),
                    }),
                    i.jsx("button", {
                      title: "删除项目",
                      "aria-label": "删除项目",
                      onClick: () =>
                        setDeleteTarget({
                          type: "project",
                          id: P.id,
                          name: P.name,
                        }),
                      children: "删除项目",
                    }),
                    i.jsx("button", {
                      className: "icon-button",
                      title: "项目回收站",
                      "aria-label": "项目回收站",
                      onClick: () => setRecycleScope({ type: "project" }),
                      children: i.jsx(kg, { size: 16 }),
                    }),
                  ],
                }),
              ],
            }),
          }),
          " ",
          i.jsxs("main", {
            children: [
              Xa.length > 0 &&
                i.jsxs("aside", {
                  className: "sidebar",
                  children: [
                    i.jsxs("div", {
                      className: "side-title",
                      children: [
                        i.jsxs("span", {
                          children: [
                            "图层",
                            i.jsx("small", { children: Xa.length }),
                          ],
                        }),
                        i.jsx(Dr, { size: 15 }),
                      ],
                    }),
                    i.jsx("div", {
                      className: "layer-list",
                      children: Xa.map((r) => {
                        const p = z.shapes.filter((V) => V.layer === r);
                        return i.jsxs(
                          "div",
                          {
                            className: "layer",
                            children: [
                              i.jsx("span", {
                                className: "layer-color",
                                style: { background: gn(p[0]) },
                              }),
                              i.jsxs("button", {
                                className: "layer-name",
                                onClick: () => gt(p.map((V) => V.id)),
                                children: [
                                  r,
                                  i.jsx("small", { children: p.length }),
                                ],
                              }),
                              i.jsx("button", {
                                className: "icon-button",
                                title: Rt.has(r) ? "显示图层" : "隐藏图层",
                                onClick: () =>
                                  dt((V) => {
                                    const mt = new Set(V);
                                    return (
                                      mt.has(r) ? mt.delete(r) : mt.add(r),
                                      mt
                                    );
                                  }),
                                children: Rt.has(r)
                                  ? i.jsx(Ag, { size: 13 })
                                  : i.jsx(wg, { size: 13 }),
                              }),
                            ],
                          },
                          r,
                        );
                      }),
                    }),
                  ],
                }),
              i.jsx("input", {
                ref: Bl,
                type: "file",
                hidden: !0,
                accept: ".dwg,.dxf",
                onChange: (r) => {
                  const p = r.target.files?.[0];
                  (p && pu(p), (r.target.value = ""));
                },
              }),
              i.jsx("input", {
                ref: yi,
                type: "file",
                hidden: !0,
                accept: ".json",
                onChange: (r) => {
                  const p = r.target.files?.[0];
                  (p && gi(p), (r.target.value = ""));
                },
              }),
              i.jsxs("section", {
                className: "workspace",
                children: [
                  i.jsxs("div", {
                    className: "canvas-toolbar",
                    children: [
                      i.jsxs("div", {
                        className: "canvas-title",
                        ref: schemeTabsRef,
                        "aria-label": "已打开的视图与方案",
                        children: [
                          ...(openedSchemes.projectId === P.id
                            ? openedSchemes.ids
                            : [z.id]
                          ).map((id) => {
                            const scheme =
                              id === z.id
                                ? z
                                : P.schemes.find((item) => item.id === id);
                            return (
                              scheme &&
                              i.jsxs(
                                "button",
                                {
                                  className:
                                    R === "design" && id === z.id
                                      ? "view-tab scheme-tab active"
                                      : "view-tab scheme-tab",
                                  "data-scheme-id": id,
                                  "aria-pressed": R === "design" && id === z.id,
                                  title: scheme.name,
                                  "aria-haspopup": "menu",
                                  "aria-expanded": schemeMenu?.id === id,
                                  onContextMenu: (event) => {
                                    event.preventDefault();
                                    setSchemeMenu({
                                      id,
                                      x: Math.max(
                                        8,
                                        Math.min(
                                          event.clientX,
                                          window.innerWidth - 168,
                                        ),
                                      ),
                                      y: Math.max(
                                        8,
                                        Math.min(
                                          event.clientY,
                                          window.innerHeight - 168,
                                        ),
                                      ),
                                    });
                                  },
                                  onKeyDown: (event) => {
                                    if (
                                      event.key === "ContextMenu" ||
                                      (event.shiftKey && event.key === "F10")
                                    ) {
                                      event.preventDefault();
                                      const rect =
                                        event.currentTarget.getBoundingClientRect();
                                      setSchemeMenu({
                                        id,
                                        x: Math.max(
                                          8,
                                          Math.min(
                                            rect.left,
                                            window.innerWidth - 168,
                                          ),
                                        ),
                                        y: Math.min(
                                          rect.bottom,
                                          window.innerHeight - 168,
                                        ),
                                      });
                                    }
                                  },
                                  onClick: () => Ct(() => hu(id)),
                                  children: ["▧ ", scheme.name],
                                },
                                id,
                              )
                            );
                          }),
                          i.jsx("button", {
                            className: "new-scheme-tab",
                            title: "新建方案",
                            "aria-label": "新建方案",
                            onClick: () => {
                              ge(
                                uniqueName(
                                  "方案 " +
                                    String.fromCharCode(65 + P.schemes.length),
                                  P.schemes,
                                ),
                              );
                              qt("new-scheme");
                            },
                            children: i.jsx(Or, { size: 16, strokeWidth: 2 }),
                          }),
                          i.jsx("button", {
                            className: "scheme-recycle-tab",
                            title: "方案回收站",
                            "aria-label": "方案回收站",
                            onClick: () =>
                              setRecycleScope({
                                type: "scheme",
                                projectId: P.id,
                                name: P.name,
                              }),
                            children: i.jsx(kg, { size: 16 }),
                          }),
                        ],
                      }),
                      i.jsxs("div", {
                        className: "toolbar-actions",
                        children: [
                          Ut.length > 0 &&
                            i.jsxs("button", {
                              className: "issue-summary",
                              title: showIssueMarkers ? "隐藏画布问题标记" : "显示画布问题标记",
                              "aria-pressed": showIssueMarkers,
                              onClick: () => setShowIssueMarkers(visible => !visible),
                              children: ["⚠ ", Ut.length, " 个待核对问题"],
                            }),
                          i.jsx("button", {
                            title: "撤销 Ctrl+Z",
                            onClick: () => mn(),
                            disabled: !ol.current.length,
                            children: i.jsx(Bg, { size: 16 }),
                          }),
                          i.jsx("button", {
                            title: "重做 Ctrl+Y",
                            onClick: () => mn(!0),
                            disabled: !Nl.current.length,
                            children: i.jsx(Ug, { size: 16 }),
                          }),
                          i.jsx("i", {}),
                          i.jsx("button", {
                            className: Mt ? "enabled" : "",
                            title: "捕捉 · 端点及 100mm 网格",
                            onClick: () => Ht(!Mt),
                            children: i.jsx(fi, { size: 16 }),
                          }),
                          i.jsx("button", {
                            className: ft ? "enabled" : "",
                            title: "显示网格",
                            onClick: () => ht(!ft),
                            children: i.jsx(wr, { size: 16 }),
                          }),
                          i.jsx("button", {
                            title: "切换黑白背景",
                            onClick: () => et(!E),
                            children: i.jsx(hn, { size: 15 }),
                          }),
                          i.jsx("button", {
                            title: "适合窗口",
                            onClick: () => xe.current?.fit(),
                            children: i.jsx(h0, { size: 16 }),
                          }),
                          i.jsx("div", {
                            className: "inspector-tabs",
                            role: "group",
                            "aria-label": "属性面板",
                            children: [
                              ["object", "对象属性", Dr],
                              ["parameters", "参数设置", Yg],
                              ["results", "指标计算", Hg],
                            ].map(([id, label, Icon]) =>
                              i.jsxs(
                                "button",
                                {
                                  className:
                                    inspectorOpen && Ha === id
                                      ? "enabled active"
                                      : "",
                                  title: label,
                                  "aria-expanded": inspectorOpen && Ha === id,
                                  "aria-controls": "canvas-inspector",
                                  onClick: () => {
                                    setInspectorOpen(
                                      !(inspectorOpen && Ha === id),
                                    );
                                    Ae(id);
                                  },
                                  children: [
                                    i.jsx(Icon, {
                                      size: 14,
                                      "aria-hidden": true,
                                    }),
                                    label,
                                  ],
                                },
                                id,
                              ),
                            ),
                          }),
                        ],
                      }),
                    ],
                  }),
                  i.jsxs("div", {
                    className: "canvas-area",
                    children: [
                      F &&
                        F.status !== "applied" &&
                        i.jsxs("div", {
                          className:
                            "job-card canvas-job-card" +
                            ((F.status === "completed" && (F.hasResult || F.result)) || F.networkPreview
                              ? " has-layout-preview"
                              : ""),
                          ref: jobPanel.ref,
                          style: jobPanel.style,
                          role: "region",
                          "aria-label": "计算任务",
                          children: [
                            i.jsxs("div", {
                              className: "canvas-job-heading",
                              ...jobPanel.headingProps,
                              children: [
                                i.jsx("strong", {
                                  children:
                                    F.status === "completed"
                                      ? "计算完成 · 待应用"
                                      : F.status === "failed"
                                        ? "计算失败"
                                        : F.status === "disconnected" ? "连接已中断" : F.status === "cancelled"
                                          ? "计算已取消"
                                          : "计算任务",
                                }),
                                i.jsx("span", {
                                  children: ["failed", "cancelled", "disconnected"].includes(
                                    F.status,
                                  )
                                    ? "已结束"
                                    : Math.round(F.progress || 0) + "%",
                                }),
                              ],
                            }),
                            i.jsxs("span", {
                              className: "job-status",
                              role: "status",
                              children: [
                                ["queued", "running"].includes(F.status)
                                  ? i.jsx(Cr, {
                                      className: "spin",
                                      size: 15,
                                    })
                                  : i.jsx(r0, { size: 15 }),
                                " ",
                                F.message,
                              ],
                            }),
                            F.networkPreview && i.jsx(NetworkPreview, { React: Q, job: F, template: U, paint: Jg }),
                            i.jsx(CalculationMonitor, { React: Q, job: F }),
                            !["failed", "cancelled", "disconnected"].includes(F.status) &&
                              i.jsx("div", {
                                className: "progress",
                                role: "progressbar",
                                "aria-label": "计算进度",
                                "aria-valuemin": 0,
                                "aria-valuemax": 100,
                                "aria-valuenow": F.progress || 0,
                                children: i.jsx("i", {
                                  style: {
                                    width: F.progress + "%",
                                  },
                                }),
                              }),
                            F.status === "failed" &&
                              i.jsx(RouteFailureDetails, {
                                React: Q,
                                candidates: F.candidates,
                              }),
                            F.metrics &&
                              !F.alternatives?.length &&
                              i.jsxs("div", {
                                className: "candidate-metric",
                                children: [
                                  i.jsx("b", {
                                    children: he(
                                      (F.scopeMetrics ?? F.metrics)
                                        .physicalCount,
                                    ),
                                  }),
                                  i.jsxs("span", {
                                    children: [
                                      (F.boundaryGroup
                                        ? `组${F.boundaryGroup} · `
                                        : "") + "候选实物车位 · 折算 ",
                                      he(
                                        (F.scopeMetrics ?? F.metrics)
                                          .weightedCount,
                                        1,
                                      ),
                                    ],
                                  }),
                                ],
                              }),
                            F.status === "completed" &&
                              (F.hasResult || F.result) &&
                              (F.alternatives?.length
                                ? i.jsx(LayoutAlternatives, {
                                    React: Q,
                                    job: F,
                                    onChange: W,
                                    template: U,
                                    paint: Jg,
                                    request: Wt,
                                  })
                                : i.jsx(JobPreview, {
                                    React: Q,
                                    jobId: F.id,
                                    request: Wt,
                                    scheme: F.previewScheme ?? F.result,
                                    template: U,
                                    paint: Jg,
                                  })),
                            F.status === "completed" &&
                              i.jsxs(i.Fragment, {
                                children: [
                                  i.jsx("button", {
                                    className: "primary wide",
                                    onClick: Ga,
                                    disabled:
                                      F.alternatives?.length > 0 &&
                                      F.selectedAlternativeIds?.length === 0,
                                    children: "应用计算结果",
                                  }),
                                  i.jsx("button", {
                                    className: "quiet wide",
                                    onClick: () => W(null),
                                    children: "丢弃结果，保留当前方案",
                                  }),
                                ],
                              }),
                            ["running", "queued"].includes(F.status) &&
                              i.jsx("button", {
                                onClick: () => {
                                  Ct(() =>
                                    Wt("/jobs/" + F.id + "/cancel", "POST"),
                                  );
                                },
                                children: "取消计算",
                              }),
                            F.status === "disconnected" && i.jsx("button", {
                              onClick: () => Ct(() => watchJob(F)), children: "重试连接",
                            }),
                            ["failed", "cancelled", "disconnected"].includes(F.status) &&
                              i.jsx("button", {
                                onClick: () => { Ya.current = ""; W(null); },
                                children: "关闭提示",
                              }),
                          ],
                        }),
                      inspectorOpen &&
                        i.jsxs("aside", {
                          className: "inspector",
                          id: "canvas-inspector",
                          "aria-label": "属性、参数与指标",
                          children: [
                            i.jsx(ev, {
                              scheme: z,
                              schemes: P.schemes,
                              onScheme: (r) => {
                                Ct(() => hu(r));
                              },
                              run: El,
                              clear: gu,
                              fit: () => xe.current?.fit(),
                              rename: () => {
                                (ge(z.name), qt("rename"));
                              },
                              copy: () => {
                                (ge("方案副本"), qt("new-scheme"));
                              },
                            }),
                            i.jsx("div", {
                              className: "inspector-content",
                              children:
                                Ha === "parameters"
                                  ? i.jsxs(i.Fragment, {
                                      children: [
                                        i.jsxs("div", {
                                          className: "panel-heading",
                                          children: [
                                            i.jsx(Yg, { size: 16 }),
                                            i.jsx("b", {
                                              children: "基础参数（mm）",
                                            }),
                                            i.jsx("span", { children: "mm" }),
                                          ],
                                        }),
                                        i.jsx("p", {
                                          className: "subtle",
                                          children:
                                            "每个方案独立保存。修改后生成排布与图纸。",
                                        }),
                                        i.jsxs("label", {
                                          className: "drawing-option",
                                          children: [
                                            i.jsx("input", {
                                              type: "checkbox",
                                              checked:
                                                z.parameters.allowMini ?? !1,
                                              onChange: (r) =>
                                                Ft({
                                                  ...z,
                                                  parameters: {
                                                    ...z.parameters,
                                                    allowMini: r.target.checked,
                                                  },
                                                }),
                                            }),
                                            "允许自动微型车位",
                                          ],
                                        }),
                                        i.jsxs("label", {
                                          className: "drawing-option",
                                          children: [
                                            i.jsx("input", {
                                              type: "checkbox",
                                              checked:
                                                z.parameters.allowParallel ??
                                                !0,
                                              onChange: (r) =>
                                                Ft({
                                                  ...z,
                                                  parameters: {
                                                    ...z.parameters,
                                                    allowParallel:
                                                      r.target.checked,
                                                  },
                                                }),
                                            }),
                                            "允许自动平行停车",
                                          ],
                                        }),
                                        i.jsxs("label", {
                                          className: "property-label",
                                          children: [
                                            "图纸名称",
                                            i.jsx("input", {
                                              "aria-label": "图纸名称",
                                              value:
                                                z.parameters.drawingTitle ??
                                                "地下一层平面图",
                                              onChange: (r) =>
                                                Ft({
                                                  ...z,
                                                  parameters: {
                                                    ...z.parameters,
                                                    drawingTitle:
                                                      r.target.value,
                                                  },
                                                }),
                                            }),
                                          ],
                                        }),
                                        i.jsxs("label", {
                                          className: "drawing-option",
                                          children: [
                                            i.jsx("input", {
                                              type: "checkbox",
                                              checked:
                                                z.parameters.drawingColumns ??
                                                !0,
                                              onChange: (r) =>
                                                Ft({
                                                  ...z,
                                                  parameters: {
                                                    ...z.parameters,
                                                    drawingColumns:
                                                      r.target.checked,
                                                  },
                                                }),
                                            }),
                                            "自动生成柱、轴网与尺寸",
                                          ],
                                        }),
                                        i.jsxs("label", {
                                          className: "property-label",
                                          children: [
                                            "大小柱网",
                                            i.jsxs("select", {
                                              value:
                                                z.parameters.columnMode ??
                                                "small",
                                              onChange: (r) =>
                                                Ft({
                                                  ...z,
                                                  parameters: {
                                                    ...z.parameters,
                                                    columnMode: r.target.value,
                                                  },
                                                }),
                                              children: [
                                                i.jsx("option", {
                                                  value: "small",
                                                  children: "小柱网",
                                                }),
                                                i.jsx("option", {
                                                  value: "big",
                                                  children: "大柱网",
                                                }),
                                              ],
                                            }),
                                          ],
                                        }),
                                        i.jsxs("label", {
                                          className: "drawing-option",
                                          children: [
                                            i.jsx("input", {
                                              type: "checkbox",
                                              checked:
                                                z.parameters.numberCircles ??
                                                !0,
                                              onChange: (r) =>
                                                Ft({
                                                  ...z,
                                                  parameters: {
                                                    ...z.parameters,
                                                    numberCircles:
                                                      r.target.checked,
                                                  },
                                                }),
                                            }),
                                            "序号加圆圈",
                                          ],
                                        }),
                                        vn.map(([r, p]) =>
                                          i.jsxs(
                                            "section",
                                            {
                                              className: "parameter-group",
                                              children: [
                                                i.jsx("h4", { children: r }),
                                                p.map(([V, mt, St, tip]) =>
                                                  i.jsxs(
                                                    "label",
                                                    {
                                                      className: "parameter",
                                                      children: [
                                                        i.jsx("span", {
                                                          title: tip,
                                                          children: mt,
                                                        }),
                                                        i.jsxs("div", {
                                                          children: [
                                                            i.jsx("input", {
                                                              "aria-label": mt,
                                                              type: "number",
                                                              value:
                                                                z.parameters[V],
                                                              step: [
                                                                "miniWeight",
                                                                "tandemWeight",
                                                              ].includes(V)
                                                                ? 0.1
                                                                : 1,
                                                              onChange: (
                                                                jt,
                                                              ) => {
                                                                const Jt =
                                                                  Number(
                                                                    jt.target
                                                                      .value,
                                                                  );
                                                                Number.isFinite(
                                                                  Jt,
                                                                ) &&
                                                                  Ft({
                                                                    ...z,
                                                                    parameters:
                                                                      {
                                                                        ...z.parameters,
                                                                        [V]: Jt,
                                                                      },
                                                                  });
                                                              },
                                                            }),
                                                            i.jsx("small", {
                                                              children: St,
                                                            }),
                                                          ],
                                                        }),
                                                      ],
                                                    },
                                                    V,
                                                  ),
                                                ),
                                              ],
                                            },
                                            r,
                                          ),
                                        ),
                                        i.jsxs("section", {
                                          className: "parameter-group",
                                          children: [
                                            i.jsx("h4", {
                                              children: "出图参数",
                                            }),
                                            [
                                              ["numberRadius", "序号圆圈半径"],
                                              [
                                                "numberTextSize",
                                                "序号文字大小（纸面mm）",
                                              ],
                                              ["drawingScale", "出图比例分母"],
                                            ].map(([r, p]) =>
                                              i.jsxs(
                                                "label",
                                                {
                                                  className: "parameter",
                                                  children: [
                                                    i.jsx("span", {
                                                      children: p,
                                                    }),
                                                    i.jsx("input", {
                                                      type: "number",
                                                      value: Number(
                                                        z.parameters[r] ??
                                                          (r === "numberRadius"
                                                            ? 1200
                                                            : r ===
                                                                "numberTextSize"
                                                              ? 1.5
                                                              : 500),
                                                      ),
                                                      step:
                                                        r === "numberTextSize"
                                                          ? 0.1
                                                          : 1,
                                                      onChange: (V) =>
                                                        Ft({
                                                          ...z,
                                                          parameters: {
                                                            ...z.parameters,
                                                            [r]: Number(
                                                              V.target.value,
                                                            ),
                                                          },
                                                        }),
                                                    }),
                                                  ],
                                                },
                                                r,
                                              ),
                                            ),
                                          ],
                                        }),
                                        i.jsx("p", {
                                          className: "parameter-note",
                                          children:
                                            "项目尺寸与折算系数由设计师确认。",
                                        }),
                                      ],
                                    })
                                  : Ha === "object"
                                    ? i.jsxs(i.Fragment, {
                                        children: [
                                          i.jsx(lv, {
                                            run: El,
                                            setTool: (r) => {
                                              (G(r), H("design"));
                                            },
                                            array: () => qt("array"),
                                            arc: yn,
                                            importDwg: () =>
                                              Bl.current?.click(),
                                          }),
                                          i.jsxs("div", {
                                            className: "panel-heading",
                                            children: [
                                              i.jsx(Bc, { size: 16 }),
                                              i.jsx("b", {
                                                children: at.length
                                                  ? `已选 ${at.length} 个对象`
                                                  : "对象属性",
                                              }),
                                            ],
                                          }),
                                          at.length
                                            ? i.jsxs(i.Fragment, {
                                                children: [
                                                  i.jsxs("div", {
                                                    className:
                                                      "selection-actions",
                                                    children: [
                                                      i.jsxs("button", {
                                                        onClick: () =>
                                                          zl(
                                                            (r) => ({
                                                              ...r,
                                                              locked: !r.locked,
                                                            }),
                                                            !0,
                                                          ),
                                                        children: [
                                                          i.jsx(m0, {
                                                            size: 14,
                                                          }),
                                                          "锁定 / 解锁",
                                                        ],
                                                      }),
                                                      i.jsxs("button", {
                                                        onClick: () => yu(90),
                                                        children: [
                                                          i.jsx(y0, {
                                                            size: 14,
                                                          }),
                                                          "旋转 90°",
                                                        ],
                                                      }),
                                                      i.jsxs("button", {
                                                        onClick: copySelection,
                                                        children: [
                                                          i.jsx(d0, {
                                                            size: 14,
                                                          }),
                                                          "复制",
                                                        ],
                                                      }),
                                                      i.jsxs("button", {
                                                        onClick: ka,
                                                        children: [
                                                          i.jsx(kg, {
                                                            size: 14,
                                                          }),
                                                          "删除未锁定",
                                                        ],
                                                      }),
                                                    ],
                                                  }),
                                                  ia.length > 1 && i.jsx(SelectionProperties, {
                                                    React: Q, shapes: ia, parameters: z.parameters,
                                                    labels: Ua, layers: Qg, defaultsForShape: (shape) => Br(shape, U),
                                                    onUpdate: (update) => Ct(() => zl(update)),
                                                  }),
                                                  vt &&
                                                    i.jsxs(i.Fragment, {
                                                      children: [
                                                        vt.kind === "cad" &&
                                                          i.jsxs("fieldset", {
                                                            className:
                                                              "cad-promote",
                                                            children: [
                                                              i.jsx("legend", {
                                                                children:
                                                                  "提取 CAD 条件",
                                                              }),
                                                              i.jsxs("small", {
                                                                children: [
                                                                  "来源图层：",
                                                                  vt.layer,
                                                                  " · ",
                                                                  vt.sourceHandle,
                                                                ],
                                                              }),
                                                              i.jsx("div", {
                                                                children: [
                                                                  [
                                                                    "boundary",
                                                                    "地库外墙范围",
                                                                  ],
                                                                  [
                                                                    "tower",
                                                                    "塔楼结构轮廓",
                                                                  ],
                                                                  [
                                                                    "opening",
                                                                    "塔楼开间",
                                                                  ],
                                                                  [
                                                                    "core",
                                                                    "核心筒",
                                                                  ],
                                                                  [
                                                                    "equipment",
                                                                    "设备用房",
                                                                  ],
                                                                  [
                                                                    "obstacle",
                                                                    "障碍物",
                                                                  ],
                                                                  [
                                                                    "road",
                                                                    "通车道",
                                                                  ],
                                                                  [
                                                                    "walkway",
                                                                    "储藏走道",
                                                                  ],
                                                                  [
                                                                    "roomwall",
                                                                    "墙线",
                                                                  ],
                                                                ]
                                                                  .filter(
                                                                    ([kind]) =>
                                                                      geometryGroup(
                                                                        vt,
                                                                      ) ===
                                                                      "line"
                                                                        ? lineKinds.includes(
                                                                            kind,
                                                                          )
                                                                        : areaKinds.includes(
                                                                            kind,
                                                                          ),
                                                                  )
                                                                  .map(
                                                                    ([r, p]) =>
                                                                      i.jsx(
                                                                        "button",
                                                                        {
                                                                          onClick:
                                                                            () =>
                                                                              pi(
                                                                                r,
                                                                              ),
                                                                          children:
                                                                            p,
                                                                        },
                                                                        r,
                                                                      ),
                                                                  ),
                                                              }),
                                                            ],
                                                          }),
                                                        i.jsxs("label", {
                                                          className:
                                                            "property-label",
                                                          children: [
                                                            geometryTypeLabel(
                                                              vt,
                                                            ),
                                                            i.jsx("select", {
                                                              value:
                                                                geometryKinds(
                                                                  vt,
                                                                ).includes(
                                                                  vt.kind,
                                                                )
                                                                  ? vt.kind
                                                                  : "cad-line",
                                                              "aria-label":
                                                                geometryTypeLabel(
                                                                  vt,
                                                                ),
                                                              disabled:
                                                                vt.locked,
                                                              onChange: (
                                                                event,
                                                              ) =>
                                                                Ct(() =>
                                                                  zl((object) =>
                                                                    changeGeometryType(
                                                                      object,
                                                                      event
                                                                        .target
                                                                        .value,
                                                                      z.parameters,
                                                                      Ua,
                                                                      Qg,
                                                                    ),
                                                                  ),
                                                                ),
                                                              children:
                                                                geometryKinds(
                                                                  vt,
                                                                ).map((kind) =>
                                                                  i.jsx(
                                                                    "option",
                                                                    {
                                                                      value:
                                                                        kind,
                                                                      disabled:
                                                                        kind ===
                                                                        "walkway",
                                                                      children:
                                                                        kind ===
                                                                        "cad-line"
                                                                          ? "普通多段线"
                                                                          : kind ===
                                                                              "symbol"
                                                                            ? "构件"
                                                                            : (Ua[
                                                                                kind
                                                                              ] ??
                                                                              kind),
                                                                    },
                                                                    kind,
                                                                  ),
                                                                ),
                                                            }),
                                                          ],
                                                        }),
                                                        i.jsxs("label", {
                                                          className:
                                                            "property-label",
                                                          children: [
                                                            "名称 / 序号",
                                                            i.jsx("input", {
                                                              value: vt.label,
                                                              disabled:
                                                                vt.locked,
                                                              onChange: (r) =>
                                                                zl((p) => ({
                                                                  ...p,
                                                                  label:
                                                                    r.target
                                                                      .value,
                                                                })),
                                                            }),
                                                          ],
                                                        }),
                                                        i.jsxs("label", {
                                                          className:
                                                            "property-label",
                                                          children: [
                                                            "图层",
                                                            i.jsx("input", {
                                                              value: vt.layer,
                                                              disabled:
                                                                vt.locked,
                                                              onChange: (r) =>
                                                                zl((p) => ({
                                                                  ...p,
                                                                  layer:
                                                                    r.target
                                                                      .value,
                                                                })),
                                                            }),
                                                          ],
                                                        }),
                                                        Ll.some(
                                                          (type) =>
                                                            type.kind ===
                                                            vt.kind,
                                                        ) &&
                                                          i.jsx(tv, {
                                                            key: vt.id,
                                                            library: Ll,
                                                            kind: vt.kind,
                                                            selected: Ll.find(
                                                              (type) =>
                                                                type.id ===
                                                                vt.symbolId,
                                                            ),
                                                            disabled: vt.locked,
                                                            onChoose: (type) =>
                                                              Ct(async () =>
                                                                je(type),
                                                              ),
                                                          }),
                                                        vt.kind === "parking" &&
                                                          i.jsxs(i.Fragment, {
                                                            children: [
                                                              i.jsxs("label", {
                                                                className:
                                                                  "property-label",
                                                                children: [
                                                                  "车位类别",
                                                                  i.jsx(
                                                                    "select",
                                                                    {
                                                                      value:
                                                                        vt.parkingType,
                                                                      disabled:
                                                                        vt.locked ||
                                                                        !U,
                                                                      onChange:
                                                                        (r) =>
                                                                          ca(
                                                                            r
                                                                              .target
                                                                              .value,
                                                                          ),
                                                                      children:
                                                                        Object.entries(
                                                                          Gg,
                                                                        ).map(
                                                                          ([
                                                                            r,
                                                                            p,
                                                                          ]) =>
                                                                            i.jsx(
                                                                              "option",
                                                                              {
                                                                                value:
                                                                                  r,
                                                                                disabled:
                                                                                  r ===
                                                                                  "end",
                                                                                children:
                                                                                  p,
                                                                              },
                                                                              r,
                                                                            ),
                                                                        ),
                                                                    },
                                                                  ),
                                                                ],
                                                              }),
                                                              i.jsxs("p", {
                                                                className:
                                                                  "subtle",
                                                                children: [
                                                                  "占地 ",
                                                                  vt.points
                                                                    .length ===
                                                                  4
                                                                    ? i.jsxs(
                                                                        i.Fragment,
                                                                        {
                                                                          children:
                                                                            [
                                                                              he(
                                                                                Math.hypot(
                                                                                  vt
                                                                                    .points[1]
                                                                                    .x -
                                                                                    vt
                                                                                      .points[0]
                                                                                      .x,
                                                                                  vt
                                                                                    .points[1]
                                                                                    .y -
                                                                                    vt
                                                                                      .points[0]
                                                                                      .y,
                                                                                ),
                                                                              ),
                                                                              " × ",
                                                                              he(
                                                                                Math.hypot(
                                                                                  vt
                                                                                    .points[3]
                                                                                    .x -
                                                                                    vt
                                                                                      .points[0]
                                                                                      .x,
                                                                                  vt
                                                                                    .points[3]
                                                                                    .y -
                                                                                    vt
                                                                                      .points[0]
                                                                                      .y,
                                                                                ),
                                                                              ),
                                                                              " mm",
                                                                            ],
                                                                        },
                                                                      )
                                                                    : "自定义轮廓",
                                                                ],
                                                              }),
                                                              vt.parkingType ===
                                                                "mechanical" &&
                                                                i.jsxs(
                                                                  "label",
                                                                  {
                                                                    className:
                                                                      "property-label",
                                                                    children: [
                                                                      "机械车位容量",
                                                                      i.jsx(
                                                                        "input",
                                                                        {
                                                                          type: "number",
                                                                          min: "1",
                                                                          max: "100",
                                                                          disabled:
                                                                            vt.locked,
                                                                          value:
                                                                            vt.capacity,
                                                                          onChange:
                                                                            (
                                                                              r,
                                                                            ) =>
                                                                              zl(
                                                                                (
                                                                                  p,
                                                                                ) => ({
                                                                                  ...p,
                                                                                  capacity:
                                                                                    Number(
                                                                                      r
                                                                                        .target
                                                                                        .value,
                                                                                    ),
                                                                                }),
                                                                              ),
                                                                        },
                                                                      ),
                                                                    ],
                                                                  },
                                                                ),
                                                            ],
                                                          }),
                                                        i.jsx(
                                                          ShapeFormatPanel,
                                                          {
                                                            React: Q,
                                                            shape: vt,
                                                            defaults: Br(vt, U),
                                                            onChange: (
                                                              appearance,
                                                            ) =>
                                                              zl((object) => ({
                                                                ...object,
                                                                appearance,
                                                              })),
                                                          },
                                                        ),
                                                        lineWidthLabel(
                                                          vt.kind,
                                                        ) &&
                                                          i.jsxs("label", {
                                                            className:
                                                              "property-label",
                                                            children: [
                                                              lineWidthLabel(
                                                                vt.kind,
                                                              ),
                                                              i.jsx("input", {
                                                                type: "number",
                                                                value: vt.width,
                                                                disabled:
                                                                  vt.locked,
                                                                onChange: (r) =>
                                                                  zl((p) => ({
                                                                    ...p,
                                                                    width:
                                                                      Number(
                                                                        r.target
                                                                          .value,
                                                                      ),
                                                                  })),
                                                              }),
                                                            ],
                                                          }),
                                                        i.jsxs("label", {
                                                          className:
                                                            "property-label",
                                                          children: [
                                                            "旋转角度",
                                                            i.jsx("input", {
                                                              type: "number",
                                                              placeholder:
                                                                "输入角度后按 Enter",
                                                              onKeyDown: (
                                                                r,
                                                              ) => {
                                                                r.key ===
                                                                  "Enter" &&
                                                                  (yu(
                                                                    Number(
                                                                      r
                                                                        .currentTarget
                                                                        .value,
                                                                    ),
                                                                  ),
                                                                  (r.currentTarget.value =
                                                                    ""));
                                                              },
                                                            }),
                                                          ],
                                                        }),
                                                        i.jsxs("p", {
                                                          className: "subtle",
                                                          children: [
                                                            vt.locked
                                                              ? "已锁定：重排和批量清空会保留此对象"
                                                              : "未锁定 · 可拖动和修改",
                                                            i.jsx("br", {}),
                                                            vt.generated
                                                              ? "由算法生成"
                                                              : "手工输入",
                                                            " · ",
                                                            vt.points.length,
                                                            " 个顶点",
                                                          ],
                                                        }),
                                                        i.jsxs("details", {
                                                          children: [
                                                            i.jsx("summary", {
                                                              children:
                                                                "编辑顶点（mm）",
                                                            }),
                                                            vt.points.map(
                                                              (r, p) =>
                                                                i.jsxs(
                                                                  "div",
                                                                  {
                                                                    className:
                                                                      "vertex-row",
                                                                    children: [
                                                                      i.jsx(
                                                                        "small",
                                                                        {
                                                                          children:
                                                                            p +
                                                                            1,
                                                                        },
                                                                      ),
                                                                      [
                                                                        "x",
                                                                        "y",
                                                                      ].map(
                                                                        (V) =>
                                                                          i.jsx(
                                                                            "input",
                                                                            {
                                                                              type: "number",
                                                                              "aria-label": `顶点 ${p + 1} ${V}`,
                                                                              value:
                                                                                r[
                                                                                  V
                                                                                ],
                                                                              disabled:
                                                                                vt.locked,
                                                                              onChange:
                                                                                (
                                                                                  mt,
                                                                                ) =>
                                                                                  zl(
                                                                                    (
                                                                                      St,
                                                                                    ) => ({
                                                                                      ...St,
                                                                                      points:
                                                                                        St.points.map(
                                                                                          (
                                                                                            jt,
                                                                                            Jt,
                                                                                          ) =>
                                                                                            Jt ===
                                                                                            p
                                                                                              ? {
                                                                                                  ...jt,
                                                                                                  [V]: Number(
                                                                                                    mt
                                                                                                      .target
                                                                                                      .value,
                                                                                                  ),
                                                                                                }
                                                                                              : jt,
                                                                                        ),
                                                                                    }),
                                                                                  ),
                                                                            },
                                                                            V,
                                                                          ),
                                                                      ),
                                                                    ],
                                                                  },
                                                                  p,
                                                                ),
                                                            ),
                                                          ],
                                                        }),
                                                      ],
                                                    }),
                                                ],
                                              })
                                            : i.jsxs("div", {
                                                className: "empty-state",
                                                children: [
                                                  i.jsx(Bc, { size: 26 }),
                                                  i.jsx("p", {
                                                    children:
                                                      "在画布中选择对象",
                                                  }),
                                                  i.jsx("small", {
                                                    children:
                                                      "拖动移动 · Shift 多选 · 空白处框选",
                                                  }),
                                                ],
                                              }),
                                        ],
                                      })
                                    : i.jsxs(i.Fragment, {
                                        children: [
                                          i.jsx(MetricAdjustments, {
                                            React: Q,
                                            parameters: z.parameters,
                                            excludedArea: y?.excludedArea,
                                            onChange: (changes) => {
                                              const current = Se.current;
                                              if (current)
                                                Ft({
                                                  ...current,
                                                  parameters: {
                                                    ...current.parameters,
                                                    ...changes,
                                                  },
                                                });
                                            },
                                          }),
                                          i.jsxs("div", {
                                            className: "metrics-strip",
                                            children: [
                                              i.jsxs("div", {
                                                children: [
                                                  i.jsx("small", {
                                                    children: "实物车位",
                                                  }),
                                                  i.jsxs("strong", {
                                                    children: [
                                                      he(y?.physicalCount),
                                                      i.jsx("em", {
                                                        children: "个",
                                                      }),
                                                    ],
                                                  }),
                                                  i.jsxs("span", {
                                                    children: [
                                                      "机械容量 ",
                                                      he(y?.mechanicalCapacity),
                                                    ],
                                                  }),
                                                ],
                                              }),
                                              i.jsxs("div", {
                                                children: [
                                                  i.jsx("small", {
                                                    children: "折算车位",
                                                  }),
                                                  i.jsxs("strong", {
                                                    children: [
                                                      he(y?.weightedCount, 1),
                                                      i.jsx("em", {
                                                        children: "个",
                                                      }),
                                                    ],
                                                  }),
                                                  i.jsxs("span", {
                                                    children: [
                                                      "折损后 ",
                                                      he(y?.afterLoss),
                                                      " 个",
                                                    ],
                                                  }),
                                                ],
                                              }),
                                              i.jsxs("div", {
                                                children: [
                                                  i.jsx("small", {
                                                    children: "地库建筑面积",
                                                  }),
                                                  i.jsxs("strong", {
                                                    children: [
                                                      he(y?.area),
                                                      i.jsx("em", {
                                                        children: "㎡",
                                                      }),
                                                    ],
                                                  }),
                                                  i.jsx("span", {
                                                    children:
                                                      y?.areaFormula ??
                                                      "按指标计算中的扣除选项统计",
                                                  }),
                                                ],
                                              }),
                                              i.jsxs("div", {
                                                children: [
                                                  i.jsx("small", {
                                                    children: "毛车地比",
                                                  }),
                                                  i.jsxs("strong", {
                                                    children: [
                                                      he(y?.grossEfficiency, 1),
                                                      i.jsx("em", {
                                                        children: "㎡/车",
                                                      }),
                                                    ],
                                                  }),
                                                  i.jsxs("span", {
                                                    children: [
                                                      "净车地比 ",
                                                      he(y?.netEfficiency, 1),
                                                    ],
                                                  }),
                                                ],
                                              }),
                                              i.jsxs("div", {
                                                className: "target",
                                                children: [
                                                  i.jsx("small", {
                                                    children: "应配目标",
                                                  }),
                                                  i.jsxs("strong", {
                                                    children: [
                                                      he(z.parameters.required),
                                                      i.jsx("em", {
                                                        children: "个",
                                                      }),
                                                    ],
                                                  }),
                                                  i.jsx("span", {
                                                    className:
                                                      (y?.afterLoss ?? 0) <
                                                      z.parameters.required
                                                        ? "warning-text"
                                                        : "green-text",
                                                    children:
                                                      z.parameters.required > 0
                                                        ? `折损后${(y?.afterLoss ?? 0) >= z.parameters.required ? "满足目标" : "尚差 " + (z.parameters.required - (y?.afterLoss ?? 0)) + " 个"}`
                                                        : "请设置项目目标",
                                                  }),
                                                ],
                                              }),
                                            ],
                                          }),
                                          i.jsxs("div", {
                                            className: "panel-heading",
                                            children: [
                                              i.jsx(_r, { size: 16 }),
                                              i.jsx("b", {
                                                children: "计算与检查",
                                              }),
                                            ],
                                          }),
                                          ot.length > 0 &&
                                            i.jsxs("div", {
                                              className: "return-query-summary",
                                              children: [
                                                i.jsxs("span", {
                                                  children: [
                                                    "回车查询：",
                                                    ot.length,
                                                    " 处候选",
                                                  ],
                                                }),
                                                i.jsx("button", {
                                                  onClick: () => nt([]),
                                                  children: "清除查询标记",
                                                }),
                                              ],
                                            }),
                                          i.jsxs("div", {
                                            className: "check-title",
                                            children: [
                                              "问题定位 ",
                                              i.jsx("span", {
                                                children: Ut.length,
                                              }),
                                              i.jsx("button", {
                                                className: "quiet",
                                                onClick: () => ce("check"),
                                                children: "重新检查",
                                              }),
                                            ],
                                          }),
                                          Ut.length
                                            ? i.jsx(IssueGroups, {
                                                React: Q,
                                                issues: Ut,
                                                shapes: z.shapes,
                                                onLocate: (r) => {
                                                  gt(
                                                    r.shapeIds.filter((id) =>
                                                      z.shapes.some(
                                                        (shape) =>
                                                          shape.id === id,
                                                      ),
                                                    ),
                                                  );
                                                  H("design");
                                                  if (r.location)
                                                    setTimeout(
                                                      () =>
                                                        xe.current?.center(
                                                          r.location,
                                                        ),
                                                      40,
                                                    );
                                                },
                                              })
                                            : i.jsx("p", {
                                                className: "subtle",
                                                children:
                                                  F?.status === "applied"
                                                    ? "本次检查未发现列出的碰撞或路网问题。"
                                                    : "运行碰撞检查，应用后在这里定位问题。",
                                              }),
                                          i.jsx(fv, { metrics: y }),
                                        ],
                                      }),
                            }),
                            i.jsxs("div", {
                              className: "operation-panel",
                              children: [
                                i.jsx("h4", { children: "设计工具" }),
                                i.jsxs("div", {
                                  className: "operation-grid",
                                  children: [
                                    i.jsxs("button", {
                                      disabled: Sl,
                                      onClick: () => ce("routes"),
                                      children: [
                                        i.jsx(dn, { size: 15 }),
                                        "全局寻路",
                                      ],
                                    }),
                                    i.jsxs("button", {
                                      disabled: Sl,
                                      onClick: () => ce("columns"),
                                      children: [
                                        i.jsx(Og, { size: 15 }),
                                        "生成柱网",
                                      ],
                                    }),
                                    i.jsxs("button", {
                                      disabled: Sl,
                                      onClick: () => ce("check"),
                                      children: [
                                        i.jsx(_r, { size: 15 }),
                                        "碰撞检查",
                                      ],
                                    }),
                                    i.jsxs("button", {
                                      onClick: () => qt("array"),
                                      children: [
                                        i.jsx(d0, { size: 15 }),
                                        "直线阵列",
                                      ],
                                    }),
                                    i.jsxs("button", {
                                      onClick: yn,
                                      children: [
                                        i.jsx(y0, { size: 15 }),
                                        "弧线阵列",
                                      ],
                                    }),
                                  ],
                                }),
                                i.jsxs("details", {
                                  className: "more-tools",
                                  children: [
                                    i.jsxs("summary", {
                                      children: [
                                        "更多辅助与出图工具 ",
                                        i.jsx(Mg, { size: 13 }),
                                      ],
                                    }),
                                    i.jsxs("div", {
                                      className: "operation-grid",
                                      children: [
                                        i.jsx("button", {
                                          onClick: () => {
                                            const r = prompt(
                                              "偏移距离 mm：正值向外，负值向内",
                                              "1000",
                                            );
                                            r !== null &&
                                              Number.isFinite(Number(r)) &&
                                              ce("offset", Number(r));
                                          },
                                          children: "区域偏移",
                                        }),
                                        i.jsx("button", {
                                          onClick: () => ce("number"),
                                          children: "车位编号",
                                        }),
                                        i.jsx("button", {
                                          onClick: () => El("dimensions"),
                                          children: "尺寸标注",
                                        }),
                                        i.jsx("button", {
                                          onClick: () => El("grid"),
                                          children: "轴网标注",
                                        }),
                                        i.jsx("button", {
                                          onClick: () => ce("outline"),
                                          children: "绘制外墙",
                                        }),
                                        i.jsx("button", {
                                          onClick: () => ce("chamfer"),
                                          children: "车道折线圆滑",
                                        }),
                                        i.jsx("button", {
                                          onClick: () => ce("reset-chamfer"),
                                          children: "还原车道折线",
                                        }),
                                        i.jsx("button", {
                                          onClick: gu,
                                          children: "清空自动车位",
                                        }),
                                      ],
                                    }),
                                  ],
                                }),
                              ],
                            }),
                            i.jsxs("div", {
                              className: "export-panel",
                              children: [
                                i.jsxs("button", {
                                  onClick: () => {
                                    Ct(() =>
                                      kc("/export/dwg", z, z.name + ".dwg"),
                                    );
                                  },
                                  children: [
                                    i.jsx(_g, { size: 15 }),
                                    "导出 DWG",
                                  ],
                                }),
                                i.jsx("button", {
                                  onClick: () => Ct(() => kc("/export/dxf", z, z.name + ".dxf")),
                                  children: "导出 DXF",
                                }),
                                i.jsx("button", {
                                  title: "导出当前平面视图 PNG",
                                  onClick: () => xe.current?.png(),
                                  children: "PNG",
                                }),
                                i.jsx("button", {
                                  title: "导出指标 CSV",
                                  onClick: () => {
                                    Ct(() =>
                                      kc(
                                        "/export/csv",
                                        z,
                                        z.name + "-指标.csv",
                                      ),
                                    );
                                  },
                                  children: "CSV",
                                }),
                                i.jsx("button", {
                                  title: "导出项目几何与参数 JSON",
                                  onClick: () =>
                                    Qc(
                                      new Blob([JSON.stringify(z, null, 2)], {
                                        type: "application/json",
                                      }),
                                      z.name + ".json",
                                    ),
                                  children: "JSON",
                                }),
                              ],
                            }),
                          ],
                        }),
                      R === "design" &&
                        z.parameters.note.startsWith("试排假设：") &&
                        i.jsxs("div", {
                          className: "trial-note",
                          role: "note",
                          children: [
                            z.parameters.note,
                            z.id === "044c9014b54a4d8389c94278f576a42d" &&
                              i.jsx("button", {
                                onClick: () => {
                                  Ct(() =>
                                    kc(
                                      "/references/ningbo/trial-dwg",
                                      {},
                                      "宁波江北-网页版试排A-待确认.dwg",
                                    ),
                                  );
                                },
                                children: "下载旧试排 A 的 DWG 样张（固定 r2）",
                              }),
                          ],
                        }),
                      i.jsx(sv, {
                        filePanel,
                        fileActions: [
                          [
                            "导出 DWG",
                            () =>
                              Ct(() => kc("/export/dwg", z, z.name + ".dwg")),
                          ],
                          ["导出画布 PNG", () => xe.current?.png()],
                          ["导出 DXF", () => Ct(() => kc("/export/dxf", z, z.name + ".dxf"))],
                          [
                            "导出指标 CSV",
                            () =>
                              Ct(() =>
                                kc("/export/csv", z, z.name + "-指标.csv"),
                              ),
                          ],
                          [
                            "导出方案 JSON",
                            () =>
                              Qc(
                                new Blob([JSON.stringify(z, null, 2)], {
                                  type: "application/json",
                                }),
                                z.name + ".json",
                              ),
                          ],
                          ["载入 JSON", () => yi.current?.click()],
                          [
                            "区域偏移",
                            () => {
                              const distance = prompt(
                                "偏移距离 mm：正值向外，负值向内",
                                "1000",
                              );
                              if (
                                distance !== null &&
                                Number.isFinite(Number(distance))
                              )
                                ce("offset", Number(distance));
                            },
                          ],
                          ["清空自动车位", gu],
                        ],
                        visible: previewOpen,
                        showPreview: () => setPreviewOpen(true),
                        closePreview: () => setPreviewOpen(false),
                        onTextStyleChange: (changes) => {
                          const current = Se.current;
                          if (!current) return;
                          const next = {
                            ...current,
                            parameters: { ...current.parameters, ...changes },
                          };
                          Ft(next);
                          Se.current = next;
                        },
                        dirty: ee,
                        scheme: z,
                        metrics: y,
                        scene: U,
                        issues: Ut,
                        checked: Z,
                        reviewedCad:
                          z.id === "94c232e2ec8a4a56ba3c46db990c20ab" &&
                          z.revision === 6 &&
                          !ee &&
                          !ot.length
                            ? () => {
                                Ct(() =>
                                  kc(
                                    "/references/ningbo/trial-d-dwg",
                                    z,
                                    "宁波江北-原兜圈与出图-试排D-r6-完整统计.dwg",
                                  ),
                                );
                              }
                            : void 0,
                      }),
                      i.jsx($g, {
                        ref: xe,
                        renderToolbar: (toolbar) =>
                          drawingPanel
                            ? b0.createPortal(toolbar, drawingPanel)
                            : null,
                        onObjectContextMenu: (object, x, y) => {
                          if (!object) {
                            closeObjectMenu();
                            return;
                          }
                          if (!at.includes(object.id)) gt([object.id]);
                          G("select");
                          Ae("object");
                          setObjectMenu({ x, y });
                        },
                        scheme: z,
                        selected: at,
                        onSelect: (r) => {
                          (gt(r), r.length && Ae("object"));
                        },
                        onLocalRouteRegion: (id) => {
                          gt([id]);
                          G("select");
                          ce(
                            "local-routes",
                            0,
                            undefined,
                            undefined,
                            undefined,
                            id,
                          );
                        },
                        onChange: Pe,
                        tool: g,
                        setTool: G,
                        grid: ft,
                        snap: Mt,
                        hidden: Rt,
                        onPosition: Tl,
                        onFinish: (created) => {
                          (G("select"), N(null));
                          if (created && areaKinds.includes(created.kind)) {
                            gt([created.id]);
                            Ae("object");
                            Xt("范围已绘制，可在属性中调整区域用途");
                          }
                        },
                        onMarkRegion: (r) => {
                          (N(r),
                            G("mark-location"),
                            Xt("柱区已圈选，请点取尺寸或轴网的定位点"));
                        },
                        errorIds: new Set(showIssueMarkers ? Ut.flatMap((r) => r.shapeIds) : []),
                        issues: showIssueMarkers ? Ut : [],
                        reviewIssues: showIssueMarkers ? ot : [],
                        template: U ?? void 0,
                        dark: E,
                        symbol: A,
                        onPlace: me,
                        onLineArray: vu,
                        onAdjustStart: Wc,
                        onMarkLocation: (r) => {
                          (ce(s, 0, r, b), G("select"), N(null));
                        },
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),
          schemeMenu &&
            i.jsx(SchemeTabMenu, {
              menu: schemeMenu,
              onClose: closeSchemeMenu,
              onAction: (action) => {
                const target =
                  schemeMenu.id === z.id
                    ? z
                    : P.schemes.find((scheme) => scheme.id === schemeMenu.id);
                closeSchemeMenu();
                if (!target) return;
                if (action === "delete") {
                  setDeleteTarget({
                    type: "scheme",
                    id: target.id,
                    name: target.name,
                  });
                  return;
                }
                Ct(async () => {
                  if (action === "compare") {
                    if (ee) await tl();
                    const project = await Wt("/projects/" + P.id);
                    ct(project);
                    qt("compare");
                    return;
                  }
                  await hu(target.id);
                  ge(
                    action === "rename"
                      ? target.name
                      : uniqueName(target.name + " 副本", P.schemes),
                  );
                  qt(action === "rename" ? "rename" : "new-scheme");
                });
              },
            }),
          recycleScope &&
            i.jsx(RecycleBin, {
              scope: recycleScope,
              onClose: () => setRecycleScope(null),
              onRestore: async (url) => {
                if (recycleScope.type === "project" && ee) await tl();
                const project = await Wt(url, "POST");
                C(await Wt("/projects"));
                ct(project);
                if (recycleScope.type === "project") {
                  Oe(project.schemes[0]);
                  H("design");
                }
                setOpenedSchemes({
                  projectId: project.id,
                  ids: project.schemes.map((item) => item.id),
                });
              },
            }),
          deleteTarget &&
            i.jsx(DeleteConfirmation, {
              target: deleteTarget,
              busy: deleting,
              last:
                deleteTarget.type === "project"
                  ? tt.length === 1
                  : P.schemes.length === 1,
              dirty:
                ee &&
                (deleteTarget.type === "project" || deleteTarget.id === z.id),
              onClose: () => setDeleteTarget(null),
              onConfirm: () => {
                if (deleting) return;
                setDeleting(true);
                Ct(async () => {
                  try {
                    if (du.current) throw new Error("正在保存，请稍候再删除");
                    if (deleteTarget.type === "project") {
                      await Wt(`/projects/${deleteTarget.id}`, "DELETE");
                      let projects = await Wt("/projects");
                      if (!projects.length)
                        projects = [
                          await Wt("/projects", "POST", { name: "新地库项目" }),
                        ];
                      C(projects);
                      ct(projects[0]);
                      Oe(projects[0].schemes[0]);
                    } else {
                      const project = await Wt(
                        `/projects/${P.id}/schemes/${deleteTarget.id}`,
                        "DELETE",
                      );
                      ct(project);
                      C((projects) =>
                        projects.map((item) =>
                          item.id === project.id ? project : item,
                        ),
                      );
                      setOpenedSchemes((previous) => ({
                        ...previous,
                        ids: previous.ids.filter(
                          (id) => id !== deleteTarget.id,
                        ),
                      }));
                      if (deleteTarget.id === z.id) Oe(project.schemes[0]);
                    }
                    H("design");
                    setDeleteTarget(null);
                    setTimeout(() => xe.current?.fit(), 20);
                  } finally {
                    setDeleting(false);
                  }
                });
              },
            }),
          kl &&
            i.jsxs("div", {
              className: "error-toast",
              role: "alert",
              children: [
                i.jsx(o0, { size: 18 }),
                i.jsxs("div", {
                  children: [
                    i.jsx("b", { children: "操作未完成" }),
                    i.jsx("p", { children: kl }),
                  ],
                }),
                i.jsx("button", {
                  onClick: () => we(""),
                  "aria-label": "关闭错误",
                  children: i.jsx(p0, { size: 16 }),
                }),
              ],
            }),
          ne &&
            i.jsx("div", {
              className: "modal-backdrop",
              children: i.jsxs("div", {
                className:
                  "modal " +
                  (["compare", "mapping"].includes(ne) ? "large" : "") +
                  (ne === "mapping" ? " cad-import-settings" : ""),
                id: ne === "mapping" ? "cad-import-settings" : undefined,
                "aria-labelledby": ne === "mapping" ? "cad-import-settings-title" : undefined,
                role: "dialog",
                "aria-modal": "true",
                children: [
                  i.jsx("button", {
                    className: "modal-close",
                    disabled: ne === "mapping" && Sl,
                    onClick: () => (ne === "mapping" ? cancelCadImport() : qt(null)),
                    children: i.jsx(p0, { size: 18 }),
                  }),
                  ["new-project", "new-scheme", "rename"].includes(ne)
                    ? i.jsxs(i.Fragment, {
                        children: [
                          i.jsx("h2", {
                            children:
                              ne === "new-project"
                                ? "新建地库项目"
                                : ne === "new-scheme"
                                  ? "复制为新方案"
                                  : "重命名方案",
                          }),
                          i.jsx("p", {
                            children: "各方案保存独立的图形与设计参数。",
                          }),
                          i.jsx("input", {
                            autoFocus: !0,
                            "aria-label": "名称",
                            value: Bt,
                            onChange: (r) => ge(r.target.value),
                            onKeyDown: (r) => {
                              r.key === "Enter" && mu();
                            },
                          }),
                          i.jsx("button", {
                            className: "primary wide",
                            onClick: mu,
                            children: "确认",
                          }),
                        ],
                      })
                    : ne === "array"
                      ? i.jsxs(i.Fragment, {
                          children: [
                            i.jsx("h2", { children: "两点阵列" }),
                            i.jsx("p", {
                              children:
                                "沿两点线段排满，在左侧布置车位。按预设柱宽与缓冲，不自动避让障碍；完成后请检查碰撞。",
                            }),
                            i.jsxs("label", {
                              className: "property-label",
                              children: [
                                "停车位类型",
                                i.jsx("select", {
                                  "aria-label": "阵列停车位类型",
                                  value: arrayParkingType?.id ?? "",
                                  onChange: (event) =>
                                    setArrayTypeId(event.target.value),
                                  children: arrayParkingTypes.map((type) =>
                                    i.jsx(
                                      "option",
                                      {
                                        value: type.id,
                                        children: `${type.family} · ${type.type}`,
                                      },
                                      type.id,
                                    ),
                                  ),
                                }),
                              ],
                            }),
                            i.jsxs("p", {
                              className: "subtle",
                              children: [
                                "车位 ",
                                he(arrayParkingType?.width ?? 0),
                                " × ",
                                he(arrayParkingType?.height ?? 0),
                                " mm；柱宽 ",
                                he(z.parameters.columnSize),
                                " mm，缓冲 ",
                                he(z.parameters.clearance),
                                " mm。按所选类型的图形与尺寸排布。",
                              ],
                            }),
                            i.jsx("button", {
                              className: "primary wide",
                              disabled: !arrayParkingType,
                              onClick: () => {
                                (qt(null),
                                  G("line-array"),
                                  H("design"),
                                  Xt("点取阵列线段两端，Enter 完成"));
                              },
                              children: "在平面点取两点",
                            }),
                            i.jsx("button", {
                              className: "quiet wide",
                              disabled:
                                !arrayParkingType ||
                                !vt ||
                                vt.closed ||
                                vt.points.length < 2,
                              onClick: () => {
                                vt && vu(vt.points[0], vt.points[1]);
                              },
                              children: "沿选中线的首段排布",
                            }),
                          ],
                        })
                      : ne === "compare"
                        ? i.jsxs(i.Fragment, {
                            children: [
                              i.jsx("h2", { children: "方案指标对比" }),
                              i.jsx(dv, { schemes: P.schemes }),
                            ],
                          })
                        : ne === "mapping"
                          ? i.jsxs(i.Fragment, {
                              children: [
                                i.jsx("h2", {
                                  id: "cad-import-settings-title",
                                  children: "CAD 导入设置",
                                }),
                                i.jsxs("label", {
                                  className: "mapping-row",
                                  children: [
                                    i.jsx("span", { children: "原图绘图单位" }),
                                    i.jsx("select", {
                                      "aria-label": "原图绘图单位",
                                      value: pendingDwgSource?.inputUnits ?? "mm",
                                      disabled: Sl,
                                      onChange: (event) => {
                                        const inputUnits = event.target.value;
                                        const pending = pendingDwgSource;
                                        if (!pending) return;
                                        jl(!0);
                                        Ct(async () => {
                                          const result = await Wt("/sources/" + pending.source.id + "/read", "POST", { inputUnits });
                                          ou(result.shapes);
                                          hi(Object.fromEntries([...new Set(result.shapes.map((shape) => shape.layer))].map((layer) => [layer, ua[layer] ?? "cad"])));
                                          setPendingDwgSource({ ...pending, inputUnits, source: result.source ?? pending.source });
                                        });
                                      },
                                      children: CAD_IMPORT_UNITS.map(([value, label]) => i.jsx("option", { value, children: label }, value)),
                                    }),
                                  ],
                                }),
                                i.jsx("p", {
                                  className: cadUnitMismatch(
                                    pendingDwgSource?.inputUnits ?? "mm",
                                    pendingDwgSource?.source.declaredUnits,
                                  )
                                    ? "error"
                                    : "subtle",
                                  children: cadUnitNotice(
                                    pendingDwgSource?.inputUnits ?? "mm",
                                    pendingDwgSource?.source.declaredUnits,
                                  ),
                                }),
                                i.jsx("p", {
                                  children:
                                    `已识别 ${ru.filter((shape) => shape.closed).length} 个闭合范围，其中 ${ru.filter((shape) => ["HATCH", "MPOLYGON"].includes(shape.entityType)).length} 个填充区域。区域用途仅应用于闭合轮廓；开放线条保留为底图，可在导入后右键转为区域。`,
                                }),
                                Object.keys(ua).map((r) =>
                                  i.jsxs(
                                    "label",
                                    {
                                      className: "mapping-row",
                                      children: [
                                        i.jsx("span", { children: r }),
                                        i.jsxs("select", {
                                          value: ua[r],
                                          disabled: Sl,
                                          onChange: (p) =>
                                            hi({ ...ua, [r]: p.target.value }),
                                          children: [
                                            i.jsx("option", {
                                              value: "cad",
                                              children: "仅作底图",
                                            }),
                                            Object.entries(Ua)
                                              .filter(
                                                ([p]) =>
                                                  ![
                                                    "parking",
                                                    "dimension",
                                                    "grid",
                                                    "wallline",
                                                    "cad",
                                                  ].includes(p),
                                              )
                                              .map(([p, V]) =>
                                                i.jsx(
                                                  "option",
                                                  { value: p, children: V },
                                                  p,
                                                ),
                                              ),
                                          ],
                                        }),
                                      ],
                                    },
                                    r,
                                  ),
                                ),
                                i.jsx("button", {
                                  className: "primary wide",
                                  disabled: Sl,
                                  onClick: () => {
                                    if (
                                      !pendingDwgSource ||
                                      pendingDwgSource.schemeId !== z.id
                                    ) {
                                      we("当前方案已变化，请重新导入 CAD 文件");
                                      return;
                                    }
                                    (Ft({
                                      ...z,
                                      sources: [
                                        ...z.sources,
                                        pendingDwgSource.source,
                                      ],
                                      shapes: [
                                        ...z.shapes,
                                        ...mapCadImport(ru, ua).map((r) => ({
                                          ...r,
                                          id: Gc(),
                                          holes: r.holes ?? [],
                                          locked: !1,
                                          generated: !1,
                                          visible: !0,
                                        })),
                                      ],
                                    }),
                                      setPendingDwgSource(null),
                                      Xt(
                                        "已导入 CAD：" +
                                          pendingDwgSource.source.name,
                                      ),
                                      qt(null),
                                      setTimeout(() => xe.current?.fit(), 20));
                                  },
                                  children: "确认导入",
                                }),
                                i.jsx("button", {
                                  className: "quiet wide",
                                  disabled: Sl,
                                  onClick: cancelCadImport,
                                  children: "取消导入",
                                }),
                              ],
                            })
                          : null,
                ],
              }),
            }),
        ],
      });
}
function dv({ schemes: s }) {
  const [d, m] = Q.useState([]),
    [o, b] = Q.useState("");
  return (
    Q.useEffect(() => {
      let N = !0;
      return (
        Promise.all(
          s.map(async (U) => ({ s: U, m: await Wt("/analyze", "POST", U) })),
        )
          .then((U) => {
            N && m(U);
          })
          .catch((U) => b(U.message)),
        () => {
          N = !1;
        }
      );
    }, [s]),
    o
      ? i.jsx("p", { className: "error", children: o })
      : i.jsxs("table", {
          className: "compare",
          children: [
            i.jsx("thead", {
              children: i.jsxs("tr", {
                children: [
                  i.jsx("th", { children: "方案" }),
                  i.jsx("th", { children: "实物车位" }),
                  i.jsx("th", { children: "折算" }),
                  i.jsx("th", { children: "面积 ㎡" }),
                  i.jsx("th", { children: "毛车地比" }),
                ],
              }),
            }),
            i.jsx("tbody", {
              children: d.map(({ s: N, m: U }) =>
                i.jsxs(
                  "tr",
                  {
                    children: [
                      i.jsx("td", { children: N.name }),
                      i.jsx("td", { children: U.physicalCount }),
                      i.jsx("td", { children: U.weightedCount }),
                      i.jsx("td", { children: he(U.area) }),
                      i.jsx("td", { children: he(U.grossEfficiency, 1) }),
                    ],
                  },
                  N.id,
                ),
              ),
            }),
          ],
        })
  );
}
Sg.createRoot(document.getElementById("root")).render(i.jsx(ov, {}));

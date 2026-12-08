"""Isolated DXF geometry worker. DWG codecs always run as separate processes."""
import argparse
import json
import math
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
import uuid


class CadError(Exception):
    def __init__(self, code, message):
        super().__init__(message)
        self.code = code


def run_converter(command, output):
    startup = None
    if os.name == "nt":
        startup = subprocess.STARTUPINFO()
        startup.dwFlags |= subprocess.STARTF_USESHOWWINDOW
        startup.wShowWindow = subprocess.SW_HIDE
    try:
        result = subprocess.run(
            command, stdin=subprocess.DEVNULL, stdout=subprocess.PIPE,
            stderr=subprocess.PIPE, timeout=60, shell=False,
            creationflags=subprocess.CREATE_NO_WINDOW if os.name == "nt" else 0,
            startupinfo=startup,
        )
    except subprocess.TimeoutExpired as exc:
        raise CadError("CAD_CONVERSION_TIMEOUT", "CAD 格式转换超过 60 秒，原图已保留") from exc
    except OSError as exc:
        raise CadError("CAD_CONVERTER_FAILED", f"无法启动 CAD 转换器：{exc}") from exc
    if result.returncode or not output.is_file() or output.stat().st_size < 6:
        details = (result.stderr + result.stdout).decode("utf-8", errors="replace")[-2000:]
        raise CadError("CAD_CONVERTER_FAILED", f"CAD 转换未成功（退出码 {result.returncode}）：{details}")
    if output.stat().st_size > 100 * 1024 * 1024:
        raise CadError("CAD_OUTPUT_TOO_LARGE", "转换结果超过 100 MB，请拆分图纸")


def convert(source, output):
    """Never interpolate filenames into a shell or invoke a desktop CAD app."""
    kind = os.environ.get("GARAGE_DWG_CONVERTER", "none")
    if kind == "oda":
        executable = os.environ.get("GARAGE_ODA_CONVERTER", "")
        if not Path(executable).is_file():
            raise CadError("CAD_CONVERTER_MISSING", "未配置 ODAFileConverter 可执行文件")
        with tempfile.TemporaryDirectory(prefix="oda-", dir=output.parent) as folder:
            src_dir = Path(folder) / "in"
            dst_dir = Path(folder) / "out"
            src_dir.mkdir()
            dst_dir.mkdir()
            local = src_dir / ("drawing" + source.suffix.lower())
            shutil.copyfile(source, local)
            expected = dst_dir / ("drawing" + output.suffix.lower())
            command = [executable, str(src_dir), str(dst_dir), "ACAD2018",
                       output.suffix[1:].upper(), "0", "1", local.name]
            # Linux ODA builds may require a virtual display even in CLI mode.
            if os.name != "nt" and not os.environ.get("DISPLAY") and shutil.which("xvfb-run"):
                command = [shutil.which("xvfb-run"), "-a", *command]
            run_converter(command, expected)
            shutil.copyfile(expected, output)
    elif kind == "libredwg":
        key = "GARAGE_DWG2DXF" if output.suffix.lower() == ".dxf" else "GARAGE_DXF2DWG"
        executable = os.environ.get(key, "")
        if not Path(executable).is_file():
            raise CadError("CAD_CONVERTER_MISSING", f"缺少转换程序 {key}；DXF 可直接处理，DWG 需要独立转换器")
        run_converter([executable, "--as", "r2018", "-o", str(output), str(source)], output)
    else:
        raise CadError("CAD_CONVERTER_MISSING", "未配置 DWG 转换器。请安装 LibreDWG 0.15 或 ODAFileConverter；DXF 可直接处理")
    if output.suffix.lower() == ".dwg":
        with output.open("rb") as stream:
            signature = stream.read(6)
        if signature != b"AC1032":
            raise CadError("CAD_DWG_VERSION_UNSUPPORTED", "转换器未生成 DWG 2018（AC1032）。请升级 LibreDWG 或改用 ODAFileConverter")


def load_document(source, work, normalized=None):
    import ezdxf
    if normalized and normalized.is_file():
        return ezdxf.readfile(normalized)
    if source.suffix.lower() == ".dwg":
        intermediate = work / (uuid.uuid4().hex + ".dxf")
        convert(source, intermediate)
        document = ezdxf.readfile(intermediate)
    else:
        document = ezdxf.readfile(source)
    auditor = document.audit()
    if auditor.has_errors:
        raise CadError("CAD_INVALID_DXF", "DXF 存在无法自动修复的结构错误，请先校核原图")
    return document


def preview(document, source, input_units="auto"):
    from ezdxf import path as dxfpath, units
    scales = {"mm": 1.0, "cm": 10.0, "m": 1000.0, "inch": 25.4}
    if input_units not in {"auto", *scales}:
        raise CadError("CAD_INVALID_UNITS", "不支持的导入单位，请选择毫米、厘米、米、英寸或按文件声明")
    factor = (units.conversion_factor(document.units, units.MM) if document.units else 1.0) if input_units == "auto" else scales[input_units]
    shapes = []
    warnings = set()
    if not document.units and input_units == "auto":
        warnings.add("原图未声明单位，按毫米处理；请在排布前核对尺寸")

    def point(value):
        return {"x": float(value[0]) * factor, "y": float(value[1]) * factor}

    def sample(path):
        result = []
        for vertex in path.flattening(distance=1.0 / factor, segments=4):
            if len(result) >= 20000:
                raise CadError("CAD_POINT_LIMIT", "单图元预览超过 20,000 个点，请简化原图")
            result.append(point(vertex))
        return result

    def trim_closing_point(ring, tolerance=1e-7):
        if len(ring) > 3 and math.hypot(ring[0]["x"]-ring[-1]["x"], ring[0]["y"]-ring[-1]["y"]) <= tolerance:
            ring.pop()
        return ring

    def fill_color(entity, layer):
        from ezdxf.colors import aci2rgb
        if entity.rgb:
            return "#%02x%02x%02x" % tuple(entity.rgb)
        index = abs(entity.dxf.get("color", 256))
        if index in {0, 256}:
            record = document.layers.get(layer) if layer in document.layers else None
            if record and record.rgb:
                return "#%02x%02x%02x" % tuple(record.rgb)
            index = abs(record.dxf.color) if record else 7
        return "#c8c8c8" if index == 7 else "#%02x%02x%02x" % tuple(aci2rgb(index if 0 < index < 256 else 7))

    def hatch_regions(entity):
        from ezdxf.math import Vec2, is_point_in_polygon_2d
        rings = []
        for boundary in entity.paths.rendering_paths(entity.dxf.hatch_style):
            path = dxfpath.from_hatch_boundary_path(boundary, entity.ocs(), elevation=entity.dxf.elevation.z)
            ring = trim_closing_point(sample(path))
            if len(ring) < 3:
                continue
            area = abs(sum(a["x"]*b["y"]-b["x"]*a["y"] for a,b in zip(ring, ring[1:]+ring[:1]))) / 2
            if area > 1e-7:
                rings.append({"points": ring, "area": area, "parent": None})
            if len(rings) > 1000:
                raise CadError("CAD_HATCH_LIMIT", "单个填充超过 1,000 条边界，请简化原图")
        # Do not infer holes from bounding boxes: concave outlines need containment tests.
        for i, ring in enumerate(rings):
            parents = []
            for j, outer in enumerate(rings):
                if outer["area"] <= ring["area"]:
                    continue
                polygon = [Vec2(p["x"], p["y"]) for p in outer["points"]]
                if all(is_point_in_polygon_2d(Vec2(p["x"], p["y"]), polygon) >= 0 for p in ring["points"]):
                    parents.append(j)
            if parents:
                ring["parent"] = min(parents, key=lambda j: rings[j]["area"])
        for i, ring in enumerate(rings):
            depth = 0
            parent = ring["parent"]
            while parent is not None:
                depth += 1
                parent = rings[parent]["parent"]
            if depth % 2 == 0:
                yield ring["points"], [child["points"] for child in rings if child["parent"] == i]

    def append(item):
        if len(shapes) >= 40000:
            raise CadError("CAD_ENTITY_LIMIT", "图纸超过 40,000 个可预览对象，请拆分原图")
        shapes.append(item)

    def entity_preview(entity, handle, inherited_layer="0", depth=0):
        if depth > 24:
            raise CadError("CAD_BLOCK_DEPTH", "原图块嵌套超过 24 层，请先简化图纸")
        kind = entity.dxftype()
        layer = entity.dxf.get("layer", "0")
        if layer == "0":
            layer = inherited_layer
        if kind == "INSERT":
            start = len(shapes)
            partial = False

            def skipped(child, reason):
                nonlocal partial
                partial = True
                warnings.add(f"块内 {child.dxftype()} 无法预览：{reason}；保留原始 DXF 内容")

            inserts = entity.multi_insert() if entity.mcount > 1 else [entity]
            for insert in inserts:
                for child in insert.virtual_entities(skipped_entity_callback=skipped):
                    partial = entity_preview(child, handle, layer, depth + 1) or partial
            if partial:
                for item in shapes[start:]:
                    item["nativePartial"] = True
            return partial
        item = {
            "id": uuid.uuid4().hex, "kind": "cad", "layer": layer,
            "sourceHandle": handle, "sourceId": source["id"],
            "entityType": {"LINE": "AcDbLine", "LWPOLYLINE": "AcDbPolyline",
                           "POLYLINE": "AcDbPolyline", "ARC": "AcDbArc",
                           "CIRCLE": "AcDbCircle", "TEXT": "AcDbText",
                           "MTEXT": "AcDbMText"}.get(kind, kind),
            "points": [], "holes": [], "closed": False, "label": "",
            "color": "", "width": 0, "textHeight": 0, "rotation": 0,
        }
        if entity.dxf.hasattr("true_color"):
            item["color"] = f"#{entity.dxf.true_color:06x}"
        if kind in {"HATCH", "MPOLYGON"}:
            regions = list(hatch_regions(entity))
            for outer, holes in regions:
                filled = dict(item, id=uuid.uuid4().hex, points=outer, holes=holes, closed=True,
                              cadHatchPattern=entity.dxf.get("pattern_name", "SOLID"),
                              appearance={"line": "none", "fillType": "solid" if entity.dxf.get("solid_fill", 1) else "hatch",
                                          "fillColor": fill_color(entity, layer), "fillOpacity": 1-entity.transparency})
                append(filled)
            if not regions:
                warnings.add("部分填充没有可读取的闭合边界，原始对象仍保留在底图中")
            return not bool(regions)
        if kind == "LINE":
            item["points"] = [point(entity.dxf.start), point(entity.dxf.end)]
        elif kind in {"LWPOLYLINE", "POLYLINE", "ARC", "CIRCLE", "ELLIPSE", "SPLINE"}:
            # A bounded iterator avoids allocating enormous tessellations.
            item["points"] = sample(dxfpath.make_path(entity))
            item["closed"] = bool(getattr(entity, "is_closed", False)) if kind == "POLYLINE" else bool(getattr(entity, "closed", False))
            if kind == "CIRCLE":
                item["closed"] = True
            if kind in {"ARC", "CIRCLE"} and tuple(entity.dxf.extrusion) == (0, 0, 1):
                start = math.radians(entity.dxf.start_angle) if kind == "ARC" else 0
                sweep = (math.radians(entity.dxf.end_angle) - start) % math.tau if kind == "ARC" else math.tau
                item.update(arcCenter=point(entity.dxf.center), arcRadius=entity.dxf.radius * factor,
                            arcStart=start, arcSweep=sweep)
            if item["closed"]:
                trim_closing_point(item["points"])
            elif kind in {"LWPOLYLINE", "POLYLINE", "ELLIPSE", "SPLINE"} and len(item["points"]) >= 4:
                first, last = item["points"][0], item["points"][-1]
                if math.hypot(first["x"]-last["x"], first["y"]-last["y"]) <= 1.0:
                    trim_closing_point(item["points"], 1.0)
                    item.update(closed=True, closureInferred=True)
        elif kind in {"SOLID", "TRACE", "3DFACE"}:
            item.update(points=trim_closing_point([point(v) for v in entity.wcs_vertices()]), closed=True,
                        appearance={"fillType": "solid", "fillColor": fill_color(entity, layer), "fillOpacity": 1-entity.transparency})
        elif kind in {"TEXT", "MTEXT", "ATTRIB"}:
            p = point(entity.dxf.insert)
            height = entity.dxf.height if kind != "MTEXT" else entity.dxf.char_height
            item.update(points=[p, {"x": p["x"] + max(1, height * factor), "y": p["y"]}],
                        label=entity.dxf.text if kind != "MTEXT" else entity.text,
                        textHeight=height * factor, rotation=math.radians(entity.dxf.get("rotation", 0)))
            if kind == "ATTRIB":
                item["entityType"] = "AcDbText"
        else:
            warnings.add(f"{kind} 不参与网页编辑，导出时按 DXF 导入器支持范围保留")
            return True
        if len(item["points"]) >= 2:
            append(item)
        return False

    for entity in document.modelspace():
        entity_preview(entity, entity.dxf.handle)
    return {"success": True, "shapes": shapes, "warnings": sorted(warnings),
            "unitScale": factor, "declaredUnits": int(document.units),
            "inputUnits": input_units, "backend": "ezdxf"}


def write_shape(document, item):
    """Materialize the shared parking scheme as native DXF geometry and labels."""
    space = document.modelspace()
    layer = item.get("layer") or "设计"
    if layer not in document.layers:
        document.layers.new(layer)
    attrs = {"layer": layer}
    color = item.get("color", "")
    if len(color) == 7 and color.startswith("#"):
        attrs["true_color"] = int(color[1:], 16)
    points = [(p["x"], p["y"]) for p in item["points"]]
    label = item.get("label", "")
    entity_type = item.get("entityType", "")
    if entity_type.endswith("MText"):
        space.add_mtext(label, dxfattribs={**attrs, "insert": points[0],
                        "char_height": max(1, item.get("textHeight", 300)),
                        "rotation": math.degrees(item.get("rotation", 0))})
        return
    if entity_type.endswith("Text"):
        space.add_text(label, dxfattribs={**attrs, "insert": points[0],
                       "height": max(1, item.get("textHeight", 300)),
                       "rotation": math.degrees(item.get("rotation", 0))})
        return
    if item.get("arcCenter") and item.get("arcRadius", 0) > 0:
        center = item["arcCenter"]
        sweep = item["arcSweep"]
        if abs(sweep) >= math.tau - 1e-6:
            space.add_circle((center["x"], center["y"]), item["arcRadius"], dxfattribs=attrs)
        else:
            start = item["arcStart"]
            end = start + sweep
            if sweep < 0:
                start, end = end, start
            space.add_arc((center["x"], center["y"]), item["arcRadius"],
                          math.degrees(start), math.degrees(end), dxfattribs=attrs)
    else:
        space.add_lwpolyline(points, close=bool(item.get("closed")), dxfattribs=attrs)
        for hole in item.get("holes", []):
            space.add_lwpolyline([(p["x"], p["y"]) for p in hole], close=True, dxfattribs=attrs)
    appearance = item.get("appearance", {})
    if item.get("closed") and appearance.get("fillType") in {"solid", "hatch", "gradient"}:
        hatch = space.add_hatch(dxfattribs=attrs)
        fill = appearance.get("fillColor", "#dcecff")
        hatch.rgb = tuple(int(fill[i:i+2], 16) for i in (1, 3, 5))
        hatch.transparency = 1-appearance.get("fillOpacity", 1)
        if appearance.get("fillType") == "hatch":
            hatch.set_pattern_fill("ANSI31", scale=100)
        hatch.paths.add_polyline_path(points, is_closed=True, flags=1)
        for hole in item.get("holes", []):
            hatch.paths.add_polyline_path([(p["x"], p["y"]) for p in hole], is_closed=True, flags=0)
    if label:
        center = (sum(p[0] for p in points) / len(points), sum(p[1] for p in points) / len(points))
        space.add_text(label, dxfattribs={**attrs, "insert": center,
                       "height": item.get("textHeight") or 300,
                       "rotation": math.degrees(item.get("rotation", 0))})


def execute(request):
    import ezdxf
    from ezdxf import units, xref
    if request.get("protocolVersion") != 1:
        raise CadError("CAD_PROTOCOL_ERROR", "CAD 工作进程协议版本无效")
    work = Path(request["outputDirectory"]).resolve()
    payload = request["payload"]
    if request["operation"] == "read":
        original = Path(payload["inputPath"])
        normalized = original.parent / "normalized.dxf"
        document = load_document(original, work, normalized)
        result = preview(document, payload["source"], payload.get("inputUnits") or "mm")
        # Stable handles: later exports load this exact DXF, never reconvert DWG.
        document.saveas(normalized)
        return result
    if request["operation"] != "write":
        raise CadError("CAD_PROTOCOL_ERROR", "不支持的 CAD 操作")
    document = ezdxf.new("R2018")
    document.units = units.MM
    warnings = []
    for entry in payload["sources"]:
        original = load_document(Path(entry["inputPath"]), work, Path(entry["normalizedPath"]))
        replaced = set(entry.get("replacedHandles", []))
        source = entry["source"]
        for entity in list(original.modelspace()):
            if entity.dxf.handle in replaced:
                original.modelspace().delete_entity(entity)
        # xref.Loader also imports dependent blocks, styles, layers and resources.
        block_name = "SP_SOURCE_" + source["id"]
        block = document.blocks.new(block_name)
        loader = xref.Loader(original, document, conflict_policy=xref.ConflictPolicy.XREF_PREFIX)
        loader.load_modelspace(target_layout=block)
        loader.execute(xref_prefix=block_name)
        origin = source["origin"]
        document.modelspace().add_blockref(block_name, (origin["x"], origin["y"]), dxfattribs={
            "xscale": source["scale"], "yscale": source["scale"], "zscale": source["scale"],
            "rotation": math.degrees(source["rotation"]),
        })
    for item in payload["scheme"]["shapes"]:
        write_shape(document, item)
    intermediate = work / "garage-result.dxf"
    document.saveas(intermediate)
    if payload.get("outputFormat", "dwg") == "dxf":
        output = intermediate
    else:
        output = work / "garage-result.dwg"
        convert(intermediate, output)
        # A header alone is insufficient: independently reconvert and parse the DWG.
        verification = work / "verified.dxf"
        convert(output, verification)
        verified = ezdxf.readfile(verification)
        if len(document.modelspace()) and not len(verified.modelspace()):
            raise CadError("CAD_CONVERSION_DATA_LOSS", "转换后的 DWG 丢失了模型空间对象，已停止导出")
    return {"success": True, "outputPath": str(output), "backend": "ezdxf", "warnings": warnings}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--request", required=True)
    parser.add_argument("--response", required=True)
    args = parser.parse_args()
    try:
        request = json.loads(Path(args.request).read_text(encoding="utf-8-sig"))
        result = execute(request)
    except ImportError as exc:
        result = {"success": False, "code": "CAD_PYTHON_DEPENDENCY_MISSING",
                  "message": f"缺少 Python CAD 依赖，请安装 requirements-cad.txt：{exc}"}
    except CadError as exc:
        result = {"success": False, "code": exc.code, "message": str(exc)}
    except Exception as exc:
        result = {"success": False, "code": "CAD_WORKER_FAILED", "message": f"DXF 处理失败，原图已保留：{exc}"}
    Path(args.response).write_text(json.dumps(result, ensure_ascii=False, allow_nan=False), encoding="utf-8")


if __name__ == "__main__":
    main()

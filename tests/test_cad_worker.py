"""Real ezdxf tests, with no DWG converter or installed desktop CAD required."""
import importlib.util
import json
import math
import os
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

import ezdxf

spec = importlib.util.spec_from_file_location("cad_worker", Path(__file__).resolve().parents[1] / "server/workers/ezdxf_worker.py")
worker = importlib.util.module_from_spec(spec)
spec.loader.exec_module(worker)


class CadWorkerTests(unittest.TestCase):
    def setUp(self):
        self.temporary = tempfile.TemporaryDirectory()
        self.addCleanup(self.temporary.cleanup)
        self.root = Path(self.temporary.name)

    def request(self, operation, payload):
        return {"protocolVersion": 1, "operation": operation,
                "outputDirectory": str(self.root), "payload": payload}

    def test_explicit_mm_overrides_inch_header_and_export_preserves_numeric_length(self):
        doc = ezdxf.new("R2018")
        doc.units = ezdxf.units.IN
        start, end = (18601.6821, 274600.5874), (268423.0085, 271154.7760)
        line = doc.modelspace().add_line(start, end)
        expected = math.dist(start, end)
        original = self.root / "incorrect-inch-header.dxf"
        doc.saveas(original)
        source = {"id": "unit-test", "origin": {"x": 0, "y": 0}, "rotation": 0, "scale": 1}
        payload = {"inputPath": str(original), "source": source, "inputUnits": "mm"}
        result = worker.execute(self.request("read", payload))
        self.assertEqual(result["unitScale"], 1)
        self.assertEqual(result["declaredUnits"], ezdxf.units.IN)
        self.assertEqual(result["inputUnits"], "mm")
        imported = result["shapes"][0]
        actual = math.hypot(imported["points"][1]["x"] - imported["points"][0]["x"], imported["points"][1]["y"] - imported["points"][0]["y"])
        self.assertAlmostEqual(actual, expected, places=6)
        self.assertEqual(imported["sourceHandle"], line.dxf.handle)
        auto = worker.execute(self.request("read", {**payload, "inputUnits": "auto"}))
        self.assertAlmostEqual(auto["unitScale"], 25.4)
        for name, scale in [("cm", 10), ("m", 1000), ("inch", 25.4)]:
            reread = worker.execute(self.request("read", {**payload, "inputUnits": name}))
            self.assertEqual(reread["unitScale"], scale)
        exported = worker.execute(self.request("write", {
            "scheme": {"shapes": []}, "outputFormat": "dxf", "sources": [{
                "inputPath": str(original), "normalizedPath": str(self.root / "normalized.dxf"),
                "source": source, "replacedHandles": [],
            }],
        }))
        check = ezdxf.readfile(exported["outputPath"])
        entity = list(check.modelspace().query("INSERT"))[0]
        restored = list(entity.virtual_entities())[0]
        self.assertAlmostEqual(restored.dxf.start.distance(restored.dxf.end), expected, places=6)

    def test_invalid_import_units_do_not_silently_change_scale(self):
        doc = ezdxf.new("R2018")
        with self.assertRaises(worker.CadError) as caught:
            worker.preview(doc, {"id": "source"}, "invalid")
        self.assertEqual(caught.exception.code, "CAD_INVALID_UNITS")

    def test_metre_units_bulges_blocks_text_and_stable_handles(self):
        doc = ezdxf.new("R2018")
        doc.units = ezdxf.units.M
        doc.layers.new("中文图层")
        block = doc.blocks.new("含曲线的块")
        block.add_line((0, 0), (2.5, 6), dxfattribs={"layer": "中文图层"})
        block.add_arc((0, 0), 1, 0, 90)
        doc.modelspace().add_blockref(block.name, (10, 20))
        doc.modelspace().add_lwpolyline([(0, 0, 1), (2, 0, 0)], format="xyb")
        doc.modelspace().add_text("车位 A01", dxfattribs={"height": .3})
        original = self.root / "米制原图.dxf"
        doc.saveas(original)
        request = self.request("read", {"inputPath": str(original), "source": {"id": "source"}, "inputUnits": "auto"})
        result = worker.execute(request)
        self.assertEqual(result["unitScale"], 1000)
        self.assertEqual(len(result["shapes"]), 4)
        line = next(s for s in result["shapes"] if s["entityType"] == "AcDbLine")
        self.assertEqual(line["points"], [{"x": 10000, "y": 20000}, {"x": 12500, "y": 26000}])
        arc = next(s for s in result["shapes"] if s["entityType"] == "AcDbArc")
        self.assertEqual(arc["arcRadius"], 1000)
        polyline = next(s for s in result["shapes"] if s["entityType"] == "AcDbPolyline")
        self.assertGreater(len(polyline["points"]), 8)
        self.assertTrue(any(s["label"] == "车位 A01" for s in result["shapes"]))
        self.assertTrue((self.root / "normalized.dxf").is_file())
        repeated = worker.execute(request)
        self.assertEqual([s["sourceHandle"] for s in result["shapes"]], [s["sourceHandle"] for s in repeated["shapes"]])

    def test_inch_header_stays_millimetres_unless_auto_is_requested(self):
        doc = ezdxf.new("R2018")
        doc.units = ezdxf.units.IN
        doc.modelspace().add_line((0, 0), (249845.0894, 0))
        original = self.root / "inch-header.dxf"
        doc.saveas(original)
        base = {"inputPath": str(original), "source": {"id": "source"}}
        millimetres = worker.execute(self.request("read", base))
        self.assertEqual(millimetres["inputUnits"], "mm")
        self.assertEqual(millimetres["unitScale"], 1)
        self.assertEqual(millimetres["declaredUnits"], int(ezdxf.units.IN))
        self.assertAlmostEqual(millimetres["shapes"][0]["points"][1]["x"], 249845.0894)
        automatic = worker.execute(self.request("read", {**base, "inputUnits": "auto"}))
        self.assertAlmostEqual(automatic["unitScale"], 25.4)
        self.assertAlmostEqual(automatic["shapes"][0]["points"][1]["x"], 249845.0894 * 25.4, places=2)

    def test_parking_geometry_holes_circle_and_chinese_labels(self):
        item = {"points": [{"x": 0, "y": 0}, {"x": 2500, "y": 0},
                           {"x": 2500, "y": 6000}, {"x": 0, "y": 6000}],
                "closed": True, "kind": "parking", "layer": "停车位", "label": "A01",
                "holes": [[{"x": 10, "y": 10}, {"x": 100, "y": 10}, {"x": 100, "y": 100}]]}
        circle = {"points": [{"x": 1, "y": 0}, {"x": -1, "y": 0}], "closed": True,
                  "layer": "圆", "arcCenter": {"x": 0, "y": 0}, "arcRadius": 1000,
                  "arcStart": 0, "arcSweep": math.tau}
        with patch.dict(os.environ, {"GARAGE_DWG_CONVERTER": "none"}):
            result = worker.execute(self.request("write", {
                "sources": [], "scheme": {"shapes": [item, circle]}, "outputFormat": "dxf"}))
        doc = ezdxf.readfile(result["outputPath"])
        self.assertEqual(doc.units, ezdxf.units.MM)
        self.assertEqual(len(doc.modelspace().query("LWPOLYLINE")), 2)
        self.assertEqual(len(doc.modelspace().query("CIRCLE")), 1)
        self.assertEqual(doc.modelspace().query("TEXT")[0].dxf.text, "A01")
        self.assertFalse(doc.audit().has_errors)

    def test_missing_converter_fails_without_relabelling_dxf(self):
        source = self.root / "source.dxf"
        ezdxf.new("R2018").saveas(source)
        output = self.root / "output.dwg"
        with patch.dict(os.environ, {"GARAGE_DWG_CONVERTER": "none"}):
            with self.assertRaises(worker.CadError) as caught:
                worker.convert(source, output)
        self.assertEqual(caught.exception.code, "CAD_CONVERTER_MISSING")
        self.assertFalse(output.exists())

    def test_converter_timeout_and_wrong_dwg_header_are_rejected(self):
        import subprocess
        output = self.root / "output.dwg"
        with patch.object(worker.subprocess, "run", side_effect=subprocess.TimeoutExpired(["converter"], 60)):
            with self.assertRaises(worker.CadError) as caught:
                worker.run_converter(["converter"], output)
        self.assertEqual(caught.exception.code, "CAD_CONVERSION_TIMEOUT")
        source = self.root / "source.dxf"
        source.write_text("DXF source")
        def bad_converter(_command, target):
            target.write_bytes(b"AC1015-wrong-version")
        with patch.dict(os.environ, {"GARAGE_DWG_CONVERTER": "libredwg", "GARAGE_DXF2DWG": str(source)}), patch.object(worker, "run_converter", side_effect=bad_converter):
            with self.assertRaises(worker.CadError) as caught:
                worker.convert(source, output)
        self.assertEqual(caught.exception.code, "CAD_DWG_VERSION_UNSUPPORTED")

    def test_closed_flags_and_endpoint_closure_keep_open_road_lines_open(self):
        doc = ezdxf.new("R2018")
        doc.units = ezdxf.units.MM
        msp = doc.modelspace()
        msp.add_lwpolyline([(0, 0), (100, 0), (100, 100), (0, 100)], close=True)
        msp.add_lwpolyline([(200, 0), (300, 0), (300, 100), (200, 100), (200.5, 0)])
        msp.add_lwpolyline([(400, 0), (500, 0), (500, 100), (400, 100)])
        result = worker.preview(doc, {"id": "source"})
        self.assertEqual([s["closed"] for s in result["shapes"]], [True, True, False])
        self.assertTrue(result["shapes"][1]["closureInferred"])
        self.assertEqual(len(result["shapes"][1]["points"]), 4)

    def test_hatch_holes_nested_islands_and_separate_regions(self):
        doc = ezdxf.new("R2018")
        doc.units = ezdxf.units.MM
        hatch = doc.modelspace().add_hatch(color=3)
        hatch.paths.add_polyline_path([(0, 0), (100, 0), (100, 100), (0, 100)], flags=1)
        hatch.paths.add_polyline_path([(20, 20), (80, 20), (80, 80), (20, 80)], flags=0)
        hatch.paths.add_polyline_path([(30, 30), (40, 30), (40, 40), (30, 40)], flags=0)
        hatch.paths.add_polyline_path([(200, 0), (300, 0), (300, 100), (200, 100)], flags=1)
        result = worker.preview(doc, {"id": "source"})
        self.assertEqual(len(result["shapes"]), 3)
        self.assertEqual(sorted(len(s["holes"]) for s in result["shapes"]), [0, 0, 1])
        self.assertTrue(all(s["closed"] and s["appearance"]["fillType"] == "solid" for s in result["shapes"]))
        self.assertTrue(all(s["sourceHandle"] == hatch.dxf.handle for s in result["shapes"]))
        target = ezdxf.new("R2018")
        worker.write_shape(target, result["shapes"][0])
        self.assertEqual(len(target.modelspace().query("HATCH")), 1)
        self.assertEqual(len(target.modelspace().query("HATCH")[0].paths), 2)

    def test_pattern_hatch_in_transformed_block_keeps_area_and_pattern(self):
        doc = ezdxf.new("R2018")
        doc.units = ezdxf.units.MM
        block = doc.blocks.new("带填充的块")
        hatch = block.add_hatch()
        hatch.set_pattern_fill("ANSI31", color=2)
        hatch.paths.add_polyline_path([(0, 0), (100, 0), (100, 50), (0, 50)])
        doc.modelspace().add_blockref(block.name, (1000, 2000), dxfattribs={"xscale": 2, "yscale": 2})
        result = worker.preview(doc, {"id": "source"})
        self.assertEqual(len(result["shapes"]), 1)
        area = result["shapes"][0]
        self.assertTrue(area["closed"])
        self.assertEqual(area["appearance"]["fillType"], "hatch")
        self.assertEqual(area["cadHatchPattern"], "ANSI31")
        self.assertEqual(min(p["x"] for p in area["points"]), 1000)
        self.assertEqual(max(p["y"] for p in area["points"]), 2100)


if __name__ == "__main__":
    unittest.main()

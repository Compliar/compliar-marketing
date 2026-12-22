#!/usr/bin/env python3
"""Generate the blank marketing freebie: a fire alarm inspection and servicing record.

This is a generic printable template for the public website. It is not a copy of
any certificate or log book layout used by the Compliar app.
"""

from __future__ import annotations

from pathlib import Path

from docx import Document
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "assets" / "documents"
PDF_PATH = OUT_DIR / "fire-alarm-inspection-servicing-record-template.pdf"
DOCX_PATH = OUT_DIR / "fire-alarm-inspection-servicing-record-template.docx"
PREVIEW_PATH = OUT_DIR / "fire-alarm-inspection-servicing-record-template-preview.webp"

NAVY = (0x1B / 255, 0x24 / 255, 0x30 / 255)
ORANGE = (0xE0 / 255, 0x7B / 255, 0x39 / 255)
MUTED = (0x5C / 255, 0x67 / 255, 0x73 / 255)
LINE = (0xC8 / 255, 0xC2 / 255, 0xB6 / 255)
CREAM = (0xF7 / 255, 0xF5 / 255, 0xF0 / 255)
BRAND_LINE = "Template from Compliar, compliar.co.uk"
TITLE = "Fire alarm inspection and servicing record"
DISCLAIMER = (
    "A blank starting point you can adapt. This is a generic record for your own "
    "paperwork. It is not issued by Compliar and it is not a substitute for the "
    "records your competent engineer and scheme require."
)

PAGE_W, PAGE_H = A4
LEFT = 16 * mm
RIGHT = PAGE_W - 16 * mm
WIDTH = RIGHT - LEFT


def _register_fonts() -> tuple[str, str]:
    candidates = [
        (
            "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
            "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
        ),
        (
            "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
            "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        ),
    ]
    for regular, bold in candidates:
        if Path(regular).exists() and Path(bold).exists():
            pdfmetrics.registerFont(TTFont("TemplateSans", regular))
            pdfmetrics.registerFont(TTFont("TemplateSans-Bold", bold))
            return "TemplateSans", "TemplateSans-Bold"
    return "Helvetica", "Helvetica-Bold"


FONT, FONT_BOLD = _register_fonts()


def _wrap(text: str, font: str, size: float, max_width: float) -> list[str]:
    words = text.split()
    lines: list[str] = []
    current = ""
    for word in words:
        trial = word if not current else current + " " + word
        if pdfmetrics.stringWidth(trial, font, size) <= max_width:
            current = trial
        else:
            if current:
                lines.append(current)
            current = word
    if current:
        lines.append(current)
    return lines


def _header(c: canvas.Canvas, page: int, pages: int) -> float:
    c.setFillColorRGB(*NAVY)
    c.rect(0, PAGE_H - 18 * mm, PAGE_W, 18 * mm, fill=1, stroke=0)
    c.setFillColorRGB(*ORANGE)
    c.rect(0, PAGE_H - 19.2 * mm, PAGE_W, 1.2 * mm, fill=1, stroke=0)
    c.setFillColorRGB(1, 1, 1)
    c.setFont(FONT_BOLD, 11)
    c.drawString(LEFT, PAGE_H - 11.5 * mm, TITLE)
    c.setFont(FONT, 8)
    c.drawRightString(RIGHT, PAGE_H - 11.5 * mm, f"Page {page} of {pages}")
    y = PAGE_H - 26 * mm
    c.setFillColorRGB(*MUTED)
    c.setFont(FONT, 8)
    c.drawString(LEFT, y, BRAND_LINE)
    return y - 6 * mm


def _footer(c: canvas.Canvas) -> None:
    c.setStrokeColorRGB(*LINE)
    c.setLineWidth(0.4)
    c.line(LEFT, 12 * mm, RIGHT, 12 * mm)
    c.setFillColorRGB(*MUTED)
    c.setFont(FONT, 7.5)
    c.drawString(LEFT, 7.5 * mm, BRAND_LINE)
    c.drawRightString(RIGHT, 7.5 * mm, "Blank template  ·  print on A4")


def _section(c: canvas.Canvas, y: float, number: str, heading: str) -> float:
    c.setFillColorRGB(*NAVY)
    c.roundRect(LEFT, y - 6.2 * mm, WIDTH, 7.4 * mm, 1.2 * mm, fill=1, stroke=0)
    c.setFillColorRGB(1, 1, 1)
    c.setFont(FONT_BOLD, 9)
    c.drawString(LEFT + 3 * mm, y - 4.2 * mm, f"{number}   {heading}")
    return y - 11 * mm


def _label_line(c: canvas.Canvas, y: float, label: str, x: float, width: float) -> float:
    c.setFillColorRGB(*MUTED)
    c.setFont(FONT, 7.5)
    c.drawString(x, y, label)
    c.setStrokeColorRGB(*LINE)
    c.setLineWidth(0.6)
    c.line(x, y - 5.4 * mm, x + width, y - 5.4 * mm)
    return y - 10.2 * mm


def _pair(c: canvas.Canvas, y: float, left_label: str, right_label: str) -> float:
    gap = 6 * mm
    col = (WIDTH - gap) / 2
    _label_line(c, y, left_label, LEFT, col)
    _label_line(c, y, right_label, LEFT + col + gap, col)
    return y - 10.2 * mm


def _box(c: canvas.Canvas, y: float, height: float, hint: str) -> float:
    c.setStrokeColorRGB(*LINE)
    c.setFillColorRGB(*CREAM)
    c.setLineWidth(0.7)
    c.roundRect(LEFT, y - height, WIDTH, height, 1.5 * mm, fill=1, stroke=1)
    c.setFillColorRGB(*MUTED)
    c.setFont(FONT, 8)
    c.drawString(LEFT + 3 * mm, y - 5 * mm, hint)
    return y - height - 4 * mm


def _check_row(c: canvas.Canvas, y: float, items: list[str]) -> float:
    c.setFont(FONT, 8)
    x = LEFT
    for item in items:
        c.setStrokeColorRGB(*NAVY)
        c.setLineWidth(0.8)
        c.rect(x, y - 1.2 * mm, 3.4 * mm, 3.4 * mm, fill=0, stroke=1)
        c.setFillColorRGB(*NAVY)
        c.drawString(x + 5 * mm, y, item)
        x += pdfmetrics.stringWidth(item, FONT, 8) + 14 * mm
    return y - 8 * mm


def build_pdf() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    c = canvas.Canvas(str(PDF_PATH), pagesize=A4)
    c.setTitle(TITLE)
    c.setAuthor("Compliar")
    c.setSubject("Blank fire alarm inspection and servicing record template")

    # Page 1
    y = _header(c, 1, 2)
    c.setFillColorRGB(*NAVY)
    text = DISCLAIMER
    for line in _wrap(text, FONT, 8, WIDTH):
        c.setFont(FONT, 8)
        c.setFillColorRGB(*MUTED)
        c.drawString(LEFT, y, line)
        y -= 4 * mm
    y -= 2 * mm

    y = _section(c, y, "1", "Company details")
    y = _pair(c, y, "Company name", "Telephone")
    y = _pair(c, y, "Address", "Email")
    y = _pair(c, y, "Engineer name", "Engineer ID or card number (if used)")

    y = _section(c, y, "2", "Site and system details")
    y = _pair(c, y, "Customer or responsible person", "Site contact")
    y = _label_line(c, y, "Site name and address", LEFT, WIDTH)
    y = _pair(c, y, "System category (for example M, L2, P1)", "System type (for example conventional or addressable)")
    y = _pair(c, y, "Panel make and model", "Number of zones or loops")
    y = _pair(c, y, "Date of this visit", "Date of last visit")
    y = _pair(c, y, "Visit type (inspection, servicing, call-out)", "Next visit due")

    y = _section(c, y, "3", "The work done")
    c.setFillColorRGB(*NAVY)
    c.setFont(FONT, 8)
    c.drawString(LEFT, y, "Tick what was covered on this visit, then add notes below.")
    y -= 6 * mm
    y = _check_row(
        c,
        y,
        ["Visual inspection", "Call points", "Detectors", "Sounders"],
    )
    y = _check_row(
        c,
        y,
        ["Panel and power supply", "Standby batteries", "Log book reviewed", "Cause and effect"],
    )
    y = _box(
        c,
        y,
        42 * mm,
        "Notes on the work done, devices tested, readings taken and anything left outstanding.",
    )
    _footer(c)
    c.showPage()

    # Page 2
    y = _header(c, 2, 2)
    y = _section(c, y, "4", "Defects found")
    y = _box(
        c,
        y,
        48 * mm,
        "List each defect: location, device or circuit, what was found, and whether it was made safe.",
    )
    y = _pair(c, y, "Were any defects found?  Yes / No", "Was the system left working?  Yes / No / Partial")

    y = _section(c, y, "5", "Recommendations")
    y = _box(
        c,
        y,
        42 * mm,
        "Recommended further work, parts, or a return visit. Note anything the customer should arrange.",
    )

    y = _section(c, y, "6", "Engineer's signature and date")
    y = _pair(c, y, "Engineer name (print)", "Date")
    y -= 2 * mm
    c.setFillColorRGB(*MUTED)
    c.setFont(FONT, 7.5)
    c.drawString(LEFT, y, "Engineer signature")
    c.setStrokeColorRGB(*LINE)
    c.setLineWidth(0.7)
    c.rect(LEFT, y - 22 * mm, WIDTH * 0.62, 20 * mm, fill=0, stroke=1)
    c.drawString(LEFT + WIDTH * 0.66, y, "Customer or site contact signature (optional)")
    c.rect(LEFT + WIDTH * 0.66, y - 22 * mm, WIDTH * 0.34, 20 * mm, fill=0, stroke=1)
    y -= 28 * mm
    c.setFillColorRGB(*MUTED)
    c.setFont(FONT, 8)
    note = (
        "Keep a copy with the site records. Compliar keeps job records for contractors; "
        "competent engineers and the scheme remain responsible for the work."
    )
    for line in _wrap(note, FONT, 8, WIDTH):
        c.drawString(LEFT, y, line)
        y -= 4 * mm
    _footer(c)
    c.save()


def _set_run_font(run, name: str = "Calibri", size: int = 11, bold: bool = False, color: RGBColor | None = None) -> None:
    run.font.name = name
    run._element.rPr.rFonts.set(qn("w:eastAsia"), name)
    run.font.size = Pt(size)
    run.bold = bold
    if color is not None:
        run.font.color.rgb = color


def _shade(cell, hex_color: str) -> None:
    tc = cell._tc
    tcPr = tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:fill"), hex_color)
    shd.set(qn("w:val"), "clear")
    tcPr.append(shd)


def _set_cell_border(cell) -> None:
    tc = cell._tc
    tcPr = tc.get_or_add_tcPr()
    tcBorders = OxmlElement("w:tcBorders")
    for edge in ("top", "left", "bottom", "right"):
        element = OxmlElement(f"w:{edge}")
        element.set(qn("w:val"), "single")
        element.set(qn("w:sz"), "4")
        element.set(qn("w:color"), "C8C2B6")
        tcBorders.append(element)
    tcPr.append(tcBorders)


def _add_heading_row(table, text: str) -> None:
    row = table.add_row()
    cell = row.cells[0]
    cell.merge(row.cells[1])
    cell.text = ""
    p = cell.paragraphs[0]
    run = p.add_run(text)
    _set_run_font(run, size=11, bold=True, color=RGBColor(0xFF, 0xFF, 0xFF))
    _shade(cell, "1B2430")
    _set_cell_border(cell)


def _add_field_row(table, left: str, right: str | None = None) -> None:
    row = table.add_row()
    if right is None:
        cell = row.cells[0]
        cell.merge(row.cells[1])
        cell.text = ""
        p = cell.paragraphs[0]
        label = p.add_run(left + "\n")
        _set_run_font(label, size=9, color=RGBColor(0x5C, 0x67, 0x73))
        blank = p.add_run(" ")
        _set_run_font(blank, size=12)
        _set_cell_border(cell)
        return
    for cell, label_text in ((row.cells[0], left), (row.cells[1], right)):
        cell.text = ""
        p = cell.paragraphs[0]
        label = p.add_run(label_text + "\n")
        _set_run_font(label, size=9, color=RGBColor(0x5C, 0x67, 0x73))
        blank = p.add_run(" ")
        _set_run_font(blank, size=12)
        _set_cell_border(cell)


def _add_notes_row(table, hint: str, lines: int = 5) -> None:
    row = table.add_row()
    cell = row.cells[0]
    cell.merge(row.cells[1])
    cell.text = ""
    p = cell.paragraphs[0]
    run = p.add_run(hint)
    _set_run_font(run, size=9, color=RGBColor(0x5C, 0x67, 0x73))
    for _ in range(lines):
        extra = cell.add_paragraph("")
        extra.paragraph_format.space_after = Pt(8)
    _shade(cell, "F7F5F0")
    _set_cell_border(cell)


def build_docx() -> None:
    doc = Document()
    section = doc.sections[0]
    section.page_width = Cm(21.0)
    section.page_height = Cm(29.7)
    section.left_margin = Cm(1.6)
    section.right_margin = Cm(1.6)
    section.top_margin = Cm(1.5)
    section.bottom_margin = Cm(1.5)

    header = section.header.paragraphs[0]
    header.alignment = WD_ALIGN_PARAGRAPH.LEFT
    run = header.add_run(BRAND_LINE)
    _set_run_font(run, size=9, color=RGBColor(0x5C, 0x67, 0x73))

    footer = section.footer.paragraphs[0]
    footer.alignment = WD_ALIGN_PARAGRAPH.LEFT
    run = footer.add_run(BRAND_LINE + "  ·  Blank template")
    _set_run_font(run, size=8, color=RGBColor(0x5C, 0x67, 0x73))

    title = doc.add_paragraph()
    run = title.add_run(TITLE)
    _set_run_font(run, size=18, bold=True, color=RGBColor(0x1B, 0x24, 0x30))

    intro = doc.add_paragraph()
    run = intro.add_run(DISCLAIMER)
    _set_run_font(run, size=10, color=RGBColor(0x5C, 0x67, 0x73))

    table = doc.add_table(rows=0, cols=2)
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = True

    _add_heading_row(table, "1    Company details")
    _add_field_row(table, "Company name", "Telephone")
    _add_field_row(table, "Address", "Email")
    _add_field_row(table, "Engineer name", "Engineer ID or card number (if used)")

    _add_heading_row(table, "2    Site and system details")
    _add_field_row(table, "Customer or responsible person", "Site contact")
    _add_field_row(table, "Site name and address")
    _add_field_row(
        table,
        "System category (for example M, L2, P1)",
        "System type (for example conventional or addressable)",
    )
    _add_field_row(table, "Panel make and model", "Number of zones or loops")
    _add_field_row(table, "Date of this visit", "Date of last visit")
    _add_field_row(table, "Visit type (inspection, servicing, call-out)", "Next visit due")

    _add_heading_row(table, "3    The work done")
    _add_notes_row(
        table,
        "Tick or list what was covered: visual inspection, call points, detectors, "
        "sounders, panel and power supply, standby batteries, log book, cause and effect. "
        "Add notes on devices tested, readings taken and anything left outstanding.",
        lines=6,
    )

    _add_heading_row(table, "4    Defects found")
    _add_notes_row(
        table,
        "List each defect: location, device or circuit, what was found, and whether it was made safe.",
        lines=6,
    )
    _add_field_row(table, "Were any defects found?  Yes / No", "Was the system left working?  Yes / No / Partial")

    _add_heading_row(table, "5    Recommendations")
    _add_notes_row(
        table,
        "Recommended further work, parts, or a return visit. Note anything the customer should arrange.",
        lines=5,
    )

    _add_heading_row(table, "6    Engineer's signature and date")
    _add_field_row(table, "Engineer name (print)", "Date")
    _add_field_row(table, "Engineer signature", "Customer or site contact signature (optional)")

    close = doc.add_paragraph()
    run = close.add_run(
        "Keep a copy with the site records. Compliar keeps job records for contractors; "
        "competent engineers and the scheme remain responsible for the work."
    )
    _set_run_font(run, size=9, color=RGBColor(0x5C, 0x67, 0x73))

    doc.save(DOCX_PATH)


def build_preview() -> None:
    import pymupdf
    from PIL import Image

    doc = pymupdf.open(PDF_PATH)
    page = doc[0]
    pix = page.get_pixmap(matrix=pymupdf.Matrix(2, 2), alpha=False)
    png_path = PREVIEW_PATH.with_suffix(".png")
    pix.save(png_path)
    image = Image.open(png_path).convert("RGB")
    image.save(PREVIEW_PATH, "WEBP", quality=82, method=6)
    png_path.unlink()
    doc.close()


def main() -> None:
    build_pdf()
    build_docx()
    build_preview()
    print(f"Wrote {PDF_PATH.relative_to(ROOT)}")
    print(f"Wrote {DOCX_PATH.relative_to(ROOT)}")
    print(f"Wrote {PREVIEW_PATH.relative_to(ROOT)}")


if __name__ == "__main__":
    main()

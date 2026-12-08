"""Generate the public ATS PDFs from the Career Hub's reviewed data."""

import argparse
import json
from pathlib import Path
from xml.sax.saxutils import escape, quoteattr

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import Paragraph, SimpleDocTemplate

ROOT = Path(__file__).resolve().parents[1]


def build(profile, career, destination):
    styles = {}
    for kind, font, size, leading, gap in [
        ("name", "Career Bold", 21, 25, 4),
        ("role", "Career Bold", 14, 18, 6),
        ("section", "Career Bold", 12, 14, 4),
        ("job", "Career Bold", 10, 13, 2),
        ("body", "Career Regular", 10, 12.5, 3),
    ]:
        styles[kind] = ParagraphStyle(
            kind,
            fontName=font,
            fontSize=size,
            leading=leading,
            spaceAfter=gap,
            spaceBefore=6 if kind == "section" else 0,
            keepWithNext=kind in {"section", "job"},
            textColor=colors.HexColor("#202020"),
        )

    story = []

    def add(text, kind="body"):
        story.append(Paragraph(escape(text.replace("—", "-").replace("·", "|")), styles[kind]))

    add(career["name"], "name")
    add(profile["title"], "role")
    add(f'{career["location"]} | https://renatajoin.com/carreira/{profile["id"]}/')
    add(career["linkedin"])
    add("Resumo profissional", "section")
    add(profile["summary"])
    add("Competências aplicadas", "section")
    add(", ".join(profile["skills"]))
    for category, topics in profile["knowledge"].items():
        add(career["knowledgeLabels"][category], "job")
        add("; ".join(topics))
    add("Experiência profissional", "section")
    for key, highlights in profile["experience"].items():
        entry = career["experience"][key]
        add(entry["title"], "job")
        for highlight in highlights:
            add(f'- {entry["highlights"][highlight]}')
    add("Projetos selecionados", "section")
    for key in profile["cases"]:
        project = career["cases"][key]
        add(f'{project["title"]} - {project["category"]}', "job")
        add(project["summary"])
    add("Formação acadêmica", "section")
    for entry in career["education"]:
        line = f'{entry["course"]}, {entry["institution"]}'
        if "year" in entry:
            line += f' — graduação concluída em {entry["year"]}'
        add(line)

    add("Formação complementar e certificações", "section")
    for course in profile["training"]:
        add(career["training"]["courses"][course])
    credential = quoteattr(career["training"]["credential"])
    issuer = escape(career["training"]["issuer"])
    story.append(
        Paragraph(f'<link href={credential}>Validar certificado {issuer}</link>', styles["body"])
    )

    document = SimpleDocTemplate(
        str(destination),
        pagesize=A4,
        leftMargin=17 * mm,
        rightMargin=17 * mm,
        topMargin=15 * mm,
        bottomMargin=15 * mm,
        title=f'{career["name"]} | {profile["title"]}',
        author=career["name"],
        invariant=True,
    )
    document.build(story)
    if document.page != 1:
        raise ValueError(f'{profile["id"]}: esperado PDF de uma página')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--regular", required=True, help="Fonte TrueType regular")
    parser.add_argument("--bold", required=True, help="Fonte TrueType em negrito")
    args = parser.parse_args()
    pdfmetrics.registerFont(TTFont("Career Regular", args.regular))
    pdfmetrics.registerFont(TTFont("Career Bold", args.bold))

    career = json.loads((ROOT / "src/data/career-public.json").read_text(encoding="utf-8"))
    output = ROOT / "public/documents/carreira"
    output.mkdir(parents=True, exist_ok=True)
    for profile in career["profiles"]:
        build(profile, career, output / f'renata-araujo-{profile["id"]}.pdf')


if __name__ == "__main__":
    main()

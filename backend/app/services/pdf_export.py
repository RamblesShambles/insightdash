import io
from datetime import datetime, timezone

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.platypus import (
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)


def generate_dashboard_pdf(
    title: str,
    widgets: list[dict],
    created_at: str | None = None,
) -> bytes:
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=landscape(A4),
        topMargin=0.5 * inch,
        bottomMargin=0.5 * inch,
        leftMargin=0.75 * inch,
        rightMargin=0.75 * inch,
    )

    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        "DashTitle",
        parent=styles["Title"],
        fontSize=24,
        textColor=colors.HexColor("#3B82F6"),
        spaceAfter=6,
    )
    subtitle_style = ParagraphStyle(
        "DashSubtitle",
        parent=styles["Normal"],
        fontSize=10,
        textColor=colors.gray,
        spaceAfter=20,
    )
    widget_title_style = ParagraphStyle(
        "WidgetTitle",
        parent=styles["Heading2"],
        fontSize=14,
        textColor=colors.HexColor("#1F2937"),
        spaceBefore=16,
        spaceAfter=8,
    )

    elements = []

    elements.append(Paragraph(title, title_style))
    export_time = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
    subtitle_text = f"Exported on {export_time}"
    if created_at:
        subtitle_text += f" | Created: {created_at[:10]}"
    elements.append(Paragraph(subtitle_text, subtitle_style))

    if not widgets:
        elements.append(Spacer(1, 20))
        elements.append(Paragraph("This dashboard has no widgets.", styles["Normal"]))
    else:
        for widget in widgets:
            config = widget.get("config", {})
            w_title = config.get("title", widget.get("type", "Widget"))
            w_type = widget.get("type", "unknown")

            elements.append(Paragraph(f"{w_title} ({w_type})", widget_title_style))

            data = config.get("data") or config.get("sample_data") or []
            if data and isinstance(data, list) and isinstance(data[0], dict):
                headers = list(data[0].keys())
                table_data = [headers]
                for row in data[:50]:
                    table_data.append([str(row.get(h, "")) for h in headers])

                col_count = len(headers)
                available_width = landscape(A4)[0] - 1.5 * inch
                col_width = min(available_width / col_count, 2.5 * inch)

                table = Table(table_data, colWidths=[col_width] * col_count)
                table.setStyle(TableStyle([
                    ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#3B82F6")),
                    ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                    ("FONTSIZE", (0, 0), (-1, 0), 9),
                    ("FONTSIZE", (0, 1), (-1, -1), 8),
                    ("ALIGN", (0, 0), (-1, -1), "LEFT"),
                    ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#E5E7EB")),
                    ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#F9FAFB")]),
                    ("TOPPADDING", (0, 0), (-1, -1), 4),
                    ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
                ]))
                elements.append(table)
            else:
                info_parts = []
                if "value" in config:
                    info_parts.append(f"Value: {config['value']}")
                if "trend" in config:
                    info_parts.append(f"Trend: {config['trend']}")
                if "color_scheme" in config:
                    info_parts.append(f"Color scheme: {config['color_scheme']}")
                if info_parts:
                    elements.append(Paragraph(" | ".join(info_parts), styles["Normal"]))
                else:
                    elements.append(Paragraph(
                        f"Widget type: {w_type} (visual charts are rendered in the browser)",
                        styles["Normal"],
                    ))

            elements.append(Spacer(1, 8))

    doc.build(elements)
    buffer.seek(0)
    return buffer.read()

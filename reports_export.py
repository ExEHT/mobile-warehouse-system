"""Manager-only Word and PDF exports for the existing report filters."""
from datetime import date, datetime
from io import BytesIO
import os
from xml.sax.saxutils import escape

import psycopg
from psycopg.rows import dict_row
from flask import Blueprint, abort, make_response, request, session, send_file
from docx.oxml.ns import qn

bp = Blueprint("report_exports", __name__)

def _authorized():
    if not session.get("user_id"):
        abort(401)
    if session.get("role") != "MANAGER":
        abort(403)

def _data():
    try:
        start = date.fromisoformat(request.args["start_date"]) if request.args.get("start_date") else None
        end = date.fromisoformat(request.args["end_date"]) if request.args.get("end_date") else None
        kind = request.args.get("transaction_type", "").upper()
        if kind not in ("", "IN", "OUT", "TRANSFER") or (start and end and start > end):
            abort(400)
    except ValueError:
        abort(400)
    url = os.getenv("DATABASE_URL")
    if not url:
        abort(503)
    with psycopg.connect(url, row_factory=dict_row, connect_timeout=8) as conn:
        stats = conn.execute("""
            SELECT (SELECT COUNT(*) FROM products WHERE is_active) AS product_count,
                   (SELECT COALESCE(SUM(quantity),0) FROM stock) AS total_stock,
                   (SELECT COUNT(*) FROM stock WHERE critical_level>0 AND quantity<=critical_level) AS critical_count,
                   (SELECT COUNT(*) FROM stock_transactions
                    WHERE (%s::date IS NULL OR created_at::date >= %s::date)
                      AND (%s::date IS NULL OR created_at::date <= %s::date)
                      AND (%s='' OR transaction_type=%s)) AS transaction_count
        """,(start,start,end,end,kind,kind)).fetchone()
        movements = conn.execute("""
            SELECT t.created_at,p.product_code,p.product_name,t.transaction_type,t.quantity,u.full_name
            FROM stock_transactions t JOIN products p USING(product_id)
            JOIN users u ON u.user_id=t.user_id
            WHERE (%s::date IS NULL OR t.created_at::date >= %s::date)
              AND (%s::date IS NULL OR t.created_at::date <= %s::date)
              AND (%s='' OR t.transaction_type=%s)
            ORDER BY t.created_at DESC LIMIT 1000
        """,(start,start,end,end,kind,kind)).fetchall()
        critical = conn.execute("""
            SELECT p.product_code,p.product_name,w.warehouse_name,l.location_code,
                   s.quantity,s.critical_level
            FROM stock s JOIN products p USING(product_id)
            JOIN locations l USING(location_id) JOIN warehouses w USING(warehouse_id)
            WHERE s.critical_level>0 AND s.quantity<=s.critical_level
            ORDER BY s.quantity-s.critical_level,p.product_name
        """).fetchall()
        by_type = conn.execute("""
            SELECT transaction_type,COALESCE(SUM(quantity),0) AS total,COUNT(*) AS count
            FROM stock_transactions
            WHERE (%s::date IS NULL OR created_at::date >= %s::date)
              AND (%s::date IS NULL OR created_at::date <= %s::date)
              AND (%s='' OR transaction_type=%s)
            GROUP BY transaction_type ORDER BY transaction_type
        """,(start,start,end,end,kind,kind)).fetchall()
    return stats, movements, critical, by_type, start, end

@bp.get("/reports/export/word")
def export_word():
    _authorized()
    try:
        from docx import Document
        from docx.shared import Inches, Pt, RGBColor
        from docx.oxml import OxmlElement
        from docx.oxml.ns import qn
    except ImportError:
        abort(503, "Word export dependency is not installed.")
    stats,movements,critical,by_type,start,end=_data()
    doc=Document()
    for style in doc.styles:
        try:
            style.font.name = "Arial"
            rpr = style._element.get_or_add_rPr()
            rfonts = rpr.rFonts
            if rfonts is None:
                rfonts = OxmlElement("w:rFonts")
                rpr.insert(0, rfonts)
            for key in ("ascii", "hAnsi", "cs", "eastAsia"):
                rfonts.set(qn("w:" + key), "Arial")
        except Exception:
            pass
    section=doc.sections[0]
    section.top_margin=Inches(.65); section.bottom_margin=Inches(.65)
    title=doc.add_heading("HBN Tech | Depo Yönetim Raporu",0)
    title.runs[0].font.color.rgb=RGBColor(91,28,48)
    doc.add_paragraph(f"Rapor dönemi: {start or 'Başlangıç belirtilmedi'} – {end or 'Bugün'}")
    doc.add_paragraph(f"Oluşturulma: {datetime.now().astimezone().strftime('%d.%m.%Y %H:%M %Z')}")
    doc.add_heading("Yönetici Özeti",level=1)
    doc.add_paragraph(f"Sistemde {stats['product_count']} aktif ürün ve toplam {stats['total_stock']} stok miktarı bulunmaktadır. Kritik seviyedeki ürün kaydı {stats['critical_count']}, seçilen dönemdeki işlem sayısı {stats['transaction_count']} olarak hesaplanmıştır.")
    table=doc.add_table(rows=1, cols=3); table.style="Light Shading Accent 1"
    for cell,text in zip(table.rows[0].cells,["Gösterge","Değer","Açıklama"]): cell.text=text
    for label,value,desc in [("Aktif ürün",stats["product_count"],"Katalogdaki aktif ürün sayısı"),("Toplam stok",stats["total_stock"],"Tüm konumlardaki miktar toplamı"),("Kritik stok",stats["critical_count"],"Minimum seviyede veya altında kayıt"),("İşlem",stats["transaction_count"],"Seçilen tarih ve işlem filtresi")]:
        cells=table.add_row().cells; cells[0].text=label; cells[1].text=str(value); cells[2].text=desc
    doc.add_heading("Hareket Değerlendirmesi",level=1)
    if by_type:
        for row in by_type: doc.add_paragraph(f"{row['transaction_type']}: {row['count']} işlem, toplam {row['total']} miktar.")
    else: doc.add_paragraph("Seçilen dönemde raporlanacak hareket bulunmamaktadır.")
    doc.add_heading("Kritik Stoklar",level=1)
    if critical:
        t=doc.add_table(rows=1,cols=5); t.style="Light Shading Accent 1"
        for c,v in zip(t.rows[0].cells,["Kod","Ürün","Depo","Mevcut","Minimum"]): c.text=v
        for r in critical:
            cells=t.add_row().cells
            for c,v in zip(cells,[r["product_code"],r["product_name"],r["warehouse_name"]+" / "+r["location_code"],r["quantity"],r["critical_level"]]): c.text=str(v)
    else: doc.add_paragraph("Kritik stok uyarısı bulunmamaktadır.")
    doc.add_heading("Stok Hareketleri",level=1)
    t=doc.add_table(rows=1,cols=5); t.style="Light Shading Accent 1"
    for c,v in zip(t.rows[0].cells,["Tarih","Ürün","İşlem","Miktar","Kullanıcı"]): c.text=v
    for r in movements:
        cells=t.add_row().cells
        for c,v in zip(cells,[r["created_at"].strftime("%d.%m.%Y %H:%M"),r["product_code"]+" – "+r["product_name"],r["transaction_type"],r["quantity"],r["full_name"]]): c.text=str(v)
    for paragraph in doc.paragraphs:
        for run in paragraph.runs:
            run.font.name = "Arial"
            rpr = run._element.get_or_add_rPr()
            rfonts = rpr.rFonts
            if rfonts is None:
                rfonts = OxmlElement("w:rFonts")
                rpr.insert(0, rfonts)
            for key in ("ascii", "hAnsi", "cs", "eastAsia"):
                rfonts.set("w:" + key, "Arial")
    for table_obj in doc.tables:
        for row_obj in table_obj.rows:
            for cell_obj in row_obj.cells:
                for paragraph in cell_obj.paragraphs:
                    for run in paragraph.runs:
                        run.font.name = "Arial"
                        rpr = run._element.get_or_add_rPr()
                        rfonts = rpr.rFonts
                        if rfonts is None:
                            rfonts = OxmlElement("w:rFonts")
                            rpr.insert(0, rfonts)
                        for key in ("ascii", "hAnsi", "cs", "eastAsia"):
                            rfonts.set("w:" + key, "Arial")
    out=BytesIO(); doc.save(out); out.seek(0)
    return send_file(out,as_attachment=True,download_name="HBN_Tech_Depo_Raporu.docx",mimetype="application/vnd.openxmlformats-officedocument.wordprocessingml.document")

@bp.get("/reports/export/pdf")
def export_pdf():
    _authorized()
    try:
        from reportlab.lib import colors
        from reportlab.lib.pagesizes import A4
        from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
        from reportlab.lib.units import mm
        from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak
        from reportlab.graphics.shapes import Drawing, String, Rect
        from reportlab.pdfbase import pdfmetrics
        from reportlab.pdfbase.ttfonts import TTFont
        import reportlab
        from pathlib import Path
    except ImportError:
        abort(503, "PDF export dependency is not installed.")
    stats,movements,critical,by_type,start,end=_data()
    font_dir = Path(reportlab.__file__).resolve().parent / "fonts"
    regular_font, bold_font = font_dir / "Vera.ttf", font_dir / "VeraBd.ttf"
    if not regular_font.exists() or not bold_font.exists():
        abort(503, "PDF için Unicode yazı tipi bulunamadı.")
    pdfmetrics.registerFont(TTFont("HBNVera", str(regular_font)))
    pdfmetrics.registerFont(TTFont("HBNVera-Bold", str(bold_font)))
    pdfmetrics.registerFontFamily("HBNVera", normal="HBNVera", bold="HBNVera-Bold", italic="HBNVera", boldItalic="HBNVera-Bold")
    out=BytesIO(); doc=SimpleDocTemplate(out,pagesize=A4,rightMargin=16*mm,leftMargin=16*mm,topMargin=16*mm,bottomMargin=16*mm)
    styles=getSampleStyleSheet()
    for style_name in ("Normal", "Title", "Heading1", "Heading2", "Heading3"):
        styles[style_name].fontName = "HBNVera"
    for style_name in ("Title", "Heading1", "Heading2"):
        styles[style_name].fontName = "HBNVera-Bold"
    title_style = ParagraphStyle(
        name="HBNTitle",
        parent=styles["Title"],
        fontName="HBNVera-Bold",
        textColor=colors.HexColor("#5b1c30"),
    )
    styles.add(title_style)
    story=[Paragraph("HBN Tech | Görsel Depo Raporu",styles["HBNTitle"]),Paragraph(f"Dönem: {start or 'Başlangıç belirtilmedi'} – {end or 'Bugün'}",styles["Normal"]),Spacer(1,8*mm)]
    data=[["Gösterge","Değer"],["Aktif ürün",str(stats["product_count"])],["Toplam stok",str(stats["total_stock"])],["Kritik stok kaydı",str(stats["critical_count"])],["İşlem sayısı",str(stats["transaction_count"])]]
    table=Table(data,colWidths=[75*mm,75*mm]); table.setStyle(TableStyle([("BACKGROUND",(0,0),(-1,0),colors.HexColor("#5b1c30")),("TEXTCOLOR",(0,0),(-1,0),colors.white),("GRID",(0,0),(-1,-1),.4,colors.HexColor("#d8c8cc")),("PADDING",(0,0),(-1,-1),7),("FONTNAME",(0,0),(-1,-1),"HBNVera"),("FONTNAME",(0,0),(-1,0),"HBNVera-Bold")])); story += [table,Spacer(1,8*mm),Paragraph("İşlem türlerine göre miktar",styles["Heading2"])]
    drawing=Drawing(165*mm,70*mm); maxval=max([float(r["total"]) for r in by_type] or [1]) or 1
    for i,r in enumerate(by_type):
        y=48*mm-i*17*mm; width=100*mm*float(r["total"])/maxval
        drawing.add(String(0,y+3*mm,str(r["transaction_type"]),fontName="HBNVera",fontSize=8))
        drawing.add(Rect(32*mm,y,width,7*mm,fillColor=colors.HexColor("#8b3d56"),strokeColor=None))
        drawing.add(String(135*mm,y+2*mm,str(r["total"]),fontName="HBNVera",fontSize=8))
    story += [drawing,Spacer(1,5*mm),Paragraph("Kritik stok kayıtları",styles["Heading2"])]
    crit=[["Ürün","Depo / Konum","Mevcut","Minimum"]]+[[r["product_name"],r["warehouse_name"]+" / "+r["location_code"],str(r["quantity"]),str(r["critical_level"])] for r in critical[:100]]
    crit = [[Paragraph(escape(str(v)), styles["Normal"]) for v in row] for row in crit]
    ct=Table(crit,repeatRows=1,colWidths=[55*mm,55*mm,25*mm,25*mm]); ct.setStyle(TableStyle([("BACKGROUND",(0,0),(-1,0),colors.HexColor("#5b1c30")),("TEXTCOLOR",(0,0),(-1,0),colors.white),("GRID",(0,0),(-1,-1),.3,colors.grey),("FONTSIZE",(0,0),(-1,-1),7),("FONTNAME",(0,0),(-1,-1),"HBNVera"),("FONTNAME",(0,0),(-1,0),"HBNVera-Bold"),("PADDING",(0,0),(-1,-1),4)])); story.append(ct)
    story += [Spacer(1,7*mm),Paragraph("Son stok hareketleri",styles["Heading2"])]
    rows=[["Tarih","Ürün","Tür","Miktar"]]+[[r["created_at"].strftime("%d.%m.%Y"),r["product_name"],r["transaction_type"],str(r["quantity"])] for r in movements[:150]]
    rows = [[Paragraph(escape(str(v)), styles["Normal"]) for v in row] for row in rows]
    mt=Table(rows,repeatRows=1,colWidths=[27*mm,85*mm,25*mm,23*mm]); mt.setStyle(TableStyle([("BACKGROUND",(0,0),(-1,0),colors.HexColor("#5b1c30")),("TEXTCOLOR",(0,0),(-1,0),colors.white),("GRID",(0,0),(-1,-1),.3,colors.grey),("FONTSIZE",(0,0),(-1,-1),7),("FONTNAME",(0,0),(-1,-1),"HBNVera"),("FONTNAME",(0,0),(-1,0),"HBNVera-Bold"),("PADDING",(0,0),(-1,-1),4)])); story.append(mt)
    doc.build(story); out.seek(0)
    return send_file(out,as_attachment=True,download_name="HBN_Tech_Depo_Raporu.pdf",mimetype="application/pdf")

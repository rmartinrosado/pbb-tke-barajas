#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Genera docs/Flujo_comunicacion_incidencias.pdf (procedimiento TKE-AENA de comunicación de incidencias).
Documento vivo: si cambia el procedimiento, se edita aquí y se regenera. No interviene en el diagnóstico del agente."""
import os
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib import colors
from reportlab.platypus import (SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, ListFlowable, ListItem)
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SAL = os.path.join(RAIZ, "docs", "Flujo_comunicacion_incidencias.pdf")

ORANGE = colors.HexColor("#c0622e")
ss = getSampleStyleSheet()
H1 = ParagraphStyle("H1", parent=ss["Title"], fontSize=15, textColor=ORANGE, spaceAfter=4)
SUB = ParagraphStyle("SUB", parent=ss["Normal"], fontSize=10, textColor=colors.HexColor("#444"), spaceAfter=10, leading=13)
H2 = ParagraphStyle("H2", parent=ss["Heading2"], fontSize=12, textColor=colors.HexColor("#1565c0"), spaceBefore=10, spaceAfter=4)
H3 = ParagraphStyle("H3", parent=ss["Heading3"], fontSize=10.5, spaceBefore=6, spaceAfter=2)
P = ParagraphStyle("P", parent=ss["Normal"], fontSize=9.5, leading=13, spaceAfter=3)
NOTE = ParagraphStyle("NOTE", parent=ss["Normal"], fontSize=8.5, textColor=colors.HexColor("#666"), leading=11, spaceBefore=8)

def tabla(filas, anchos):
    t = Table(filas, colWidths=anchos)
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), ORANGE), ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"), ("FONTSIZE", (0, 0), (-1, -1), 8.5),
        ("VALIGN", (0, 0), (-1, -1), "TOP"), ("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#ccc")),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#f6f2ee")]),
        ("LEFTPADDING", (0, 0), (-1, -1), 5), ("RIGHTPADDING", (0, 0), (-1, -1), 5),
        ("TOPPADDING", (0, 0), (-1, -1), 4), ("BOTTOMPADDING", (0, 0), (-1, -1), 4)]))
    return t

def pc(txt):
    return Paragraph(txt, ParagraphStyle("c", parent=P, spaceAfter=0))

def ol(items):
    return ListFlowable([ListItem(Paragraph(x, P), leftIndent=12) for x in items], bulletType="1", start="1")

def ul(items):
    return ListFlowable([ListItem(Paragraph(x, P), leftIndent=12) for x in items], bulletType="bullet")

doc = SimpleDocTemplate(SAL, pagesize=A4, topMargin=16*mm, bottomMargin=16*mm, leftMargin=18*mm, rightMargin=18*mm,
                        title="Flujo de comunicación de incidencias en pasarelas")
E = []
E.append(Paragraph("Flujo de comunicación de incidencias en pasarelas", H1))
E.append(Paragraph("Procedimiento TKE-AENA de comunicación, gestión y resolución de incidencias en pasarelas de embarque de pasajeros. "
                   "Documento organizativo (quién avisa a quién, registro y cierre de OT); no cambia el diagnóstico técnico en campo.", SUB))

E.append(Paragraph("1. Objeto y alcance", H2))
E.append(Paragraph("Describe la secuencia de comunicación desde la detección de una incidencia en una pasarela hasta su resolución y el "
                   "cierre de la orden de trabajo, y el protocolo específico ante una caída de la sala RCS.", P))

E.append(Paragraph("2. Intervinientes", H2))
E.append(tabla([[pc("<b>Interviniente</b>"), pc("<b>Función en el flujo</b>")],
    [pc("<b>AAHH</b> (agente de handling)"), pc("Detecta y comunica la incidencia.")],
    [pc("<b>Coordinador de vuelo</b>"), pc("Detecta y comunica la incidencia al Coordinador de Pasarelas.")],
    [pc("<b>Conductor de pasarelas</b>"), pc("Detecta la incidencia durante la operación y la comunica.")],
    [pc("<b>Coordinación de Pasarelas</b>"), pc("Recibe el aviso, lo traslada a CGA-Mtto. y, en paralelo, a Mtto-TKE si falla la comunicación con CGA. Registra el aviso.")],
    [pc("<b>CGA (Mtto. / OPS)</b>"), pc("Gestiona la incidencia: abre caso en SGC, abre la OT y avisa al servicio de mantenimiento de TKE.")],
    [pc("<b>Mantenimiento de pasarelas (TKE)</b>"), pc("Resuelve la incidencia y comunica la resolución a CGA para el cierre de la OT.")],
    [pc("<b>TKE Informática</b>"), pc("Interviene en el protocolo de caída de la sala RCS.")]], [55*mm, 110*mm]))

E.append(Paragraph("3. Flujo general de comunicación", H2))
E.append(Paragraph("Fase 1 · Detección — <i>Responsable: AAHH, coordinador de vuelo o conductor de pasarelas.</i>", H3))
E.append(ol(["Se detecta la incidencia en la pasarela.",
             "El conductor, el AAHH o el coordinador de vuelo comunica la incidencia al Coordinador de Pasarelas.",
             "El AAHH avisa a Coordinación de Pasarelas."]))
E.append(Paragraph("Fase 2 · Gestión — <i>Responsable: Coordinación de Pasarelas / CGA.</i>", H3))
E.append(ol(["El Coordinador de Pasarelas llama a CGA-Mtto. para comunicar la incidencia.",
             "Si falla la comunicación con CGA, el Coordinador de Pasarelas llama <b>en paralelo</b> a Mtto-TKE.",
             "El Coordinador de Pasarelas registra el aviso a CGA, indicando la <b>hora</b> y el <b>motivo</b>.",
             "CGA avisa a Mantenimiento."]))
E.append(Paragraph("Fase 3 · Resolución — <i>Responsable: CGA / Mantenimiento de pasarelas.</i>", H3))
E.append(ol(["CGA avisa al servicio de mantenimiento de pasarelas.",
             "CGA abre caso en SGC con la incidencia comunicada por conducción.",
             "CGA abre la orden de trabajo (OT).",
             "Mantenimiento de pasarelas soluciona el problema.",
             "Mantenimiento comunica a CGA la resolución de la incidencia para el cierre de la OT."]))

E.append(Spacer(1, 4))
E.append(Paragraph("Resumen del flujo", H3))
E.append(tabla([[pc("<b>Fase</b>"), pc("<b>Responsable</b>"), pc("<b>Acción clave</b>")],
    [pc("1 · Detección"), pc("AAHH / Coord. vuelo / Conductor"), pc("Comunicar la incidencia a Coordinación de Pasarelas.")],
    [pc("2 · Gestión"), pc("Coordinador de Pasarelas"), pc("Avisar a CGA-Mtto. (y a Mtto-TKE si falla CGA) y registrar hora y motivo.")],
    [pc("3 · Resolución"), pc("CGA / Mantenimiento"), pc("Abrir caso en SGC y OT, resolver la avería y comunicar la resolución para el cierre.")]],
    [30*mm, 55*mm, 80*mm]))

E.append(Paragraph("4. Protocolo específico: caída de la sala RCS", H2))
E.append(Paragraph("4.1 Inicio de la incidencia", H3))
E.append(Paragraph("El Coordinador de Pasarelas comunica, por teléfono, el inicio de la incidencia a:", P))
E.append(ul(["CGA Mtto.", "CGA OPS.", "TKE Informática."]))
E.append(Paragraph("4.2 Fin de la incidencia", H3))
E.append(Paragraph("El Coordinador de Pasarelas comunica, por teléfono, el fin de la incidencia a:", P))
E.append(ul(["CGA Mtto.", "CGA OPS."]))
E.append(Paragraph("4.3 Criterios de registro", H3))
E.append(ul(["Todo aviso a CGA debe quedar registrado con la <b>hora de comunicación</b> y el <b>motivo</b> de la incidencia.",
             "Toda incidencia gestionada debe tener <b>caso en SGC</b> y <b>orden de trabajo (OT)</b> asociada.",
             "La OT <b>solo se cierra</b> tras la comunicación expresa de la resolución por parte de Mantenimiento a CGA.",
             "Ante fallo de comunicación con CGA, la <b>llamada paralela a Mtto-TKE es obligatoria</b> para no demorar la intervención y asegurar el correcto nivel de servicio."]))

E.append(Paragraph("Fuente: procedimiento TKE-AENA «Flujo de comunicación de incidencias en pasarelas». Incorporado a la PWA el 18/12/2026. "
                   "Documentación operativa; no interviene en el diagnóstico técnico del agente.", NOTE))

doc.build(E)
print("PDF:", SAL, os.path.getsize(SAL), "bytes")

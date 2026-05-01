import json
from pathlib import Path

OUT = Path(__file__).with_name("top-docs-workflow-elements.json")

BLUE = "#a5d8ff"
GREEN = "#b2f2bb"
YELLOW = "#fff3bf"
ORANGE = "#ffd8a8"
PURPLE = "#d0bfff"
TEAL = "#c3fae8"
PINK = "#eebefa"
DARK = "#12363c"
MUTED = "#526260"

LANES = {
    "customer": {
        "x": 80,
        "y": 170,
        "w": 450,
        "h": 2000,
        "bg": "#dbe4ff",
        "stroke": "#91a7ff",
        "title": "Customer Facing Interface",
        "subtitle": "Discovery, intake, documents, payment and joining the call",
        "title_color": "#1c3c78",
    },
    "ops": {
        "x": 630,
        "y": 170,
        "w": 520,
        "h": 2000,
        "bg": "#d3f9d8",
        "stroke": "#69db7c",
        "title": "Ops Interface",
        "subtitle": "Lead ownership, triage, matching, booking and follow-up",
        "title_color": "#1b5e35",
    },
    "doctor": {
        "x": 1250,
        "y": 170,
        "w": 450,
        "h": 2000,
        "bg": "#fff3bf",
        "stroke": "#ffd43b",
        "title": "Doctor Network",
        "subtitle": "Specialist review, slot confirmation and consultation",
        "title_color": "#744900",
    },
    "integrations": {
        "x": 1800,
        "y": 170,
        "w": 480,
        "h": 2000,
        "bg": "#e5dbff",
        "stroke": "#9775fa",
        "title": "Automation & Integrations",
        "subtitle": "Manual fallback now; APIs when the workflow stabilizes",
        "title_color": "#4c2a85",
    },
}

elements = [
    {"type": "cameraUpdate", "width": 3000, "height": 2250, "x": 0, "y": 0},
    {
        "type": "text",
        "id": "title",
        "x": 80,
        "y": 42,
        "text": "Top Docs consultation workflow",
        "fontSize": 42,
        "strokeColor": DARK,
    },
    {
        "type": "text",
        "id": "subtitle",
        "x": 82,
        "y": 100,
        "text": "A spacious swimlane view of the WhatsApp-first concierge MVP, from request to post-consult follow-up",
        "fontSize": 22,
        "strokeColor": MUTED,
    },
]
nodes: dict[str, tuple[float, float, float, float]] = {}


def rect(
    id_: str,
    x: float,
    y: float,
    w: float,
    h: float,
    bg: str,
    stroke: str,
    label: str = "",
    font: int = 19,
    fill: str = "solid",
    opacity: int | None = None,
    stroke_width: int = 2,
):
    element = {
        "type": "rectangle",
        "id": id_,
        "x": x,
        "y": y,
        "width": w,
        "height": h,
        "backgroundColor": bg,
        "fillStyle": fill,
        "strokeColor": stroke,
        "strokeWidth": stroke_width,
        "roundness": {"type": 3},
    }
    if label:
        element["label"] = {"text": label, "fontSize": font}
    if opacity is not None:
        element["opacity"] = opacity
    elements.append(element)
    nodes[id_] = (x, y, w, h)


def ellipse(id_: str, x: float, y: float, w: float, h: float, bg: str, stroke: str, label: str):
    elements.append(
        {
            "type": "ellipse",
            "id": id_,
            "x": x,
            "y": y,
            "width": w,
            "height": h,
            "backgroundColor": bg,
            "fillStyle": "solid",
            "strokeColor": stroke,
            "strokeWidth": 2,
            "label": {"text": label, "fontSize": 19},
        }
    )
    nodes[id_] = (x, y, w, h)


def diamond(id_: str, x: float, y: float, w: float, h: float, bg: str, stroke: str, label: str):
    elements.append(
        {
            "type": "diamond",
            "id": id_,
            "x": x,
            "y": y,
            "width": w,
            "height": h,
            "backgroundColor": bg,
            "fillStyle": "solid",
            "strokeColor": stroke,
            "strokeWidth": 2,
            "label": {"text": label, "fontSize": 19},
        }
    )
    nodes[id_] = (x, y, w, h)


def text(id_: str, x: float, y: float, value: str, size: int, color: str):
    elements.append(
        {
            "type": "text",
            "id": id_,
            "x": x,
            "y": y,
            "text": value,
            "fontSize": size,
            "strokeColor": color,
        }
    )


def fixed_point(edge: str):
    return {
        "left": [0, 0.5],
        "right": [1, 0.5],
        "top": [0.5, 0],
        "bottom": [0.5, 1],
        "left_top": [0, 0.25],
        "left_bottom": [0, 0.75],
        "right_top": [1, 0.25],
        "right_bottom": [1, 0.75],
    }[edge]


def edge_point(id_: str, edge: str):
    x, y, w, h = nodes[id_]
    fp = fixed_point(edge)
    return x + fp[0] * w, y + fp[1] * h, fp


def arrow(
    id_: str,
    start: str,
    start_edge: str,
    end: str,
    end_edge: str,
    label: str | None = None,
    color: str = "#1e1e1e",
    dashed: bool = False,
    via: list[tuple[float, float]] | None = None,
):
    sx, sy, sfp = edge_point(start, start_edge)
    ex, ey, efp = edge_point(end, end_edge)
    points = [[0, 0]]
    if via:
        points.extend([[vx - sx, vy - sy] for vx, vy in via])
    points.append([ex - sx, ey - sy])
    element = {
        "type": "arrow",
        "id": id_,
        "x": sx,
        "y": sy,
        "width": ex - sx,
        "height": ey - sy,
        "points": points,
        "endArrowhead": "arrow",
        "strokeColor": color,
        "strokeWidth": 2,
        "startBinding": {"elementId": start, "fixedPoint": sfp},
        "endBinding": {"elementId": end, "fixedPoint": efp},
    }
    if dashed:
        element["strokeStyle"] = "dashed"
    if label:
        element["label"] = {"text": label, "fontSize": 16}
    elements.append(element)


for key, lane in LANES.items():
    rect(
        f"lane_{key}",
        lane["x"],
        lane["y"],
        lane["w"],
        lane["h"],
        lane["bg"],
        lane["stroke"],
        opacity=42 if key != "doctor" else 48,
    )
    rect(
        f"lane_{key}_header",
        lane["x"] + 24,
        lane["y"] + 22,
        lane["w"] - 48,
        90,
        "#ffffff",
        lane["stroke"],
        lane["title"],
        font=27,
        stroke_width=3,
    )
    text(
        f"lane_{key}_subtitle",
        lane["x"] + 38,
        lane["y"] + 128,
        lane["subtitle"],
        16,
        lane["title_color"],
    )

CX, OX, DX, IX = (LANES[k]["x"] for k in ["customer", "ops", "doctor", "integrations"])

ellipse("cust_discovery", CX + 60, 340, 330, 98, BLUE, "#1971c2", "Finds Top Docs\nlanding / Instagram / referral")
rect("cust_intake", CX + 60, 560, 330, 98, BLUE, "#1971c2", "Submits request\nname + WhatsApp + concern")
rect("ops_lead", OX + 95, 560, 330, 98, TEAL, "#0ca678", "Lead captured\nowner + stage + source")
diamond("ops_triage", OX + 135, 785, 250, 142, YELLOW, "#f59f00", "Urgency +\nspecialty fit?")
rect("cust_urgent", CX + 60, 790, 330, 98, ORANGE, "#f08c00", "Expedite consult\nsame / next day priority")
rect("ops_whatsapp", OX + 95, 1040, 330, 98, PURPLE, "#7950f2", "Open WhatsApp triage\nhuman concierge first")
rect("cust_reports", CX + 60, 1040, 330, 98, BLUE, "#1971c2", "Shares reports, consent\nand case context")
rect("int_whatsapp", IX + 75, 1040, 330, 98, PURPLE, "#7950f2", "WhatsApp Business\nmanual now, API later")
rect("ops_case", OX + 95, 1295, 330, 102, TEAL, "#0ca678", "Build case packet\nreports + key question")
rect("doc_review", DX + 60, 1295, 330, 102, YELLOW, "#f59f00", "Doctor reviews\ncase packet")
rect("int_storage", IX + 75, 1295, 330, 102, TEAL, "#0ca678", "Case file storage\nand audit trail")
diamond("ops_match", OX + 135, 1545, 250, 142, YELLOW, "#f59f00", "Right specialist\navailable?")
rect("doc_confirm", DX + 60, 1535, 330, 102, YELLOW, "#f59f00", "Confirms fit, time\nand preparation")
rect("doc_alternate", DX + 60, 1715, 330, 92, ORANGE, "#f08c00", "No fit or slot:\nalternate / waitlist")
rect("ops_offer", OX + 95, 1735, 330, 102, GREEN, "#2f9e44", "Offer slot + fee\nsend payment link")
rect("cust_pay", CX + 60, 1735, 330, 102, BLUE, "#1971c2", "Reviews slot\nand pays fee")
rect("int_razorpay", IX + 75, 1715, 330, 102, ORANGE, "#f08c00", "Razorpay link\nstatic now, API later")
rect("ops_paid", OX + 95, 1965, 330, 102, GREEN, "#2f9e44", "Payment confirmed\nappointment booked")
rect("cust_join", CX + 60, 1965, 330, 102, GREEN, "#2f9e44", "Receives Zoom link\nand joins consult")
rect("doc_consult", DX + 60, 1965, 330, 102, GREEN, "#2f9e44", "Conducts video consult\nnotes next step")
rect("int_zoom", IX + 75, 1965, 330, 102, PURPLE, "#7950f2", "Zoom + calendar\nmanual now, API later")
rect("ops_close", OX + 70, 2115, 380, 92, PINK, "#ae3ec9", "Close loop: feedback, follow-up,\nrecords and conversion metrics")

arrow("a_discovery_intake", "cust_discovery", "bottom", "cust_intake", "top")
arrow("a_intake_lead", "cust_intake", "right", "ops_lead", "left", "submit")
arrow("a_lead_triage", "ops_lead", "bottom", "ops_triage", "top")
arrow("a_triage_urgent", "ops_triage", "left", "cust_urgent", "right", "high urgency", "#f08c00")
arrow("a_urgent_whatsapp", "cust_urgent", "right_bottom", "ops_whatsapp", "left_top", color="#f08c00", via=[(530, 1000)])
arrow("a_triage_whatsapp", "ops_triage", "bottom", "ops_whatsapp", "top", "standard")
arrow("a_whatsapp_reports", "ops_whatsapp", "left_top", "cust_reports", "right_top", "ask")
arrow("a_reports_whatsapp", "cust_reports", "right_bottom", "ops_whatsapp", "left_bottom", "send")
arrow("a_whatsapp_integration", "ops_whatsapp", "right", "int_whatsapp", "left", color="#7950f2", dashed=True)
arrow("a_whatsapp_case", "ops_whatsapp", "bottom", "ops_case", "top")
arrow("a_reports_case", "cust_reports", "right", "ops_case", "left", "reports + consent")
arrow("a_case_review", "ops_case", "right", "doc_review", "left")
arrow("a_case_storage", "ops_case", "right_bottom", "int_storage", "left_bottom", color="#0ca678", dashed=True)
arrow("a_review_match", "doc_review", "left_bottom", "ops_match", "right_top")
arrow("a_case_match", "ops_case", "bottom", "ops_match", "top")
arrow("a_match_confirm", "ops_match", "right", "doc_confirm", "left", "yes")
arrow("a_match_alternate", "ops_match", "right_bottom", "doc_alternate", "left", "no / waitlist", "#f08c00", True, via=[(1190, 1760)])
arrow("a_alternate_whatsapp", "doc_alternate", "left_bottom", "ops_whatsapp", "right_bottom", color="#f08c00", dashed=True, via=[(1180, 1880), (1180, 1130)])
arrow("a_confirm_offer", "doc_confirm", "left_bottom", "ops_offer", "right_top")
arrow("a_offer_pay", "ops_offer", "left", "cust_pay", "right")
arrow("a_offer_razorpay", "ops_offer", "right", "int_razorpay", "left", color="#f08c00", dashed=True)
arrow("a_pay_paid", "cust_pay", "right_bottom", "ops_paid", "left_top")
arrow("a_razorpay_paid", "int_razorpay", "left_bottom", "ops_paid", "right_top", "webhook or manual verify", "#f08c00", True, via=[(1760, 1930)])
arrow("a_paid_join", "ops_paid", "left", "cust_join", "right")
arrow("a_paid_zoom", "ops_paid", "right", "int_zoom", "left", color="#7950f2", dashed=True)
arrow("a_zoom_consult", "int_zoom", "left", "doc_consult", "right")
arrow("a_join_consult", "cust_join", "right_bottom", "doc_consult", "left_bottom")
arrow("a_consult_close", "doc_consult", "left_bottom", "ops_close", "right")
arrow("a_close_storage", "ops_close", "right", "int_storage", "left_bottom", color="#0ca678", dashed=True, via=[(1740, 2160), (1740, 1365)])

OUT.write_text(json.dumps(elements, indent=2) + "\n")
print(f"Wrote {len(elements)} source elements to {OUT}")

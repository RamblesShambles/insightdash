import uuid
from datetime import datetime, timezone

from sqlalchemy.orm import Session

from app.models.template import Template
from app.models.dashboard import Dashboard
from app.models.widget import Widget


STARTER_TEMPLATES = [
    {
        "name": "Sales Dashboard",
        "description": "Track revenue, deal pipeline, and sales team performance with real-time KPIs and trend charts.",
        "category": "Sales",
        "thumbnail_url": "/templates/sales-thumb.svg",
        "is_public": True,
        "layout": {"columns": 12, "row_height": 80},
        "widget_configs": [
            {
                "type": "kpi_card",
                "config": {
                    "title": "Total Revenue",
                    "metric": "revenue",
                    "format": "currency",
                    "color": "#3B82F6",
                    "sample_value": 284500,
                    "trend": 12.5,
                },
                "position": {"x": 0, "y": 0, "w": 3, "h": 2},
            },
            {
                "type": "kpi_card",
                "config": {
                    "title": "Deals Closed",
                    "metric": "deals_closed",
                    "format": "number",
                    "color": "#10B981",
                    "sample_value": 47,
                    "trend": 8.3,
                },
                "position": {"x": 3, "y": 0, "w": 3, "h": 2},
            },
            {
                "type": "kpi_card",
                "config": {
                    "title": "Avg Deal Size",
                    "metric": "avg_deal_size",
                    "format": "currency",
                    "color": "#8B5CF6",
                    "sample_value": 6053,
                    "trend": -2.1,
                },
                "position": {"x": 6, "y": 0, "w": 3, "h": 2},
            },
            {
                "type": "kpi_card",
                "config": {
                    "title": "Win Rate",
                    "metric": "win_rate",
                    "format": "percent",
                    "color": "#F59E0B",
                    "sample_value": 68,
                    "trend": 3.2,
                },
                "position": {"x": 9, "y": 0, "w": 3, "h": 2},
            },
            {
                "type": "line_chart",
                "config": {
                    "title": "Revenue Over Time",
                    "x_axis": "month",
                    "y_axis": "revenue",
                    "color": "#3B82F6",
                    "sample_data": [
                        {"month": "Jan", "revenue": 32000},
                        {"month": "Feb", "revenue": 38000},
                        {"month": "Mar", "revenue": 45000},
                        {"month": "Apr", "revenue": 41000},
                        {"month": "May", "revenue": 52000},
                        {"month": "Jun", "revenue": 76500},
                    ],
                },
                "position": {"x": 0, "y": 2, "w": 8, "h": 4},
            },
            {
                "type": "pie_chart",
                "config": {
                    "title": "Revenue by Region",
                    "category": "region",
                    "value": "revenue",
                    "colors": ["#3B82F6", "#10B981", "#F59E0B", "#EF4444"],
                    "sample_data": [
                        {"region": "North America", "revenue": 120000},
                        {"region": "Europe", "revenue": 85000},
                        {"region": "Asia Pacific", "revenue": 52000},
                        {"region": "Latin America", "revenue": 27500},
                    ],
                },
                "position": {"x": 8, "y": 2, "w": 4, "h": 4},
            },
            {
                "type": "bar_chart",
                "config": {
                    "title": "Top Sales Reps",
                    "x_axis": "rep",
                    "y_axis": "revenue",
                    "color": "#8B5CF6",
                    "sample_data": [
                        {"rep": "Alice", "revenue": 62000},
                        {"rep": "Bob", "revenue": 55000},
                        {"rep": "Carol", "revenue": 48000},
                        {"rep": "Dave", "revenue": 41000},
                        {"rep": "Eve", "revenue": 38000},
                    ],
                },
                "position": {"x": 0, "y": 6, "w": 6, "h": 4},
            },
            {
                "type": "funnel_chart",
                "config": {
                    "title": "Sales Pipeline",
                    "stages": ["Leads", "Qualified", "Proposal", "Negotiation", "Closed"],
                    "colors": ["#3B82F6", "#60A5FA", "#93C5FD", "#BFDBFE", "#10B981"],
                    "sample_data": [
                        {"stage": "Leads", "value": 1200},
                        {"stage": "Qualified", "value": 800},
                        {"stage": "Proposal", "value": 450},
                        {"stage": "Negotiation", "value": 200},
                        {"stage": "Closed", "value": 120},
                    ],
                },
                "position": {"x": 6, "y": 6, "w": 6, "h": 4},
            },
        ],
    },
    {
        "name": "Marketing Analytics",
        "description": "Monitor campaign performance, website traffic, lead generation, and conversion funnels.",
        "category": "Marketing",
        "thumbnail_url": "/templates/marketing-thumb.svg",
        "is_public": True,
        "layout": {"columns": 12, "row_height": 80},
        "widget_configs": [
            {
                "type": "kpi_card",
                "config": {
                    "title": "Website Visitors",
                    "metric": "visitors",
                    "format": "number",
                    "color": "#3B82F6",
                    "sample_value": 48320,
                    "trend": 15.7,
                },
                "position": {"x": 0, "y": 0, "w": 3, "h": 2},
            },
            {
                "type": "kpi_card",
                "config": {
                    "title": "Leads Generated",
                    "metric": "leads",
                    "format": "number",
                    "color": "#10B981",
                    "sample_value": 1240,
                    "trend": 22.1,
                },
                "position": {"x": 3, "y": 0, "w": 3, "h": 2},
            },
            {
                "type": "kpi_card",
                "config": {
                    "title": "Conversion Rate",
                    "metric": "conversion_rate",
                    "format": "percent",
                    "color": "#8B5CF6",
                    "sample_value": 3.2,
                    "trend": 0.4,
                },
                "position": {"x": 6, "y": 0, "w": 3, "h": 2},
            },
            {
                "type": "kpi_card",
                "config": {
                    "title": "Cost per Lead",
                    "metric": "cpl",
                    "format": "currency",
                    "color": "#F59E0B",
                    "sample_value": 24.50,
                    "trend": -5.3,
                },
                "position": {"x": 9, "y": 0, "w": 3, "h": 2},
            },
            {
                "type": "line_chart",
                "config": {
                    "title": "Traffic Trends",
                    "x_axis": "week",
                    "y_axis": "visitors",
                    "color": "#3B82F6",
                    "sample_data": [
                        {"week": "W1", "visitors": 6800},
                        {"week": "W2", "visitors": 7200},
                        {"week": "W3", "visitors": 8100},
                        {"week": "W4", "visitors": 7500},
                        {"week": "W5", "visitors": 9200},
                        {"week": "W6", "visitors": 9520},
                    ],
                },
                "position": {"x": 0, "y": 2, "w": 8, "h": 4},
            },
            {
                "type": "pie_chart",
                "config": {
                    "title": "Traffic Sources",
                    "category": "source",
                    "value": "visitors",
                    "colors": ["#3B82F6", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6"],
                    "sample_data": [
                        {"source": "Organic", "visitors": 18500},
                        {"source": "Paid Search", "visitors": 12200},
                        {"source": "Social", "visitors": 8400},
                        {"source": "Referral", "visitors": 5600},
                        {"source": "Direct", "visitors": 3620},
                    ],
                },
                "position": {"x": 8, "y": 2, "w": 4, "h": 4},
            },
            {
                "type": "bar_chart",
                "config": {
                    "title": "Campaign Performance",
                    "x_axis": "campaign",
                    "y_axis": "leads",
                    "color": "#10B981",
                    "sample_data": [
                        {"campaign": "Email Q1", "leads": 340},
                        {"campaign": "PPC Brand", "leads": 280},
                        {"campaign": "Social Ads", "leads": 220},
                        {"campaign": "Content", "leads": 180},
                        {"campaign": "Webinar", "leads": 120},
                    ],
                },
                "position": {"x": 0, "y": 6, "w": 6, "h": 4},
            },
            {
                "type": "funnel_chart",
                "config": {
                    "title": "Marketing Funnel",
                    "stages": ["Visitors", "Leads", "MQL", "SQL", "Customer"],
                    "colors": ["#3B82F6", "#60A5FA", "#93C5FD", "#BFDBFE", "#10B981"],
                    "sample_data": [
                        {"stage": "Visitors", "value": 48320},
                        {"stage": "Leads", "value": 1240},
                        {"stage": "MQL", "value": 620},
                        {"stage": "SQL", "value": 310},
                        {"stage": "Customer", "value": 95},
                    ],
                },
                "position": {"x": 6, "y": 6, "w": 6, "h": 4},
            },
        ],
    },
    {
        "name": "Operations Overview",
        "description": "Monitor system uptime, support tickets, response times, and operational efficiency metrics.",
        "category": "Operations",
        "thumbnail_url": "/templates/operations-thumb.svg",
        "is_public": True,
        "layout": {"columns": 12, "row_height": 80},
        "widget_configs": [
            {
                "type": "kpi_card",
                "config": {
                    "title": "System Uptime",
                    "metric": "uptime",
                    "format": "percent",
                    "color": "#10B981",
                    "sample_value": 99.97,
                    "trend": 0.02,
                },
                "position": {"x": 0, "y": 0, "w": 3, "h": 2},
            },
            {
                "type": "kpi_card",
                "config": {
                    "title": "Open Tickets",
                    "metric": "open_tickets",
                    "format": "number",
                    "color": "#F59E0B",
                    "sample_value": 23,
                    "trend": -12.0,
                },
                "position": {"x": 3, "y": 0, "w": 3, "h": 2},
            },
            {
                "type": "kpi_card",
                "config": {
                    "title": "Avg Response Time",
                    "metric": "response_time",
                    "format": "duration",
                    "color": "#3B82F6",
                    "sample_value": 2.4,
                    "trend": -8.5,
                },
                "position": {"x": 6, "y": 0, "w": 3, "h": 2},
            },
            {
                "type": "kpi_card",
                "config": {
                    "title": "CSAT Score",
                    "metric": "csat",
                    "format": "number",
                    "color": "#8B5CF6",
                    "sample_value": 4.6,
                    "trend": 2.2,
                },
                "position": {"x": 9, "y": 0, "w": 3, "h": 2},
            },
            {
                "type": "line_chart",
                "config": {
                    "title": "Ticket Volume Over Time",
                    "x_axis": "day",
                    "y_axis": "tickets",
                    "color": "#F59E0B",
                    "sample_data": [
                        {"day": "Mon", "tickets": 42},
                        {"day": "Tue", "tickets": 38},
                        {"day": "Wed", "tickets": 55},
                        {"day": "Thu", "tickets": 47},
                        {"day": "Fri", "tickets": 35},
                        {"day": "Sat", "tickets": 12},
                        {"day": "Sun", "tickets": 8},
                    ],
                },
                "position": {"x": 0, "y": 2, "w": 6, "h": 4},
            },
            {
                "type": "bar_chart",
                "config": {
                    "title": "Tickets by Category",
                    "x_axis": "category",
                    "y_axis": "count",
                    "color": "#3B82F6",
                    "sample_data": [
                        {"category": "Bug Report", "count": 85},
                        {"category": "Feature Request", "count": 62},
                        {"category": "Support", "count": 48},
                        {"category": "Billing", "count": 30},
                        {"category": "Other", "count": 12},
                    ],
                },
                "position": {"x": 6, "y": 2, "w": 6, "h": 4},
            },
            {
                "type": "pie_chart",
                "config": {
                    "title": "Ticket Priority Distribution",
                    "category": "priority",
                    "value": "count",
                    "colors": ["#EF4444", "#F59E0B", "#3B82F6", "#6B7280"],
                    "sample_data": [
                        {"priority": "Critical", "count": 8},
                        {"priority": "High", "count": 25},
                        {"priority": "Medium", "count": 65},
                        {"priority": "Low", "count": 42},
                    ],
                },
                "position": {"x": 0, "y": 6, "w": 4, "h": 4},
            },
            {
                "type": "data_table",
                "config": {
                    "title": "Recent Incidents",
                    "columns": ["id", "title", "status", "severity", "created"],
                    "sample_data": [
                        {"id": "INC-042", "title": "API latency spike", "status": "Resolved", "severity": "High", "created": "2h ago"},
                        {"id": "INC-041", "title": "Login page 500 error", "status": "Resolved", "severity": "Critical", "created": "5h ago"},
                        {"id": "INC-040", "title": "Slow dashboard load", "status": "Investigating", "severity": "Medium", "created": "1d ago"},
                        {"id": "INC-039", "title": "Email notifications delayed", "status": "Monitoring", "severity": "Low", "created": "2d ago"},
                    ],
                },
                "position": {"x": 4, "y": 6, "w": 8, "h": 4},
            },
        ],
    },
    {
        "name": "Executive Summary",
        "description": "High-level business KPIs, revenue trends, and departmental performance for leadership reviews.",
        "category": "Executive",
        "thumbnail_url": "/templates/executive-thumb.svg",
        "is_public": True,
        "layout": {"columns": 12, "row_height": 80},
        "widget_configs": [
            {
                "type": "kpi_card",
                "config": {
                    "title": "ARR",
                    "metric": "arr",
                    "format": "currency",
                    "color": "#3B82F6",
                    "sample_value": 3420000,
                    "trend": 28.5,
                },
                "position": {"x": 0, "y": 0, "w": 3, "h": 2},
            },
            {
                "type": "kpi_card",
                "config": {
                    "title": "Monthly Burn",
                    "metric": "burn_rate",
                    "format": "currency",
                    "color": "#EF4444",
                    "sample_value": 185000,
                    "trend": 4.2,
                },
                "position": {"x": 3, "y": 0, "w": 3, "h": 2},
            },
            {
                "type": "kpi_card",
                "config": {
                    "title": "Headcount",
                    "metric": "headcount",
                    "format": "number",
                    "color": "#10B981",
                    "sample_value": 52,
                    "trend": 8.3,
                },
                "position": {"x": 6, "y": 0, "w": 3, "h": 2},
            },
            {
                "type": "kpi_card",
                "config": {
                    "title": "NPS Score",
                    "metric": "nps",
                    "format": "number",
                    "color": "#8B5CF6",
                    "sample_value": 72,
                    "trend": 5.0,
                },
                "position": {"x": 9, "y": 0, "w": 3, "h": 2},
            },
            {
                "type": "line_chart",
                "config": {
                    "title": "Revenue vs Expenses",
                    "x_axis": "quarter",
                    "y_axis": "amount",
                    "color": "#3B82F6",
                    "sample_data": [
                        {"quarter": "Q1 '25", "revenue": 680000, "expenses": 520000},
                        {"quarter": "Q2 '25", "revenue": 790000, "expenses": 540000},
                        {"quarter": "Q3 '25", "revenue": 920000, "expenses": 560000},
                        {"quarter": "Q4 '25", "revenue": 1030000, "expenses": 580000},
                    ],
                },
                "position": {"x": 0, "y": 2, "w": 8, "h": 4},
            },
            {
                "type": "pie_chart",
                "config": {
                    "title": "Revenue by Product",
                    "category": "product",
                    "value": "revenue",
                    "colors": ["#3B82F6", "#10B981", "#F59E0B", "#8B5CF6"],
                    "sample_data": [
                        {"product": "Enterprise", "revenue": 1800000},
                        {"product": "Pro", "revenue": 950000},
                        {"product": "Starter", "revenue": 420000},
                        {"product": "Add-ons", "revenue": 250000},
                    ],
                },
                "position": {"x": 8, "y": 2, "w": 4, "h": 4},
            },
            {
                "type": "bar_chart",
                "config": {
                    "title": "Department Performance",
                    "x_axis": "department",
                    "y_axis": "score",
                    "color": "#10B981",
                    "sample_data": [
                        {"department": "Engineering", "score": 92},
                        {"department": "Sales", "score": 88},
                        {"department": "Marketing", "score": 85},
                        {"department": "Support", "score": 90},
                        {"department": "Product", "score": 87},
                    ],
                },
                "position": {"x": 0, "y": 6, "w": 6, "h": 4},
            },
            {
                "type": "data_table",
                "config": {
                    "title": "Key Milestones",
                    "columns": ["milestone", "owner", "status", "due_date"],
                    "sample_data": [
                        {"milestone": "Series A Close", "owner": "CEO", "status": "On Track", "due_date": "Q2 2026"},
                        {"milestone": "V2 Platform Launch", "owner": "CTO", "status": "On Track", "due_date": "Q1 2026"},
                        {"milestone": "Enterprise Pilot", "owner": "VP Sales", "status": "At Risk", "due_date": "Q1 2026"},
                        {"milestone": "SOC2 Certification", "owner": "VP Eng", "status": "Complete", "due_date": "Q4 2025"},
                    ],
                },
                "position": {"x": 6, "y": 6, "w": 6, "h": 4},
            },
        ],
    },
]


def seed_templates(db: Session) -> list[Template]:
    existing = db.query(Template).count()
    if existing > 0:
        return []

    templates = []
    for tpl_data in STARTER_TEMPLATES:
        widget_configs = tpl_data.pop("widget_configs")
        tpl = Template(
            id=uuid.uuid4(),
            layout={**tpl_data["layout"], "widget_configs": widget_configs},
            **{k: v for k, v in tpl_data.items() if k != "layout"},
        )
        # Store widget_configs back for reference
        tpl_data["widget_configs"] = widget_configs
        templates.append(tpl)
        db.add(tpl)

    db.commit()
    for t in templates:
        db.refresh(t)
    return templates


def get_all_templates(db: Session) -> list[Template]:
    return db.query(Template).filter(Template.is_public == True).order_by(Template.name).all()


def get_template_by_id(db: Session, template_id: uuid.UUID) -> Template | None:
    return db.query(Template).filter(Template.id == template_id).first()


def clone_template_to_dashboard(
    db: Session, template: Template, user_id: uuid.UUID, title: str | None = None,
) -> Dashboard:
    now = datetime.now(timezone.utc)
    dashboard = Dashboard(
        id=uuid.uuid4(),
        user_id=user_id,
        title=title or f"{template.name} (Copy)",
        layout={"columns": template.layout.get("columns", 12), "row_height": template.layout.get("row_height", 80)},
        created_at=now,
        updated_at=now,
    )
    db.add(dashboard)
    db.flush()

    widget_configs = template.layout.get("widget_configs", [])
    for wc in widget_configs:
        widget = Widget(
            id=uuid.uuid4(),
            dashboard_id=dashboard.id,
            type=wc["type"],
            config=wc.get("config", {}),
            position=wc.get("position", {}),
            created_at=now,
        )
        db.add(widget)

    db.commit()
    db.refresh(dashboard)
    return dashboard

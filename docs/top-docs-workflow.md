# Top Docs Workflow Diagram

This is the first operational workflow for the WhatsApp-first concierge MVP.

```mermaid
flowchart LR
  subgraph customer["Customer Facing Interface"]
    landing["Landing page / Instagram / referral"]
    intake["Submit request\nname, WhatsApp, concern, specialty"]
    urgent["Expedite consult\nsame / next day priority"]
    reports["Patient shares reports,\nconsent, case context"]
    payment["Patient pays\nor payment pending"]
    join["Receives Zoom link\nand joins consult"]
  end

  subgraph ops["Ops Interface"]
    lead["Lead captured in platform\nowner, stage, source"]
    triage{"Urgency + specialty fit?"}
    whatsapp["Open WhatsApp triage\nhuman concierge first"]
    casePacket["Build case packet\nreports + key question"]
    match{"Right specialist available?"}
    slot["Offer slot + fee\nsend Razorpay link"]
    paid["Payment confirmed\nappointment booked"]
    followup["Feedback, follow-up,\nrecords and metrics"]
  end

  subgraph doctor["Doctor Network"]
    review["Doctor reviews case packet"]
    confirm["Confirms fit, time\nand preparation"]
    alternate["Alternate specialist\nor waitlist"]
    consult["Doctor conducts video consult"]
  end

  subgraph integrations["Automation & Integrations"]
    wa["WhatsApp Business\nmanual now, API later"]
    storage["Case file storage"]
    razorpay["Razorpay link + webhook"]
    zoomApi["Zoom + calendar"]
  end

  landing --> intake --> lead --> triage
  triage -- high urgency --> urgent --> whatsapp
  triage -- standard --> whatsapp
  whatsapp --> reports --> casePacket --> review --> match
  match -- no --> alternate --> whatsapp
  match -- yes --> confirm --> slot --> payment --> paid --> join --> consult --> followup

  whatsapp -.-> wa
  casePacket -.-> storage
  slot -.-> razorpay
  paid -.-> razorpay
  paid -.-> zoomApi
```

Recommended operating rule: every active lead should have one owner, one stage, and one next action.

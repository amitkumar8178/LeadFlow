from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlmodel import Session, select
from contextlib import asynccontextmanager
from typing import List, Optional
from datetime import datetime

from database import create_db_and_tables, get_session
from models import Lead, Discussion, LeadBase, DiscussionBase, LeadWithLastDiscussion
from seed import seed_data
from pydantic import BaseModel

# --- Input Schemas ---
# We use Pydantic models here to strictly validate incoming JSON payloads
class LeadCreate(BaseModel):
    name: str
    company: Optional[str] = None
    phone: Optional[str] = None

class DiscussionCreate(BaseModel):
    note: str
    status: Optional[str] = None
    next_follow_up: Optional[datetime] = None

# --- App Lifecycle ---
@asynccontextmanager
async def lifespan(app: FastAPI):
    create_db_and_tables()
    seed_data()  # Auto-seed data on startup
    yield

app = FastAPI(title="LeadFlow API", lifespan=lifespan)

# --- CORS Configuration ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Endpoints ---

@app.get("/api/leads", response_model=List[LeadWithLastDiscussion])
def get_leads(
    status: Optional[str] = None, 
    search: Optional[str] = None, 
    session: Session = Depends(get_session)
):
    """Fetch all leads. Includes filtering by status and searching by name."""
    query = select(Lead)
    
    if status and status.lower() != "all":
        query = query.where(Lead.status == status)
    
    if search:
        # ilike provides case-insensitive searching (Hits the Bonus requirement!)
        query = query.where(Lead.name.ilike(f"%{search}%"))
        
    leads = session.exec(query).all()
    
    result = []
    for lead in leads:
        latest_disc = session.exec(
            select(Discussion)
            .where(Discussion.lead_id == lead.id)
            .order_by(Discussion.created_at.desc())
            .limit(1)
        ).first()
        
        lead_dict = lead.model_dump()
        if latest_disc:
            lead_dict["last_discussion_note"] = latest_disc.note
            lead_dict["last_discussion_date"] = latest_disc.created_at
        
        result.append(LeadWithLastDiscussion(**lead_dict))
        
    return result


@app.get("/api/leads/{lead_id}/discussions", response_model=List[Discussion])
def get_discussions(lead_id: int, session: Session = Depends(get_session)):
    """Fetch timeline for a lead in reverse chronological order."""
    # Verify lead exists
    lead = session.get(Lead, lead_id)
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
        
    query = select(Discussion).where(Discussion.lead_id == lead_id).order_by(Discussion.created_at.desc())
    return session.exec(query).all()


@app.post("/api/leads", response_model=Lead, status_code=201)
def create_lead(lead_in: LeadCreate, session: Session = Depends(get_session)):
    """Create a brand new lead."""
    db_lead = Lead(
        name=lead_in.name,
        company=lead_in.company,
        phone=lead_in.phone,
        status="New" # Default per requirements
    )
    session.add(db_lead)
    session.commit()
    session.refresh(db_lead)
    return db_lead


@app.post("/api/leads/{lead_id}/discussions", response_model=Discussion, status_code=201)
def add_discussion(lead_id: int, payload: DiscussionCreate, session: Session = Depends(get_session)):
    """Log a discussion and simultaneously update the lead's status/follow-up."""
    lead = session.get(Lead, lead_id)
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
        
    # 1. Update the Lead's state if provided
    if payload.status:
        lead.status = payload.status
    
    # We explicitly check for None because the user might want to clear an existing follow-up
    if "next_follow_up" in payload.model_fields_set:
        lead.next_follow_up = payload.next_follow_up
        
    session.add(lead)

    # 2. Create the Discussion Note
    discussion = Discussion(lead_id=lead_id, note=payload.note)
    session.add(discussion)
    
    session.commit()
    session.refresh(discussion)
    
    return discussion
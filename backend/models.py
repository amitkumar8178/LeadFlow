from sqlmodel import SQLModel, Field, Relationship
from typing import Optional, List
from datetime import datetime, timezone

class DiscussionBase(SQLModel):
    note: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Discussion(DiscussionBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    lead_id: int = Field(foreign_key="lead.id")
    
    # Establish relationship back to the Lead
    lead: "Lead" = Relationship(back_populates="discussions")


class LeadBase(SQLModel):
    name: str
    company: Optional[str] = None
    phone: Optional[str] = None
    status: str = Field(default="New") # New, Contacted, Qualified, Proposal Sent, Won, Lost
    next_follow_up: Optional[datetime] = None

class Lead(LeadBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    
    # One-to-Many relationship: A lead can have many discussions
    discussions: List[Discussion] = Relationship(back_populates="lead")

class LeadWithLastDiscussion(LeadBase):
    id: int
    last_discussion_note: Optional[str] = None
    last_discussion_date: Optional[datetime] = None
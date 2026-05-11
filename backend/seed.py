import random
from sqlmodel import Session, select
from database import engine, create_db_and_tables
from models import Lead, Discussion
from datetime import datetime, timedelta, timezone

def seed_data():
    # Ensure tables exist
    create_db_and_tables()
    
    with Session(engine) as session:
        # Check if we already have data to prevent double-seeding
        existing_lead = session.exec(select(Lead)).first()
        if existing_lead:
            print("Database already seeded!")
            return

        print("Seeding database with Es Magico dummy data...")
        
        # Use current UTC time for accurate "Today" pinning
        now = datetime.now(timezone.utc)

        leads_data = [
            {"name": "Sarah Connor", "company": "Acme Corp", "phone": "555-0199", "status": "Proposal Sent", "follow_up": now}, # Pinned for today!
            {"name": "Hank Scorpio", "company": "Globex", "phone": "555-0200", "status": "New", "follow_up": None},
            {"name": "Bill Lumbergh", "company": "Initech", "phone": "555-0201", "status": "Contacted", "follow_up": now - timedelta(days=2)}, # Overdue
            {"name": "Bruce Wayne", "company": "Wayne Ent", "phone": "555-0202", "status": "Won", "follow_up": None},
            {"name": "Tony Stark", "company": "Stark Ind", "phone": "555-0203", "status": "Qualified", "follow_up": now + timedelta(days=1)},
            {"name": "Diana Prince", "company": "Justice League", "phone": "555-0204", "status": "New", "follow_up": None},
            {"name": "Peter Parker", "company": "Oscorp", "phone": "555-0205", "status": "Contacted", "follow_up": now + timedelta(days=3)},
            {"name": "Clark Kent", "company": "Daily Planet", "phone": "555-0206", "status": "Qualified", "follow_up": now - timedelta(days=1)},
            {"name": "Natasha Romanoff", "company": "S.H.I.E.L.D", "phone": "555-0207", "status": "Proposal Sent", "follow_up": now + timedelta(days=2)},
            {"name": "Steve Rogers", "company": "Avengers", "phone": "555-0208", "status": "Lost", "follow_up": None},
            {"name": "Arthur Dent", "company": "Heart of Gold", "phone": "555-0209", "status": "New", "follow_up": None},
            {"name": "Ford Prefect", "company": "Megadodo Pub.", "phone": "555-0210", "status": "Contacted", "follow_up": now}, # Pinned
            {"name": "Zaphod Beeblebrox", "company": "Galactic Pres", "phone": "555-0211", "status": "Qualified", "follow_up": now + timedelta(days=4)},
            {"name": "Trillian Astra", "company": "Heart of Gold", "phone": "555-0212", "status": "Won", "follow_up": None},
            {"name": "Slartibartfast", "company": "Magrathea", "phone": "555-0213", "status": "Proposal Sent", "follow_up": now + timedelta(days=1)},
            {"name": "Marvin", "company": "Sirius Cyber", "phone": "555-0214", "status": "Lost", "follow_up": None},
            {"name": "Rick Sanchez", "company": "Citadel", "phone": "555-0215", "status": "New", "follow_up": None},
            {"name": "Morty Smith", "company": "Citadel", "phone": "555-0216", "status": "Contacted", "follow_up": now}, # Pinned
            {"name": "Summer Smith", "company": "C-137", "phone": "555-0217", "status": "Qualified", "follow_up": now + timedelta(days=5)},
            {"name": "Beth Smith", "company": "Horse Hosp", "phone": "555-0218", "status": "Proposal Sent", "follow_up": now + timedelta(days=2)},
            {"name": "Jerry Smith", "company": "Unemployed", "phone": "555-0219", "status": "Lost", "follow_up": None},
        ]

        for data in leads_data:
            # 1. Create the Lead
            lead = Lead(
                name=data["name"],
                company=data["company"],
                phone=data["phone"],
                status=data["status"],
                next_follow_up=data["follow_up"]
            )
            session.add(lead)
            session.commit() # Commit to get the lead.id
            session.refresh(lead)

            # 2. Add an initial discussion for everyone
            discussion1 = Discussion(
                lead_id=lead.id,
                note=f"Inbound lead from website contact form.",
            )
            discussion1.created_at = now - timedelta(days=random.randint(3, 10))
            session.add(discussion1)

            # 3. Add a second discussion for leads that aren't "New"
            if data["status"] != "New":
                discussion2 = Discussion(
                    lead_id=lead.id,
                    note=f"Followed up regarding their requirements. Status updated to {lead.status}.",
                )
                discussion2.created_at = now - timedelta(days=random.randint(1, 2))
                session.add(discussion2)

        session.commit()
        print("Successfully seeded 10 leads and their discussions!")

if __name__ == "__main__":
    seed_data()
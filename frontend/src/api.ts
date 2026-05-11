const BASE_URL = 'http://localhost:8000/api';

export interface Lead {
  id: number;
  name: string;
  company: string | null;
  phone: string | null;
  status: string;
  next_follow_up: string | null;
  last_discussion_note: string | null;
  last_discussion_date: string | null;
}

export interface Discussion {
  id: number;
  lead_id: number;
  note: string;
  created_at: string;
}

export const api = {
  getLeads: async (statusFilter: string = "All", search: string = "") => {
    let url = `${BASE_URL}/leads?`;
    if (statusFilter !== "All") url += `status=${statusFilter}&`;
    if (search) url += `search=${search}`;
    
    const response = await fetch(url);
    if (!response.ok) throw new Error('Failed to fetch leads');
    return response.json();
  },

  getDiscussions: async (leadId: number) => {
    const response = await fetch(`${BASE_URL}/leads/${leadId}/discussions`);
    if (!response.ok) throw new Error('Failed to fetch discussions');
    return response.json();
  },

  createLead: async (data: { name: string; company?: string; phone?: string }) => {
    const response = await fetch(`${BASE_URL}/leads`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Failed to create lead');
    return response.json();
  },

  addDiscussion: async (leadId: number, data: { note: string; status: string; next_follow_up?: string | null }) => {
    const response = await fetch(`${BASE_URL}/leads/${leadId}/discussions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Failed to add discussion');
    return response.json();
  }
};
import { useEffect, useState } from "react";
import { formatDistanceToNow, isToday, parseISO, format, isPast } from "date-fns";
import { Search, Plus, Clock, CheckCircle, ArrowUpRight, TrendingUp } from "lucide-react";
import { api, Lead, Discussion } from "./api";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";

const getStatusColor = (status: string) => {
  switch (status.toLowerCase()) {
    case "new": return "bg-gradient-to-br from-emerald-50 to-emerald-100 text-emerald-800 border border-emerald-200";
    case "contacted": return "bg-gradient-to-br from-amber-50 to-amber-100 text-amber-800 border border-amber-200";
    case "qualified": return "bg-gradient-to-br from-blue-50 to-blue-100 text-blue-800 border border-blue-200";
    case "proposal sent": return "bg-gradient-to-br from-purple-50 to-purple-100 text-purple-800 border border-purple-200";
    case "won": return "bg-gradient-to-br from-green-50 to-green-100 text-green-800 border border-green-200";
    case "lost": return "bg-gradient-to-br from-red-50 to-red-100 text-red-800 border border-red-200";
    default: return "bg-gradient-to-br from-gray-50 to-gray-100 text-gray-800 border border-gray-200";
  }
};

const getStatusIcon = (status: string) => {
  switch (status.toLowerCase()) {
    case "new": return "🆕";
    case "contacted": return "📞";
    case "qualified": return "✅";
    case "proposal sent": return "📄";
    case "won": return "🎉";
    case "lost": return "❌";
    default: return "•";
  }
};

export default function App() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(false);
  
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [discussions, setDiscussions] = useState<Discussion[]>([]);
  const [isAddLeadOpen, setIsAddLeadOpen] = useState(false);

  const [newNote, setNewNote] = useState("");
  const [newStatus, setNewStatus] = useState("");
  const [newFollowUpDate, setNewFollowUpDate] = useState("");
  const [loadingNote, setLoadingNote] = useState(false);
  const [newLeadForm, setNewLeadForm] = useState({ name: "", company: "", phone: "" });

  const fetchLeads = async () => {
    setLoading(true);
    try {
      const data = await api.getLeads(statusFilter, search);
      setLeads(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, [search, statusFilter]);

  const openTimeline = async (lead: Lead) => {
    setSelectedLead(lead);
    setNewStatus(lead.status);
    setNewFollowUpDate(lead.next_follow_up ? format(parseISO(lead.next_follow_up), "yyyy-MM-dd'T'HH:mm") : "");
    try {
      const history = await api.getDiscussions(lead.id);
      setDiscussions(history);
    } catch (error) {
      console.error(error);
    }
  };

  const handleAddDiscussion = async () => {
    if (!selectedLead || !newNote.trim()) return;
    setLoadingNote(true);
    try {
      await api.addDiscussion(selectedLead.id, { 
        note: newNote, 
        status: newStatus,
        next_follow_up: newFollowUpDate ? new Date(newFollowUpDate).toISOString() : null
      });
      setNewNote("");
      setNewFollowUpDate("");
      fetchLeads();
      const history = await api.getDiscussions(selectedLead.id);
      setDiscussions(history);
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingNote(false);
    }
  };

  const handleAddLead = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.createLead(newLeadForm);
      setIsAddLeadOpen(false);
      setNewLeadForm({ name: "", company: "", phone: "" });
      fetchLeads();
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const pinnedLeads = leads.filter(l => l.next_follow_up && isToday(parseISO(l.next_follow_up)));
  const regularLeads = leads.filter(l => !(l.next_follow_up && isToday(parseISO(l.next_follow_up))));
  
  const stats = {
    total: leads.length,
    new: leads.filter(l => l.status === "New").length,
    won: leads.filter(l => l.status === "Won").length,
    lost: leads.filter(l => l.status === "Lost").length,
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-4 md:p-8 relative overflow-hidden">
      {/* Background glowing orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/20 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-cyan-600/20 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="max-w-6xl mx-auto relative z-10 animate-in">
        
        {/* Header */}
        <div className="mb-10">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
            <div className="slide-up">
              <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-blue-400 via-cyan-400 to-teal-300 bg-clip-text text-transparent flex items-center gap-3">
                <div className="p-2 bg-slate-800/80 rounded-2xl border border-slate-700/50 shadow-inner">
                  <CheckCircle className="w-8 h-8 text-cyan-400" />
                </div>
                LeadFlow
              </h1>
              <p className="text-slate-400 mt-3 text-lg">Manage your sales pipeline with precision and speed</p>
            </div>
            <Button 
              onClick={() => setIsAddLeadOpen(true)} 
              className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-semibold px-6 py-5 rounded-xl shadow-[0_0_20px_rgba(8,145,178,0.3)] hover:shadow-[0_0_30px_rgba(8,145,178,0.5)] transition-all duration-300 flex items-center gap-2 hover:-translate-y-1 slide-up"
              style={{ animationDelay: '0.1s' }}
            >
              <Plus className="w-5 h-5" /> Add New Lead
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 slide-up" style={{ animationDelay: '0.2s' }}>
            <StatCard label="Total Leads" value={stats.total} icon="📊" color="from-blue-900/60 to-blue-800/40" borderColor="border-blue-500/30" />
            <StatCard label="New Leads" value={stats.new} icon="✨" color="from-emerald-900/60 to-emerald-800/40" borderColor="border-emerald-500/30" />
            <StatCard label="Won Deals" value={stats.won} icon="🎯" color="from-green-900/60 to-green-800/40" borderColor="border-green-500/30" />
            <StatCard label="Lost Leads" value={stats.lost} icon="📉" color="from-red-900/60 to-red-800/40" borderColor="border-red-500/30" />
          </div>
        </div>

        {/* Filters */}
        <div className="glass-panel p-5 rounded-2xl mb-10 slide-up" style={{ animationDelay: '0.3s' }}>
          <div className="flex flex-col md:flex-row gap-6 justify-between md:items-center">
            <div className="flex-1">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 block">Filter Pipeline</span>
              <div className="flex flex-wrap gap-2">
                {["All", "New", "Contacted", "Qualified", "Proposal Sent", "Won", "Lost"].map(status => (
                  <button
                    key={status}
                    onClick={() => setStatusFilter(status)}
                    className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 ${
                      statusFilter === status
                        ? "bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-lg shadow-cyan-900/20 scale-105"
                        : "bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white border border-slate-700/50"
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>
            
            {/* Search */}
            <div className="relative w-full md:w-80 mt-4 md:mt-0">
              <Search className="w-5 h-5 absolute left-4 top-3.5 text-slate-500" />
              <Input 
                placeholder="Search leads..." 
                className="pl-12 py-6 bg-slate-900/50 border-slate-700 text-white placeholder-slate-500 focus:border-cyan-500 focus:ring-cyan-500/20 rounded-xl w-full"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center items-center py-20 slide-up">
            <div className="text-center">
              <div className="inline-block animate-spin rounded-full h-10 w-10 border-b-2 border-cyan-400 mb-4"></div>
              <p className="text-slate-400 animate-pulse text-lg">Syncing pipeline...</p>
            </div>
          </div>
        )}

        {/* Pinned Section */}
        {!loading && pinnedLeads.length > 0 && (
          <div className="mb-10 slide-up" style={{ animationDelay: '0.4s' }}>
            <div className="flex items-center gap-3 mb-5">
              <div className="p-2 bg-blue-900/40 rounded-lg text-blue-400 border border-blue-500/20">
                <Clock className="w-5 h-5" />
              </div>
              <h2 className="text-2xl font-bold text-slate-100">Today's Follow-ups ({pinnedLeads.length})</h2>
            </div>
            <div className="grid gap-4">
              {pinnedLeads.map(lead => (
                <LeadCard key={lead.id} lead={lead} onClick={() => openTimeline(lead)} isPinned />
              ))}
            </div>
          </div>
        )}

        {/* Main Leads Section */}
        {!loading && (
          <div className="slide-up" style={{ animationDelay: '0.5s' }}>
            <div className="flex items-center gap-3 mb-5">
              <div className="p-2 bg-slate-800 rounded-lg text-slate-300 border border-slate-700">
                <CheckCircle className="w-5 h-5" />
              </div>
              <h2 className="text-2xl font-bold text-slate-100">All Leads ({regularLeads.length})</h2>
            </div>
            {regularLeads.length === 0 ? (
              <div className="text-center py-16 glass-panel rounded-2xl border-dashed">
                <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-700">
                  <Search className="w-8 h-8 text-slate-500" />
                </div>
                <p className="text-slate-300 text-xl font-semibold">No leads match your criteria</p>
                <p className="text-slate-500 mt-2">Try adjusting your filters or add a new lead.</p>
              </div>
            ) : (
              <div className="grid gap-4">
                {regularLeads.map(lead => (
                  <LeadCard key={lead.id} lead={lead} onClick={() => openTimeline(lead)} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Add Lead Dialog */}
      <Dialog open={isAddLeadOpen} onOpenChange={setIsAddLeadOpen}>
        <DialogContent className="bg-slate-800 border-slate-700 text-white">
          <DialogHeader>
            <DialogTitle className="text-white">Add New Lead</DialogTitle>
            <DialogDescription className="text-slate-400">Create a new lead in your sales pipeline</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddLead} className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label className="text-slate-300">Full Name *</Label>
              <Input 
                required 
                placeholder="e.g., John Doe" 
                value={newLeadForm.name} 
                onChange={e => setNewLeadForm({...newLeadForm, name: e.target.value})}
                className="bg-slate-700/50 border-slate-600 text-white placeholder-slate-500"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-slate-300">Company (Optional)</Label>
              <Input 
                placeholder="e.g., Stark Industries" 
                value={newLeadForm.company} 
                onChange={e => setNewLeadForm({...newLeadForm, company: e.target.value})}
                className="bg-slate-700/50 border-slate-600 text-white placeholder-slate-500"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-slate-300">Phone (Optional)</Label>
              <Input 
                placeholder="e.g., 555-0123" 
                value={newLeadForm.phone} 
                onChange={e => setNewLeadForm({...newLeadForm, phone: e.target.value})}
                className="bg-slate-700/50 border-slate-600 text-white placeholder-slate-500"
              />
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setIsAddLeadOpen(false)}
                className="border-slate-600 text-slate-300 hover:bg-slate-700"
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={loading}
                className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-semibold"
              >
                {loading ? "Saving..." : "Save Lead"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Lead Details Dialog */}
      <Dialog open={!!selectedLead} onOpenChange={(open) => !open && setSelectedLead(null)}>
        <DialogContent className="bg-slate-800 border-slate-700 text-white max-w-2xl max-h-[85vh] flex flex-col">
          {selectedLead && (
            <>
              <DialogHeader className="border-b border-slate-700 pb-4">
                <DialogDescription className="sr-only">View and manage discussion history for {selectedLead.name}</DialogDescription>
                <div className="flex justify-between items-start gap-4">
                  <div>
                    <DialogTitle className="text-2xl text-white mb-1">
                      {getStatusIcon(selectedLead.status)} {selectedLead.name}
                    </DialogTitle>
                    <p className="text-slate-400 text-sm">{selectedLead.company || 'No company listed'}</p>
                    <p className="text-slate-500 text-sm mt-1">📞 {selectedLead.phone || 'No phone'}</p>
                  </div>
                  <Select value={newStatus} onValueChange={setNewStatus}>
                    <SelectTrigger className="w-[180px] bg-slate-700 border-slate-600 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-700 border-slate-600">
                      <SelectItem value="New" className="text-white">🆕 New</SelectItem>
                      <SelectItem value="Contacted" className="text-white">📞 Contacted</SelectItem>
                      <SelectItem value="Qualified" className="text-white">✅ Qualified</SelectItem>
                      <SelectItem value="Proposal Sent" className="text-white">📄 Proposal Sent</SelectItem>
                      <SelectItem value="Won" className="text-white">🎉 Won</SelectItem>
                      <SelectItem value="Lost" className="text-white">❌ Lost</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </DialogHeader>

              {/* Timeline */}
              <div className="flex-1 overflow-y-auto py-6 space-y-4">
                {discussions.length === 0 ? (
                  <div className="text-center py-12 text-slate-400">
                    <p>No discussions yet. Start by adding a note below.</p>
                  </div>
                ) : (
                  discussions.map(disc => (
                    <div key={disc.id} className="relative pl-6 pb-4 border-l-2 border-cyan-500/30 hover:border-cyan-500/60 transition-colors">
                      <div className="absolute w-3 h-3 bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full -left-[7px] top-1 shadow-lg"></div>
                      <p className="text-xs text-slate-500 mb-2">{format(parseISO(disc.created_at), "MMM d, yyyy • h:mm a")}</p>
                      <div className="bg-slate-700/50 border border-slate-600/50 rounded-lg p-4 text-sm text-slate-200 hover:border-slate-500/50 transition-colors">
                        {disc.note}
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Add Note */}
              <div className="border-t border-slate-700 pt-4 space-y-3">
                <Label className="text-slate-300">Add Discussion Note</Label>
                <textarea 
                  className="w-full bg-slate-700/50 border border-slate-600 rounded-lg p-3 text-sm text-white placeholder-slate-500 focus:border-cyan-500/50 focus:ring-cyan-500/20 focus:ring-1 resize-none"
                  rows={3}
                  placeholder="Log your discussion with this lead..."
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                />
                <div className="space-y-2">
                  <Label className="text-slate-300">Next Follow-up (Optional)</Label>
                  <Input 
                    type="datetime-local" 
                    value={newFollowUpDate}
                    onChange={(e) => setNewFollowUpDate(e.target.value)}
                    className="bg-slate-700/50 border-slate-600 text-white w-full [color-scheme:dark]"
                  />
                </div>
                <Button 
                  onClick={handleAddDiscussion} 
                  disabled={loadingNote || !newNote.trim()}
                  className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loadingNote ? "Saving..." : "Save Note"}
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function StatCard({ label, value, icon, color, borderColor }: { label: string; value: number; icon: string; color: string, borderColor: string }) {
  return (
    <div className={`bg-gradient-to-br ${color} border ${borderColor} backdrop-blur-md rounded-2xl p-5 text-white shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 group relative overflow-hidden`}>
      <div className="absolute -right-4 -top-4 w-16 h-16 bg-white/5 rounded-full blur-xl group-hover:scale-150 transition-transform duration-500"></div>
      <div className="flex justify-between items-start mb-3 relative z-10">
        <span className="text-3xl filter drop-shadow-md">{icon}</span>
        <div className="p-1.5 bg-white/10 rounded-full">
          <TrendingUp className="w-4 h-4 text-white/80" />
        </div>
      </div>
      <p className="text-sm text-slate-300 font-semibold uppercase tracking-wider relative z-10">{label}</p>
      <p className="text-4xl font-black text-white mt-2 relative z-10">{value}</p>
    </div>
  );
}

function LeadCard({ lead, onClick, isPinned = false }: { lead: Lead, onClick: () => void, isPinned?: boolean }) {
  return (
    <button
      onClick={onClick}
      className={`w-full text-left p-5 rounded-2xl border transition-all duration-300 transform hover:-translate-y-1 hover:shadow-xl group relative overflow-hidden ${
        isPinned
          ? "bg-gradient-to-br from-blue-900/40 to-cyan-900/20 border-cyan-500/40 hover:border-cyan-400/80 shadow-[0_0_15px_rgba(8,145,178,0.15)]"
          : "glass-panel hover:bg-slate-800/60"
      }`}
    >
      <div className="flex justify-between items-start gap-4 flex-wrap relative z-10">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-2">
            <h3 className="font-bold text-xl text-slate-100 truncate group-hover:text-cyan-300 transition-colors">{lead.name}</h3>
            <span className="px-2.5 py-1 bg-slate-800 border border-slate-700 text-slate-400 rounded-md text-xs font-medium flex-shrink-0">
              {lead.company ? lead.company : 'No Company'}
            </span>
          </div>
          <div className="text-sm text-slate-400 flex items-center gap-2">
            <div className="p-1 bg-slate-800 rounded text-slate-500">📞</div>
            <span className="font-medium">{lead.phone || 'No phone provided'}</span>
          </div>
        </div>
        <div className="flex items-center gap-3 flex-shrink-0">
          <div className={`px-4 py-1.5 rounded-full font-bold text-xs tracking-wide shadow-inner ${getStatusColor(lead.status)}`}>
            {getStatusIcon(lead.status)} <span className="ml-1">{lead.status.toUpperCase()}</span>
          </div>
          {lead.next_follow_up && (
            <div className={`flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl flex-shrink-0 shadow-inner ${
              isPast(parseISO(lead.next_follow_up))
                ? "text-red-200 bg-red-900/60 border border-red-500/50"
                : isPinned 
                  ? "text-cyan-200 bg-cyan-900/60 border border-cyan-500/30" 
                  : "text-slate-300 bg-slate-800/80 border border-slate-700"
            }`}>
              <Clock className="w-3.5 h-3.5" />
              {isPinned 
                ? format(parseISO(lead.next_follow_up), "h:mm a")
                : formatDistanceToNow(parseISO(lead.next_follow_up), { addSuffix: true })
              }
            </div>
          )}
        </div>
      </div>

      {lead.last_discussion_note && (
        <div className="mt-4 bg-slate-800/50 rounded-lg p-3 border border-slate-700/50 flex flex-col gap-1 relative z-10">
          <div className="text-xs text-slate-400 font-medium flex items-center justify-between">
            <span>Last Note</span>
            <span>{lead.last_discussion_date ? formatDistanceToNow(parseISO(lead.last_discussion_date), { addSuffix: true }) : ''}</span>
          </div>
          <p className="text-sm text-slate-300 line-clamp-2">{lead.last_discussion_note}</p>
        </div>
      )}

      <div className="mt-4 pt-3 border-t border-slate-700/50 text-xs text-slate-500 font-medium flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity translate-y-2 group-hover:translate-y-0 duration-300 relative z-10">
        <ArrowUpRight className="w-4 h-4 text-cyan-400" />
        Click to view full discussion history and manage this lead
      </div>
    </button>
  );
}

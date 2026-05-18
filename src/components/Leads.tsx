import React, { useState } from 'react';
import { useCollection } from 'react-firebase-hooks/firestore';
import { collection, query, orderBy, addDoc, serverTimestamp, updateDoc, doc, deleteDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { syncToSheets, createCalendarEvent } from '../lib/google';
import { Plus, Search, Filter, Mail, Calendar, Pencil, Trash2, X, Share2, Loader2 } from 'lucide-react';
import { format, addHours } from 'date-fns';

export default function Leads() {
  const [leadsSnapshot, loading] = useCollection(query(collection(db, 'leads'), orderBy('createdAt', 'desc')));
  const [isSyncing, setIsSyncing] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<any>(null);
  const [newLead, setNewLead] = useState({ name: '', company: '', value: '', email: '', phone: '', source: '', notes: '' });

  const handleSyncToSheets = async () => {
    if (!leadsSnapshot || leadsSnapshot.empty) return;
    setIsSyncing(true);
    try {
      const leads = leadsSnapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      const result = await syncToSheets(leads);
      window.open(result.url, '_blank');
    } catch (error) {
      console.error('Sheet Sync Error:', error);
      alert('Sync failed. Please ensure VITE_GOOGLE_CLIENT_ID is configured.');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleScheduleFollowUp = async (lead: any) => {
    try {
      const start = new Date();
      const end = addHours(start, 1);
      
      await createCalendarEvent({
        summary: `Follow-up: ${lead.name} (${lead.company || 'Direct'})`,
        description: `Source: ${lead.source}\nValue: $${lead.value}\nNotes: ${lead.notes || 'None'}\n\nEmail: ${lead.email}`,
        start: { dateTime: start.toISOString(), timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone },
        end: { dateTime: end.toISOString(), timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone },
      });
      alert('Calendar event created successfully.');
    } catch (error) {
      console.error('Calendar Error:', error);
      alert('Failed to create calendar event.');
    }
  };

  const handleAddLead = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'leads'), {
        ...newLead,
        value: Number(newLead.value),
        status: 'new',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setIsAddModalOpen(false);
      setNewLead({ name: '', company: '', value: '', email: '', phone: '', source: '', notes: '' });
    } catch (error) {
      console.error('Error adding lead:', error);
    }
  };

  const handleEditLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLead) return;
    try {
      await updateDoc(doc(db, 'leads', editingLead.id), {
        name: editingLead.name,
        company: editingLead.company,
        value: Number(editingLead.value),
        email: editingLead.email,
        phone: editingLead.phone || '',
        source: editingLead.source || '',
        notes: editingLead.notes || '',
        updatedAt: serverTimestamp()
      });
      setIsEditModalOpen(false);
      setEditingLead(null);
    } catch (err) {
      console.error(err);
    }
  };

  const deleteLead = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this lead? This action is irreversible.')) {
      try {
        await deleteDoc(doc(db, 'leads', id));
      } catch (err) {
        console.error(err);
      }
    }
  };

  const updateStatus = async (id: string, status: string) => {
    try {
      await updateDoc(doc(db, 'leads', id), {
        status,
        updatedAt: serverTimestamp()
      });
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-10">
      <header className="flex justify-between items-end">
        <div>
          <h2 className="text-xs font-bold tracking-[0.2em] uppercase text-white/40 mb-2">Lead Pipeline</h2>
          <h1 className="text-4xl font-light text-white tracking-tight">Acquisition Channels</h1>
        </div>
        <div className="flex gap-4">
          <button 
            disabled={isSyncing}
            onClick={handleSyncToSheets}
            className="bg-white/5 border border-white/10 text-white/40 hover:text-white px-6 py-3 rounded-sm flex items-center gap-2 transition-all active:scale-95 disabled:opacity-50"
          >
            {isSyncing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            <span className="text-[10px] uppercase font-bold tracking-widest">
              {isSyncing ? 'Payload Syncing...' : 'Export to Sheets'}
            </span>
          </button>
          <button 
            onClick={() => setIsAddModalOpen(true)}
            className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3 rounded-sm flex items-center gap-2 transition-all shadow-lg shadow-indigo-900/20 active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span className="text-[10px] uppercase font-bold tracking-widest">Register New Lead</span>
          </button>
        </div>
      </header>

      {/* Filters */}
      <div className="flex border border-white/10 rounded-lg overflow-hidden bg-white/5 divide-x divide-white/10">
        <div className="flex-1 p-4 flex items-center gap-4">
          <Search className="w-4 h-4 opacity-40 text-white" />
          <input 
            placeholder="FILTER BY IDENTITY OR CONTRACT..." 
            className="bg-transparent border-0 focus:ring-0 text-[10px] uppercase tracking-widest w-full outline-none text-white/80 placeholder:text-white/20 font-bold"
          />
        </div>
        <button className="px-6 flex items-center gap-2 hover:bg-white/10 transition-colors text-white/50 hover:text-white">
          <Filter className="w-4 h-4" />
          <span className="text-[10px] uppercase font-bold tracking-widest">Protocol</span>
        </button>
      </div>

      {/* Data Table */}
      <div className="bg-[#0A0A0C] border border-white/10 rounded-lg overflow-hidden shadow-2xl">
        <table className="w-full text-left border-collapse">
          <thead className="bg-white/5 border-b border-white/10 text-white/40 text-[10px] font-bold uppercase tracking-[0.2em]">
            <tr>
              <th className="px-6 py-4 font-bold">Contact</th>
              <th className="px-6 py-4 font-bold">Entity</th>
              <th className="px-6 py-4 font-bold">Source</th>
              <th className="px-6 py-4 font-bold text-center">Valuation</th>
              <th className="px-6 py-4 font-bold">Status</th>
              <th className="px-6 py-4 font-bold">Follow-up</th>
              <th className="px-6 py-4 font-bold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="text-[11px] divide-y divide-white/5">
            {leadsSnapshot?.docs.map((doc) => {
              const lead = doc.data();
              return (
                <tr key={doc.id} className="hover:bg-white/[0.02] transition-colors group">
                  <td className="px-6 py-4">
                    <p className="font-bold text-white uppercase tracking-tight">{lead.name}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <p className="text-white/40 text-[9px] lowercase opacity-60 font-medium">{lead.email}</p>
                      {lead.phone && <span className="text-white/20 text-[9px]">•</span>}
                      <p className="text-white/40 text-[9px] lowercase opacity-60 font-medium">{lead.phone}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4 uppercase tracking-widest font-bold text-white/60">{lead.company}</td>
                  <td className="px-6 py-4">
                    <span className="bg-white/5 border border-white/10 px-2 py-1 rounded text-[8px] font-bold uppercase tracking-widest text-indigo-300">
                      {lead.source || 'UNKNOWN'}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-mono font-bold text-white/90 text-center">${lead.value?.toLocaleString() || '0'}</td>
                  <td className="px-6 py-4">
                    <select 
                      value={lead.status} 
                      onChange={(e) => updateStatus(doc.id, e.target.value)}
                      className="bg-black/40 border border-white/10 rounded-sm px-2 py-1 focus:ring-1 focus:ring-indigo-500 font-bold text-[9px] uppercase cursor-pointer text-indigo-400"
                    >
                      <option value="new">NEW_ENTRY</option>
                      <option value="contacted">CONTACTED</option>
                      <option value="qualified">QUALIFIED</option>
                      <option value="proposal">PROPOSAL</option>
                      <option value="won">WON_CLOSED</option>
                      <option value="lost">LOST_ENTRY</option>
                    </select>
                  </td>
                  <td className="px-6 py-4 text-white/40 font-medium italic">
                    {lead.nextFollowUp ? format(new Date(lead.nextFollowUp.toDate()), 'yyyy-MM-dd') : 'PENDING_SCHED'}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => handleScheduleFollowUp(lead)}
                        title="Schedule Follow-up"
                        className="p-2 hover:bg-white/10 rounded-sm text-white/40 hover:text-green-400 transition-colors"
                      >
                        <Calendar className="w-3.5 h-3.5" />
                      </button>
                      <button 
                        onClick={() => {
                          setEditingLead({ id: doc.id, ...lead });
                          setIsEditModalOpen(true);
                        }}
                        className="p-2 hover:bg-white/10 rounded-sm text-white/40 hover:text-indigo-400 transition-colors"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button 
                        onClick={() => deleteLead(doc.id)}
                        className="p-2 hover:bg-white/10 rounded-sm text-white/40 hover:text-red-400 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {loading && (
          <div className="p-20 text-center text-[10px] uppercase tracking-[0.5em] font-bold text-white/10 italic animate-pulse">
            Syncing Streams...
          </div>
        )}
      </div>

      {/* Add Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <div className="bg-[#0A0A0C] border border-white/10 p-10 max-w-lg w-full rounded-lg shadow-2xl relative">
            <button onClick={() => setIsAddModalOpen(false)} className="absolute top-6 right-6 text-white/40 hover:text-white transition-colors">
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-2xl font-light text-white mb-8 tracking-tight">Register New Entry</h2>
            <form onSubmit={handleAddLead} className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-white/30 block mb-2">Subject Name</label>
                  <input 
                    required
                    value={newLead.name}
                    onChange={e => setNewLead({...newLead, name: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 rounded-sm p-3 text-xs text-white outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-white/30 block mb-2">Email Node</label>
                  <input 
                    type="email"
                    value={newLead.email}
                    onChange={e => setNewLead({...newLead, email: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 rounded-sm p-3 text-xs text-white outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-white/30 block mb-2">Phone Frequency</label>
                  <input 
                    value={newLead.phone}
                    onChange={e => setNewLead({...newLead, phone: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 rounded-sm p-3 text-xs text-white outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-white/30 block mb-2">Acquisition Vector</label>
                  <select 
                    value={newLead.source}
                    onChange={e => setNewLead({...newLead, source: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 rounded-sm p-3 text-xs text-white outline-none focus:border-indigo-500 transition-colors"
                  >
                    <option value="">SELECT_SOURCE</option>
                    <option value="BNI">BNI_REFERRAL</option>
                    <option value="Website">WEBSITE_FORM</option>
                    <option value="Email">DIRECT_EMAIL</option>
                    <option value="Phone">PHONE_CALL</option>
                    <option value="LinkedIn">LINKEDIN_OPS</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-white/30 block mb-2">Corporation</label>
                  <input 
                    value={newLead.company}
                    onChange={e => setNewLead({...newLead, company: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 rounded-sm p-3 text-xs text-white outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-white/30 block mb-2">Valuation ($)</label>
                  <input 
                    type="number"
                    value={newLead.value}
                    onChange={e => setNewLead({...newLead, value: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 rounded-sm p-3 text-xs text-white outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase tracking-widest text-white/30 block mb-2">Detailed Forensic Notes</label>
                <textarea 
                  rows={3}
                  value={newLead.notes}
                  onChange={e => setNewLead({...newLead, notes: e.target.value})}
                  className="w-full bg-white/5 border border-white/10 rounded-sm p-3 text-xs text-white outline-none focus:border-indigo-500 transition-colors resize-none"
                />
              </div>
              <div className="pt-6">
                <button type="submit" className="w-full bg-indigo-600 text-white py-4 rounded-sm font-bold text-[10px] uppercase tracking-widest hover:bg-indigo-500 transition-all active:scale-95 shadow-lg shadow-indigo-900/20">
                  Confirm Registration
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {isEditModalOpen && editingLead && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <div className="bg-[#0A0A0C] border border-white/10 p-10 max-w-lg w-full rounded-lg shadow-2xl relative">
            <button onClick={() => { setIsEditModalOpen(false); setEditingLead(null); }} className="absolute top-6 right-6 text-white/40 hover:text-white transition-colors">
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-2xl font-light text-white mb-8 tracking-tight">Modify Registry</h2>
            <form onSubmit={handleEditLead} className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-white/30 block mb-2">Identity Name</label>
                  <input 
                    required
                    value={editingLead.name}
                    onChange={e => setEditingLead({...editingLead, name: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 rounded-sm p-3 text-xs text-white outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-white/30 block mb-2">Email Node</label>
                  <input 
                    type="email"
                    value={editingLead.email || ''}
                    onChange={e => setEditingLead({...editingLead, email: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 rounded-sm p-3 text-xs text-white outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-white/30 block mb-2">Phone Frequency</label>
                  <input 
                    value={editingLead.phone || ''}
                    onChange={e => setEditingLead({...editingLead, phone: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 rounded-sm p-3 text-xs text-white outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-white/30 block mb-2">Acquisition Vector</label>
                  <select 
                    value={editingLead.source || ''}
                    onChange={e => setEditingLead({...editingLead, source: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 rounded-sm p-3 text-xs text-white outline-none focus:border-indigo-500 transition-colors"
                  >
                    <option value="">SELECT_SOURCE</option>
                    <option value="BNI">BNI_REFERRAL</option>
                    <option value="Website">WEBSITE_FORM</option>
                    <option value="Email">DIRECT_EMAIL</option>
                    <option value="Phone">PHONE_CALL</option>
                    <option value="LinkedIn">LINKEDIN_OPS</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-white/30 block mb-2">Corporation</label>
                  <input 
                    value={editingLead.company}
                    onChange={e => setEditingLead({...editingLead, company: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 rounded-sm p-3 text-xs text-white outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-white/30 block mb-2">Valuation ($)</label>
                  <input 
                    type="number"
                    value={editingLead.value}
                    onChange={e => setEditingLead({...editingLead, value: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 rounded-sm p-3 text-xs text-white outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase tracking-widest text-white/30 block mb-2">Detailed Forensic Notes</label>
                <textarea 
                  rows={3}
                  value={editingLead.notes || ''}
                  onChange={e => setEditingLead({...editingLead, notes: e.target.value})}
                  className="w-full bg-white/5 border border-white/10 rounded-sm p-3 text-xs text-white outline-none focus:border-indigo-500 transition-colors resize-none"
                />
              </div>
              <div className="pt-6">
                <button type="submit" className="w-full bg-indigo-600 text-white py-4 rounded-sm font-bold text-[10px] uppercase tracking-widest hover:bg-indigo-500 transition-all active:scale-95 shadow-lg shadow-indigo-900/20">
                  Update Terminal Data
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

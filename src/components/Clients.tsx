import React, { useState } from 'react';
import { useCollection } from 'react-firebase-hooks/firestore';
import { collection, query, orderBy, addDoc, serverTimestamp, updateDoc, doc, deleteDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { User, Mail, ExternalLink, Plus, Pencil, Trash2, X } from 'lucide-react';

export default function Clients() {
  const [clientsSnapshot, loading] = useCollection(query(collection(db, 'clients'), orderBy('createdAt', 'desc')));
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<any>(null);
  const [newClient, setNewClient] = useState({ name: '', company: '', email: '', totalValue: '' });

  const handleAddClient = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'clients'), {
        ...newClient,
        totalValue: Number(newClient.totalValue),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setIsAddModalOpen(false);
      setNewClient({ name: '', company: '', email: '', totalValue: '' });
    } catch (error) {
      console.error('Error adding client:', error);
    }
  };

  const handleEditClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingClient) return;
    try {
      await updateDoc(doc(db, 'clients', editingClient.id), {
        name: editingClient.name,
        company: editingClient.company,
        email: editingClient.email,
        totalValue: Number(editingClient.totalValue),
        updatedAt: serverTimestamp()
      });
      setIsEditModalOpen(false);
      setEditingClient(null);
    } catch (err) {
      console.error(err);
    }
  };

  const deleteClient = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this partner? All associated historical data will be archived.')) {
      try {
        await deleteDoc(doc(db, 'clients', id));
      } catch (err) {
        console.error(err);
      }
    }
  };

  return (
    <div className="space-y-12">
      <header className="flex justify-between items-end">
        <div>
          <h2 className="text-xs font-bold tracking-[0.2em] uppercase text-white/40 mb-2">Partner Network</h2>
          <h1 className="text-4xl font-light text-white tracking-tight">Portfolio Management</h1>
        </div>
        <button 
          onClick={() => setIsAddModalOpen(true)}
          className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3 rounded-sm flex items-center gap-2 transition-all shadow-lg shadow-indigo-900/20 active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span className="text-[10px] uppercase font-bold tracking-widest">Register New Partner</span>
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {clientsSnapshot?.docs.map((doc) => {
          const client = doc.data();
          return (
            <div key={doc.id} className="bg-[#111114] border border-white/5 p-8 rounded-lg shadow-xl hover:bg-white/[0.02] transition-all cursor-pointer group relative">
              <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    setEditingClient({ id: doc.id, ...client });
                    setIsEditModalOpen(true);
                  }}
                  className="p-2 hover:bg-white/10 rounded-sm text-white/40 hover:text-indigo-400 transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteClient(doc.id);
                  }}
                  className="p-2 hover:bg-white/10 rounded-sm text-white/40 hover:text-red-400 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex justify-between items-start mb-6">
                <div className="w-12 h-12 bg-indigo-600/10 border border-indigo-500/20 rounded flex items-center justify-center">
                  <User className="w-6 h-6 text-indigo-400" />
                </div>
                <div className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-3 py-1 text-[9px] font-bold uppercase tracking-widest rounded-full">
                  Verified Protocol
                </div>
              </div>
              
              <h3 className="text-xl font-bold text-white mb-1 group-hover:text-indigo-400 transition-colors">{client.name}</h3>
              <p className="text-sm text-white/40 mb-6 font-medium italic">{client.company}</p>

              <div className="space-y-3 mb-8">
                <div className="flex items-center gap-3 text-[11px] font-medium tracking-tight text-white/40 group-hover:text-white/60 transition-colors">
                  <Mail className="w-3.5 h-3.5" />
                  <span>{client.email || 'SECURE_CHANNEL_PENDING'}</span>
                </div>
              </div>

              <div className="border-t border-white/5 pt-6 flex justify-between items-end">
                <div>
                   <p className="text-[9px] font-bold uppercase tracking-widest text-white/20 mb-1">Lifetime Valuation</p>
                   <p className="text-lg font-light text-white">${client.totalValue?.toLocaleString() || '0'}</p>
                </div>
                <div className="bg-white/5 p-2 rounded transition-colors group-hover:bg-indigo-600">
                  <ExternalLink className="w-4 h-4 group-hover:text-white text-white/20" />
                </div>
              </div>
            </div>
          );
        })}
        {loading && (
          <div className="col-span-full p-20 text-center text-[10px] uppercase font-bold tracking-[0.5em] text-white/10 italic animate-pulse">
            Syncing partner frequencies...
          </div>
        )}
        {clientsSnapshot?.empty && !loading && (
          <div className="col-span-full border border-dashed border-white/10 rounded-2xl p-20 text-center text-[10px] uppercase font-bold tracking-widest text-white/20 italic bg-white/[0.01]">
            Scanning partner frequencies... No registries detected.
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
            <h2 className="text-2xl font-light text-white mb-8 tracking-tight">Register New Partner</h2>
            <form onSubmit={handleAddClient} className="space-y-6">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-widest text-white/30 block mb-2">Subject Name</label>
                <input 
                  required
                  value={newClient.name}
                  onChange={e => setNewClient({...newClient, name: e.target.value})}
                  className="w-full bg-white/5 border border-white/10 rounded-sm p-3 text-xs text-white outline-none focus:border-indigo-500 transition-colors"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase tracking-widest text-white/30 block mb-2">Corporation</label>
                <input 
                  required
                  value={newClient.company}
                  onChange={e => setNewClient({...newClient, company: e.target.value})}
                  className="w-full bg-white/5 border border-white/10 rounded-sm p-3 text-xs text-white outline-none focus:border-indigo-500 transition-colors"
                />
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-white/30 block mb-2">Email Node</label>
                  <input 
                    type="email"
                    value={newClient.email}
                    onChange={e => setNewClient({...newClient, email: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 rounded-sm p-3 text-xs text-white outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-white/30 block mb-2">Lifetime Value ($)</label>
                  <input 
                    type="number"
                    value={newClient.totalValue}
                    onChange={e => setNewClient({...newClient, totalValue: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 rounded-sm p-3 text-xs text-white outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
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
      {isEditModalOpen && editingClient && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <div className="bg-[#0A0A0C] border border-white/10 p-10 max-w-lg w-full rounded-lg shadow-2xl relative">
            <button onClick={() => { setIsEditModalOpen(false); setEditingClient(null); }} className="absolute top-6 right-6 text-white/40 hover:text-white transition-colors">
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-2xl font-light text-white mb-8 tracking-tight">Modify Partner Registry</h2>
            <form onSubmit={handleEditClient} className="space-y-6">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-widest text-white/30 block mb-2">Identity Name</label>
                <input 
                  required
                  value={editingClient.name}
                  onChange={e => setEditingClient({...editingClient, name: e.target.value})}
                  className="w-full bg-white/5 border border-white/10 rounded-sm p-3 text-xs text-white outline-none focus:border-indigo-500 transition-colors"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase tracking-widest text-white/30 block mb-2">Corporation</label>
                <input 
                  required
                  value={editingClient.company}
                  onChange={e => setEditingClient({...editingClient, company: e.target.value})}
                  className="w-full bg-white/5 border border-white/10 rounded-sm p-3 text-xs text-white outline-none focus:border-indigo-500 transition-colors"
                />
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-white/30 block mb-2">Email Node</label>
                  <input 
                    type="email"
                    value={editingClient.email || ''}
                    onChange={e => setEditingClient({...editingClient, email: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 rounded-sm p-3 text-xs text-white outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-white/30 block mb-2">Lifetime Value ($)</label>
                  <input 
                    type="number"
                    value={editingClient.totalValue}
                    onChange={e => setEditingClient({...editingClient, totalValue: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 rounded-sm p-3 text-xs text-white outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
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

import React, { useState } from 'react';
import { useCollection } from 'react-firebase-hooks/firestore';
import { collection, query, orderBy, addDoc, serverTimestamp, updateDoc, doc, deleteDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Calculator, TrendingUp, TrendingDown, Clock, CheckCircle2, Plus, Pencil, Trash2, X } from 'lucide-react';

export default function Projects() {
  const [projectsSnapshot, loading] = useCollection(query(collection(db, 'projects'), orderBy('createdAt', 'desc')));
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<any>(null);
  const [newProject, setNewProject] = useState({ title: '', status: 'active', value: '', cost: '' });

  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const val = Number(newProject.value);
      const cost = Number(newProject.cost);
      await addDoc(collection(db, 'projects'), {
        title: newProject.title,
        status: newProject.status,
        value: val,
        cost: cost,
        profit: val - cost,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setIsAddModalOpen(false);
      setNewProject({ title: '', status: 'active', value: '', cost: '' });
    } catch (error) {
      console.error('Error adding project:', error);
    }
  };

  const handleEditProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject) return;
    try {
      const val = Number(editingProject.value);
      const cost = Number(editingProject.cost);
      await updateDoc(doc(db, 'projects', editingProject.id), {
        title: editingProject.title,
        status: editingProject.status,
        value: val,
        cost: cost,
        profit: val - cost,
        updatedAt: serverTimestamp()
      });
      setIsEditModalOpen(false);
      setEditingProject(null);
    } catch (err) {
      console.error(err);
    }
  };

  const deleteProject = async (id: string) => {
    if (window.confirm('Terminate project registry? All operational yield data will be purged.')) {
      try {
        await deleteDoc(doc(db, 'projects', id));
      } catch (err) {
        console.error(err);
      }
    }
  };

  return (
    <div className="space-y-12">
      <header className="flex justify-between items-end">
        <div>
          <h2 className="text-xs font-bold tracking-[0.2em] uppercase text-white/40 mb-2">Operational Analytics</h2>
          <h1 className="text-4xl font-light text-white tracking-tight">Financial Forensics</h1>
        </div>
        <button 
          onClick={() => setIsAddModalOpen(true)}
          className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3 rounded-sm flex items-center gap-2 transition-all shadow-lg shadow-indigo-900/20 active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span className="text-[10px] uppercase font-bold tracking-widest">Register New Project</span>
        </button>
      </header>

      <div className="bg-[#0A0A0C] border border-white/10 rounded-lg overflow-hidden shadow-2xl">
        <table className="w-full text-left border-collapse">
          <thead className="bg-white/5 border-b border-white/10 text-white/40 text-[10px] font-bold uppercase tracking-[0.2em]">
            <tr>
              <th className="px-6 py-5 font-bold">Operational Unit</th>
              <th className="px-6 py-5 font-bold">Protocol State</th>
              <th className="px-6 py-5 font-bold text-center">Projected Value</th>
              <th className="px-6 py-5 font-bold text-center">Net Expenditure</th>
              <th className="px-6 py-5 font-bold text-center">Yield</th>
              <th className="px-6 py-5 font-bold">Efficiency %</th>
              <th className="px-6 py-5 font-bold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="text-[11px] divide-y divide-white/5">
            {projectsSnapshot?.docs.map((doc) => {
              const project = doc.data();
              const margin = project.value > 0 ? ((project.profit / project.value) * 100).toFixed(1) : 0;
              return (
                <tr key={doc.id} className="hover:bg-white/[0.02] transition-colors group">
                  <td className="px-6 py-5 font-bold text-white uppercase tracking-tight">{project.title}</td>
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-2">
                       {project.status === 'completed' ? (
                         <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
                       ) : (
                         <Clock className="w-3.5 h-3.5 text-indigo-400" />
                       )}
                       <span className="uppercase tracking-widest text-[9px] font-bold text-white/60">{project.status}</span>
                    </div>
                  </td>
                  <td className="px-6 py-5 text-white/80 font-mono text-center">${project.value?.toLocaleString()}</td>
                  <td className="px-6 py-5 text-red-400 font-mono text-center">-${project.cost?.toLocaleString()}</td>
                  <td className="px-6 py-5 text-green-400 font-mono font-bold text-center">+${project.profit?.toLocaleString()}</td>
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-2">
                       {Number(margin) > 40 ? <TrendingUp className="w-3.5 h-3.5 text-green-500" /> : <TrendingDown className="w-3.5 h-3.5 text-red-400" />}
                       <span className={`font-bold ${Number(margin) > 40 ? 'text-green-500' : 'text-red-400'}`}>{margin}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => {
                          setEditingProject({ id: doc.id, ...project });
                          setIsEditModalOpen(true);
                        }}
                        className="p-2 hover:bg-white/10 rounded-sm text-white/40 hover:text-indigo-400 transition-colors"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button 
                        onClick={() => deleteProject(doc.id)}
                        className="p-2 hover:bg-white/10 rounded-sm text-white/40 hover:text-red-400 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {projectsSnapshot?.empty && !loading && (
              <tr>
                <td colSpan={7} className="p-20 text-center uppercase tracking-[0.5em] font-bold text-white/10 italic">
                  Initializing forensic streams...
                </td>
              </tr>
            )}
          </tbody>
        </table>
        {loading && (
          <div className="p-20 text-center text-[10px] uppercase font-bold tracking-[0.5em] text-white/10 italic animate-pulse">
            Syncing operational streams...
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
            <h2 className="text-2xl font-light text-white mb-8 tracking-tight">Register Operational Unit</h2>
            <form onSubmit={handleAddProject} className="space-y-6">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-widest text-white/30 block mb-2">Project Title</label>
                <input 
                  required
                  value={newProject.title}
                  onChange={e => setNewProject({...newProject, title: e.target.value})}
                  className="w-full bg-white/5 border border-white/10 rounded-sm p-3 text-xs text-white outline-none focus:border-indigo-500 transition-colors"
                />
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-white/30 block mb-2">Protocol State</label>
                  <select 
                    value={newProject.status}
                    onChange={e => setNewProject({...newProject, status: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 rounded-sm p-3 text-xs text-white outline-none focus:border-indigo-500 transition-colors"
                  >
                    <option value="active">ACTIVE_OPS</option>
                    <option value="completed">PROTO_COMPLETE</option>
                    <option value="on-hold">OPS_HALTED</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-white/30 block mb-2">Projected Value ($)</label>
                  <input 
                    type="number"
                    value={newProject.value}
                    onChange={e => setNewProject({...newProject, value: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 rounded-sm p-3 text-xs text-white outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase tracking-widest text-white/30 block mb-2">Net Expenditure (Cost) ($)</label>
                <input 
                  type="number"
                  value={newProject.cost}
                  onChange={e => setNewProject({...newProject, cost: e.target.value})}
                  className="w-full bg-white/5 border border-white/10 rounded-sm p-3 text-xs text-white outline-none focus:border-indigo-500 transition-colors"
                />
              </div>
              <div className="pt-6">
                <button type="submit" className="w-full bg-indigo-600 text-white py-4 rounded-sm font-bold text-[10px] uppercase tracking-widest hover:bg-indigo-500 transition-all active:scale-95 shadow-lg shadow-indigo-900/20">
                  Confirm Operational Registry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {isEditModalOpen && editingProject && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <div className="bg-[#0A0A0C] border border-white/10 p-10 max-w-lg w-full rounded-lg shadow-2xl relative">
            <button onClick={() => { setIsEditModalOpen(false); setEditingProject(null); }} className="absolute top-6 right-6 text-white/40 hover:text-white transition-colors">
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-2xl font-light text-white mb-8 tracking-tight">Modify Operational Data</h2>
            <form onSubmit={handleEditProject} className="space-y-6">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-widest text-white/30 block mb-2">Unit Title</label>
                <input 
                  required
                  value={editingProject.title}
                  onChange={e => setEditingProject({...editingProject, title: e.target.value})}
                  className="w-full bg-white/5 border border-white/10 rounded-sm p-3 text-xs text-white outline-none focus:border-indigo-500 transition-colors"
                />
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-white/30 block mb-2">Protocol State</label>
                  <select 
                    value={editingProject.status}
                    onChange={e => setEditingProject({...editingProject, status: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 rounded-sm p-3 text-xs text-white outline-none focus:border-indigo-500 transition-colors"
                  >
                    <option value="active">ACTIVE_OPS</option>
                    <option value="completed">PROTO_COMPLETE</option>
                    <option value="on-hold">OPS_HALTED</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-white/30 block mb-2">Projected Value ($)</label>
                  <input 
                    type="number"
                    value={editingProject.value}
                    onChange={e => setEditingProject({...editingProject, value: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 rounded-sm p-3 text-xs text-white outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase tracking-widest text-white/30 block mb-2">Net Expenditure ($)</label>
                <input 
                  type="number"
                  value={editingProject.cost}
                  onChange={e => setEditingProject({...editingProject, cost: e.target.value})}
                  className="w-full bg-white/5 border border-white/10 rounded-sm p-3 text-xs text-white outline-none focus:border-indigo-500 transition-colors"
                />
              </div>
              <div className="pt-6">
                <button type="submit" className="w-full bg-indigo-600 text-white py-4 rounded-sm font-bold text-[10px] uppercase tracking-widest hover:bg-indigo-500 transition-all active:scale-95 shadow-lg shadow-indigo-900/20">
                  Update Terminal Logic
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

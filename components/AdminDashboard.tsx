
import React, { useState } from 'react';
import { StorageService } from '../services/storage';
import { User, DietStyle } from '../types';
import { Filter, Search, MoreHorizontal, User as UserIcon, Calendar, Mail, Phone, Trash2, Eye } from 'lucide-react';

const AdminDashboard: React.FC = () => {
  const [users, setUsers] = useState<User[]>(StorageService.getUsers().filter(u => u.role === 'user'));
  const [searchTerm, setSearchTerm] = useState('');
  const [dietFilter, setDietFilter] = useState<DietStyle | 'all'>('all');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) || user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDiet = dietFilter === 'all' || user.profile?.dietStyle === dietFilter;
    return matchesSearch && matchesDiet;
  });

  const deleteUser = (id: string) => {
    if (confirm('Are you sure you want to delete this user?')) {
      const allUsers = StorageService.getUsers();
      const filtered = allUsers.filter(u => u.id !== id);
      localStorage.setItem('feedme_users', JSON.stringify(filtered));
      setUsers(filtered.filter(u => u.role === 'user'));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-slate-900">User Management</h1>
        <div className="text-sm font-medium text-slate-500">
          Total Users: <span className="text-indigo-600 font-bold">{users.length}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2 relative">
          <Search className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
          <input 
            className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
        <div>
          <select 
            className="w-full px-4 py-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
            value={dietFilter}
            onChange={e => setDietFilter(e.target.value as any)}
          >
            <option value="all">All Diet Styles</option>
            <option value="keto">Keto</option>
            <option value="high-protein">High Protein</option>
            <option value="balanced">Balanced</option>
            <option value="vegetarian">Vegetarian</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">User</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Profile Details</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Diet Style</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Allergies</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredUsers.length > 0 ? filteredUsers.map(user => (
                <tr key={user.id} className="hover:bg-slate-50 transition">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center font-bold">
                        {user.name.charAt(0)}
                      </div>
                      <div>
                        <div className="font-bold text-slate-900">{user.name}</div>
                        <div className="text-xs text-slate-400">{user.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    {user.profile ? (
                      <div className="text-xs text-slate-600 space-y-1">
                        <div>{user.profile.gender}, {user.profile.age || 'N/A'} yrs</div>
                        <div>{user.profile.height || 'N/A'} in / {user.profile.weight || 'N/A'} lbs</div>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-300 italic">No profile yet</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    {user.profile ? (
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                        user.profile.dietStyle === 'keto' ? 'bg-amber-100 text-amber-700' :
                        user.profile.dietStyle === 'vegetarian' ? 'bg-emerald-100 text-emerald-700' :
                        user.profile.dietStyle === 'high-protein' ? 'bg-indigo-100 text-indigo-700' :
                        'bg-slate-100 text-slate-700'
                      }`}>
                        {user.profile.dietStyle}
                      </span>
                    ) : '-'}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1">
                      {user.profile?.allergies.length ? user.profile.allergies.map(a => (
                        <span key={a} className="px-1.5 py-0.5 bg-red-50 text-red-600 border border-red-100 rounded text-[9px] font-bold">
                          {a}
                        </span>
                      )) : <span className="text-xs text-slate-300">None</span>}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={() => setSelectedUser(user)}
                        className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => deleteUser(user.id)}
                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400 italic">No users found matching filters.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-3xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="p-8 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white z-10">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-indigo-600 text-white rounded-2xl flex items-center justify-center text-3xl font-bold">
                  {selectedUser.name.charAt(0)}
                </div>
                <div>
                  <h2 className="text-3xl font-bold text-slate-900">{selectedUser.name}</h2>
                  <p className="text-slate-500 font-medium">Joined {new Date(selectedUser.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
              <button 
                onClick={() => setSelectedUser(null)}
                className="p-2 bg-slate-100 hover:bg-slate-200 rounded-full transition"
              >
                <MoreHorizontal className="w-6 h-6 text-slate-600" />
              </button>
            </div>
            
            <div className="p-8">
              {!selectedUser.profile ? (
                <div className="py-20 text-center text-slate-400 italic">User has not completed their profile yet.</div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                  <div className="space-y-8">
                    <section>
                      <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Contact & Physicals</h3>
                      <div className="space-y-3">
                        <InfoItem icon={<Mail />} label="Email" value={selectedUser.email} />
                        <InfoItem icon={<Phone />} label="Phone" value={selectedUser.profile.phone || 'N/A'} />
                        <div className="grid grid-cols-3 gap-4 mt-6">
                           <StatBox label="Age" value={selectedUser.profile.age || 'N/A'} />
                           <StatBox label="Height" value={selectedUser.profile.height ? `${selectedUser.profile.height} in` : 'N/A'} />
                           <StatBox label="Weight" value={selectedUser.profile.weight ? `${selectedUser.profile.weight} lbs` : 'N/A'} />
                        </div>
                      </div>
                    </section>
                    <section>
                      <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Goals & Diet</h3>
                      <div className="space-y-3">
                        <div className="p-4 bg-indigo-50 rounded-xl border border-indigo-100">
                          <p className="text-sm font-bold text-indigo-700 capitalize">Goal: {selectedUser.profile.goal}</p>
                          <p className="text-xs text-indigo-500 mt-1">Preference: {selectedUser.profile.dietStyle}</p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                           {selectedUser.profile.preferredProteins.map(p => (
                             <span key={p} className="px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full text-xs font-bold border border-emerald-100">{p}</span>
                           ))}
                        </div>
                      </div>
                    </section>
                  </div>
                  
                  <div className="space-y-8">
                     <section>
                        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Allergies & Restrictions</h3>
                        <div className="space-y-4">
                           <div className="bg-red-50 p-4 rounded-xl border border-red-100">
                              <p className="text-xs font-bold text-red-600 uppercase mb-2">Allergies</p>
                              <div className="flex flex-wrap gap-2">
                                {selectedUser.profile.allergies.length ? selectedUser.profile.allergies.map(a => (
                                  <span key={a} className="bg-white text-red-600 px-2 py-0.5 rounded text-xs font-bold shadow-sm">{a}</span>
                                )) : <span className="text-sm text-red-400 italic">None</span>}
                              </div>
                           </div>
                           <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                              <p className="text-xs font-bold text-slate-500 uppercase mb-2">Restrictions</p>
                              <div className="flex flex-wrap gap-2">
                                {selectedUser.profile.dietaryRestrictions.length ? selectedUser.profile.dietaryRestrictions.map(r => (
                                  <span key={r} className="bg-white text-slate-600 px-2 py-0.5 rounded text-xs font-bold shadow-sm border border-slate-100">{r}</span>
                                )) : <span className="text-sm text-slate-400 italic">None</span>}
                              </div>
                           </div>
                           {selectedUser.profile.foodsToAvoid && (
                             <div className="p-4 bg-orange-50 rounded-xl border border-orange-100">
                               <p className="text-xs font-bold text-orange-600 uppercase mb-1">Avoid Foods</p>
                               <p className="text-sm text-orange-700">{selectedUser.profile.foodsToAvoid}</p>
                             </div>
                           )}
                        </div>
                     </section>
                     
                     <section>
                        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Meal Frequency</h3>
                        <div className="grid grid-cols-2 gap-3">
                           <FrequencyBox label="Breakfast" active={selectedUser.profile.mealFrequency.breakfast} />
                           <FrequencyBox label="Lunch" active={selectedUser.profile.mealFrequency.lunch} />
                           <FrequencyBox label="Dinner" active={selectedUser.profile.mealFrequency.dinner} />
                           <FrequencyBox label="Snacks" active={selectedUser.profile.mealFrequency.snacks} />
                        </div>
                     </section>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const InfoItem = ({ icon, label, value }: { icon: React.ReactNode, label: string, value: string }) => (
  <div className="flex items-center gap-3">
    <div className="text-slate-400">{icon}</div>
    <div>
      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">{label}</p>
      <p className="text-sm font-semibold text-slate-700">{value}</p>
    </div>
  </div>
);

const StatBox = ({ label, value }: { label: string, value: string }) => (
  <div className="text-center p-3 bg-slate-50 rounded-xl border border-slate-100">
    <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">{label}</p>
    <p className="text-lg font-bold text-slate-900">{value}</p>
  </div>
);

const FrequencyBox = ({ label, active }: { label: string, active: boolean }) => (
  <div className={`flex items-center justify-between p-3 rounded-xl border transition ${
    active ? 'bg-emerald-50 border-emerald-200 text-emerald-700 font-bold' : 'bg-slate-50 border-slate-100 text-slate-300'
  }`}>
    <span className="text-sm">{label}</span>
    <div className={`w-2 h-2 rounded-full ${active ? 'bg-emerald-500 shadow-sm shadow-emerald-200' : 'bg-slate-200'}`} />
  </div>
);

export default AdminDashboard;


import React, { useState, useEffect } from 'react';
import { StorageService } from '../services/storage';
import { GuestRecord } from '../types';
import { Upload, FileSpreadsheet, Users, DollarSign, PieChart, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const GuestImport: React.FC = () => {
  const [guests, setGuests] = useState<GuestRecord[]>(StorageService.getGuests());
  const [isImporting, setIsImporting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      // Basic CSV Parser (mimicking PapaParse)
      const rows = text.split('\n').map(row => row.split(','));
      const headers = rows[0].map(h => h.trim().toLowerCase());
      
      const newGuests: GuestRecord[] = rows.slice(1).filter(r => r.length > 1).map(row => {
        const getIdx = (name: string) => headers.findIndex(h => h.includes(name));
        return {
          timestamp: row[getIdx('timestamp')] || new Date().toISOString(),
          orderId: row[getIdx('order id')] || Math.random().toString(36).substr(2, 5).toUpperCase(),
          experienceType: row[getIdx('experience type')] || '',
          phone: row[getIdx('primary phone')] || '',
          emergencyContact: row[getIdx('emergency contact')] || '',
          rvSpot: row[getIdx('rv spot')] || '',
          totalPaid: parseFloat(row[getIdx('total paid')]) || 0,
          guestName: row[getIdx('guest name')] || '',
          guestEmail: row[getIdx('guest email')] || '',
          foodChoice: row[getIdx('food choice')] || '',
          dietaryRestrictions: row[getIdx('dietary restrictions')] || '',
          songRequest: row[getIdx('song request')] || '',
          photoLink: row[getIdx('photo link')] || ''
        };
      });

      StorageService.saveGuests(newGuests);
      setGuests(prev => [...prev, ...newGuests]);
      setIsImporting(false);
      setSuccessMsg(`Successfully imported ${newGuests.length} guest records.`);
      setTimeout(() => setSuccessMsg(''), 5000);
    };
    reader.readAsText(file);
  };

  const totalPaid = guests.reduce((sum, g) => sum + g.totalPaid, 0);
  
  // Stats preparation for Recharts
  const foodChoices = guests.reduce((acc, g) => {
    const choice = g.foodChoice || 'Other';
    acc[choice] = (acc[choice] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const foodChartData = Object.entries(foodChoices).map(([name, count]) => ({ name, count }));

  const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Guest Management</h1>
          <p className="text-slate-500">Import and analyze guest order data from Google Sheets.</p>
        </div>
        
        <div className="relative">
          <input 
            type="file" 
            accept=".csv"
            onChange={handleFileUpload}
            className="hidden" 
            id="csv-upload"
          />
          <label 
            htmlFor="csv-upload"
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold cursor-pointer transition ${
              isImporting ? 'bg-slate-200 text-slate-400 cursor-wait' : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-100'
            }`}
          >
            <Upload className="w-5 h-5" />
            {isImporting ? 'Importing...' : 'Import CSV'}
          </label>
        </div>
      </div>

      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-100 text-emerald-700 p-4 rounded-xl flex items-center gap-3 animate-in fade-in slide-in-from-top-4">
          <CheckCircle2 className="w-6 h-6" />
          <span className="font-bold">{successMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <SummaryCard 
          icon={<Users className="w-6 h-6 text-indigo-600" />}
          label="Total Guests"
          value={guests.length.toString()}
          bgColor="bg-indigo-50"
        />
        <SummaryCard 
          icon={<DollarSign className="w-6 h-6 text-emerald-600" />}
          label="Total Revenue"
          value={`$${totalPaid.toLocaleString()}`}
          bgColor="bg-emerald-50"
        />
        <SummaryCard 
          icon={<PieChart className="w-6 h-6 text-amber-600" />}
          label="Food Choices"
          value={Object.keys(foodChoices).length.toString()}
          bgColor="bg-amber-50"
        />
        <SummaryCard 
          icon={<ShieldAlert className="w-6 h-6 text-red-600" />}
          label="Restrictions"
          value={guests.filter(g => g.dietaryRestrictions && g.dietaryRestrictions !== 'None').length.toString()}
          bgColor="bg-red-50"
        />
      </div>

      {guests.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-3xl p-8 border border-slate-200 shadow-sm">
            <h3 className="text-xl font-bold text-slate-900 mb-8">Food Choice Distribution</h3>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={foodChartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                  <Tooltip 
                    cursor={{fill: '#f8fafc'}}
                    contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)'}}
                  />
                  <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                    {foodChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          
          <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm flex flex-col">
            <h3 className="text-xl font-bold text-slate-900 mb-6">Recent Imports</h3>
            <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
              {guests.slice(-5).reverse().map((guest, idx) => (
                <div key={idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex justify-between items-center">
                  <div>
                    <p className="font-bold text-slate-900 text-sm">{guest.guestName}</p>
                    <p className="text-xs text-slate-400">{guest.foodChoice}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-emerald-600 text-sm">${guest.totalPaid}</p>
                    <p className="text-[10px] text-slate-400 uppercase tracking-tighter">Day {new Date(guest.timestamp).getDate()}</p>
                  </div>
                </div>
              ))}
              {guests.length === 0 && <p className="text-center py-10 text-slate-400 italic">No guests imported yet.</p>}
            </div>
            <button className="mt-6 w-full py-3 bg-slate-100 text-slate-600 rounded-xl font-bold text-sm hover:bg-slate-200 transition">
              View All Guests
            </button>
          </div>
        </div>
      )}

      {guests.length > 0 && (
        <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-bold text-slate-900">Imported Records</h3>
            <span className="text-xs font-medium text-slate-400">Displaying {guests.length} items</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Guest</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Choice</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Restrictions</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-right">Paid</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {guests.map((guest, i) => (
                  <tr key={i} className="hover:bg-slate-50 transition">
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-900">{guest.guestName}</div>
                      <div className="text-xs text-slate-400">{guest.guestEmail}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-slate-600">{guest.foodChoice}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-xs px-2 py-0.5 bg-red-50 text-red-600 rounded-full font-bold">
                        {guest.dietaryRestrictions || 'None'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className="font-bold text-slate-900">${guest.totalPaid}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

const SummaryCard = ({ icon, label, value, bgColor }: { icon: React.ReactNode, label: string, value: string, bgColor: string }) => (
  <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 flex items-center gap-4">
    <div className={`p-3 rounded-2xl ${bgColor}`}>
      {icon}
    </div>
    <div>
      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{label}</p>
      <p className="text-2xl font-bold text-slate-900">{value}</p>
    </div>
  </div>
);

export default GuestImport;

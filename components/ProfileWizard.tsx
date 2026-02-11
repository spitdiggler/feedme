
import React, { useState } from 'react';
import { UserProfile, DietStyle, Goal, Gender } from '../types';
import { ALLERGIES_LIST, RESTRICTIONS_LIST, PROTEINS_LIST } from '../constants';
import { ChevronRight, ChevronLeft, Save, CheckCircle2 } from 'lucide-react';

interface Props {
  onComplete: (profile: UserProfile) => void;
  initialProfile?: UserProfile;
}

const ProfileWizard: React.FC<Props> = ({ onComplete, initialProfile }) => {
  const [step, setStep] = useState(1);
  const [profile, setProfile] = useState<UserProfile>(initialProfile || {
    name: '',
    email: '',
    phone: '',
    gender: 'prefer not to say',
    age: '',
    height: '',
    weight: '',
    goal: 'maintain',
    dietStyle: 'balanced',
    allergies: [],
    dietaryRestrictions: [],
    foodsToAvoid: '',
    preferredProteins: ['chicken', 'beef'],
    mealFrequency: {
      breakfast: false,
      lunch: true,
      dinner: true,
      snacks: false,
    },
    macroPreference: 'good-enough',
  });

  const next = () => setStep(s => s + 1);
  const prev = () => setStep(s => s - 1);

  const toggleAllergy = (a: string) => {
    setProfile(p => ({
      ...p,
      allergies: p.allergies.includes(a) ? p.allergies.filter(i => i !== a) : [...p.allergies, a]
    }));
  };

  const toggleRestriction = (r: string) => {
    setProfile(p => ({
      ...p,
      dietaryRestrictions: p.dietaryRestrictions.includes(r) ? p.dietaryRestrictions.filter(i => i !== r) : [...p.dietaryRestrictions, r]
    }));
  };

  const toggleProtein = (pr: string) => {
    setProfile(p => ({
      ...p,
      preferredProteins: p.preferredProteins.includes(pr) ? p.preferredProteins.filter(i => i !== pr) : [...p.preferredProteins, pr]
    }));
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-900">Tell us about yourself</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700">Name</label>
                <input 
                  className="mt-1 w-full border border-slate-200 rounded-lg p-2.5 bg-white text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none"
                  value={profile.name}
                  onChange={e => setProfile({...profile, name: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Phone (Optional)</label>
                <input 
                  className="mt-1 w-full border border-slate-200 rounded-lg p-2.5 bg-white text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none"
                  value={profile.phone}
                  onChange={e => setProfile({...profile, phone: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Gender</label>
                <select 
                  className="mt-1 w-full border border-slate-200 rounded-lg p-2.5 bg-white text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none"
                  value={profile.gender}
                  onChange={e => setProfile({...profile, gender: e.target.value as Gender})}
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                  <option value="prefer not to say">Prefer not to say</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Age</label>
                <input 
                  type="number"
                  className="mt-1 w-full border border-slate-200 rounded-lg p-2.5 bg-white text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none"
                  value={profile.age}
                  onChange={e => setProfile({...profile, age: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Height (inches)</label>
                <input 
                  className="mt-1 w-full border border-slate-200 rounded-lg p-2.5 bg-white text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none"
                  value={profile.height}
                  onChange={e => setProfile({...profile, height: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Weight (lbs)</label>
                <input 
                  className="mt-1 w-full border border-slate-200 rounded-lg p-2.5 bg-white text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none"
                  value={profile.weight}
                  onChange={e => setProfile({...profile, weight: e.target.value})}
                />
              </div>
            </div>
          </div>
        );
      case 2:
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-900">Goals & Diet</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">My Primary Goal</label>
                <div className="space-y-2">
                  {['lose weight', 'maintain', 'gain'].map(g => (
                    <button
                      key={g}
                      onClick={() => setProfile({...profile, goal: g as Goal})}
                      className={`w-full text-left p-3 rounded-lg border transition ${
                        profile.goal === g ? 'bg-indigo-50 border-indigo-500 text-indigo-700 font-bold' : 'bg-white border-slate-200 text-slate-600'
                      }`}
                    >
                      {g.charAt(0).toUpperCase() + g.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Diet Style</label>
                <div className="grid grid-cols-1 gap-2">
                  {['keto', 'high-protein', 'balanced', 'vegetarian', 'other'].map(d => (
                    <button
                      key={d}
                      onClick={() => setProfile({...profile, dietStyle: d as DietStyle})}
                      className={`w-full text-left p-3 rounded-lg border transition ${
                        profile.dietStyle === d ? 'bg-indigo-50 border-indigo-500 text-indigo-700 font-bold' : 'bg-white border-slate-200 text-slate-600'
                      }`}
                    >
                      {d.charAt(0).toUpperCase() + d.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Preferred Proteins</label>
              <div className="flex flex-wrap gap-2">
                {PROTEINS_LIST.map(pr => (
                  <button
                    key={pr}
                    onClick={() => toggleProtein(pr)}
                    className={`px-4 py-2 rounded-full border transition text-sm ${
                      profile.preferredProteins.includes(pr) ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white border-slate-200 text-slate-600'
                    }`}
                  >
                    {pr}
                  </button>
                ))}
              </div>
            </div>
          </div>
        );
      case 3:
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-900">Allergies & Restrictions</h2>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-3">Allergies (Select all that apply)</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {ALLERGIES_LIST.map(a => (
                  <button
                    key={a}
                    onClick={() => toggleAllergy(a)}
                    className={`p-2.5 text-sm rounded-lg border transition text-center ${
                      profile.allergies.includes(a) ? 'bg-red-50 border-red-500 text-red-700 font-bold' : 'bg-white border-slate-200 text-slate-600'
                    }`}
                  >
                    {a}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-3">Dietary Restrictions</label>
              <div className="flex flex-wrap gap-2">
                {RESTRICTIONS_LIST.map(r => (
                  <button
                    key={r}
                    onClick={() => toggleRestriction(r)}
                    className={`px-4 py-2 text-sm rounded-full border transition ${
                      profile.dietaryRestrictions.includes(r) ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white border-slate-200 text-slate-600'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Specific Foods to Avoid</label>
              <textarea 
                className="mt-1 w-full border border-slate-200 rounded-lg p-2.5 h-24 bg-white text-slate-900 focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="List any specific ingredients you dislike..."
                value={profile.foodsToAvoid}
                onChange={e => setProfile({...profile, foodsToAvoid: e.target.value})}
              />
            </div>
          </div>
        );
      case 4:
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-900">Meal Settings</h2>
            <div className="space-y-4 bg-slate-50 p-6 rounded-xl border border-slate-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-slate-900">Enable Breakfast</h3>
                  <p className="text-xs text-slate-500">Default is off for intermittent fasting style.</p>
                </div>
                <Toggle 
                  checked={profile.mealFrequency.breakfast} 
                  onChange={val => setProfile({...profile, mealFrequency: {...profile.mealFrequency, breakfast: val}})}
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-slate-900">Snacks</h3>
                  <p className="text-xs text-slate-500">Enable mid-day energy boosts.</p>
                </div>
                <Toggle 
                  checked={profile.mealFrequency.snacks} 
                  onChange={val => setProfile({...profile, mealFrequency: {...profile.mealFrequency, snacks: val}})}
                />
              </div>
            </div>
            <div>
               <label className="block text-sm font-medium text-slate-700 mb-3">Macro Tracking Preference</label>
               <div className="flex gap-4">
                  <button 
                    onClick={() => setProfile({...profile, macroPreference: 'good-enough'})}
                    className={`flex-1 p-4 rounded-xl border transition text-center ${
                      profile.macroPreference === 'good-enough' ? 'bg-indigo-50 border-indigo-500 ring-1 ring-indigo-500' : 'bg-white border-slate-200'
                    }`}
                  >
                    <span className="block font-bold">Good Enough</span>
                    <span className="text-xs text-slate-500">Healthy portions, no strict math.</span>
                  </button>
                  <button 
                    onClick={() => setProfile({...profile, macroPreference: 'precise'})}
                    className={`flex-1 p-4 rounded-xl border transition text-center ${
                      profile.macroPreference === 'precise' ? 'bg-indigo-50 border-indigo-500 ring-1 ring-indigo-500' : 'bg-white border-slate-200'
                    }`}
                  >
                    <span className="block font-bold">Precise Macros</span>
                    <span className="text-xs text-slate-500">Gram-perfect measurements.</span>
                  </button>
               </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8 flex justify-between items-center bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        {[1, 2, 3, 4].map(s => (
          <div key={s} className="flex items-center">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold border-2 transition ${
              step === s ? 'bg-indigo-600 border-indigo-600 text-white' : (step > s ? 'bg-emerald-500 border-emerald-500 text-white' : 'bg-white border-slate-200 text-slate-400')
            }`}>
              {step > s ? <CheckCircle2 className="w-6 h-6" /> : s}
            </div>
            {s < 4 && <div className={`w-8 sm:w-16 h-0.5 mx-2 ${step > s ? 'bg-emerald-500' : 'bg-slate-200'}`} />}
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-200 min-h-[400px]">
        {renderStep()}
        
        <div className="mt-12 flex justify-between pt-6 border-t border-slate-100">
          <button 
            onClick={prev}
            disabled={step === 1}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-lg font-semibold transition ${
              step === 1 ? 'text-slate-300 cursor-not-allowed' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <ChevronLeft className="w-5 h-5" /> Back
          </button>
          
          {step < 4 ? (
            <button 
              onClick={next}
              className="flex items-center gap-2 bg-indigo-600 text-white px-8 py-2.5 rounded-lg font-semibold hover:bg-indigo-700 transition"
            >
              Next <ChevronRight className="w-5 h-5" />
            </button>
          ) : (
            <button 
              onClick={() => onComplete(profile)}
              className="flex items-center gap-2 bg-emerald-600 text-white px-8 py-2.5 rounded-lg font-semibold hover:bg-emerald-700 transition"
            >
              <Save className="w-5 h-5" /> Generate Meal Plan
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

const Toggle = ({ checked, onChange }: { checked: boolean, onChange: (v: boolean) => void }) => (
  <button 
    onClick={() => onChange(!checked)}
    className={`w-12 h-6 rounded-full relative transition-colors duration-200 ease-in-out ${checked ? 'bg-indigo-600' : 'bg-slate-300'}`}
  >
    <div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform duration-200 ease-in-out ${checked ? 'translate-x-6' : 'translate-x-0'}`} />
  </button>
);

export default ProfileWizard;

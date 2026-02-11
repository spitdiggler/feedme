
import React, { useState, useEffect } from 'react';
import { User, UserProfile } from './types';
import { StorageService } from './services/storage';
import Navbar from './components/Navbar';
import Auth from './components/Auth';
import ProfileWizard from './components/ProfileWizard';
import MealPlanDisplay from './components/MealPlanDisplay';
import AdminDashboard from './components/AdminDashboard';
import GuestImport from './components/GuestImport';
import { ShoppingBasket, LayoutDashboard, UserCircle, LogOut } from 'lucide-react';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState<'home' | 'wizard' | 'admin' | 'guests'>('home');

  useEffect(() => {
    const current = StorageService.getCurrentUser();
    setUser(current);
    if (current && !current.profile && current.role === 'user') {
      setView('wizard');
    }
  }, []);

  const handleLogin = (loggedUser: User) => {
    setUser(loggedUser);
    StorageService.setCurrentUser(loggedUser);
    if (!loggedUser.profile && loggedUser.role === 'user') {
      setView('wizard');
    } else if (loggedUser.role === 'admin') {
      setView('admin');
    } else {
      setView('home');
    }
  };

  const handleLogout = () => {
    setUser(null);
    StorageService.setCurrentUser(null);
    setView('home');
  };

  const handleProfileComplete = (profile: UserProfile) => {
    if (user) {
      const updatedUser = { ...user, profile };
      setUser(updatedUser);
      StorageService.saveUser(updatedUser);
      StorageService.setCurrentUser(updatedUser);
      setView('home');
    }
  };

  if (!user) {
    return <Auth onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar 
        user={user} 
        onNavigate={setView} 
        onLogout={handleLogout} 
        currentView={view}
      />
      
      <main className="flex-1 container mx-auto px-4 py-8 max-w-6xl">
        {view === 'wizard' && (
          <ProfileWizard onComplete={handleProfileComplete} initialProfile={user.profile} />
        )}
        
        {view === 'home' && user.profile && (
          <MealPlanDisplay user={user} />
        )}

        {view === 'home' && !user.profile && user.role !== 'admin' && (
          <div className="text-center py-20">
            <h2 className="text-2xl font-bold text-slate-700">Welcome to FEED ME</h2>
            <p className="mt-4 text-slate-500">Please complete your profile to generate your first meal plan.</p>
            <button 
              onClick={() => setView('wizard')}
              className="mt-6 bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition"
            >
              Start Wizard
            </button>
          </div>
        )}

        {view === 'admin' && user.role === 'admin' && (
          <AdminDashboard />
        )}

        {view === 'guests' && user.role === 'admin' && (
          <GuestImport />
        )}

        {view === 'home' && user.role === 'admin' && (
          <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200">
             <h1 className="text-2xl font-bold mb-4">Admin Home</h1>
             <p className="text-slate-600 mb-6">Welcome back, Admin. Use the navigation to manage users or import guest data.</p>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button 
                  onClick={() => setView('admin')}
                  className="flex items-center justify-center gap-2 p-6 bg-indigo-50 border border-indigo-100 rounded-xl hover:bg-indigo-100 transition"
                >
                  <LayoutDashboard className="w-6 h-6 text-indigo-600" />
                  <span className="font-semibold text-indigo-700">User Dashboard</span>
                </button>
                <button 
                  onClick={() => setView('guests')}
                  className="flex items-center justify-center gap-2 p-6 bg-emerald-50 border border-emerald-100 rounded-xl hover:bg-emerald-100 transition"
                >
                  <ShoppingBasket className="w-6 h-6 text-emerald-600" />
                  <span className="font-semibold text-emerald-700">Guest Imports</span>
                </button>
             </div>
          </div>
        )}
      </main>
      
      <footer className="bg-white border-t border-slate-200 py-6 text-center text-slate-400 text-sm">
        &copy; 2024 FEED ME Meal Planner. All rights reserved.
      </footer>
    </div>
  );
};

export default App;

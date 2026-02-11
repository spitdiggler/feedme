
import React from 'react';
import { User } from '../types';
import { LayoutDashboard, ShoppingBasket, Home, LogOut, UtensilsCrossed, User as UserIcon } from 'lucide-react';

interface Props {
  user: User;
  onNavigate: (view: any) => void;
  onLogout: () => void;
  currentView: string;
}

const Navbar: React.FC<Props> = ({ user, onNavigate, onLogout, currentView }) => {
  const isAdmin = user.role === 'admin';

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between max-w-6xl">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => onNavigate('home')}>
          <div className="bg-indigo-600 p-1.5 rounded-lg">
            <UtensilsCrossed className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-xl tracking-tight text-indigo-900">FEED ME</span>
        </div>

        <div className="hidden md:flex items-center gap-6">
          <NavItem 
            active={currentView === 'home'} 
            onClick={() => onNavigate('home')} 
            icon={<Home className="w-4 h-4" />} 
            label="Home" 
          />
          {isAdmin ? (
            <>
              <NavItem 
                active={currentView === 'admin'} 
                onClick={() => onNavigate('admin')} 
                icon={<LayoutDashboard className="w-4 h-4" />} 
                label="Admin" 
              />
              <NavItem 
                active={currentView === 'guests'} 
                onClick={() => onNavigate('guests')} 
                icon={<ShoppingBasket className="w-4 h-4" />} 
                label="Guests" 
              />
            </>
          ) : (
            user.profile && (
              <NavItem 
                active={currentView === 'wizard'} 
                onClick={() => onNavigate('wizard')} 
                icon={<UserIcon className="w-4 h-4" />} 
                label="Profile" 
              />
            )
          )}
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden sm:block text-right">
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">{user.role}</p>
            <p className="text-sm font-semibold text-slate-900">{user.name}</p>
          </div>
          <button 
            onClick={onLogout}
            className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition"
            title="Logout"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>
    </nav>
  );
};

const NavItem = ({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) => (
  <button 
    onClick={onClick}
    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium text-sm transition ${
      active ? 'bg-indigo-50 text-indigo-600' : 'text-slate-600 hover:bg-slate-50 hover:text-indigo-600'
    }`}
  >
    {icon}
    {label}
  </button>
);

export default Navbar;

import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { UserRole } from '../../types';
import {
  Utensils,
  Building2,
  Bike,
  HeartHandshake,
  ShieldCheck,
  Bell,
  Sparkles,
  RefreshCw,
  UserCheck,
  ChevronDown,
  Info,
  LogOut,
  Flame,
} from 'lucide-react';

interface HeaderProps {
  onOpenNotifications: () => void;
  onOpenAIAssistant: () => void;
  onOpenAuth: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenNotifications,
  onOpenAIAssistant,
  onOpenAuth,
}) => {
  const {
    currentUser,
    currentRole,
    setCurrentRole,
    users,
    switchUser,
    unreadNotificationCount,
    resetAllDataToDefault,
    totalMealsRescued,
  } = useApp();

  const [isPersonaOpen, setIsPersonaOpen] = useState(false);

  const roleConfig: Record<
    UserRole,
    { label: string; icon: React.ComponentType<any>; color: string; badge: string; activeBadge: string }
  > = {
    donor: {
      label: 'Food Donor',
      icon: Utensils,
      color: 'text-amber-600 bg-amber-50 border-amber-200',
      badge: 'bg-amber-50 text-amber-700 border-amber-200',
      activeBadge: 'bg-amber-500/10 text-amber-300 border-amber-500/30',
    },
    ngo: {
      label: 'NGO / Charity',
      icon: Building2,
      color: 'text-emerald-600 bg-emerald-50 border-emerald-200',
      badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      activeBadge: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
    },
    volunteer: {
      label: 'Volunteer Courier',
      icon: Bike,
      color: 'text-indigo-600 bg-indigo-50 border-indigo-200',
      badge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      activeBadge: 'bg-indigo-500/10 text-indigo-300 border-indigo-500/30',
    },
    beneficiary: {
      label: 'Beneficiary Center',
      icon: HeartHandshake,
      color: 'text-rose-600 bg-rose-50 border-rose-200',
      badge: 'bg-rose-50 text-rose-700 border-rose-200',
      activeBadge: 'bg-rose-500/10 text-rose-300 border-rose-500/30',
    },
    admin: {
      label: 'System Admin',
      icon: ShieldCheck,
      color: 'text-slate-700 bg-slate-100 border-slate-200',
      badge: 'bg-slate-100 text-slate-700 border-slate-200',
      activeBadge: 'bg-slate-700 text-slate-200 border-slate-600',
    },
  };

  const ActiveIcon = roleConfig[currentRole].icon;

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-xs">
      {/* Top Workspace Bar */}
      <div className="bg-slate-900 text-slate-300 px-4 sm:px-8 py-2 text-xs flex flex-wrap items-center justify-between border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-5 h-5 bg-indigo-500 rounded flex items-center justify-center text-white font-bold text-xs">
            A
          </div>
          <span className="text-white font-semibold text-xs tracking-tight">Aahar AI Neural Network</span>
          <span className="text-slate-600 hidden sm:inline">/</span>
          <span className="hidden sm:inline text-slate-400">
            SRS Spec: Section-02 Spring 2026 • IUB
          </span>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 text-emerald-400 font-semibold text-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse inline-block" />
            <span>{totalMealsRescued.toLocaleString()} Meals Rescued</span>
          </div>
          <button
            onClick={resetAllDataToDefault}
            className="hover:text-white flex items-center gap-1.5 text-slate-400 text-xs transition-colors cursor-pointer"
            title="Reset system to default seed data"
          >
            <RefreshCw className="w-3 h-3" /> <span>Reset Demo</span>
          </button>
        </div>
      </div>

      {/* Main Header Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo & Platform Info */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold shadow-sm">
              <Utensils className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-base text-slate-900 tracking-tight">
                  Aahar<span className="text-indigo-600">AI</span>
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-500">
                  v2.6 Enterprise
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden md:block">
                AI Food Waste Redistribution & Logistics Platform
              </p>
            </div>
          </div>

          {/* Role Navigation Switcher Tabs */}
          <nav className="hidden lg:flex items-center p-1 bg-slate-100 rounded-lg border border-slate-200">
            {(Object.keys(roleConfig) as UserRole[]).map((roleKey) => {
              const item = roleConfig[roleKey];
              const Icon = item.icon;
              const isActive = currentRole === roleKey;
              return (
                <button
                  key={roleKey}
                  onClick={() => setCurrentRole(roleKey)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-white text-slate-900 shadow-sm border border-slate-200'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                  }`}
                >
                  <Icon
                    className={`w-3.5 h-3.5 ${
                      isActive ? 'text-indigo-600' : 'text-slate-400'
                    }`}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Action Tools & User Profile */}
          <div className="flex items-center gap-3">
            {/* AI Assistant Button */}
            <button
              onClick={onOpenAIAssistant}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Ask AI Advisor</span>
            </button>

            {/* Notification Bell */}
            <button
              onClick={onOpenNotifications}
              className="relative p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
              title="System Alerts & Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadNotificationCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                  {unreadNotificationCount}
                </span>
              )}
            </button>

            {/* Persona Quick Switcher Dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsPersonaOpen(!isPersonaOpen)}
                className="flex items-center gap-2.5 p-1.5 pl-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 transition-colors text-xs font-medium cursor-pointer shadow-2xs"
              >
                <div className="w-7 h-7 rounded-md overflow-hidden bg-slate-700 flex items-center justify-center text-white font-bold text-xs">
                  {currentUser.avatar ? (
                    <img
                      src={currentUser.avatar}
                      alt={currentUser.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    currentUser.name.charAt(0)
                  )}
                </div>
                <div className="hidden sm:block text-left">
                  <div className="text-xs font-bold text-slate-900 leading-tight max-w-[130px] truncate">
                    {currentUser.organizationName || currentUser.name}
                  </div>
                  <span
                    className={`inline-block px-1.5 py-0.2 rounded text-[10px] font-bold uppercase tracking-wider ${roleConfig[currentRole].badge}`}
                  >
                    {roleConfig[currentRole].label}
                  </span>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {/* Persona Switcher Menu */}
              {isPersonaOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-lg border border-slate-200 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="px-3 py-1.5 border-b border-slate-100 flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Switch Role & Persona
                    </span>
                    <button
                      onClick={() => {
                        setIsPersonaOpen(false);
                        onOpenAuth();
                      }}
                      className="text-[11px] text-indigo-600 hover:text-indigo-700 font-semibold"
                    >
                      Login / Register
                    </button>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-50 py-1">
                    {users.map((user) => {
                      const isSelected = user.id === currentUser.id;
                      const roleMeta = roleConfig[user.role];
                      const Icon = roleMeta.icon;
                      return (
                        <button
                          key={user.id}
                          onClick={() => {
                            switchUser(user.id);
                            setIsPersonaOpen(false);
                          }}
                          className={`w-full px-3 py-2 text-left flex items-start gap-2.5 hover:bg-slate-50 transition-colors ${
                            isSelected ? 'bg-indigo-50/60' : ''
                          }`}
                        >
                          <div className="w-8 h-8 rounded-md overflow-hidden bg-slate-700 flex items-center justify-center shrink-0 border border-slate-200 mt-0.5 text-white font-bold text-xs">
                            {user.avatar ? (
                              <img
                                src={user.avatar}
                                alt={user.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <Icon className="w-4 h-4 text-white" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-slate-900 truncate">
                                {user.organizationName || user.name}
                              </span>
                              {isSelected && (
                                <span className="w-2 h-2 rounded-full bg-indigo-600" />
                              )}
                            </div>
                            <div className="text-[11px] text-slate-500 truncate">{user.email}</div>
                            <span
                              className={`inline-block mt-1 px-1.5 py-0.2 rounded text-[10px] font-bold uppercase tracking-wider border ${roleMeta.badge}`}
                            >
                              {roleMeta.label}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Role Switcher Scroll Bar */}
        <div className="lg:hidden flex items-center gap-1.5 overflow-x-auto py-2 border-t border-slate-100 no-scrollbar">
          {(Object.keys(roleConfig) as UserRole[]).map((roleKey) => {
            const item = roleConfig[roleKey];
            const Icon = item.icon;
            const isActive = currentRole === roleKey;
            return (
              <button
                key={roleKey}
                onClick={() => setCurrentRole(roleKey)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};

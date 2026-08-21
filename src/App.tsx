import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/common/Header';
import { NotificationDrawer } from './components/common/NotificationDrawer';
import { AIAssistantModal } from './components/common/AIAssistantModal';
import { AuthModal } from './components/auth/AuthModal';
import { DonorDashboard } from './components/donor/DonorDashboard';
import { NgoDashboard } from './components/ngo/NgoDashboard';
import { VolunteerDashboard } from './components/volunteer/VolunteerDashboard';
import { BeneficiaryDashboard } from './components/beneficiary/BeneficiaryDashboard';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { Sparkles, Heart, Shield, Globe } from 'lucide-react';

const MainContent: React.FC = () => {
  const { currentRole } = useApp();
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isAiAssistantOpen, setIsAiAssistantOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900 selection:bg-indigo-500 selection:text-white">
      {/* Top Navigation */}
      <Header
        onOpenNotifications={() => setIsNotificationOpen(true)}
        onOpenAIAssistant={() => setIsAiAssistantOpen(true)}
        onOpenAuth={() => setIsAuthOpen(true)}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentRole === 'donor' && <DonorDashboard />}
        {currentRole === 'ngo' && <NgoDashboard />}
        {currentRole === 'volunteer' && <VolunteerDashboard />}
        {currentRole === 'beneficiary' && <BeneficiaryDashboard />}
        {currentRole === 'admin' && <AdminDashboard />}
      </main>

      {/* Floating AI Assistant Trigger */}
      <button
        onClick={() => setIsAiAssistantOpen(true)}
        className="fixed bottom-6 right-6 z-40 px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-lg hover:shadow-xl transition-all flex items-center gap-2 cursor-pointer"
        title="Open Aahar AI Assistant"
      >
        <Sparkles className="w-4 h-4 text-indigo-200" />
        <span>Ask Aahar AI</span>
      </button>

      {/* Modals & Drawers */}
      <NotificationDrawer
        isOpen={isNotificationOpen}
        onClose={() => setIsNotificationOpen(false)}
      />

      <AIAssistantModal
        isOpen={isAiAssistantOpen}
        onClose={() => setIsAiAssistantOpen(false)}
      />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
      />

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
            <span className="font-semibold text-slate-800">Aahar AI Neural System</span>
            <span>/</span>
            <span>Independent University, Bangladesh (IUB)</span>
          </div>

          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 text-slate-600">
              <Globe className="w-3.5 h-3.5 text-indigo-600" />
              UN SDG 2: Zero Hunger
            </span>
            <span>•</span>
            <span className="flex items-center gap-1.5 text-slate-600">
              <Shield className="w-3.5 h-3.5 text-indigo-600" />
              Zero-Leakage Cold Chain
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}

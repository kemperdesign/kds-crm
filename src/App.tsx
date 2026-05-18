import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './components/Login';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import Leads from './components/Leads';
import Clients from './components/Clients';
import Projects from './components/Projects';
import Reports from './components/Reports';
import { seedInitialData } from './lib/seed';

function AppContent() {
  const { user, loading } = useAuth();
  const [activeScreen, setActiveScreen] = useState('dashboard');

  useEffect(() => {
    if (user) {
      seedInitialData();
    }
  }, [user]);

  if (loading) {

    return (
      <div className="min-h-screen bg-[#E4E3E0] flex items-center justify-center">
        <div className="font-mono text-xs uppercase tracking-[0.4em] animate-pulse">
          Initializing Terminal...
        </div>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  const renderScreen = () => {
    switch (activeScreen) {
      case 'dashboard':
        return <Dashboard />;
      case 'leads':
        return <Leads />;
      case 'clients':
        return <Clients />;
      case 'projects':
        return <Projects />;
      case 'reports':
        return <Reports />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <Layout activeScreen={activeScreen} setScreen={setActiveScreen}>
      {renderScreen()}
    </Layout>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}


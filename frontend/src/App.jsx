import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Feed from './components/Feed';
import ChurchesList from './components/ChurchesList';
import ChurchProfile from './components/ChurchProfile';
import CreatePost from './components/CreatePost';
import Prayers from './components/Prayers';
import Events from './components/Events';
import ManagerDashboard from './components/ManagerDashboard';
import Login from './components/Login';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldAlert } from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

export default function App() {
  const [currentTab, setCurrentTab] = useState('feed');
  const [selectedChurchId, setSelectedChurchId] = useState(null);
  
  // Login States
  const [currentUser, setCurrentUser] = useState(() => {
    const savedUser = localStorage.getItem('currentUser');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [showLogin, setShowLogin] = useState(false);

  // Theme States
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem('theme');
    return savedTheme || 'dark'; // Padrão Modo Escuro por ser muito premium
  });

  // Efeito para sincronizar tema
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Login / Logout Handlers
  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    localStorage.setItem('currentUser', JSON.stringify(user));
    setShowLogin(false);
    
    // Se o logado for Gestor, vai direto pro Painel. Senão vai pro feed
    if (user.cargo === 'Gestor') {
      setCurrentTab('manager');
    } else {
      setCurrentTab('feed');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('currentUser');
    setCurrentTab('feed');
    setSelectedChurchId(null);
  };

  const handleChurchSelect = (churchId) => {
    setSelectedChurchId(churchId);
  };

  const handleBackToFeed = () => {
    setSelectedChurchId(null);
  };

  const handlePostCreated = () => {
    setCurrentTab('feed');
  };

  // Se houver uma igreja selecionada, ignora a tab ativa e mostra o perfil da igreja
  const renderContent = () => {
    // Se o usuário clicou em Entrar, exibe a tela de login
    if (showLogin) {
      return (
        <Login
          onLoginSuccess={handleLoginSuccess}
          onCancel={() => setShowLogin(false)}
          API_URL={API_URL}
        />
      );
    }

    if (selectedChurchId) {
      return (
        <ChurchProfile
          churchId={selectedChurchId}
          onBack={handleBackToFeed}
          API_URL={API_URL}
        />
      );
    }

    switch (currentTab) {
      case 'feed':
        return <Feed onChurchSelect={handleChurchSelect} API_URL={API_URL} />;
      case 'churches':
        return <ChurchesList onChurchSelect={handleChurchSelect} API_URL={API_URL} />;
      case 'create':
        return <CreatePost onPostCreated={handlePostCreated} API_URL={API_URL} currentUser={currentUser} />;
      case 'prayers':
        return <Prayers API_URL={API_URL} />;
      case 'events':
        return <Events onChurchSelect={handleChurchSelect} API_URL={API_URL} currentUser={currentUser} />;
      case 'manager':
        // BLOQUEIO DE SEGURANÇA: Só gestores acessam o painel
        if (currentUser?.cargo === 'Gestor') {
          return <ManagerDashboard API_URL={API_URL} />;
        } else {
          return (
            <div className="access-denied-container glass">
              <ShieldAlert size={64} className="denied-icon" />
              <h2 className="title-font denied-title">Acesso Restrito ao Gestor</h2>
              <p className="denied-desc">
                Esta área contém dados operacionais confidenciais da associação. O acesso é exclusivo para gestores e diretores de comunicação autorizados.
              </p>
              <div className="denied-actions">
                <button onClick={() => setShowLogin(true)} className="btn-denied-login">
                  Entrar como Gestor
                </button>
                <button onClick={() => setCurrentTab('feed')} className="btn-denied-back">
                  Voltar para o Feed
                </button>
              </div>
            </div>
          );
        }
      default:
        return <Feed onChurchSelect={handleChurchSelect} API_URL={API_URL} />;
    }
  };

  return (
    <div className="app-container">
      {/* BARRA DE NAVEGAÇÃO PRINCIPAL */}
      <Navbar
        currentTab={showLogin ? null : (selectedChurchId ? null : currentTab)}
        setCurrentTab={(tab) => {
          setShowLogin(false);
          setSelectedChurchId(null); // Reseta perfil caso mude de tab
          setCurrentTab(tab);
        }}
        theme={theme}
        toggleTheme={toggleTheme}
        currentUser={currentUser}
        onLoginClick={() => setShowLogin(true)}
        onLogout={handleLogout}
      />

      {/* ÁREA DE CONTEÚDO PRINCIPAL */}
      <main className="main-content">
        <AnimatePresence mode="wait">
          <motion.div
            key={showLogin ? 'login' : (selectedChurchId ? `church-${selectedChurchId}` : currentTab)}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.25 }}
            style={{ width: '100%' }}
          >
            {renderContent()}
          </motion.div>
        </AnimatePresence>
      </main>

      <style>{`
        /* Tela de Acesso Negado */
        .access-denied-container {
          max-width: 500px;
          margin: 40px auto;
          padding: 40px 32px;
          border-radius: var(--radius-lg);
          border: 1px solid var(--border-color);
          text-align: center;
          box-shadow: var(--shadow-lg);
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 20px;
        }

        .denied-icon {
          color: var(--accent-color);
        }

        .denied-title {
          font-size: 1.5rem;
          color: var(--primary-color);
        }

        .denied-desc {
          font-size: 0.92rem;
          color: var(--text-secondary);
          line-height: 1.6;
        }

        .denied-actions {
          display: flex;
          gap: 16px;
          margin-top: 8px;
          width: 100%;
        }

        .btn-denied-login {
          flex: 1;
          background-color: var(--primary-color);
          color: white;
          border: none;
          padding: 12px;
          border-radius: var(--radius-md);
          font-weight: 600;
          font-size: 0.9rem;
          cursor: pointer;
          transition: background-color 0.2s;
        }
        .btn-denied-login:hover {
          background-color: var(--primary-hover);
        }

        .btn-denied-back {
          flex: 1;
          background: none;
          border: 1px solid var(--border-color);
          color: var(--text-primary);
          padding: 12px;
          border-radius: var(--radius-md);
          font-weight: 600;
          font-size: 0.9rem;
          cursor: pointer;
          transition: background-color 0.2s;
        }
        .btn-denied-back:hover {
          background-color: var(--bg-primary);
        }

        @media (max-width: 576px) {
          .denied-actions {
            flex-direction: column;
            gap: 12px;
          }
        }
      `}</style>
    </div>
  );
}

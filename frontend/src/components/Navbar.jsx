import React from 'react';
import { 
  Home, Search, PlusSquare, HeartHandshake, Calendar, 
  Sun, Moon, LayoutDashboard, User, LogOut, LogIn 
} from 'lucide-react';

export default function Navbar({ 
  currentTab, setCurrentTab, theme, toggleTheme, 
  currentUser, onLoginClick, onLogout 
}) {
  
  const canPublish = currentUser?.cargo === 'Gestor' || currentUser?.isAuthorizedToPublish === true;
  
  // O menuItems só inclui o Painel Gestor se o currentUser for Gestor
  const menuItems = [
    { id: 'feed', label: 'Feed', icon: Home },
    { id: 'churches', label: 'Igrejas', icon: Search },
    ...(canPublish 
      ? [{ id: 'create', label: 'Publicar', icon: PlusSquare }] 
      : []
    ),
    { id: 'prayers', label: 'Orações', icon: HeartHandshake },
    { id: 'events', label: 'Eventos', icon: Calendar },
    ...(currentUser?.cargo === 'Gestor' 
      ? [{ id: 'manager', label: 'Painel Gestor', icon: LayoutDashboard }] 
      : []
    )
  ];

  return (
    <>
      {/* DESKTOP SIDEBAR */}
      <aside className="desktop-sidebar glass">
        <div className="sidebar-logo">
          <h2 className="title-font logo-text">
            Comunica<span>IASD</span>
          </h2>
        </div>

        <nav className="sidebar-nav">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setCurrentTab(item.id)}
                className={`nav-item-btn ${isActive ? 'active' : ''} ${item.id === 'manager' ? 'btn-manager-style' : ''}`}
              >
                <Icon size={24} className="nav-icon" />
                <span className="nav-label">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* PERFIL / LOGIN SEÇÃO */}
        <div className="sidebar-footer">
          {currentUser ? (
            <div className="user-profile-section">
              <div className="user-avatar-placeholder">
                {currentUser.nome.charAt(0).toUpperCase()}
              </div>
              <div className="user-profile-info">
                <span className="user-profile-name">{currentUser.nome}</span>
                <span className="user-profile-role">{currentUser.cargo}</span>
              </div>
              <button onClick={onLogout} className="logout-icon-btn" title="Sair">
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <button onClick={onLoginClick} className="login-nav-btn">
              <LogIn size={18} />
              <span>Entrar / Login</span>
            </button>
          )}

          <button onClick={toggleTheme} className="theme-toggle-btn">
            {theme === 'dark' ? (
              <>
                <Sun size={18} />
                <span>Modo Claro</span>
              </>
            ) : (
              <>
                <Moon size={18} />
                <span>Modo Escuro</span>
              </>
            )}
          </button>
        </div>
      </aside>

      {/* MOBILE HEADER */}
      <header className="mobile-header glass">
        <h2 className="title-font logo-text">
          Comunica<span>IASD</span>
        </h2>
        
        <div className="mobile-header-actions">
          {currentUser ? (
            <button onClick={onLogout} className="mobile-header-logout" title="Sair">
              <LogOut size={20} />
            </button>
          ) : (
            <button onClick={onLoginClick} className="mobile-header-login">
              <LogIn size={20} />
            </button>
          )}
          <button onClick={toggleTheme} className="theme-icon-btn">
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
      </header>

      {/* MOBILE BOTTOM NAV */}
      <nav className="mobile-bottom-nav glass">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setCurrentTab(item.id)}
              className={`mobile-nav-item-btn ${isActive ? 'active' : ''}`}
            >
              <Icon size={22} />
              <span className="mobile-label">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Estilos específicos da Navbar */}
      <style>{`
        /* Desktop Sidebar */
        .desktop-sidebar {
          position: fixed;
          top: 0;
          left: 0;
          bottom: 0;
          width: 280px;
          display: flex;
          flex-direction: column;
          border-right: 1px solid var(--border-color);
          padding: 32px 24px;
          z-index: 100;
        }

        .sidebar-logo {
          margin-bottom: 48px;
        }

        .logo-text {
          font-size: 1.5rem;
          color: var(--primary-color);
          letter-spacing: -0.5px;
        }

        .logo-text span {
          color: var(--accent-color);
        }

        .sidebar-nav {
          display: flex;
          flex-direction: column;
          gap: 12px;
          flex: 1;
        }

        .nav-item-btn {
          display: flex;
          align-items: center;
          gap: 16px;
          background: none;
          border: none;
          color: var(--text-primary);
          padding: 14px 16px;
          border-radius: var(--radius-md);
          cursor: pointer;
          font-size: 1rem;
          font-weight: 500;
          text-align: left;
          width: 100%;
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .nav-item-btn:hover {
          background-color: var(--primary-light);
          color: var(--primary-color);
          transform: translateX(4px);
        }

        .nav-item-btn.active {
          background-color: var(--primary-color);
          color: #ffffff;
          font-weight: 600;
          box-shadow: var(--shadow-md);
        }

        .btn-manager-style {
          border: 1px dashed rgba(217, 119, 6, 0.4);
          margin-top: 12px;
        }
        .btn-manager-style:hover {
          background-color: rgba(217, 119, 6, 0.1);
          color: var(--accent-color);
        }
        .btn-manager-style.active {
          background-color: var(--accent-color);
          border-color: var(--accent-color);
          color: white;
        }

        .sidebar-footer {
          margin-top: auto;
          border-top: 1px solid var(--border-color);
          padding-top: 20px;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        /* User Profile Section */
        .user-profile-section {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 6px 4px;
        }

        .user-avatar-placeholder {
          width: 36px;
          height: 36px;
          background-color: var(--primary-color);
          color: white;
          border-radius: var(--radius-full);
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 1rem;
          flex-shrink: 0;
        }

        .user-profile-info {
          display: flex;
          flex-direction: column;
          flex: 1;
          overflow: hidden;
        }

        .user-profile-name {
          font-size: 0.85rem;
          font-weight: 600;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .user-profile-role {
          font-size: 0.72rem;
          color: var(--accent-color);
          font-weight: 700;
          text-transform: uppercase;
        }

        .logout-icon-btn {
          background: none;
          border: none;
          color: var(--text-secondary);
          cursor: pointer;
          padding: 8px;
          border-radius: var(--radius-full);
          transition: all 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .logout-icon-btn:hover {
          background-color: rgba(239, 68, 68, 0.1);
          color: var(--like-color);
        }

        .login-nav-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          background: none;
          border: 1px solid var(--primary-color);
          color: var(--primary-color);
          border-radius: var(--radius-md);
          padding: 10px;
          font-size: 0.9rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }
        .login-nav-btn:hover {
          background-color: var(--primary-color);
          color: white;
        }

        .theme-toggle-btn {
          display: flex;
          align-items: center;
          gap: 12px;
          background: none;
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          padding: 10px 16px;
          width: 100%;
          color: var(--text-primary);
          font-size: 0.95rem;
          font-weight: 500;
          cursor: pointer;
          justify-content: center;
          transition: all 0.2s;
        }

        .theme-toggle-btn:hover {
          background-color: var(--primary-light);
          border-color: var(--primary-color);
        }

        /* Mobile Header */
        .mobile-header {
          display: none;
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          height: 60px;
          padding: 0 16px;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid var(--border-color);
          z-index: 100;
        }

        .mobile-header-actions {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .mobile-header-login, .mobile-header-logout {
          background: none;
          border: none;
          color: var(--text-primary);
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 36px;
          height: 36px;
          border-radius: var(--radius-full);
          transition: all 0.2s;
        }
        .mobile-header-login:hover {
          background-color: var(--primary-light);
          color: var(--primary-color);
        }
        .mobile-header-logout:hover {
          background-color: rgba(239, 68, 68, 0.1);
          color: var(--like-color);
        }

        .theme-icon-btn {
          background: none;
          border: none;
          color: var(--text-primary);
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 36px;
          height: 36px;
          border-radius: var(--radius-full);
          transition: all 0.2s;
        }

        .theme-icon-btn:hover {
          background-color: var(--primary-light);
        }

        /* Mobile Bottom Nav */
        .mobile-bottom-nav {
          display: none;
          position: fixed;
          bottom: 0;
          left: 0;
          right: 0;
          height: 64px;
          border-top: 1px solid var(--border-color);
          justify-content: space-around;
          align-items: center;
          z-index: 100;
          padding-bottom: env(safe-area-inset-bottom);
          overflow-x: auto;
          scrollbar-width: none;
        }
        .mobile-bottom-nav::-webkit-scrollbar {
          display: none;
        }

        .mobile-nav-item-btn {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          background: none;
          border: none;
          color: var(--text-secondary);
          cursor: pointer;
          flex: 1;
          height: 100%;
          gap: 4px;
          min-width: 60px;
        }

        .mobile-nav-item-btn.active {
          color: var(--primary-color);
          font-weight: 600;
        }

        .mobile-label {
          font-size: 0.7rem;
        }

        /* Responsive Breakpoint */
        @media (max-width: 768px) {
          .desktop-sidebar {
            display: none;
          }
          .mobile-header {
            display: flex;
          }
          .mobile-bottom-nav {
            display: flex;
          }
        }
      `}</style>
    </>
  );
}

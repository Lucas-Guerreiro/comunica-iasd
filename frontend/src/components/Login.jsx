import React, { useState } from 'react';
import axios from 'axios';
import { Mail, Lock, Shield, User, AlertCircle, ArrowLeft } from 'lucide-react';

export default function Login({ onLoginSuccess, onCancel, API_URL }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    setError('');

    try {
      const res = await axios.post(`${API_URL}/login`, {
        email,
        password: password || 'admin123' // default password para simular
      });
      onLoginSuccess(res.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Erro ao realizar login.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleShortcutLogin = async (shortcutEmail, shortcutPass) => {
    setLoading(true);
    setError('');
    try {
      const res = await axios.post(`${API_URL}/login`, {
        email: shortcutEmail,
        password: shortcutPass
      });
      onLoginSuccess(res.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Erro no login de atalho.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-card-container">
      <div className="login-card glass">
        <button onClick={onCancel} className="btn-back-login">
          <ArrowLeft size={16} />
          <span>Voltar para o Feed</span>
        </button>

        <div className="login-logo-section">
          <h2 className="title-font logo-text">
            Comunica<span>IASD</span>
          </h2>
          <p className="login-desc">Entre para acessar recursos e gerenciar comunicações.</p>
        </div>

        {error && (
          <div className="login-error-box">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group-login">
            <label className="form-label-login">E-mail Cadastrado</label>
            <div className="input-with-icon">
              <Mail size={16} className="input-icon" />
              <input
                type="email"
                placeholder="exemplo@iasd.org.br"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field"
                required
              />
            </div>
          </div>

          <div className="form-group-login">
            <label className="form-label-login">Senha (Opcional para membros)</label>
            <div className="input-with-icon">
              <Lock size={16} className="input-icon" />
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field"
              />
            </div>
            <span className="helper-text">Senha padrão para teste: admin123</span>
          </div>

          <button type="submit" className="login-submit-btn" disabled={loading}>
            {loading ? <span className="spinner-inline"></span> : 'Entrar'}
          </button>
        </form>

        <div className="shortcuts-divider">
          <span>Acesso Rápido de Teste</span>
        </div>

        <div className="shortcuts-grid">
          <button
            onClick={() => handleShortcutLogin('admin@iasd.org.br', 'admin123')}
            className="shortcut-btn admin-theme"
            disabled={loading}
          >
            <Shield size={16} />
            <div className="shortcut-text">
              <span className="shortcut-title">Entrar como Gestor</span>
              <span className="shortcut-sub">Permissões administrativas totais</span>
            </div>
          </button>

          <button
            onClick={() => handleShortcutLogin('daniel.comunicacao@iasd.org.br', 'admin123')}
            className="shortcut-btn member-theme"
            disabled={loading}
          >
            <User size={16} />
            <div className="shortcut-text">
              <span className="shortcut-title">Entrar como Membro</span>
              <span className="shortcut-sub">Visualização do feed e interações</span>
            </div>
          </button>
        </div>
      </div>

      <style>{`
        .login-card-container {
          max-width: 420px;
          margin: 40px auto;
        }

        .login-card {
          padding: 32px;
          border-radius: var(--radius-lg);
          border: 1px solid var(--border-color);
          box-shadow: var(--shadow-lg);
          position: relative;
        }

        .btn-back-login {
          display: flex;
          align-items: center;
          gap: 6px;
          background: none;
          border: none;
          color: var(--text-secondary);
          font-size: 0.85rem;
          font-weight: 500;
          cursor: pointer;
          margin-bottom: 24px;
          padding: 0;
          transition: color 0.2s;
        }
        .btn-back-login:hover {
          color: var(--primary-color);
        }

        .login-logo-section {
          text-align: center;
          margin-bottom: 24px;
        }

        .login-desc {
          font-size: 0.85rem;
          color: var(--text-secondary);
          margin-top: 6px;
        }

        .login-error-box {
          background-color: rgba(239, 68, 68, 0.1);
          border: 1px solid var(--like-color);
          color: var(--like-color);
          border-radius: var(--radius-md);
          padding: 10px 12px;
          font-size: 0.82rem;
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 20px;
        }

        .login-form {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .form-group-login {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .form-label-login {
          font-size: 0.82rem;
          font-weight: 600;
          color: var(--text-primary);
        }

        .input-with-icon {
          position: relative;
          display: flex;
          align-items: center;
        }

        .input-icon {
          position: absolute;
          left: 12px;
          color: var(--text-secondary);
          pointer-events: none;
        }

        .input-field {
          width: 100%;
          background-color: var(--bg-primary);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          padding: 10px 12px 10px 38px;
          font-size: 0.9rem;
          outline: none;
          color: var(--text-primary);
          transition: border-color 0.2s;
        }

        .input-field:focus {
          border-color: var(--primary-color);
        }

        .helper-text {
          font-size: 0.72rem;
          color: var(--text-secondary);
          margin-top: 2px;
        }

        .login-submit-btn {
          background-color: var(--primary-color);
          color: white;
          border: none;
          padding: 12px;
          border-radius: var(--radius-md);
          font-weight: 600;
          font-size: 0.92rem;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: background-color 0.2s;
          margin-top: 8px;
        }

        .login-submit-btn:hover {
          background-color: var(--primary-hover);
        }

        /* Atalhos */
        .shortcuts-divider {
          display: flex;
          align-items: center;
          text-align: center;
          margin: 24px 0 16px 0;
          color: var(--text-secondary);
          font-size: 0.75rem;
          font-weight: 500;
        }
        .shortcuts-divider::before, .shortcuts-divider::after {
          content: '';
          flex: 1;
          border-bottom: 1px solid var(--border-color);
        }
        .shortcuts-divider span {
          padding: 0 10px;
        }

        .shortcuts-grid {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .shortcut-btn {
          display: flex;
          align-items: center;
          gap: 12px;
          background-color: var(--bg-primary);
          border: 1px solid var(--border-color);
          padding: 10px 14px;
          border-radius: var(--radius-md);
          cursor: pointer;
          text-align: left;
          width: 100%;
          transition: all 0.2s;
        }

        .shortcut-btn:hover {
          transform: translateY(-2px);
          box-shadow: var(--shadow-sm);
        }

        .shortcut-text {
          display: flex;
          flex-direction: column;
        }

        .shortcut-title {
          font-size: 0.85rem;
          font-weight: 600;
        }

        .shortcut-sub {
          font-size: 0.7rem;
          color: var(--text-secondary);
        }

        .shortcut-btn.admin-theme {
          border-left: 4px solid var(--accent-color);
        }
        .shortcut-btn.admin-theme svg {
          color: var(--accent-color);
        }
        .shortcut-btn.admin-theme:hover {
          background-color: rgba(217, 119, 6, 0.05);
        }

        .shortcut-btn.member-theme {
          border-left: 4px solid var(--primary-color);
        }
        .shortcut-btn.member-theme svg {
          color: var(--primary-color);
        }
        .shortcut-btn.member-theme:hover {
          background-color: var(--primary-light);
        }

        .spinner-inline {
          width: 18px;
          height: 18px;
          border: 2px solid white;
          border-top-color: transparent;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

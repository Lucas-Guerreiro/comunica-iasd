import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { HeartHandshake, CheckCircle2, Send, Plus, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Prayers({ API_URL }) {
  const [prayers, setPrayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [autor, setAutor] = useState('');
  const [pedido, setPedido] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  useEffect(() => {
    fetchPrayers();
  }, []);

  const fetchPrayers = async () => {
    try {
      const res = await axios.get(`${API_URL}/prayers`);
      setPrayers(res.data);
    } catch (err) {
      console.error('Erro ao carregar pedidos de oração:', err);
    } finally {
      setLoading(false);
    }
  };

  const handlePray = async (prayerId) => {
    try {
      const res = await axios.post(`${API_URL}/prayers/${prayerId}/pray`);
      setPrayers(prayers.map(p => {
        if (p.id === prayerId) {
          return { ...p, oracoesCount: res.data.oracoesCount };
        }
        return p;
      }));
    } catch (err) {
      console.error('Erro ao interagir com oração:', err);
    }
  };

  const handleToggleAnswer = async (prayerId) => {
    try {
      const res = await axios.post(`${API_URL}/prayers/${prayerId}/answer`);
      setPrayers(prayers.map(p => {
        if (p.id === prayerId) {
          return { ...p, respondido: res.data.respondido };
        }
        return p;
      }));
    } catch (err) {
      console.error('Erro ao marcar resposta de oração:', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!autor.trim() || !pedido.trim()) return;

    setFormLoading(true);
    try {
      const res = await axios.post(`${API_URL}/prayers`, { autor, pedido });
      setPrayers([res.data, ...prayers]);
      setAutor('');
      setPedido('');
      setShowForm(false);
    } catch (err) {
      console.error('Erro ao publicar pedido de oração:', err);
    } finally {
      setFormLoading(false);
    }
  };

  return (
    <div className="prayers-container">
      {/* HEADER DO MURAL */}
      <div className="prayers-header glass">
        <div>
          <h2 className="title-font prayers-title">Mural de Orações</h2>
          <p className="prayers-subtitle">"Orai uns pelos outros para serdes curados." (Tiago 5:16)</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className={`add-prayer-btn ${showForm ? 'active' : ''}`}
        >
          {showForm ? <X size={20} /> : <Plus size={20} />}
          <span>{showForm ? 'Fechar' : 'Pedir Oração'}</span>
        </button>
      </div>

      {/* FORMULÁRIO COM ANIMAÇÃO */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="prayer-form-wrapper glass"
          >
            <form onSubmit={handleSubmit} className="prayer-form">
              <div className="form-group">
                <label className="form-label">Seu Nome / Iniciais</label>
                <input
                  type="text"
                  placeholder="Digite seu nome (ou Anônimo)"
                  value={autor}
                  onChange={(e) => setAutor(e.target.value)}
                  className="form-input"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Pedido de Oração</label>
                <textarea
                  placeholder="Escreva aqui o seu motivo de oração ou agradecimento..."
                  value={pedido}
                  onChange={(e) => setPedido(e.target.value)}
                  className="form-textarea"
                  rows="4"
                  required
                ></textarea>
              </div>

              <button
                type="submit"
                disabled={formLoading}
                className="submit-prayer-btn"
              >
                {formLoading ? (
                  <span className="spinner-inline"></span>
                ) : (
                  <>
                    <Send size={16} />
                    <span>Publicar Pedido</span>
                  </>
                )}
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MURAL DE PEDIDOS */}
      {loading ? (
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Buscando pedidos de oração...</p>
        </div>
      ) : prayers.length === 0 ? (
        <div className="empty-prayers glass">
          <p>Nenhum pedido de oração no momento. Seja o primeiro a pedir!</p>
        </div>
      ) : (
        <div className="prayers-list">
          {prayers.map((prayer) => (
            <motion.div
              key={prayer.id}
              layout
              className={`prayer-card glass ${prayer.respondido ? 'answered-style' : ''}`}
            >
              {prayer.respondido && (
                <div className="answered-banner">
                  <CheckCircle2 size={14} />
                  <span>Oração Respondida! Glória a Deus.</span>
                </div>
              )}

              <div className="prayer-card-header">
                <h4 className="prayer-author title-font">{prayer.autor}</h4>
                <span className="prayer-date">
                  {new Date(prayer.createdAt).toLocaleDateString('pt-BR')}
                </span>
              </div>

              <p className="prayer-content">{prayer.pedido}</p>

              <div className="prayer-card-actions">
                <button
                  onClick={() => handlePray(prayer.id)}
                  className="pray-action-btn"
                >
                  <motion.div
                    whileTap={{ scale: 1.3, rotate: -15 }}
                    className="pray-icon-wrapper"
                  >
                    <HeartHandshake size={20} />
                  </motion.div>
                  <span>Apoiei em oração ({prayer.oracoesCount})</span>
                </button>

                <button
                  onClick={() => handleToggleAnswer(prayer.id)}
                  className={`answer-action-btn ${prayer.respondido ? 'active' : ''}`}
                >
                  <CheckCircle2 size={18} />
                  <span>{prayer.respondido ? 'Respondido!' : 'Marcar como Respondido'}</span>
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <style>{`
        .prayers-container {
          max-width: 600px;
          margin: 0 auto;
        }

        .prayers-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px;
          border-radius: var(--radius-lg);
          border: 1px solid var(--border-color);
          margin-bottom: 20px;
          gap: 16px;
        }

        .prayers-title {
          font-size: 1.4rem;
          color: var(--primary-color);
        }

        .prayers-subtitle {
          font-size: 0.85rem;
          color: var(--text-secondary);
          margin-top: 2px;
        }

        .add-prayer-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          background-color: var(--primary-color);
          color: white;
          border: none;
          padding: 10px 16px;
          border-radius: var(--radius-md);
          font-weight: 600;
          cursor: pointer;
          font-size: 0.9rem;
          transition: all 0.2s;
          flex-shrink: 0;
        }

        .add-prayer-btn:hover {
          background-color: var(--primary-hover);
        }

        .add-prayer-btn.active {
          background-color: var(--text-secondary);
        }

        /* Formulário de oração */
        .prayer-form-wrapper {
          border-radius: var(--radius-lg);
          border: 1px solid var(--border-color);
          padding: 20px;
          margin-bottom: 24px;
          overflow: hidden;
        }

        .prayer-form {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .form-label {
          font-size: 0.85rem;
          font-weight: 600;
        }

        .form-input, .form-textarea {
          background-color: var(--bg-primary);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          padding: 10px;
          color: var(--text-primary);
          font-size: 0.9rem;
          outline: none;
        }

        .form-input:focus, .form-textarea:focus {
          border-color: var(--primary-color);
        }

        .submit-prayer-btn {
          background-color: var(--accent-color);
          color: white;
          border: none;
          padding: 12px;
          border-radius: var(--radius-md);
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          transition: all 0.2s;
        }
        .submit-prayer-btn:hover {
          background-color: var(--accent-hover);
        }

        /* Lista de Pedidos */
        .prayers-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .prayer-card {
          border-radius: var(--radius-lg);
          border: 1px solid var(--border-color);
          padding: 20px;
          position: relative;
          box-shadow: var(--shadow-sm);
          overflow: hidden;
        }

        .answered-style {
          border-left: 4px solid var(--success-color);
        }

        .answered-banner {
          display: flex;
          align-items: center;
          gap: 6px;
          background-color: rgba(16, 185, 129, 0.1);
          color: var(--success-color);
          font-size: 0.75rem;
          font-weight: 700;
          padding: 6px 12px;
          margin: -20px -20px 16px -20px;
          border-bottom: 1px solid rgba(16, 185, 129, 0.2);
        }

        .prayer-card-header {
          display: flex;
          justify-content: space-between;
          margin-bottom: 10px;
        }

        .prayer-author {
          font-size: 1rem;
          font-weight: 600;
        }

        .prayer-date {
          font-size: 0.75rem;
          color: var(--text-secondary);
        }

        .prayer-content {
          font-size: 0.95rem;
          line-height: 1.5;
          margin-bottom: 16px;
          color: var(--text-primary);
        }

        .prayer-card-actions {
          display: flex;
          gap: 16px;
          border-top: 1px solid var(--border-color);
          padding-top: 12px;
          flex-wrap: wrap;
        }

        .pray-action-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          background: none;
          border: 1px solid var(--border-color);
          padding: 8px 12px;
          border-radius: var(--radius-md);
          font-size: 0.8rem;
          font-weight: 600;
          color: var(--text-primary);
          cursor: pointer;
          transition: all 0.2s;
        }
        .pray-action-btn:hover {
          background-color: var(--primary-light);
          border-color: var(--primary-color);
          color: var(--primary-color);
        }

        .pray-icon-wrapper {
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .answer-action-btn {
          display: flex;
          align-items: center;
          gap: 6px;
          background: none;
          border: none;
          font-size: 0.8rem;
          font-weight: 600;
          color: var(--text-secondary);
          cursor: pointer;
          transition: color 0.2s;
        }
        .answer-action-btn:hover {
          color: var(--success-color);
        }
        .answer-action-btn.active {
          color: var(--success-color);
        }

        .empty-prayers {
          text-align: center;
          padding: 40px;
          border-radius: var(--radius-lg);
          color: var(--text-secondary);
          border: 1px dashed var(--border-color);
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

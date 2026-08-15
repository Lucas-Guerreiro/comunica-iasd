import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { MapPin, Clock, Calendar, ShieldAlert, Grid, Heart, MessageCircle } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ChurchProfile({ churchId, onBack, API_URL }) {
  const [church, setChurch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('posts'); // posts | events

  useEffect(() => {
    fetchChurchDetails();
  }, [churchId]);

  const fetchChurchDetails = async () => {
    try {
      const res = await axios.get(`${API_URL}/churches/${churchId}`);
      setChurch(res.data);
    } catch (err) {
      console.error('Erro ao buscar perfil da igreja:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="profile-loading">
        <div className="spinner"></div>
        <p>Carregando informações da igreja...</p>
      </div>
    );
  }

  if (!church) {
    return (
      <div className="profile-error glass">
        <ShieldAlert size={48} />
        <p>Igreja não encontrada.</p>
        <button onClick={onBack} className="back-btn">Voltar para o Feed</button>
      </div>
    );
  }

  // Estatísticas simuladas dinâmicas
  const postsCount = church.Posts?.length || 0;
  const eventsCount = church.Events?.length || 0;
  const membersCount = 100 + (church.id * 87) % 350; // Fórmula determinística baseada no ID
  const ministriesCount = 5 + (church.id * 3) % 8;

  return (
    <div className="profile-container">
      {/* Botão Voltar */}
      <button onClick={onBack} className="back-btn-top">
        &larr; Voltar
      </button>

      {/* Banner */}
      <div className="profile-banner-wrapper">
        <img
          src={church.bannerUrl || 'https://images.unsplash.com/photo-1438032005730-c779502df39b?w=800&h=400&fit=crop'}
          alt="Banner da Igreja"
          className="profile-banner"
        />
        <div className="banner-overlay"></div>
      </div>

      {/* Perfil Header */}
      <div className="profile-header-card glass">
        <div className="profile-header-main">
          <img
            src={church.avatarUrl || 'https://via.placeholder.com/150'}
            alt={church.nome}
            className="profile-avatar"
          />

          <div className="profile-info-section">
            <div className="profile-title-row">
              <h2 className="profile-name title-font">{church.nome}</h2>
              <span className="profile-badge">IASD Oficial</span>
            </div>

            <div className="profile-stats">
              <div className="stat-item">
                <span className="stat-num">{postsCount}</span>
                <span className="stat-label">publicações</span>
              </div>
              <div className="stat-item">
                <span className="stat-num">{membersCount}</span>
                <span className="stat-label">membros ativos</span>
              </div>
              <div className="stat-item">
                <span className="stat-num">{ministriesCount}</span>
                <span className="stat-label">ministérios</span>
              </div>
            </div>

            <div className="profile-details-list">
              <div className="detail-item">
                <MapPin size={16} className="detail-icon" />
                <span>{church.endereco}</span>
              </div>
              <div className="detail-item">
                <Clock size={16} className="detail-icon" />
                <div>
                  <strong>Horários de Culto:</strong>
                  <p className="culto-text">{church.cultos}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* TABS NAVEGAÇÃO */}
      <div className="profile-tabs">
        <button
          onClick={() => setActiveTab('posts')}
          className={`tab-btn ${activeTab === 'posts' ? 'active' : ''}`}
        >
          <Grid size={18} />
          <span>Publicações</span>
        </button>
        <button
          onClick={() => setActiveTab('events')}
          className={`tab-btn ${activeTab === 'events' ? 'active' : ''}`}
        >
          <Calendar size={18} />
          <span>Eventos ({eventsCount})</span>
        </button>
      </div>

      {/* CONTEÚDO DA TAB */}
      <div className="tab-content">
        {activeTab === 'posts' ? (
          postsCount === 0 ? (
            <div className="empty-tab glass">
              <p>Nenhuma publicação recente desta igreja.</p>
            </div>
          ) : (
            <div className="posts-grid">
              {church.Posts.map((post) => (
                <motion.div
                  key={post.id}
                  whileHover={{ scale: 1.02 }}
                  className="grid-post-card"
                >
                  <img src={post.imagemUrl} alt={post.titulo} className="grid-post-img" />
                  <div className="grid-post-hover">
                    <div className="hover-stat">
                      <Heart size={18} fill="white" />
                      <span>{post.curtidas}</span>
                    </div>
                  </div>
                  <div className="grid-post-title-overlay">
                    <p className="grid-post-title title-font">{post.titulo}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          )
        ) : (
          eventsCount === 0 ? (
            <div className="empty-tab glass">
              <p>Nenhum evento programado para esta igreja.</p>
            </div>
          ) : (
            <div className="events-profile-list">
              {church.Events.map((event) => (
                <div key={event.id} className="event-item-card glass">
                  <div className="event-item-header">
                    <span className="event-badge-cat">{event.categoria}</span>
                    <span className="event-item-date">{event.data}</span>
                  </div>
                  <h3 className="event-item-title title-font">{event.titulo}</h3>
                  <p className="event-item-desc">{event.descricao}</p>
                  <div className="event-item-footer">
                    <div className="event-item-loc">
                      <MapPin size={14} />
                      <span>{event.local}</span>
                    </div>
                    <span className="event-item-part">{event.participantesCount} confirmados</span>
                  </div>
                </div>
              ))}
            </div>
          )
        )}
      </div>

      <style>{`
        .profile-container {
          max-width: 800px;
          margin: 0 auto;
        }

        .back-btn-top {
          background: none;
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          padding: 8px 16px;
          color: var(--text-primary);
          font-weight: 500;
          cursor: pointer;
          margin-bottom: 16px;
          font-size: 0.9rem;
          transition: all 0.2s;
        }
        .back-btn-top:hover {
          background-color: var(--primary-light);
          border-color: var(--primary-color);
        }

        .profile-banner-wrapper {
          position: relative;
          width: 100%;
          height: 180px;
          border-radius: var(--radius-lg) var(--radius-lg) 0 0;
          overflow: hidden;
          margin-bottom: -50px; /* Sobrepor o card principal */
        }

        .profile-banner {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .banner-overlay {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: linear-gradient(180deg, rgba(0,0,0,0) 30%, rgba(0,0,0,0.4) 100%);
        }

        .profile-header-card {
          border-radius: var(--radius-lg);
          border: 1px solid var(--border-color);
          padding: 24px;
          position: relative;
          z-index: 5;
          margin-bottom: 24px;
          box-shadow: var(--shadow-md);
        }

        .profile-header-main {
          display: flex;
          gap: 32px;
          align-items: flex-start;
        }

        .profile-avatar {
          width: 100px;
          height: 100px;
          border-radius: var(--radius-full);
          object-fit: cover;
          border: 4px solid var(--bg-card);
          box-shadow: var(--shadow-md);
        }

        .profile-info-section {
          flex: 1;
        }

        .profile-title-row {
          display: flex;
          align-items: center;
          gap: 16px;
          margin-bottom: 12px;
          flex-wrap: wrap;
        }

        .profile-name {
          font-size: 1.4rem;
          color: var(--text-primary);
        }

        .profile-badge {
          background-color: var(--primary-light);
          color: var(--primary-color);
          font-size: 0.75rem;
          font-weight: 700;
          padding: 4px 10px;
          border-radius: var(--radius-full);
          border: 1px solid rgba(59, 130, 246, 0.2);
        }

        .profile-stats {
          display: flex;
          gap: 24px;
          margin-bottom: 16px;
          border-bottom: 1px solid var(--border-color);
          padding-bottom: 16px;
        }

        .stat-item {
          display: flex;
          gap: 6px;
          font-size: 0.95rem;
        }

        .stat-num {
          font-weight: 700;
          color: var(--text-primary);
        }

        .stat-label {
          color: var(--text-secondary);
        }

        .profile-details-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .detail-item {
          display: flex;
          gap: 12px;
          font-size: 0.9rem;
          color: var(--text-secondary);
          align-items: flex-start;
        }

        .detail-icon {
          color: var(--primary-color);
          margin-top: 3px;
          flex-shrink: 0;
        }

        .culto-text {
          font-size: 0.85rem;
          margin-top: 2px;
          color: var(--text-primary);
        }

        /* Tabs */
        .profile-tabs {
          display: flex;
          border-bottom: 1px solid var(--border-color);
          margin-bottom: 20px;
          justify-content: center;
          gap: 40px;
        }

        .tab-btn {
          background: none;
          border: none;
          color: var(--text-secondary);
          padding: 12px 16px;
          font-size: 0.95rem;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          border-bottom: 2px solid transparent;
          transition: all 0.2s;
        }

        .tab-btn:hover {
          color: var(--primary-color);
        }

        .tab-btn.active {
          color: var(--primary-color);
          border-bottom-color: var(--primary-color);
        }

        /* Grid de posts */
        .posts-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
        }

        .grid-post-card {
          position: relative;
          aspect-ratio: 1;
          border-radius: var(--radius-md);
          overflow: hidden;
          cursor: pointer;
          box-shadow: var(--shadow-sm);
        }

        .grid-post-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.3s;
        }

        .grid-post-card:hover .grid-post-img {
          transform: scale(1.05);
        }

        .grid-post-hover {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: rgba(0,0,0,0.4);
          display: flex;
          align-items: center;
          justify-content: center;
          opacity: 0;
          transition: opacity 0.2s;
          z-index: 2;
        }

        .grid-post-card:hover .grid-post-hover {
          opacity: 1;
        }

        .hover-stat {
          display: flex;
          align-items: center;
          gap: 8px;
          color: white;
          font-weight: 700;
          font-size: 1.1rem;
        }

        .grid-post-title-overlay {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          background: linear-gradient(0deg, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0) 100%);
          padding: 12px;
          z-index: 1;
        }

        .grid-post-title {
          color: white;
          font-size: 0.85rem;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        /* Eventos tab no perfil */
        .events-profile-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .event-item-card {
          padding: 16px;
          border-radius: var(--radius-md);
          border: 1px solid var(--border-color);
        }

        .event-item-header {
          display: flex;
          justify-content: space-between;
          margin-bottom: 8px;
          align-items: center;
        }

        .event-badge-cat {
          background-color: var(--accent-color);
          color: white;
          font-size: 0.75rem;
          font-weight: 600;
          padding: 2px 8px;
          border-radius: var(--radius-sm);
        }

        .event-item-date {
          font-size: 0.8rem;
          color: var(--text-secondary);
          font-weight: 500;
        }

        .event-item-title {
          font-size: 1.1rem;
          color: var(--primary-color);
          margin-bottom: 8px;
        }

        .event-item-desc {
          font-size: 0.9rem;
          color: var(--text-primary);
          margin-bottom: 12px;
          line-height: 1.4;
        }

        .event-item-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 0.8rem;
          color: var(--text-secondary);
          border-top: 1px solid var(--border-color);
          padding-top: 8px;
        }

        .event-item-loc {
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .event-item-part {
          font-weight: 600;
          color: var(--primary-color);
        }

        .empty-tab {
          text-align: center;
          padding: 32px;
          border-radius: var(--radius-md);
          color: var(--text-secondary);
          border: 1px dashed var(--border-color);
        }

        .profile-loading {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 48px;
        }

        .profile-error {
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 40px;
          text-align: center;
          border-radius: var(--radius-lg);
          border: 1px solid var(--border-color);
          gap: 16px;
        }

        /* Responsividade Perfil */
        @media (max-width: 576px) {
          .profile-header-main {
            flex-direction: column;
            align-items: center;
            text-align: center;
            gap: 16px;
          }
          .profile-stats {
            justify-content: center;
            width: 100%;
          }
          .posts-grid {
            grid-template-columns: repeat(2, 1fr);
            gap: 8px;
          }
          .profile-banner-wrapper {
            height: 120px;
          }
        }
      `}</style>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, MapPin, Church as ChurchIcon } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ChurchesList({ onChurchSelect, API_URL }) {
  const [churches, setChurches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchChurches();
  }, []);

  const fetchChurches = async () => {
    try {
      const res = await axios.get(`${API_URL}/churches`);
      setChurches(res.data);
    } catch (err) {
      console.error('Erro ao buscar lista de igrejas:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredChurches = churches.filter(church => 
    church.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    church.cidade.toLowerCase().includes(searchTerm.toLowerCase()) ||
    church.sigla.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="churches-list-container">
      {/* HEADER DE BUSCA */}
      <div className="search-header glass">
        <h2 className="title-font search-title">Igrejas Adventistas</h2>
        <p className="search-subtitle">Busque e acompanhe os canais oficiais de comunicação de cada igreja.</p>
        
        <div className="search-input-wrapper">
          <Search className="search-icon" size={18} />
          <input
            type="text"
            placeholder="Pesquise por nome da igreja, cidade ou sigla..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
      </div>

      {/* LISTA */}
      {loading ? (
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Buscando igrejas...</p>
        </div>
      ) : filteredChurches.length === 0 ? (
        <div className="empty-search glass">
          <p>Nenhuma igreja encontrada com o termo pesquisado.</p>
        </div>
      ) : (
        <div className="churches-grid">
          {filteredChurches.map((church) => (
            <motion.div
              key={church.id}
              whileHover={{ y: -4 }}
              className="church-card glass"
            >
              <div className="church-card-banner">
                <img src={church.bannerUrl} alt="" className="card-banner-img" />
                <div className="banner-grad"></div>
              </div>

              <div className="church-card-body">
                <img src={church.avatarUrl} alt={church.nome} className="church-card-avatar" />
                
                <h3 className="church-card-title title-font">{church.nome}</h3>
                
                <div className="church-card-loc">
                  <MapPin size={14} />
                  <span>{church.cidade} - {church.uf}</span>
                </div>

                <p className="church-card-address">{church.endereco}</p>

                <button
                  onClick={() => onChurchSelect(church.id)}
                  className="view-profile-btn"
                >
                  <ChurchIcon size={16} />
                  <span>Ver Canal / Perfil</span>
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <style>{`
        .churches-list-container {
          max-width: 900px;
          margin: 0 auto;
        }

        .search-header {
          padding: 24px;
          border-radius: var(--radius-lg);
          border: 1px solid var(--border-color);
          margin-bottom: 24px;
        }

        .search-title {
          font-size: 1.5rem;
          color: var(--primary-color);
          margin-bottom: 4px;
        }

        .search-subtitle {
          font-size: 0.88rem;
          color: var(--text-secondary);
          margin-bottom: 16px;
        }

        .search-input-wrapper {
          position: relative;
          display: flex;
          align-items: center;
        }

        .search-icon {
          position: absolute;
          left: 14px;
          color: var(--text-secondary);
          pointer-events: none;
        }

        .search-input {
          width: 100%;
          background-color: var(--bg-primary);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          padding: 12px 12px 12px 42px;
          font-size: 0.95rem;
          outline: none;
          color: var(--text-primary);
          transition: all 0.2s;
        }

        .search-input:focus {
          border-color: var(--primary-color);
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }

        /* Grid */
        .churches-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
        }

        .church-card {
          border-radius: var(--radius-lg);
          border: 1px solid var(--border-color);
          overflow: hidden;
          box-shadow: var(--shadow-sm);
          display: flex;
          flex-direction: column;
        }

        .church-card-banner {
          position: relative;
          height: 90px;
          background-color: var(--primary-color);
        }

        .card-banner-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .banner-grad {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: linear-gradient(180deg, rgba(0,0,0,0) 20%, rgba(0,0,0,0.3) 100%);
        }

        .church-card-body {
          padding: 0 16px 20px 16px;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          margin-top: -30px; /* Sobrepor avatar no banner */
          flex: 1;
        }

        .church-card-avatar {
          width: 60px;
          height: 60px;
          border-radius: var(--radius-full);
          object-fit: cover;
          border: 3px solid var(--bg-card);
          box-shadow: var(--shadow-md);
          margin-bottom: 12px;
        }

        .church-card-title {
          font-size: 1rem;
          font-weight: 700;
          margin-bottom: 6px;
          color: var(--text-primary);
        }

        .church-card-loc {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 0.78rem;
          color: var(--accent-color);
          font-weight: 600;
          margin-bottom: 8px;
        }

        .church-card-address {
          font-size: 0.78rem;
          color: var(--text-secondary);
          margin-bottom: 16px;
          line-height: 1.4;
          flex: 1;
        }

        .view-profile-btn {
          width: 100%;
          background-color: var(--primary-color);
          color: white;
          border: none;
          padding: 10px;
          border-radius: var(--radius-md);
          font-size: 0.85rem;
          font-weight: 600;
          cursor: pointer;
          transition: background-color 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
        }

        .view-profile-btn:hover {
          background-color: var(--primary-hover);
        }

        .empty-search {
          text-align: center;
          padding: 40px;
          color: var(--text-secondary);
          border-radius: var(--radius-lg);
          border: 1px dashed var(--border-color);
        }

        /* Responsividade */
        @media (max-width: 900px) {
          .churches-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 576px) {
          .churches-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}

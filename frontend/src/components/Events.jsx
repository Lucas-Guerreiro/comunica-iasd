import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Calendar, MapPin, Users, CheckCircle, Search, Filter, Plus, X, Send, Camera, Image as ImageIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Events({ onChurchSelect, API_URL, currentUser }) {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [joinedEvents, setJoinedEvents] = useState([]);
  const [activeFilter, setActiveFilter] = useState('Todos');

  // Estados de Criação de Evento
  const [showForm, setShowForm] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [data, setData] = useState('');
  const [local, setLocal] = useState('');
  const [categoria, setCategoria] = useState('Culto Especial');
  const [churchId, setChurchId] = useState('');
  const [churches, setChurches] = useState([]);

  // Estados de Imagem do Evento
  const [imagemUrl, setImagemUrl] = useState('');
  const [selectedPresetImage, setSelectedPresetImage] = useState('');
  const [imageSource, setImageSource] = useState('upload'); // 'upload', 'preset', 'url'
  const [uploadingImage, setUploadingImage] = useState(false);

  // Imagens para eventos sugeridos (Unsplash)
  const presetImages = [
    { name: 'Adoração/Culto', url: 'https://images.unsplash.com/photo-1511192336575-5a79af67a629?w=800&h=600&fit=crop' },
    { name: 'Palestra/Treinamento', url: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=800&h=600&fit=crop' },
    { name: 'Ação Social/Alimentos', url: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=800&h=600&fit=crop' },
    { name: 'Encontro de Jovens', url: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800&h=600&fit=crop' }
  ];

  useEffect(() => {
    fetchEvents();
    if (currentUser?.cargo === 'Gestor') {
      fetchChurches();
    } else if (currentUser?.allowedChurchId) {
      setChurchId(currentUser.allowedChurchId.toString());
    }
    // Recuperar confirmados locais
    const saved = localStorage.getItem('joined_events');
    if (saved) setJoinedEvents(JSON.parse(saved));
  }, [currentUser]);

  const fetchEvents = async () => {
    try {
      const res = await axios.get(`${API_URL}/events`);
      setEvents(res.data);
    } catch (err) {
      console.error('Erro ao buscar eventos:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchChurches = async () => {
    try {
      const res = await axios.get(`${API_URL}/churches`);
      setChurches(res.data);
      if (res.data.length > 0) {
        setChurchId(res.data[0].id.toString());
      }
    } catch (err) {
      console.error('Erro ao buscar igrejas:', err);
    }
  };

  const handleJoinEvent = async (eventId) => {
    if (joinedEvents.includes(eventId)) return; // Já confirmou

    try {
      const res = await axios.post(`${API_URL}/events/${eventId}/join`);
      
      // Atualizar no feed de eventos
      setEvents(events.map(e => {
        if (e.id === eventId) {
          return { ...e, participantesCount: res.data.participantesCount };
        }
        return e;
      }));

      // Adicionar aos confirmados locais
      const updated = [...joinedEvents, eventId];
      setJoinedEvents(updated);
      localStorage.setItem('joined_events', JSON.stringify(updated));

    } catch (err) {
      console.error('Erro ao confirmar presença no evento:', err);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadingImage(true);
    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await axios.post(`${API_URL}/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      setImagemUrl(res.data.imageUrl);
      setSelectedPresetImage('');
    } catch (err) {
      console.error('Erro ao fazer upload da imagem do evento:', err);
      alert('Erro ao carregar imagem para o servidor.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    if (!titulo.trim() || !descricao.trim() || !data.trim() || !local.trim() || !churchId) return;

    setFormLoading(true);
    try {
      const finalImage = imagemUrl || presetImages[0].url; // fallback se nada for selecionado
      const res = await axios.post(`${API_URL}/events`, {
        titulo,
        descricao,
        data,
        local,
        categoria,
        ChurchId: parseInt(churchId),
        imagemUrl: finalImage
      });

      // Adiciona o novo evento no topo da listagem local
      setEvents([res.data, ...events]);
      
      // Resetar
      setTitulo('');
      setDescricao('');
      setData('');
      setLocal('');
      setCategoria('Culto Especial');
      setImagemUrl('');
      setSelectedPresetImage('');
      setShowForm(false);

    } catch (err) {
      console.error('Erro ao criar novo evento:', err);
    } finally {
      setFormLoading(false);
    }
  };

  const categories = ['Todos', 'Culto Especial', 'Ação Social', 'Treinamento', 'Jovens'];

  const filteredEvents = activeFilter === 'Todos'
    ? events
    : events.filter(e => e.categoria.toLowerCase().includes(activeFilter.toLowerCase()) || 
                          (activeFilter === 'Jovens' && e.categoria.toLowerCase().includes('jovem')));

  const canPublish = currentUser?.cargo === 'Gestor' || currentUser?.isAuthorizedToPublish === true;

  return (
    <div className="events-container">
      {/* HEADER */}
      <div className="events-header glass">
        <div>
          <h2 className="title-font events-title">Agenda de Eventos</h2>
          <p className="events-subtitle">Fique por dentro e participe das programações integradas das nossas igrejas.</p>
        </div>
        {canPublish && (
          <button
            onClick={() => setShowForm(!showForm)}
            className={`add-event-btn ${showForm ? 'active' : ''}`}
          >
            {showForm ? <X size={18} /> : <Plus size={18} />}
            <span>{showForm ? 'Fechar' : 'Novo Evento'}</span>
          </button>
        )}
      </div>

      {/* FORMULÁRIO DE CRIAR EVENTO */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="event-form-wrapper glass"
          >
            <form onSubmit={handleCreateEvent} className="event-form">
              <div className="form-group-ev">
                <label className="form-label-ev">Título do Evento</label>
                <input
                  type="text"
                  placeholder="Ex: Mutirão de Natal ou Acampamento Jovem..."
                  value={titulo}
                  onChange={(e) => setTitulo(e.target.value)}
                  className="form-input-ev"
                  required
                />
              </div>

              {currentUser?.cargo === 'Gestor' && (
                <div className="form-group-ev">
                  <label className="form-label-ev">Igreja Organizadora</label>
                  <select
                    value={churchId}
                    onChange={(e) => setChurchId(e.target.value)}
                    className="form-select-ev"
                    required
                  >
                    {churches.map(c => (
                      <option key={c.id} value={c.id}>{c.nome}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="form-group-ev">
                <label className="form-label-ev">Descrição do Evento</label>
                <textarea
                  placeholder="Descreva a programação, horários detalhados e convidados..."
                  value={descricao}
                  onChange={(e) => setDescricao(e.target.value)}
                  className="form-textarea-ev"
                  rows="3"
                  required
                ></textarea>
              </div>

              <div className="form-grid-ev">
                <div className="form-group-ev">
                  <label className="form-label-ev">Data / Hora Legível</label>
                  <input
                    type="text"
                    placeholder="Ex: 24 Dez, 19:00h ou Domingo, 09h"
                    value={data}
                    onChange={(e) => setData(e.target.value)}
                    className="form-input-ev"
                    required
                  />
                </div>
                <div className="form-group-ev">
                  <label className="form-label-ev">Categoria</label>
                  <select
                    value={categoria}
                    onChange={(e) => setCategoria(e.target.value)}
                    className="form-select-ev"
                  >
                    <option value="Culto Especial">Culto Especial</option>
                    <option value="Ação Social">Ação Social</option>
                    <option value="Treinamento">Treinamento</option>
                    <option value="Jovens">Jovens</option>
                  </select>
                </div>
              </div>

              <div className="form-group-ev">
                <label className="form-label-ev">Local</label>
                <input
                  type="text"
                  placeholder="Ex: Auditório Principal ou Quadra da Igreja"
                  value={local}
                  onChange={(e) => setLocal(e.target.value)}
                  className="form-input-ev"
                  required
                />
              </div>

              {/* Upload de Imagem do Evento */}
              <div className="form-group-ev">
                <label className="form-label-ev">Imagem de Capa do Evento</label>
                
                <div className="image-tabs" style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
                  <button
                    type="button"
                    onClick={() => setImageSource('upload')}
                    className={`image-tab-btn ${imageSource === 'upload' ? 'active' : ''}`}
                    style={{
                      flex: 1, padding: '6px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)',
                      backgroundColor: imageSource === 'upload' ? 'var(--primary-color)' : 'transparent',
                      color: imageSource === 'upload' ? 'white' : 'var(--text-secondary)', fontWeight: '600', cursor: 'pointer', transition: 'all 0.15s', fontSize: '0.8rem'
                    }}
                  >
                    Upload
                  </button>
                  <button
                    type="button"
                    onClick={() => setImageSource('preset')}
                    className={`image-tab-btn ${imageSource === 'preset' ? 'active' : ''}`}
                    style={{
                      flex: 1, padding: '6px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)',
                      backgroundColor: imageSource === 'preset' ? 'var(--primary-color)' : 'transparent',
                      color: imageSource === 'preset' ? 'white' : 'var(--text-secondary)', fontWeight: '600', cursor: 'pointer', transition: 'all 0.15s', fontSize: '0.8rem'
                    }}
                  >
                    Sugestões
                  </button>
                  <button
                    type="button"
                    onClick={() => setImageSource('url')}
                    className={`image-tab-btn ${imageSource === 'url' ? 'active' : ''}`}
                    style={{
                      flex: 1, padding: '6px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)',
                      backgroundColor: imageSource === 'url' ? 'var(--primary-color)' : 'transparent',
                      color: imageSource === 'url' ? 'white' : 'var(--text-secondary)', fontWeight: '600', cursor: 'pointer', transition: 'all 0.15s', fontSize: '0.8rem'
                    }}
                  >
                    Link (URL)
                  </button>
                </div>

                {imageSource === 'upload' && (
                  <div className="upload-container" style={{
                    border: '2px dashed var(--border-color)', borderRadius: 'var(--radius-md)', padding: '16px',
                    textAlign: 'center', backgroundColor: 'var(--bg-primary)', display: 'flex', flexDirection: 'column',
                    alignItems: 'center', gap: '8px'
                  }}>
                    <Camera size={26} style={{ color: 'var(--text-secondary)' }} />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      id="event-image-file"
                      style={{ display: 'none' }}
                    />
                    <label htmlFor="event-image-file" style={{
                      backgroundColor: 'var(--primary-color)', color: 'white', padding: '6px 12px',
                      borderRadius: 'var(--radius-md)', cursor: 'pointer', fontWeight: '600', fontSize: '0.8rem'
                    }}>
                      {uploadingImage ? 'Carregando...' : 'Escolher Imagem'}
                    </label>
                    {imagemUrl && !selectedPresetImage && (
                      <div style={{ marginTop: '8px' }}>
                        <p style={{ fontSize: '0.75rem', color: 'var(--success-color)', display: 'flex', alignItems: 'center', gap: '4px', justifyContent: 'center' }}>
                          <CheckCircle size={12} /> Imagem carregada!
                        </p>
                        <img src={imagemUrl} alt="Preview" style={{ maxWidth: '100%', maxHeight: '100px', objectFit: 'cover', borderRadius: 'var(--radius-sm)', marginTop: '6px', border: '1px solid var(--border-color)' }} />
                      </div>
                    )}
                  </div>
                )}

                {imageSource === 'preset' && (
                  <div className="image-presets-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', marginTop: '6px' }}>
                    {presetImages.map((img) => (
                      <div
                        key={img.name}
                        onClick={() => {
                          setSelectedPresetImage(img.url);
                          setImagemUrl(img.url);
                        }}
                        className={`preset-card ${selectedPresetImage === img.url ? 'selected' : ''}`}
                        style={{
                          border: selectedPresetImage === img.url ? '1px solid var(--primary-color)' : '1px solid var(--border-color)',
                          borderRadius: 'var(--radius-sm)', overflow: 'hidden', cursor: 'pointer', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--bg-primary)'
                        }}
                      >
                        <img src={img.url} alt={img.name} style={{ width: '100%', height: '45px', objectFit: 'cover' }} />
                        <span style={{ fontSize: '0.62rem', padding: '3px', textPosition: 'center', textAlign: 'center', color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{img.name}</span>
                      </div>
                    ))}
                  </div>
                )}

                {imageSource === 'url' && (
                  <div className="image-input-choice">
                    <input
                      type="text"
                      placeholder="Insira a URL de uma imagem..."
                      value={imagemUrl}
                      onChange={(e) => {
                        setImagemUrl(e.target.value);
                        setSelectedPresetImage('');
                      }}
                      className="form-input-ev"
                      style={{ width: '100%' }}
                    />
                    {imagemUrl && (
                      <img src={imagemUrl} alt="Preview URL" style={{ maxWidth: '100%', maxHeight: '100px', objectFit: 'cover', borderRadius: 'var(--radius-sm)', marginTop: '8px', border: '1px solid var(--border-color)' }} />
                    )}
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={formLoading || uploadingImage}
                className="submit-event-btn"
              >
                {formLoading ? (
                  <span className="spinner-inline-ev"></span>
                ) : (
                  <>
                    <Send size={16} />
                    <span>Publicar Evento</span>
                  </>
                )}
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CATEGORIAS FILTRO */}
      <div className="filter-scroll">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveFilter(cat)}
            className={`filter-badge ${activeFilter === cat ? 'active' : ''}`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* LISTA DE EVENTOS */}
      {loading ? (
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Carregando eventos futuros...</p>
        </div>
      ) : filteredEvents.length === 0 ? (
        <div className="empty-events glass">
          <p>Nenhum evento agendado para esta categoria no momento.</p>
        </div>
      ) : (
        <div className="events-grid">
          {filteredEvents.map((event) => {
            const hasJoined = joinedEvents.includes(event.id);
            return (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="event-card glass"
                style={{ overflow: 'hidden' }}
              >
                {/* Banner do Evento */}
                {event.imagemUrl && (
                  <img src={event.imagemUrl} alt={event.titulo} className="event-banner" />
                )}

                <div className="event-card-header">
                  <span className="event-cat-badge">{event.categoria}</span>
                  <div className="event-organizer" onClick={() => onChurchSelect(event.ChurchId)}>
                    <img src={event.Church?.avatarUrl} alt={event.Church?.nome} className="org-avatar" />
                    <span className="org-name">{event.Church?.sigla}</span>
                  </div>
                </div>

                <h3 className="event-title title-font">{event.titulo}</h3>
                <p className="event-desc">{event.descricao}</p>

                <div className="event-details">
                  <div className="ev-detail-item">
                    <Calendar size={16} />
                    <span>{event.data}</span>
                  </div>
                  <div className="ev-detail-item">
                    <MapPin size={16} />
                    <span>{event.local}</span>
                  </div>
                  <div className="ev-detail-item">
                    <Users size={16} />
                    <span>{event.participantesCount} confirmados</span>
                  </div>
                </div>

                <button
                  onClick={() => handleJoinEvent(event.id)}
                  className={`join-btn ${hasJoined ? 'joined' : ''}`}
                  disabled={hasJoined}
                >
                  {hasJoined ? (
                    <>
                      <CheckCircle size={16} />
                      <span>Presença Confirmada!</span>
                    </>
                  ) : (
                    <span>Eu Vou</span>
                  )}
                </button>
              </motion.div>
            );
          })}
        </div>
      )}

      <style>{`
        .events-container {
          max-width: 800px;
          margin: 0 auto;
        }

        .events-header {
          padding: 20px;
          border-radius: var(--radius-lg);
          border: 1px solid var(--border-color);
          margin-bottom: 20px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
        }

        .events-title {
          font-size: 1.4rem;
          color: var(--primary-color);
        }

        .events-subtitle {
          font-size: 0.85rem;
          color: var(--text-secondary);
          margin-top: 2px;
        }

        /* Novo Evento Botão e Form */
        .add-event-btn {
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

        .add-event-btn:hover {
          background-color: var(--primary-hover);
        }

        .add-event-btn.active {
          background-color: var(--text-secondary);
        }

        .event-form-wrapper {
          border-radius: var(--radius-lg);
          border: 1px solid var(--border-color);
          padding: 20px;
          margin-bottom: 24px;
          overflow: hidden;
        }

        .event-form {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .form-group-ev {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .form-grid-ev {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
        }

        .form-label-ev {
          font-size: 0.85rem;
          font-weight: 600;
          color: var(--text-primary);
        }

        .form-input-ev, .form-select-ev, .form-textarea-ev {
          background-color: var(--bg-primary);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          padding: 10px;
          color: var(--text-primary);
          font-size: 0.9rem;
          outline: none;
          transition: border-color 0.2s;
        }

        .form-input-ev:focus, .form-select-ev:focus, .form-textarea-ev:focus {
          border-color: var(--primary-color);
        }

        .submit-event-btn {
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
          font-size: 0.92rem;
          margin-top: 6px;
        }
        .submit-event-btn:hover {
          background-color: var(--accent-hover);
        }

        .spinner-inline-ev {
          width: 18px;
          height: 18px;
          border: 2px solid white;
          border-top-color: transparent;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        /* Filtro de categorias */
        .filter-scroll {
          display: flex;
          gap: 10px;
          overflow-x: auto;
          padding: 4px 0 16px 0;
          scrollbar-width: none;
          margin-bottom: 20px;
        }
        .filter-scroll::-webkit-scrollbar {
          display: none;
        }

        .filter-badge {
          background-color: var(--bg-card);
          border: 1px solid var(--border-color);
          color: var(--text-secondary);
          padding: 8px 16px;
          border-radius: var(--radius-full);
          font-size: 0.85rem;
          font-weight: 500;
          cursor: pointer;
          white-space: nowrap;
          transition: all 0.2s;
        }

        .filter-badge:hover {
          border-color: var(--primary-color);
          color: var(--primary-color);
        }

        .filter-badge.active {
          background-color: var(--primary-color);
          color: white;
          border-color: var(--primary-color);
        }

        /* Grid de Eventos */
        .events-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 20px;
        }

        .event-card {
          border-radius: var(--radius-lg);
          border: 1px solid var(--border-color);
          padding: 20px;
          display: flex;
          flex-direction: column;
          box-shadow: var(--shadow-sm);
        }

        /* Banner de Evento */
        .event-banner {
          width: calc(100% + 40px);
          height: 150px;
          object-fit: cover;
          margin-top: -20px;
          margin-left: -20px;
          margin-right: -20px;
          margin-bottom: 16px;
          border-bottom: 1px solid var(--border-color);
        }

        .event-card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 14px;
        }

        .event-cat-badge {
          background-color: var(--primary-light);
          color: var(--primary-color);
          font-size: 0.75rem;
          font-weight: 700;
          padding: 4px 10px;
          border-radius: var(--radius-sm);
          border: 1px solid rgba(59, 130, 246, 0.1);
        }

        .event-organizer {
          display: flex;
          align-items: center;
          gap: 6px;
          cursor: pointer;
        }

        .org-avatar {
          width: 22px;
          height: 22px;
          border-radius: var(--radius-full);
          object-fit: cover;
        }

        .org-name {
          font-size: 0.75rem;
          font-weight: 600;
          color: var(--text-primary);
        }

        .event-title {
          font-size: 1.2rem;
          color: var(--text-primary);
          margin-bottom: 8px;
        }

        .event-desc {
          font-size: 0.88rem;
          color: var(--text-secondary);
          line-height: 1.5;
          margin-bottom: 16px;
          flex: 1; /* Esticar para alinhar botões */
        }

        .event-details {
          background-color: var(--bg-primary);
          padding: 12px;
          border-radius: var(--radius-md);
          margin-bottom: 16px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .ev-detail-item {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 0.82rem;
          color: var(--text-secondary);
        }

        .ev-detail-item svg {
          color: var(--primary-color);
          flex-shrink: 0;
        }

        .join-btn {
          background-color: var(--primary-color);
          color: white;
          border: none;
          padding: 10px;
          border-radius: var(--radius-md);
          font-weight: 600;
          font-size: 0.9rem;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }

        .join-btn:hover {
          background-color: var(--primary-hover);
        }

        .join-btn.joined {
          background-color: var(--success-color);
          cursor: default;
        }

        .empty-events {
          text-align: center;
          padding: 40px;
          color: var(--text-secondary);
          border-radius: var(--radius-lg);
          border: 1px dashed var(--border-color);
        }

        /* Preset Card de Evento */
        .preset-card:hover {
          border-color: var(--primary-color);
          transform: translateY(-2px);
        }
        .preset-card.selected {
          border-color: var(--primary-color);
          box-shadow: 0 0 0 2px var(--primary-light);
        }

        /* Responsividade móvel */
        @media (max-width: 768px) {
          .events-grid {
            grid-template-columns: 1fr;
            gap: 16px;
          }
        }
        
        @media (max-width: 576px) {
          .form-grid-ev {
            grid-template-columns: 1fr;
            gap: 12px;
          }
        }
      `}</style>
    </div>
  );
}

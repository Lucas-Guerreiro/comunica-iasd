import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Camera, Send, CheckCircle, Image as ImageIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function CreatePost({ onPostCreated, API_URL, currentUser }) {
  const [churches, setChurches] = useState([]);
  const [selectedChurch, setSelectedChurch] = useState('');
  const [titulo, setTitulo] = useState('');
  const [conteudo, setConteudo] = useState('');
  const [tags, setTags] = useState('');
  const [imagemUrl, setImagemUrl] = useState('');
  const [selectedPresetImage, setSelectedPresetImage] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // Estados de Imagem
  const [imageSource, setImageSource] = useState('upload'); // 'upload', 'preset', 'url'
  const [uploadingImage, setUploadingImage] = useState(false);

  // Imagens adventistas pré-definidas (Unsplash elegantes) para facilitar a criação
  const presetImages = [
    { name: 'Adoração/Louvor', url: 'https://images.unsplash.com/photo-1511192336575-5a79af67a629?w=800&h=600&fit=crop' },
    { name: 'Estudo Bíblico', url: 'https://images.unsplash.com/photo-1504052434569-70ad58565b90?w=800&h=600&fit=crop' },
    { name: 'Natureza/Silêncio', url: 'https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?w=800&h=600&fit=crop' },
    { name: 'Comunidade Jovem', url: 'https://images.unsplash.com/photo-1491147334573-44cbb4602074?w=800&h=600&fit=crop' },
    { name: 'Ação Social', url: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=800&h=600&fit=crop' },
    { name: 'Crianças/Escola Sabatina', url: 'https://images.unsplash.com/photo-1502086223501-7ea6ecd79368?w=800&h=600&fit=crop' }
  ];

  useEffect(() => {
    fetchChurches();
  }, []);

  const fetchChurches = async () => {
    try {
      const res = await axios.get(`${API_URL}/churches`);
      setChurches(res.data);
      if (currentUser?.cargo !== 'Gestor' && currentUser?.allowedChurchId) {
        setSelectedChurch(currentUser.allowedChurchId.toString());
      } else if (res.data.length > 0) {
        setSelectedChurch(res.data[0].id.toString());
      }
    } catch (err) {
      console.error('Erro ao carregar igrejas:', err);
    }
  };

  const handlePresetSelect = (url) => {
    setSelectedPresetImage(url);
    setImagemUrl(url);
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
      setSelectedPresetImage(''); // Limpa o preset anterior
    } catch (err) {
      console.error('Erro ao fazer upload da imagem:', err);
      alert('Erro ao carregar imagem para o servidor.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!titulo.trim() || !conteudo.trim() || !selectedChurch) return;

    setLoading(true);

    try {
      const finalImage = imagemUrl || presetImages[0].url; // fallback se nada for selecionado
      await axios.post(`${API_URL}/posts`, {
        titulo,
        conteudo,
        tags: tags.startsWith('#') || !tags.trim() ? tags : `#${tags.replace(/,/g, ' #').replace(/\s+/g, '')}`,
        imagemUrl: finalImage,
        ChurchId: parseInt(selectedChurch)
      });

      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        onPostCreated(); // Redirecionar para o feed
      }, 2000);

    } catch (err) {
      console.error('Erro ao criar postagem:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-post-container">
      <AnimatePresence>
        {success && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="success-overlay glass"
          >
            <CheckCircle size={64} color="var(--success-color)" />
            <h3 className="title-font">Notícia Publicada!</h3>
            <p>Seus membros já podem acompanhar no feed.</p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="form-card glass">
        <h2 className="form-title title-font">Nova Notícia</h2>
        <p className="form-subtitle">Compartilhe novidades, projetos ou ações sociais da sua igreja local.</p>

        <form onSubmit={handleSubmit} className="post-form">
          <div className="form-group">
            <label className="form-label">Selecione sua Igreja Adventista</label>
            <select
              value={selectedChurch}
              onChange={(e) => setSelectedChurch(e.target.value)}
              className="form-select"
              required
              disabled={currentUser?.cargo !== 'Gestor' && !!currentUser?.allowedChurchId}
            >
              {churches.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nome} ({c.cidade} - {c.uf})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Título da Notícia</label>
            <input
              type="text"
              placeholder="Ex: Mutirão de Alimentos ou Semana Jovem..."
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              className="form-input"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Descrição / Conteúdo</label>
            <textarea
              placeholder="Descreva o que aconteceu, compartilhe os testemunhos ou convites..."
              value={conteudo}
              onChange={(e) => setConteudo(e.target.value)}
              className="form-textarea"
              rows="6"
              required
            ></textarea>
          </div>

          <div className="form-group">
            <label className="form-label">Tags / Hashtags</label>
            <input
              type="text"
              placeholder="Ex: #EstudoBiblico, #AcaoSocial, #Jovens"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              className="form-input"
            />
          </div>

          {/* Seleção de Imagem */}
          <div className="form-group">
            <label className="form-label">Foto de Capa</label>
            
            <div className="image-tabs" style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
              <button
                type="button"
                onClick={() => setImageSource('upload')}
                className={`image-tab-btn ${imageSource === 'upload' ? 'active' : ''}`}
                style={{
                  flex: 1, padding: '8px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)',
                  backgroundColor: imageSource === 'upload' ? 'var(--primary-color)' : 'transparent',
                  color: imageSource === 'upload' ? 'white' : 'var(--text-secondary)', fontWeight: '600', cursor: 'pointer', transition: 'all 0.2s'
                }}
              >
                Upload
              </button>
              <button
                type="button"
                onClick={() => setImageSource('preset')}
                className={`image-tab-btn ${imageSource === 'preset' ? 'active' : ''}`}
                style={{
                  flex: 1, padding: '8px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)',
                  backgroundColor: imageSource === 'preset' ? 'var(--primary-color)' : 'transparent',
                  color: imageSource === 'preset' ? 'white' : 'var(--text-secondary)', fontWeight: '600', cursor: 'pointer', transition: 'all 0.2s'
                }}
              >
                Sugestões
              </button>
              <button
                type="button"
                onClick={() => setImageSource('url')}
                className={`image-tab-btn ${imageSource === 'url' ? 'active' : ''}`}
                style={{
                  flex: 1, padding: '8px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)',
                  backgroundColor: imageSource === 'url' ? 'var(--primary-color)' : 'transparent',
                  color: imageSource === 'url' ? 'white' : 'var(--text-secondary)', fontWeight: '600', cursor: 'pointer', transition: 'all 0.2s'
                }}
              >
                Link (URL)
              </button>
            </div>

            {imageSource === 'upload' && (
              <div className="upload-container" style={{
                border: '2px dashed var(--border-color)', borderRadius: 'var(--radius-md)', padding: '20px',
                textAlign: 'center', backgroundColor: 'var(--bg-primary)', display: 'flex', flexDirection: 'column',
                alignItems: 'center', gap: '10px'
              }}>
                <Camera size={32} style={{ color: 'var(--text-secondary)' }} />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  id="post-image-file"
                  style={{ display: 'none' }}
                />
                <label htmlFor="post-image-file" style={{
                  backgroundColor: 'var(--primary-color)', color: 'white', padding: '8px 16px',
                  borderRadius: 'var(--radius-md)', cursor: 'pointer', fontWeight: '600', fontSize: '0.85rem'
                }}>
                  {uploadingImage ? 'Carregando...' : 'Escolher Imagem'}
                </label>
                {imagemUrl && !selectedPresetImage && (
                  <div style={{ marginTop: '10px' }}>
                    <p style={{ fontSize: '0.8rem', color: 'var(--success-color)', display: 'flex', alignItems: 'center', gap: '4px', justifyContent: 'center' }}>
                      <CheckCircle size={14} /> Imagem carregada com sucesso!
                    </p>
                    <img src={imagemUrl} alt="Preview" style={{ maxWidth: '100%', maxHeight: '150px', objectFit: 'cover', borderRadius: 'var(--radius-md)', marginTop: '8px', border: '1px solid var(--border-color)' }} />
                  </div>
                )}
              </div>
            )}

            {imageSource === 'preset' && (
              <>
                <div className="presets-label" style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                  <ImageIcon size={14} />
                  <span>Imagens sugeridas para usar:</span>
                </div>
                
                <div className="image-presets-grid">
                  {presetImages.map((img) => (
                    <div
                      key={img.name}
                      onClick={() => handlePresetSelect(img.url)}
                      className={`preset-card ${selectedPresetImage === img.url ? 'selected' : ''}`}
                    >
                      <img src={img.url} alt={img.name} className="preset-img" />
                      <span className="preset-name">{img.name}</span>
                    </div>
                  ))}
                </div>
              </>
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
                  className="form-input"
                />
                {imagemUrl && (
                  <img src={imagemUrl} alt="Preview URL" style={{ maxWidth: '100%', maxHeight: '150px', objectFit: 'cover', borderRadius: 'var(--radius-md)', marginTop: '12px', border: '1px solid var(--border-color)' }} />
                )}
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={loading || uploadingImage}
            className="submit-btn"
          >
            {loading ? (
              <span className="spinner-inline"></span>
            ) : (
              <>
                <Send size={18} />
                <span>Publicar Notícia</span>
              </>
            )}
          </button>
        </form>
      </div>

      <style>{`
        .create-post-container {
          max-width: 650px;
          margin: 0 auto;
          position: relative;
        }

        .form-card {
          padding: 30px;
          border-radius: var(--radius-lg);
          border: 1px solid var(--border-color);
          box-shadow: var(--shadow-md);
        }

        .form-title {
          font-size: 1.6rem;
          color: var(--primary-color);
          margin-bottom: 6px;
        }

        .form-subtitle {
          font-size: 0.88rem;
          color: var(--text-secondary);
          margin-bottom: 24px;
        }

        .post-form {
          display: flex;
          flex-direction: column;
          gap: 18px;
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .form-label {
          font-size: 0.88rem;
          font-weight: 600;
          color: var(--text-primary);
        }

        .form-input, .form-select, .form-textarea {
          background-color: var(--bg-primary);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          padding: 12px;
          color: var(--text-primary);
          font-size: 0.95rem;
          outline: none;
          transition: border-color 0.2s;
        }

        .form-input:focus, .form-select:focus, .form-textarea:focus {
          border-color: var(--primary-color);
        }

        .form-textarea {
          resize: vertical;
        }

        /* Grid de Presets */
        .image-presets-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 10px;
          margin-top: 10px;
        }

        .preset-card {
          border-radius: var(--radius-md);
          border: 1px solid var(--border-color);
          overflow: hidden;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          flex-direction: column;
          background-color: var(--bg-primary);
        }

        .preset-card:hover {
          border-color: var(--primary-color);
          transform: translateY(-2px);
        }

        .preset-card.selected {
          border-color: var(--primary-color);
          box-shadow: 0 0 0 2px var(--primary-light);
        }

        .preset-img {
          width: 100%;
          height: 70px;
          object-fit: cover;
        }

        .preset-name {
          font-size: 0.72rem;
          font-weight: 600;
          padding: 4px;
          text-align: center;
          color: var(--text-secondary);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .submit-btn {
          background-color: var(--primary-color);
          color: white;
          border: none;
          padding: 14px;
          border-radius: var(--radius-md);
          font-weight: 600;
          font-size: 1rem;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          transition: all 0.2s;
          margin-top: 10px;
        }

        .submit-btn:hover:not(:disabled) {
          background-color: var(--primary-hover);
        }

        .submit-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .success-overlay {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          z-index: 10;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 12px;
          border-radius: var(--radius-lg);
          border: 1px solid var(--border-color);
          text-align: center;
        }

        .success-overlay h3 {
          font-size: 1.5rem;
          color: var(--success-color);
          margin-top: 10px;
        }

        @media (max-width: 576px) {
          .image-presets-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          .form-card {
            padding: 20px;
          }
        }
      `}</style>
    </div>
  );
}

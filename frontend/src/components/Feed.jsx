import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Heart, MessageCircle, Share2, MessageSquare, ExternalLink, Calendar, MapPin } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Feed({ onChurchSelect, API_URL }) {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [churches, setChurches] = useState([]);
  const [activeFilter, setActiveFilter] = useState('all');
  const [toastMessage, setToastMessage] = useState('');
  const [commentInputs, setCommentInputs] = useState({});
  const [activeCommentsPost, setActiveCommentsPost] = useState(null);

  // Carregar dados
  useEffect(() => {
    fetchPosts();
    fetchChurches();
  }, []);

  const fetchPosts = async () => {
    try {
      const res = await axios.get(`${API_URL}/posts`);
      setPosts(res.data);
    } catch (err) {
      console.error('Erro ao buscar posts:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchChurches = async () => {
    try {
      const res = await axios.get(`${API_URL}/churches`);
      setChurches(res.data);
    } catch (err) {
      console.error('Erro ao buscar igrejas:', err);
    }
  };

  // Curtir um post
  const handleLike = async (postId) => {
    try {
      const res = await axios.post(`${API_URL}/posts/${postId}/like`);
      setPosts(posts.map(post => {
        if (post.id === postId) {
          return { ...post, curtidas: res.data.curtidas, isLiked: true };
        }
        return post;
      }));
    } catch (err) {
      console.error('Erro ao curtir post:', err);
    }
  };

  // Enviar comentário
  const handleAddComment = async (postId) => {
    const text = commentInputs[postId] || '';
    if (!text.trim()) return;

    try {
      const res = await axios.post(`${API_URL}/posts/${postId}/comments`, {
        autor: 'Membro Comunidade',
        conteudo: text
      });

      // Atualizar o post com o novo comentário
      setPosts(posts.map(post => {
        if (post.id === postId) {
          return { ...post, Comments: [...(post.Comments || []), res.data] };
        }
        return post;
      }));

      // Limpar input
      setCommentInputs({ ...commentInputs, [postId]: '' });
    } catch (err) {
      console.error('Erro ao adicionar comentário:', err);
    }
  };

  // Compartilhar (Copiar Link)
  const handleShare = (post) => {
    const text = `Confira esta notícia da ${post.Church.nome}: "${post.titulo}" - Compartilhado via Comunica IASD`;
    navigator.clipboard.writeText(text);
    showToast('Link da notícia copiado para a área de transferência!');
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  // Filtrar posts
  const filteredPosts = activeFilter === 'all'
    ? posts
    : posts.filter(post => post.ChurchId === parseInt(activeFilter));

  // Simular Stories (cultos ao vivo e avisos rápidos)
  const stories = [
    { id: 'live-unasp', name: 'UNASP-SP', isLive: true, avatar: 'https://images.unsplash.com/photo-1510563800743-aed2364902cb?w=100&h=100&fit=crop', link: 'https://youtube.com/unaspsp' },
    { id: 1, name: 'Central SP', isLive: false, avatar: 'https://images.unsplash.com/photo-1548625361-155de8c7375a?w=100&h=100&fit=crop' },
    { id: 3, name: 'Brasília', isLive: false, avatar: 'https://images.unsplash.com/photo-1507692049790-de58290a4334?w=100&h=100&fit=crop' },
    { id: 4, name: 'Curitiba', isLive: false, avatar: 'https://images.unsplash.com/photo-1518005020951-eccb494ad742?w=100&h=100&fit=crop' },
    { id: 5, name: 'BH', isLive: false, avatar: 'https://images.unsplash.com/photo-1490730141103-6cac27aaab94?w=100&h=100&fit=crop' },
  ];

  return (
    <div className="feed-container">
      {/* TOAST NOTIFICATION */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="toast glass"
          >
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>

      {/* STORIES */}
      <div className="stories-bar glass">
        {stories.map((story) => (
          <div
            key={story.id}
            className="story-item"
            onClick={() => {
              if (story.isLive) {
                window.open(story.link, '_blank');
              } else {
                onChurchSelect(story.id);
              }
            }}
          >
            <div className={`story-avatar-container ${story.isLive ? 'live-border' : 'normal-border'}`}>
              <img src={story.avatar} alt={story.name} className="story-avatar" />
              {story.isLive && <span className="live-tag">AO VIVO</span>}
            </div>
            <span className="story-name">{story.name}</span>
          </div>
        ))}
      </div>

      {/* FILTRO DE IGREJAS */}
      <div className="filter-scroll">
        <button
          onClick={() => setActiveFilter('all')}
          className={`filter-badge ${activeFilter === 'all' ? 'active' : ''}`}
        >
          Todas
        </button>
        {churches.map((c) => (
          <button
            key={c.id}
            onClick={() => setActiveFilter(c.id.toString())}
            className={`filter-badge ${activeFilter === c.id.toString() ? 'active' : ''}`}
          >
            {c.sigla}
          </button>
        ))}
      </div>

      {/* FEED DE POSTS */}
      {loading ? (
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Carregando as últimas notícias...</p>
        </div>
      ) : filteredPosts.length === 0 ? (
        <div className="empty-feed glass">
          <p>Nenhuma publicação encontrada para esta igreja.</p>
        </div>
      ) : (
        <div className="posts-list">
          {filteredPosts.map((post) => (
            <motion.article
              key={post.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="post-card glass"
            >
              {/* Post Header */}
              <div className="post-header">
                <div className="post-author" onClick={() => onChurchSelect(post.ChurchId)}>
                  <img
                    src={post.Church?.avatarUrl || 'https://via.placeholder.com/150'}
                    alt={post.Church?.nome}
                    className="author-avatar"
                  />
                  <div className="author-info">
                    <h4 className="author-name title-font">{post.Church?.nome}</h4>
                    <span className="author-location">
                      <MapPin size={12} style={{ marginRight: '2px', display: 'inline' }} />
                      {post.Church?.cidade} - {post.Church?.uf}
                    </span>
                  </div>
                </div>
              </div>

              {/* Post Image */}
              <div
                className="post-image-wrapper"
                onDoubleClick={() => handleLike(post.id)}
              >
                <img src={post.imagemUrl} alt={post.titulo} className="post-image" />
              </div>

              {/* Post Actions */}
              <div className="post-actions">
                <button
                  onClick={() => handleLike(post.id)}
                  className={`action-btn ${post.isLiked ? 'liked' : ''}`}
                >
                  <Heart size={24} fill={post.isLiked ? 'var(--like-color)' : 'none'} />
                </button>
                <button
                  onClick={() => setActiveCommentsPost(activeCommentsPost === post.id ? null : post.id)}
                  className="action-btn"
                >
                  <MessageCircle size={24} />
                </button>
                <button onClick={() => handleShare(post)} className="action-btn">
                  <Share2 size={24} />
                </button>
              </div>

              {/* Post Content */}
              <div className="post-body">
                <p className="likes-count">{post.curtidas} curtidas</p>
                <h3 className="post-title title-font">{post.titulo}</h3>
                <p className="post-text">{post.conteudo}</p>
                <p className="post-tags">{post.tags}</p>
                
                {/* Comentários Prévios */}
                {post.Comments && post.Comments.length > 0 && (
                  <div className="comments-preview-section">
                    <button
                      className="view-comments-btn"
                      onClick={() => setActiveCommentsPost(activeCommentsPost === post.id ? null : post.id)}
                    >
                      {activeCommentsPost === post.id
                        ? 'Ocultar comentários'
                        : `Ver todos os ${post.Comments.length} comentários`}
                    </button>

                    <div className="comments-list-inline">
                      {(activeCommentsPost === post.id ? post.Comments : post.Comments.slice(-2)).map((comment) => (
                        <div key={comment.id} className="comment-item-inline">
                          <span className="comment-author">{comment.autor}</span>
                          <span className="comment-text">{comment.conteudo}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Input de Comentário */}
                <div className="comment-input-area">
                  <input
                    type="text"
                    placeholder="Adicione um comentário..."
                    value={commentInputs[post.id] || ''}
                    onChange={(e) => setCommentInputs({ ...commentInputs, [post.id]: e.target.value })}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleAddComment(post.id);
                    }}
                    className="comment-input"
                  />
                  <button onClick={() => handleAddComment(post.id)} className="comment-submit-btn">
                    Publicar
                  </button>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      )}

      <style>{`
        .feed-container {
          max-width: 600px;
          margin: 0 auto;
        }

        /* Toast */
        .toast {
          position: fixed;
          top: 20px;
          left: 50%;
          transform: translateX(-50%);
          padding: 12px 24px;
          border-radius: var(--radius-md);
          font-weight: 500;
          color: var(--text-primary);
          box-shadow: var(--shadow-lg);
          z-index: 1000;
          font-size: 0.9rem;
          border-color: var(--primary-color);
        }

        /* Stories */
        .stories-bar {
          display: flex;
          gap: 20px;
          padding: 16px;
          overflow-x: auto;
          border-radius: var(--radius-lg);
          margin-bottom: 20px;
          border: 1px solid var(--border-color);
          scrollbar-width: none;
        }
        .stories-bar::-webkit-scrollbar {
          display: none;
        }

        .story-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          cursor: pointer;
          min-width: 72px;
        }

        .story-avatar-container {
          position: relative;
          width: 64px;
          height: 64px;
          border-radius: var(--radius-full);
          padding: 3px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 6px;
          transition: transform 0.2s;
        }
        .story-item:hover .story-avatar-container {
          transform: scale(1.05);
        }

        .live-border {
          background: linear-gradient(45deg, #ef4444, #f59e0b);
        }
        .normal-border {
          background: linear-gradient(45deg, var(--primary-color), var(--accent-color));
        }

        .story-avatar {
          width: 100%;
          height: 100%;
          border-radius: var(--radius-full);
          object-fit: cover;
          border: 2px solid var(--bg-card);
        }

        .live-tag {
          position: absolute;
          bottom: -4px;
          background-color: #ef4444;
          color: white;
          font-size: 0.6rem;
          font-weight: 800;
          padding: 2px 6px;
          border-radius: var(--radius-sm);
          border: 1px solid var(--bg-card);
        }

        .story-name {
          font-size: 0.75rem;
          font-weight: 500;
          color: var(--text-secondary);
          max-width: 68px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        /* Filtro de igrejas */
        .filter-scroll {
          display: flex;
          gap: 10px;
          overflow-x: auto;
          padding: 4px 0 16px 0;
          scrollbar-width: none;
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

        /* Post Card */
        .post-card {
          border-radius: var(--radius-lg);
          border: 1px solid var(--border-color);
          margin-bottom: 24px;
          overflow: hidden;
          box-shadow: var(--shadow-sm);
        }

        .post-header {
          display: flex;
          align-items: center;
          padding: 14px 16px;
        }

        .post-author {
          display: flex;
          align-items: center;
          gap: 12px;
          cursor: pointer;
        }

        .author-avatar {
          width: 38px;
          height: 38px;
          border-radius: var(--radius-full);
          object-fit: cover;
          border: 1px solid var(--border-color);
        }

        .author-name {
          font-size: 0.95rem;
          font-weight: 600;
        }

        .author-location {
          font-size: 0.75rem;
          color: var(--text-secondary);
          display: flex;
          align-items: center;
        }

        .post-image-wrapper {
          position: relative;
          width: 100%;
          padding-top: 75%; /* 4:3 Ratio */
          background-color: var(--bg-primary);
          overflow: hidden;
          cursor: pointer;
        }

        .post-image {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.4s;
        }
        .post-image-wrapper:hover .post-image {
          transform: scale(1.02);
        }

        .post-actions {
          display: flex;
          gap: 16px;
          padding: 12px 16px 8px 16px;
        }

        .action-btn {
          background: none;
          border: none;
          color: var(--text-primary);
          cursor: pointer;
          padding: 4px;
          border-radius: var(--radius-full);
          transition: transform 0.15s, color 0.15s;
        }
        .action-btn:hover {
          transform: scale(1.1);
          color: var(--primary-color);
        }
        .action-btn.liked {
          color: var(--like-color);
        }

        .post-body {
          padding: 0 16px 16px 16px;
        }

        .likes-count {
          font-weight: 700;
          font-size: 0.9rem;
          margin-bottom: 6px;
        }

        .post-title {
          font-size: 1.1rem;
          font-weight: 700;
          margin-bottom: 8px;
          color: var(--primary-color);
        }

        .post-text {
          font-size: 0.95rem;
          color: var(--text-primary);
          line-height: 1.5;
          margin-bottom: 8px;
        }

        .post-tags {
          color: var(--primary-color);
          font-size: 0.85rem;
          font-weight: 500;
          margin-bottom: 12px;
        }

        /* Comentários */
        .comments-preview-section {
          border-top: 1px solid var(--border-color);
          padding-top: 12px;
          margin-bottom: 12px;
        }

        .view-comments-btn {
          background: none;
          border: none;
          color: var(--text-secondary);
          font-size: 0.85rem;
          font-weight: 500;
          cursor: pointer;
          padding: 0;
          margin-bottom: 8px;
          display: block;
        }

        .comments-list-inline {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .comment-item-inline {
          font-size: 0.85rem;
          line-height: 1.4;
        }

        .comment-author {
          font-weight: 600;
          margin-right: 8px;
          color: var(--text-primary);
        }

        .comment-text {
          color: var(--text-secondary);
        }

        /* Input de Comentário */
        .comment-input-area {
          display: flex;
          align-items: center;
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          padding: 6px 12px;
          background-color: var(--bg-primary);
        }

        .comment-input {
          flex: 1;
          background: none;
          border: none;
          color: var(--text-primary);
          font-size: 0.85rem;
          outline: none;
          padding: 6px 0;
        }

        .comment-submit-btn {
          background: none;
          border: none;
          color: var(--primary-color);
          font-weight: 600;
          font-size: 0.85rem;
          cursor: pointer;
          padding: 6px 12px;
          transition: color 0.2s;
        }
        .comment-submit-btn:hover {
          color: var(--accent-color);
        }

        /* Spinner */
        .loading-spinner {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 48px;
          color: var(--text-secondary);
        }
        .spinner {
          width: 32px;
          height: 32px;
          border: 3px solid var(--border-color);
          border-top-color: var(--primary-color);
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin-bottom: 16px;
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .empty-feed {
          text-align: center;
          padding: 40px;
          border-radius: var(--radius-lg);
          color: var(--text-secondary);
          border: 1px dashed var(--border-color);
        }
      `}</style>
    </div>
  );
}

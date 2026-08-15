import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Users, Map, Church, MessageSquare, Plus, Edit2, Trash2, 
  Check, X, AlertCircle, Phone, UserCheck, ShieldAlert 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function ManagerDashboard({ API_URL }) {
  const [activeSubTab, setActiveSubTab] = useState('metrics'); // metrics | members | regions | churches | leaders
  
  // Estados de dados
  const [metrics, setMetrics] = useState({ members: 0, regions: 0, churches: 0, leaders: 0 });
  const [members, setMembers] = useState([]);
  const [regions, setRegions] = useState([]);
  const [churches, setChurches] = useState([]);
  const [leaders, setLeaders] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Estados para CRUD/Formulários
  const [currentEditItem, setCurrentEditItem] = useState(null); // Item sendo editado
  const [showModal, setShowModal] = useState(false); // Abrir formulário

  // Form Fields - Região
  const [regNome, setRegNome] = useState('');
  const [regGeografica, setRegGeografica] = useState('');

  // Form Fields - Igreja
  const [chNome, setChNome] = useState('');
  const [chSigla, setChSigla] = useState('');
  const [chCidade, setChCidade] = useState('');
  const [chUf, setChUf] = useState('');
  const [chEndereco, setChEndereco] = useState('');
  const [chCultos, setChCultos] = useState('');
  const [chAvatar, setChAvatar] = useState('');
  const [chBanner, setChBanner] = useState('');
  const [chRegionId, setChRegionId] = useState('');

  // Form Fields - Membro
  const [mbNome, setMbNome] = useState('');
  const [mbEmail, setMbEmail] = useState('');
  const [mbCargo, setMbCargo] = useState('Membro');
  const [mbStatus, setMbStatus] = useState('Ativo');
  const [mbChurchId, setMbChurchId] = useState('');
  const [mbAutorizadoPublicar, setMbAutorizadoPublicar] = useState(false);

  // Form Fields - Líder
  const [ldCargo, setLdCargo] = useState('Diretor de Comunicação');
  const [ldTelefone, setLdTelefone] = useState('');
  const [ldMemberId, setLdMemberId] = useState('');
  const [ldChurchId, setLdChurchId] = useState('');

  // Carregar dados iniciais
  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [resMembers, resRegions, resChurches, resLeaders] = await Promise.all([
        axios.get(`${API_URL}/members`),
        axios.get(`${API_URL}/regions`),
        axios.get(`${API_URL}/churches`),
        axios.get(`${API_URL}/leaders`)
      ]);

      setMembers(resMembers.data);
      setRegions(resRegions.data);
      setChurches(resChurches.data);
      setLeaders(resLeaders.data);

      setMetrics({
        members: resMembers.data.length,
        regions: resRegions.data.length,
        churches: resChurches.data.length,
        leaders: resLeaders.data.length
      });

    } catch (err) {
      showError('Erro ao carregar dados do painel.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const showSuccess = (msg) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  const showError = (msg) => {
    setErrorMessage(msg);
    setTimeout(() => setErrorMessage(''), 4000);
  };

  const openCreateModal = () => {
    setCurrentEditItem(null);
    clearFormFields();
    setShowModal(true);
  };

  const openEditModal = (item, type) => {
    setCurrentEditItem({ ...item, type });
    
    if (type === 'region') {
      setRegNome(item.nome);
      setRegGeografica(item.regiaoGeografica);
    } else if (type === 'church') {
      setChNome(item.nome);
      setChSigla(item.sigla);
      setChCidade(item.cidade);
      setChUf(item.uf);
      setChEndereco(item.endereco);
      setChCultos(item.cultos);
      setChAvatar(item.avatarUrl || '');
      setChBanner(item.bannerUrl || '');
      setChRegionId(item.RegionId?.toString() || '');
    } else if (type === 'member') {
      setMbNome(item.nome);
      setMbEmail(item.email);
      setMbCargo(item.cargo);
      setMbStatus(item.status);
      setMbChurchId(item.ChurchId?.toString() || '');
      setMbAutorizadoPublicar(item.autorizadoPublicar === true);
    } else if (type === 'leader') {
      setLdCargo(item.cargoComunicacao);
      setLdTelefone(item.telefone || '');
      setLdMemberId(item.MemberId?.toString() || '');
      setLdChurchId(item.ChurchId?.toString() || '');
    }
    setShowModal(true);
  };

  const clearFormFields = () => {
    // Região
    setRegNome('');
    setRegGeografica('');
    // Igreja
    setChNome('');
    setChSigla('');
    setChCidade('');
    setChUf('');
    setChEndereco('');
    setChCultos('');
    setChAvatar('');
    setChBanner('');
    setChRegionId(regions[0]?.id.toString() || '');
    // Membro
    setMbNome('');
    setMbEmail('');
    setMbCargo('Membro');
    setMbStatus('Ativo');
    setMbChurchId(churches[0]?.id.toString() || '');
    setMbAutorizadoPublicar(false);
    // Líder
    setLdCargo('Diretor de Comunicação');
    setLdTelefone('');
    setLdMemberId(members[0]?.id.toString() || '');
    setLdChurchId(churches[0]?.id.toString() || '');
  };

  // ---------------- OPERAÇÕES CRUD ----------------

  // REGION CRUD
  const handleSaveRegion = async (e) => {
    e.preventDefault();
    try {
      const data = { nome: regNome, regiaoGeografica: regGeografica };
      if (currentEditItem) {
        await axios.put(`${API_URL}/regions/${currentEditItem.id}`, data);
        showSuccess('Região atualizada com sucesso!');
      } else {
        await axios.post(`${API_URL}/regions`, data);
        showSuccess('Região cadastrada com sucesso!');
      }
      setShowModal(false);
      loadAllData();
    } catch (err) {
      showError(err.response?.data?.error || 'Erro ao salvar região.');
    }
  };

  const handleDeleteRegion = async (id) => {
    if (!window.confirm('Tem certeza que deseja excluir esta região? As igrejas associadas ficarão sem região definida.')) return;
    try {
      await axios.delete(`${API_URL}/regions/${id}`);
      showSuccess('Região excluída.');
      loadAllData();
    } catch (err) {
      showError('Erro ao deletar região.');
    }
  };

  // CHURCH CRUD
  const handleSaveChurch = async (e) => {
    e.preventDefault();
    try {
      const data = {
        nome: chNome,
        sigla: chSigla,
        cidade: chCidade,
        uf: chUf,
        endereco: chEndereco,
        cultos: chCultos,
        avatarUrl: chAvatar,
        bannerUrl: chBanner,
        RegionId: chRegionId ? parseInt(chRegionId) : null
      };

      if (currentEditItem) {
        await axios.put(`${API_URL}/churches/${currentEditItem.id}`, data);
        showSuccess('Igreja atualizada com sucesso!');
      } else {
        await axios.post(`${API_URL}/churches`, data);
        showSuccess('Igreja cadastrada com sucesso!');
      }
      setShowModal(false);
      loadAllData();
    } catch (err) {
      showError(err.response?.data?.error || 'Erro ao salvar igreja.');
    }
  };

  const handleDeleteChurch = async (id) => {
    if (!window.confirm('Tem certeza que deseja excluir esta igreja? Todos os seus posts, eventos e lideranças serão excluídos.')) return;
    try {
      await axios.delete(`${API_URL}/churches/${id}`);
      showSuccess('Igreja excluída.');
      loadAllData();
    } catch (err) {
      showError('Erro ao excluir igreja.');
    }
  };

  // MEMBER CRUD
  const handleSaveMember = async (e) => {
    e.preventDefault();
    try {
      const data = {
        nome: mbNome,
        email: mbEmail,
        cargo: mbCargo,
        status: mbStatus,
        ChurchId: mbChurchId ? parseInt(mbChurchId) : null,
        autorizadoPublicar: mbAutorizadoPublicar
      };

      if (currentEditItem) {
        await axios.put(`${API_URL}/members/${currentEditItem.id}`, data);
        showSuccess('Cadastro do membro atualizado!');
      } else {
        await axios.post(`${API_URL}/members`, data);
        showSuccess('Membro cadastrado com sucesso!');
      }
      setShowModal(false);
      loadAllData();
    } catch (err) {
      showError(err.response?.data?.error || 'Erro ao salvar membro.');
    }
  };

  const handleDeleteMember = async (id) => {
    if (!window.confirm('Excluir este membro permanente? Suas eventuais lideranças também serão excluídas.')) return;
    try {
      await axios.delete(`${API_URL}/members/${id}`);
      showSuccess('Membro removido.');
      loadAllData();
    } catch (err) {
      showError('Erro ao remover membro.');
    }
  };

  // LEADER CRUD
  const handleSaveLeader = async (e) => {
    e.preventDefault();
    try {
      const data = {
        cargoComunicacao: ldCargo,
        telefone: ldTelefone,
        MemberId: parseInt(ldMemberId),
        ChurchId: parseInt(ldChurchId)
      };

      if (currentEditItem) {
        await axios.put(`${API_URL}/leaders/${currentEditItem.id}`, data);
        showSuccess('Líder de comunicação atualizado!');
      } else {
        await axios.post(`${API_URL}/leaders`, data);
        showSuccess('Líder de comunicação designado!');
      }
      setShowModal(false);
      loadAllData();
    } catch (err) {
      showError(err.response?.data?.error || 'Erro ao salvar vínculo de liderança.');
    }
  };

  const handleDeleteLeader = async (id) => {
    if (!window.confirm('Tem certeza que deseja remover esta liderança de comunicação? O membro não será excluído, apenas seu cargo de líder.')) return;
    try {
      await axios.delete(`${API_URL}/leaders/${id}`);
      showSuccess('Liderança de comunicação removida.');
      loadAllData();
    } catch (err) {
      showError('Erro ao deletar líder.');
    }
  };


  const getSingularType = (tab) => {
    if (tab === 'regions') return 'region';
    if (tab === 'churches') return 'church';
    if (tab === 'members') return 'member';
    if (tab === 'leaders') return 'leader';
    return tab;
  };

  // RENDER FORM DE ACORDO COM O TIPO
  const renderFormContent = (type) => {
    switch (type) {
      case 'region':
        return (
          <>
            <div className="form-group">
              <label className="form-label">Nome do Distrito / Região</label>
              <input type="text" value={regNome} onChange={(e) => setRegNome(e.target.value)} className="form-input" placeholder="Ex: Distrito Central" required />
            </div>
            <div className="form-group">
              <label className="form-label">Região Geográfica / Associação</label>
              <input type="text" value={regGeografica} onChange={(e) => setRegGeografica(e.target.value)} className="form-input" placeholder="Ex: Associação Paranaense" required />
            </div>
          </>
        );

      case 'church':
        return (
          <>
            <div className="form-group">
              <label className="form-label">Nome da Igreja</label>
              <input type="text" value={chNome} onChange={(e) => setChNome(e.target.value)} className="form-input" placeholder="Ex: IASD Central de Curitiba" required />
            </div>
            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label">Sigla</label>
                <input type="text" value={chSigla} onChange={(e) => setChSigla(e.target.value)} className="form-input" placeholder="Ex: Central Curitiba" required />
              </div>
              <div className="form-group">
                <label className="form-label">Distrito / Região</label>
                <select value={chRegionId} onChange={(e) => setChRegionId(e.target.value)} className="form-select">
                  <option value="">Sem Distrito Vinculado</option>
                  {regions.map(r => <option key={r.id} value={r.id}>{r.nome} ({r.regiaoGeografica})</option>)}
                </select>
              </div>
            </div>
            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label">Cidade</label>
                <input type="text" value={chCidade} onChange={(e) => setChCidade(e.target.value)} className="form-input" required />
              </div>
              <div className="form-group">
                <label className="form-label">UF</label>
                <input type="text" value={chUf} onChange={(e) => setChUf(e.target.value)} className="form-input" maxLength="2" required />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Endereço Completo</label>
              <input type="text" value={chEndereco} onChange={(e) => setChEndereco(e.target.value)} className="form-input" required />
            </div>
            <div className="form-group">
              <label className="form-label">Horários de Culto (Separados por |)</label>
              <input type="text" value={chCultos} onChange={(e) => setChCultos(e.target.value)} className="form-input" placeholder="Ex: Sábado: 09h e 11h | Quarta: 20h" required />
            </div>
            <div className="form-group">
              <label className="form-label">Avatar URL (Foto do canal)</label>
              <input type="text" value={chAvatar} onChange={(e) => setChAvatar(e.target.value)} className="form-input" />
            </div>
            <div className="form-group">
              <label className="form-label">Banner URL (Imagem de perfil)</label>
              <input type="text" value={chBanner} onChange={(e) => setChBanner(e.target.value)} className="form-input" />
            </div>
          </>
        );

      case 'member':
        return (
          <>
            <div className="form-group">
              <label className="form-label">Nome Completo</label>
              <input type="text" value={mbNome} onChange={(e) => setMbNome(e.target.value)} className="form-input" required />
            </div>
            <div className="form-group">
              <label className="form-label">E-mail</label>
              <input type="email" value={mbEmail} onChange={(e) => setMbEmail(e.target.value)} className="form-input" required />
            </div>
            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label">Cargo Eclesiástico</label>
                <input type="text" value={mbCargo} onChange={(e) => setMbCargo(e.target.value)} className="form-input" placeholder="Ex: Membro, Ancião, Diácono" required />
              </div>
              <div className="form-group">
                <label className="form-label">Igreja Local</label>
                <select value={mbChurchId} onChange={(e) => setMbChurchId(e.target.value)} className="form-select">
                  <option value="">Sem Igreja Vinculada</option>
                  {churches.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select value={mbStatus} onChange={(e) => setMbStatus(e.target.value)} className="form-select">
                <option value="Ativo">Ativo</option>
                <option value="Inativo">Inativo</option>
              </select>
            </div>
            <div className="form-group" style={{ flexDirection: 'row', alignItems: 'center', gap: '8px', marginTop: '12px' }}>
              <input 
                type="checkbox" 
                id="autorizadoPublicar"
                checked={mbAutorizadoPublicar} 
                onChange={(e) => setMbAutorizadoPublicar(e.target.checked)} 
                className="form-checkbox"
                style={{ width: '18px', height: '18px', cursor: 'pointer' }}
              />
              <label htmlFor="autorizadoPublicar" className="form-label" style={{ cursor: 'pointer', marginBottom: 0 }}>
                Autorizar este membro a publicar notícias no feed
              </label>
            </div>
          </>
        );

      case 'leader':
        return (
          <>
            <div className="form-group">
              <label className="form-label">Membro</label>
              <select value={ldMemberId} onChange={(e) => setLdMemberId(e.target.value)} className="form-select" disabled={!!currentEditItem} required>
                {!currentEditItem && <option value="">Selecione o Membro...</option>}
                {members.map(m => <option key={m.id} value={m.id}>{m.nome} ({m.Church?.sigla || 'Sem Igreja'})</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Igreja de Atuação</label>
              <select value={ldChurchId} onChange={(e) => setLdChurchId(e.target.value)} className="form-select" required>
                {!currentEditItem && <option value="">Selecione a Igreja...</option>}
                {churches.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Cargo na Comunicação</label>
              <input type="text" value={ldCargo} onChange={(e) => setLdCargo(e.target.value)} className="form-input" placeholder="Ex: Diretor de Mídia, Social Media" required />
            </div>
            <div className="form-group">
              <label className="form-label">Telefone / Contato</label>
              <input type="text" value={ldTelefone} onChange={(e) => setLdTelefone(e.target.value)} className="form-input" placeholder="Ex: (11) 99999-9999" />
            </div>
          </>
        );

      default:
        return null;
    }
  };

  const handleFormSubmit = (e) => {
    const type = currentEditItem ? currentEditItem.type : getSingularType(activeSubTab);
    if (type === 'region') handleSaveRegion(e);
    else if (type === 'church') handleSaveChurch(e);
    else if (type === 'member') handleSaveMember(e);
    else if (type === 'leader') handleSaveLeader(e);
  };

  return (
    <div className="dashboard-container">
      {/* FEEDBACK TOASTS */}
      <AnimatePresence>
        {successMessage && (
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="dashboard-toast success glass">
            <Check size={18} /> <span>{successMessage}</span>
          </motion.div>
        )}
        {errorMessage && (
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="dashboard-toast error glass">
            <AlertCircle size={18} /> <span>{errorMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* TITULO */}
      <div className="dashboard-header glass">
        <div>
          <h2 className="title-font dashboard-title">Painel Administrativo</h2>
          <p className="dashboard-subtitle">Gestão unificada de membros, regiões, igrejas e líderes de comunicação.</p>
        </div>
      </div>

      {/* SUB-NAVEGAÇÃO */}
      <div className="dashboard-tabs">
        <button onClick={() => setActiveSubTab('metrics')} className={`subtab-btn ${activeSubTab === 'metrics' ? 'active' : ''}`}>Métricas</button>
        <button onClick={() => setActiveSubTab('regions')} className={`subtab-btn ${activeSubTab === 'regions' ? 'active' : ''}`}>Regiões</button>
        <button onClick={() => setActiveSubTab('churches')} className={`subtab-btn ${activeSubTab === 'churches' ? 'active' : ''}`}>Igrejas</button>
        <button onClick={() => setActiveSubTab('members')} className={`subtab-btn ${activeSubTab === 'members' ? 'active' : ''}`}>Membros</button>
        <button onClick={() => setActiveSubTab('leaders')} className={`subtab-btn ${activeSubTab === 'leaders' ? 'active' : ''}`}>Líderes Comunicação</button>
      </div>

      {/* CONTEÚDO PRINCIPAL */}
      {loading ? (
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Carregando dados da administração...</p>
        </div>
      ) : (
        <div className="dashboard-content">
          {/* TAB 1: METRICAS */}
          {activeSubTab === 'metrics' && (
            <div className="metrics-tab-content">
              <div className="metrics-grid">
                <div className="metric-card glass">
                  <Users size={32} className="metric-icon blue" />
                  <div className="metric-info">
                    <span className="metric-value">{metrics.members}</span>
                    <span className="metric-label">Membros Cadastrados</span>
                  </div>
                </div>
                <div className="metric-card glass">
                  <Map size={32} className="metric-icon orange" />
                  <div className="metric-info">
                    <span className="metric-value">{metrics.regions}</span>
                    <span className="metric-label">Regiões / Distritos</span>
                  </div>
                </div>
                <div className="metric-card glass">
                  <Church size={32} className="metric-icon blue" />
                  <div className="metric-info">
                    <span className="metric-value">{metrics.churches}</span>
                    <span className="metric-label">Igrejas Vinculadas</span>
                  </div>
                </div>
                <div className="metric-card glass">
                  <UserCheck size={32} className="metric-icon orange" />
                  <div className="metric-info">
                    <span className="metric-value">{metrics.leaders}</span>
                    <span className="metric-label">Líderes de Comunicação</span>
                  </div>
                </div>
              </div>
              
              <div className="dashboard-welcome glass">
                <h3 className="title-font">Bem-vindo, Gestor!</h3>
                <p>Use o menu superior para gerenciar os dados operacionais das igrejas da sua associação. Cadastre distritos, adicione novas igrejas oficiais, organize o registro de membros locais e designe líderes de comunicação responsáveis pela postagem de notícias.</p>
              </div>
            </div>
          )}

          {/* TAB 2: REGIOES */}
          {activeSubTab === 'regions' && (
            <div className="table-wrapper glass">
              <div className="table-header-row">
                <h3>Lista de Distritos / Regiões</h3>
                <button onClick={openCreateModal} className="btn-add"><Plus size={16} /> Nova Região</button>
              </div>
              {regions.length === 0 ? <p className="no-data">Nenhuma região cadastrada.</p> : (
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Distrito</th>
                      <th>Associação / Região Geográfica</th>
                      <th>Igrejas Vinculadas</th>
                      <th className="actions-col">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {regions.map(r => (
                      <tr key={r.id}>
                        <td>{r.id}</td>
                        <td className="bold">{r.nome}</td>
                        <td>{r.regiaoGeografica}</td>
                        <td>{r.Churches?.length || 0} igrejas</td>
                        <td className="actions-cell">
                          <button onClick={() => openEditModal(r, 'region')} className="btn-action-edit" title="Editar"><Edit2 size={14} /></button>
                          <button onClick={() => handleDeleteRegion(r.id)} className="btn-action-delete" title="Excluir"><Trash2 size={14} /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {/* TAB 3: IGREJAS */}
          {activeSubTab === 'churches' && (
            <div className="table-wrapper glass">
              <div className="table-header-row">
                <h3>Lista de Igrejas Cadastradas</h3>
                <button onClick={openCreateModal} className="btn-add"><Plus size={16} /> Nova Igreja</button>
              </div>
              {churches.length === 0 ? <p className="no-data">Nenhuma igreja cadastrada.</p> : (
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Igreja</th>
                      <th>Sigla</th>
                      <th>Cidade/UF</th>
                      <th>Distrito</th>
                      <th className="actions-col">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {churches.map(c => (
                      <tr key={c.id}>
                        <td>{c.id}</td>
                        <td className="bold">{c.nome}</td>
                        <td>{c.sigla}</td>
                        <td>{c.cidade} - {c.uf}</td>
                        <td>{c.Region?.nome || <span className="unlinked">Nenhum</span>}</td>
                        <td className="actions-cell">
                          <button onClick={() => openEditModal(c, 'church')} className="btn-action-edit" title="Editar"><Edit2 size={14} /></button>
                          <button onClick={() => handleDeleteChurch(c.id)} className="btn-action-delete" title="Excluir"><Trash2 size={14} /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {/* TAB 4: MEMBROS */}
          {activeSubTab === 'members' && (
            <div className="table-wrapper glass">
              <div className="table-header-row">
                <h3>Registro de Membros</h3>
                <button onClick={openCreateModal} className="btn-add"><Plus size={16} /> Novo Membro</button>
              </div>
              {members.length === 0 ? <p className="no-data">Nenhum membro cadastrado.</p> : (
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Membro</th>
                      <th>E-mail</th>
                      <th>Igreja Vinculada</th>
                      <th>Cargo Eclesiástico</th>
                      <th>Publicador</th>
                      <th>Status</th>
                      <th className="actions-col">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {members.map(m => (
                      <tr key={m.id}>
                        <td>{m.id}</td>
                        <td className="bold">{m.nome}</td>
                        <td>{m.email}</td>
                        <td>{m.Church?.sigla || <span className="unlinked">Nenhuma</span>}</td>
                        <td>{m.cargo}</td>
                        <td>
                          {m.autorizadoPublicar ? (
                            <span className="status-badge ativo">Sim</span>
                          ) : (
                            <span className="status-badge inativo">Não</span>
                          )}
                        </td>
                        <td>
                          <span className={`status-badge ${m.status.toLowerCase()}`}>
                            {m.status}
                          </span>
                        </td>
                        <td className="actions-cell">
                          <button onClick={() => openEditModal(m, 'member')} className="btn-action-edit" title="Editar"><Edit2 size={14} /></button>
                          <button onClick={() => handleDeleteMember(m.id)} className="btn-action-delete" title="Excluir"><Trash2 size={14} /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {/* TAB 5: LIDERES */}
          {activeSubTab === 'leaders' && (
            <div className="table-wrapper glass">
              <div className="table-header-row">
                <h3>Líderes de Comunicação por Igreja</h3>
                <button onClick={openCreateModal} className="btn-add"><Plus size={16} /> Designar Líder</button>
              </div>
              {leaders.length === 0 ? <p className="no-data">Nenhum líder de comunicação designado.</p> : (
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Líder</th>
                      <th>E-mail</th>
                      <th>Contato</th>
                      <th>Igreja Vinculada</th>
                      <th>Cargo Comunicação</th>
                      <th className="actions-col">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leaders.map(l => (
                      <tr key={l.id}>
                        <td>{l.id}</td>
                        <td className="bold">{l.Member?.nome}</td>
                        <td>{l.Member?.email}</td>
                        <td>
                          {l.telefone ? (
                            <span className="phone-item"><Phone size={12} /> {l.telefone}</span>
                          ) : 'Não informado'}
                        </td>
                        <td>{l.Church?.nome}</td>
                        <td><span className="leader-role-badge">{l.cargoComunicacao}</span></td>
                        <td className="actions-cell">
                          <button onClick={() => openEditModal(l, 'leader')} className="btn-action-edit" title="Editar"><Edit2 size={14} /></button>
                          <button onClick={() => handleDeleteLeader(l.id)} className="btn-action-delete" title="Excluir"><Trash2 size={14} /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </div>
      )}

      {/* FORM MODAL COMPARTILHADO */}
      <AnimatePresence>
        {showModal && (
          <div className="modal-backdrop">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="modal-content-card glass">
              <div className="modal-header">
                <h3 className="title-font">
                  {currentEditItem ? 'Editar Cadastro' : 'Novo Cadastro'}
                </h3>
                <button onClick={() => setShowModal(false)} className="modal-close"><X size={20} /></button>
              </div>
              
              <form onSubmit={handleFormSubmit} className="modal-form">
                {renderFormContent(currentEditItem ? currentEditItem.type : getSingularType(activeSubTab))}
                
                <div className="modal-actions-row">
                  <button type="button" onClick={() => setShowModal(false)} className="btn-cancel">Cancelar</button>
                  <button type="submit" className="btn-submit">Salvar Alterações</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <style>{`
        .dashboard-container {
          max-width: 900px;
          margin: 0 auto;
        }

        .dashboard-header {
          padding: 24px;
          border-radius: var(--radius-lg);
          border: 1px solid var(--border-color);
          margin-bottom: 24px;
        }

        .dashboard-title {
          font-size: 1.5rem;
          color: var(--primary-color);
        }

        .dashboard-subtitle {
          font-size: 0.88rem;
          color: var(--text-secondary);
          margin-top: 2px;
        }

        /* Toasts */
        .dashboard-toast {
          position: fixed;
          top: 20px;
          left: 50%;
          transform: translateX(-50%);
          padding: 12px 24px;
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          gap: 8px;
          font-weight: 600;
          font-size: 0.9rem;
          box-shadow: var(--shadow-lg);
          z-index: 1100;
        }

        .dashboard-toast.success {
          background-color: var(--bg-card);
          border: 1.5px solid var(--success-color);
          color: var(--success-color);
        }

        .dashboard-toast.error {
          background-color: var(--bg-card);
          border: 1.5px solid var(--like-color);
          color: var(--like-color);
        }

        /* Tabs */
        .dashboard-tabs {
          display: flex;
          gap: 8px;
          margin-bottom: 24px;
          overflow-x: auto;
          scrollbar-width: none;
          padding-bottom: 4px;
        }
        .dashboard-tabs::-webkit-scrollbar {
          display: none;
        }

        .subtab-btn {
          background-color: var(--bg-card);
          border: 1px solid var(--border-color);
          color: var(--text-secondary);
          padding: 10px 16px;
          border-radius: var(--radius-md);
          font-size: 0.88rem;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
          transition: all 0.2s;
        }

        .subtab-btn:hover {
          color: var(--primary-color);
          border-color: var(--primary-color);
        }

        .subtab-btn.active {
          background-color: var(--primary-color);
          color: white;
          border-color: var(--primary-color);
        }

        /* Metrics tab */
        .metrics-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
          margin-bottom: 24px;
        }

        .metric-card {
          border-radius: var(--radius-lg);
          border: 1px solid var(--border-color);
          padding: 20px;
          display: flex;
          align-items: center;
          gap: 16px;
          box-shadow: var(--shadow-sm);
        }

        .metric-icon {
          padding: 8px;
          border-radius: var(--radius-md);
          flex-shrink: 0;
        }

        .metric-icon.blue {
          background-color: var(--primary-light);
          color: var(--primary-color);
        }

        .metric-icon.orange {
          background-color: rgba(217, 119, 6, 0.1);
          color: var(--accent-color);
        }

        .metric-info {
          display: flex;
          flex-direction: column;
        }

        .metric-value {
          font-size: 1.5rem;
          font-weight: 800;
          line-height: 1.2;
        }

        .metric-label {
          font-size: 0.72rem;
          color: var(--text-secondary);
          font-weight: 500;
        }

        .dashboard-welcome {
          padding: 24px;
          border-radius: var(--radius-lg);
          border: 1px solid var(--border-color);
          line-height: 1.6;
        }

        .dashboard-welcome h3 {
          color: var(--primary-color);
          margin-bottom: 10px;
          font-size: 1.2rem;
        }

        .dashboard-welcome p {
          color: var(--text-secondary);
          font-size: 0.92rem;
        }

        /* Tabela Wrapper */
        .table-wrapper {
          border-radius: var(--radius-lg);
          border: 1px solid var(--border-color);
          padding: 24px;
          overflow: hidden;
          box-shadow: var(--shadow-sm);
        }

        .table-header-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
          flex-wrap: wrap;
          gap: 12px;
        }

        .table-header-row h3 {
          font-size: 1.15rem;
          color: var(--primary-color);
          font-family: var(--font-title);
        }

        .btn-add {
          background-color: var(--primary-color);
          color: white;
          border: none;
          padding: 8px 16px;
          border-radius: var(--radius-md);
          font-size: 0.85rem;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 6px;
          transition: background-color 0.2s;
        }

        .btn-add:hover {
          background-color: var(--primary-hover);
        }

        .no-data {
          text-align: center;
          padding: 40px 0;
          color: var(--text-secondary);
          font-size: 0.9rem;
        }

        /* Admin Table */
        .admin-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
          font-size: 0.88rem;
        }

        .admin-table th {
          border-bottom: 2px solid var(--border-color);
          padding: 12px 16px;
          font-weight: 700;
          color: var(--text-secondary);
          font-size: 0.8rem;
          text-transform: uppercase;
        }

        .admin-table td {
          border-bottom: 1px solid var(--border-color);
          padding: 14px 16px;
          color: var(--text-primary);
          vertical-align: middle;
        }

        .admin-table tr:hover td {
          background-color: var(--bg-primary);
        }

        .admin-table td.bold {
          font-weight: 600;
        }

        .unlinked {
          color: var(--text-secondary);
          font-style: italic;
        }

        .status-badge {
          font-size: 0.72rem;
          font-weight: 700;
          padding: 4px 8px;
          border-radius: var(--radius-sm);
        }
        .status-badge.ativo {
          background-color: rgba(16, 185, 129, 0.1);
          color: var(--success-color);
        }
        .status-badge.inativo {
          background-color: rgba(239, 68, 68, 0.1);
          color: var(--like-color);
        }

        .leader-role-badge {
          background-color: var(--primary-light);
          color: var(--primary-color);
          font-size: 0.72rem;
          font-weight: 700;
          padding: 4px 8px;
          border-radius: var(--radius-sm);
        }

        .phone-item {
          display: flex;
          align-items: center;
          gap: 4px;
        }

        /* Ações col */
        .actions-col {
          width: 100px;
          text-align: center;
        }

        .actions-cell {
          display: flex;
          gap: 8px;
          justify-content: center;
        }

        .btn-action-edit, .btn-action-delete {
          background: none;
          border: 1px solid var(--border-color);
          cursor: pointer;
          width: 30px;
          height: 30px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: var(--radius-sm);
          transition: all 0.2s;
        }

        .btn-action-edit {
          color: var(--primary-color);
        }
        .btn-action-edit:hover {
          background-color: var(--primary-light);
          border-color: var(--primary-color);
        }

        .btn-action-delete {
          color: var(--like-color);
        }
        .btn-action-delete:hover {
          background-color: rgba(239, 68, 68, 0.1);
          border-color: var(--like-color);
        }

        /* MODAL BACKDROP */
        .modal-backdrop {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: var(--overlay-bg);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1200;
          padding: 16px;
        }

        .modal-content-card {
          width: 100%;
          max-width: 550px;
          border-radius: var(--radius-lg);
          border: 1px solid var(--border-color);
          padding: 24px;
          box-shadow: var(--shadow-lg);
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid var(--border-color);
          padding-bottom: 16px;
          margin-bottom: 20px;
        }

        .modal-header h3 {
          font-size: 1.25rem;
          color: var(--primary-color);
        }

        .modal-close {
          background: none;
          border: none;
          color: var(--text-secondary);
          cursor: pointer;
          padding: 4px;
          border-radius: var(--radius-full);
          transition: all 0.2s;
        }
        .modal-close:hover {
          background-color: var(--bg-primary);
          color: var(--text-primary);
        }

        .modal-form {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .form-grid-2 {
          display: grid;
          grid-template-columns: 1fr 1fr;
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
          color: var(--text-primary);
        }

        .form-input, .form-select, .form-textarea {
          background-color: var(--bg-primary);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          padding: 10px;
          color: var(--text-primary);
          font-size: 0.9rem;
          outline: none;
          transition: border-color 0.2s;
        }

        .form-input:focus, .form-select:focus, .form-textarea:focus {
          border-color: var(--primary-color);
        }

        .modal-actions-row {
          display: flex;
          justify-content: flex-end;
          gap: 12px;
          border-top: 1px solid var(--border-color);
          padding-top: 20px;
          margin-top: 8px;
        }

        .btn-cancel {
          background: none;
          border: 1px solid var(--border-color);
          color: var(--text-primary);
          padding: 10px 16px;
          border-radius: var(--radius-md);
          font-size: 0.9rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }
        .btn-cancel:hover {
          background-color: var(--bg-primary);
        }

        .btn-submit {
          background-color: var(--primary-color);
          color: white;
          border: none;
          padding: 10px 16px;
          border-radius: var(--radius-md);
          font-size: 0.9rem;
          font-weight: 600;
          cursor: pointer;
          transition: background-color 0.2s;
        }
        .btn-submit:hover {
          background-color: var(--primary-hover);
        }

        /* Responsividade */
        @media (max-width: 900px) {
          .metrics-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 576px) {
          .metrics-grid {
            grid-template-columns: 1fr;
          }
          .form-grid-2 {
            grid-template-columns: 1fr;
          }
          .table-header-row {
            flex-direction: column;
            align-items: flex-start;
          }
          .btn-add {
            width: 100%;
            justify-content: center;
          }
          .admin-table th:nth-child(1),
          .admin-table td:nth-child(1),
          .admin-table th:nth-child(3),
          .admin-table td:nth-child(3) {
            display: none; /* Esconde ID e Associação em mobile */
          }
        }
      `}</style>
    </div>
  );
}

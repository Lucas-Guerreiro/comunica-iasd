import express from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import db from './models/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Criar pasta de uploads se não existir
const isProductionVolume = fs.existsSync('/var/data');
const uploadDir = isProductionVolume
  ? '/var/data/uploads'
  : path.join(__dirname, '../../uploads');

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Servir a pasta de uploads estaticamente
app.use('/uploads', express.static(uploadDir));

// Configuração do Multer para salvamento local de imagens
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

// Sincronizar banco de dados e inserir dados de semente (seed data)
async function initializeDatabase() {
  try {
    // Sincronizar com force: false para preservar dados do SQLite, mas criar tabelas novas
    await db.sequelize.sync({ force: false });
    console.log('Banco de dados SQLite sincronizado.');

    // Se as regiões estiverem vazias, criamos os dados de semente (Seed Data)
    const regionCount = await db.Region.count();
    if (regionCount === 0) {
      console.log('Inserindo sementes das novas tabelas da Fase 2...');

      // 1. Criar Regiões/Distritos
      const regSP = await db.Region.create({ nome: 'Distrito Paulistano', regiaoGeografica: 'Associação Paulistana' });
      const regDF = await db.Region.create({ nome: 'Distrito Brasília Sul', regiaoGeografica: 'Associação Planalto Central' });
      const regPR = await db.Region.create({ nome: 'Distrito Curitiba Central', regiaoGeografica: 'Associação Paranaense' });
      const regMG = await db.Region.create({ nome: 'Distrito Belo Horizonte Centro', regiaoGeografica: 'Associação Mineira Central' });

      // 2. Verificar se já existem igrejas e vinculá-las às regiões criadas
      // Caso o banco já tenha igrejas criadas pela Fase 1, vinculamos. Senão criamos as igrejas do zero.
      let spCentral = await db.Church.findOne({ where: { sigla: 'Central SP' } });
      let unaspSp = await db.Church.findOne({ where: { sigla: 'UNASP-SP' } });
      let dfCentral = await db.Church.findOne({ where: { sigla: 'Central Brasília' } });
      let prCentral = await db.Church.findOne({ where: { sigla: 'Central Curitiba' } });
      let mgCentral = await db.Church.findOne({ where: { sigla: 'Central BH' } });

      if (!spCentral) {
        spCentral = await db.Church.create({
          nome: 'IASD Central de São Paulo',
          sigla: 'Central SP',
          cidade: 'São Paulo',
          uf: 'SP',
          endereco: 'R. Taguá, 74 - Liberdade, São Paulo - SP',
          cultos: 'Quarta: 20:00h | Sábado: 09:00h e 11:30h',
          avatarUrl: 'https://images.unsplash.com/photo-1548625361-155de8c7375a?w=150&h=150&fit=crop',
          bannerUrl: 'https://images.unsplash.com/photo-1438032005730-c779502df39b?w=800&h=400&fit=crop',
          RegionId: regSP.id
        });
      } else {
        spCentral.RegionId = regSP.id;
        await spCentral.save();
      }

      if (!unaspSp) {
        unaspSp = await db.Church.create({
          nome: 'IASD UNASP-SP',
          sigla: 'UNASP-SP',
          cidade: 'São Paulo',
          uf: 'SP',
          endereco: 'Estrada de Itapecerica, 5859 - Jardim IPÊ, São Paulo - SP',
          cultos: 'Sexta: 20:00h | Sábado: 09:00h e 11:30h | Domingo: 19:30h',
          avatarUrl: 'https://images.unsplash.com/photo-1510563800743-aed2364902cb?w=150&h=150&fit=crop',
          bannerUrl: 'https://images.unsplash.com/photo-1445445290350-18a3b86e0b5b?w=800&h=400&fit=crop',
          RegionId: regSP.id
        });
      } else {
        unaspSp.RegionId = regSP.id;
        await unaspSp.save();
      }

      if (!dfCentral) {
        dfCentral = await db.Church.create({
          nome: 'IASD Central de Brasília',
          sigla: 'Central Brasília',
          cidade: 'Brasília',
          uf: 'DF',
          endereco: 'SGAS II Quadra 611 Conjunto D - Asa Sul, Brasília - DF',
          cultos: 'Quarta: 19:30h | Sábado: 09:00h e 11:30h',
          avatarUrl: 'https://images.unsplash.com/photo-1507692049790-de58290a4334?w=150&h=150&fit=crop',
          bannerUrl: 'https://images.unsplash.com/photo-1504052434569-70ad58565b90?w=800&h=400&fit=crop',
          RegionId: regDF.id
        });
      } else {
        dfCentral.RegionId = regDF.id;
        await dfCentral.save();
      }

      if (!prCentral) {
        prCentral = await db.Church.create({
          nome: 'IASD Central de Curitiba',
          sigla: 'Central Curitiba',
          cidade: 'Curitiba',
          uf: 'PR',
          endereco: 'Alameda Júlia da Costa, 725 - Mercês, Curitiba - PR',
          cultos: 'Sexta: 20:00h | Sábado: 08:30h, 10:15h e 11:45h',
          avatarUrl: 'https://images.unsplash.com/photo-1518005020951-eccb494ad742?w=150&h=150&fit=crop',
          bannerUrl: 'https://images.unsplash.com/photo-1478147427282-58a87a120781?w=800&h=400&fit=crop',
          RegionId: regPR.id
        });
      } else {
        prCentral.RegionId = regPR.id;
        await prCentral.save();
      }

      if (!mgCentral) {
        mgCentral = await db.Church.create({
          nome: 'IASD Central de Belo Horizonte',
          sigla: 'Central BH',
          cidade: 'Belo Horizonte',
          uf: 'MG',
          endereco: 'R. Guajajaras, 363 - Centro, Belo Horizonte - MG',
          cultos: 'Quarta: 19:30h | Sábado: 09:00h e 11:00h',
          avatarUrl: 'https://images.unsplash.com/photo-1490730141103-6cac27aaab94?w=150&h=150&fit=crop',
          bannerUrl: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=800&h=400&fit=crop',
          RegionId: regMG.id
        });
      } else {
        mgCentral.RegionId = regMG.id;
        await mgCentral.save();
      }

      // 3. Criar Membros
      const m1 = await db.Member.create({ nome: 'Daniel de Oliveira', email: 'daniel.comunicacao@iasd.org.br', cargo: 'Membro', status: 'Ativo', ChurchId: spCentral.id });
      const m2 = await db.Member.create({ nome: 'Larissa Santos', email: 'larissa.santos@gmail.com', cargo: 'Membro', status: 'Ativo', ChurchId: spCentral.id });
      const m3 = await db.Member.create({ nome: 'Felipe Melo', email: 'felipe.ancionato@unasp.br', cargo: 'Ancião', status: 'Ativo', ChurchId: unaspSp.id });
      const m4 = await db.Member.create({ nome: 'Helena Silva', email: 'helena.silva@centralbsb.org.br', cargo: 'Membro', status: 'Ativo', ChurchId: dfCentral.id });
      const m5 = await db.Member.create({ nome: 'Ricardo Souza', email: 'pr.ricardo@iasd.org.br', cargo: 'Pastor', status: 'Ativo', ChurchId: prCentral.id });
      const m6 = await db.Member.create({ nome: 'Marcos Goulart', email: 'marcos.bh@hotmail.com', cargo: 'Membro', status: 'Ativo', ChurchId: mgCentral.id });
      const m7 = await db.Member.create({ nome: 'Mariana Souza', email: 'mariana.social@iasd.org.br', cargo: 'Colaborador', status: 'Ativo', ChurchId: spCentral.id, autorizadoPublicar: true });

      // 4. Criar Líderes de Comunicação
      await db.Leader.create({ cargoComunicacao: 'Diretor de Comunicação', telefone: '(11) 98765-4321', MemberId: m1.id, ChurchId: spCentral.id });
      await db.Leader.create({ cargoComunicacao: 'Auxiliar de Transmissão', telefone: '(11) 97654-3210', MemberId: m3.id, ChurchId: unaspSp.id });
      await db.Leader.create({ cargoComunicacao: 'Coordenadora de Redes Sociais', telefone: '(61) 99876-1234', MemberId: m4.id, ChurchId: dfCentral.id });
      await db.Leader.create({ cargoComunicacao: 'Assessor de Mídia', telefone: '(31) 99543-0987', MemberId: m6.id, ChurchId: mgCentral.id });

      // 5. Garantir que existam Posts do seed Fase 1
      const postCount = await db.Post.count();
      if (postCount === 0) {
        const post1 = await db.Post.create({
          titulo: 'Impacto Esperança 2026',
          conteudo: 'No último sábado, nossa igreja se mobilizou para distribuir milhares de livros "O Grande Conflito" e folhetos sobre saúde emocional na Avenida Paulista. Foi um dia incrível de testemunho e oração com as pessoas nas ruas! Agradecemos o envolvimento de todos os ministérios.',
          imagemUrl: 'https://images.unsplash.com/photo-1490122417551-6ee9691429d0?w=800&h=600&fit=crop',
          curtidas: 154,
          tags: '#ImpactoEsperança #Missao #Evangelismo',
          ChurchId: spCentral.id
        });

        const post2 = await db.Post.create({
          titulo: 'Inscrições Abertas para o Coral Jovem 2026',
          conteudo: 'Quer louvar a Deus através da música e fazer parte de um ministério incrível? As audições e inscrições para o Coral Jovem do UNASP estão abertas. Ensaios todos os sábados à tarde. Venha fazer parte!',
          imagemUrl: 'https://images.unsplash.com/photo-1511192336575-5a79af67a629?w=800&h=600&fit=crop',
          curtidas: 245,
          tags: '#MusicaIASD #CoralJovem #UNASP #Louvor',
          ChurchId: unaspSp.id
        });

        // Comentários iniciais
        await db.Comment.create({
          autor: 'Daniel Oliveira',
          conteudo: 'Que bênção ver nossa igreja ativa nas ruas! Parabéns a todos.',
          PostId: post1.id
        });
      }

      // 6. Garantir que existam Eventos do seed
      const eventCount = await db.Event.count();
      if (eventCount === 0) {
        await db.Event.create({
          titulo: 'Concerto Coral Jovem UNASP',
          descricao: 'Uma noite especial de louvor e adoração com o Coral Jovem do UNASP. Entrada franca.',
          data: 'Sábado, 19:30h',
          local: 'Auditório Principal do UNASP',
          categoria: 'Culto Especial',
          imagemUrl: 'https://images.unsplash.com/photo-1511192336575-5a79af67a629?w=800&h=600&fit=crop',
          ChurchId: unaspSp.id
        });
        
        await db.Event.create({
          titulo: 'Mutirão de Doação de Alimentos',
          descricao: 'Arrecadação e distribuição de cestas básicas para famílias da comunidade local. Faça sua parte!',
          data: 'Domingo, 08:00h',
          local: 'Quadra Esportiva da Igreja',
          categoria: 'Ação Social',
          imagemUrl: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=800&h=600&fit=crop',
          ChurchId: spCentral.id
        });
      }

      console.log('Seed da Fase 2 realizado com sucesso.');
    }
  } catch (error) {
    console.error('Erro ao inicializar banco de dados:', error);
  }
}

// ----------------- ROTAS REST API -----------------

// Rota de Upload de Imagem Genérico
app.post('/api/upload', upload.single('image'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Nenhum arquivo enviado.' });
    }
    const imageUrl = `http://localhost:${PORT}/uploads/${req.file.filename}`;
    res.json({ imageUrl });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// --- 0. Login & Autenticação Simples ---
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email) {
      return res.status(400).json({ error: 'E-mail é obrigatório.' });
    }

    // 1. Caso especial: Gestor Master
    if (email.toLowerCase() === 'admin@iasd.org.br') {
      if (password === 'admin123') {
        return res.json({
          id: 0,
          nome: 'Administrador Geral',
          email: 'admin@iasd.org.br',
          cargo: 'Gestor',
          ChurchId: null,
          isAuthorizedToPublish: true,
          allowedChurchId: null
        });
      } else {
        return res.status(401).json({ error: 'Senha incorreta para o Gestor Geral.' });
      }
    }

    // 2. Busca o membro cadastrado
    const member = await db.Member.findOne({
      where: { email: email.toLowerCase() },
      include: [db.Church]
    });

    if (!member) {
      return res.status(404).json({ error: 'E-mail de membro não cadastrado.' });
    }

    if (member.status === 'Inativo') {
      return res.status(403).json({ error: 'Este cadastro de membro está inativo.' });
    }

    // Verifica se ele é Líder de Comunicação
    const leader = await db.Leader.findOne({ where: { MemberId: member.id } });
    
    const isLeader = !!leader;
    const isCollab = member.autorizadoPublicar === true;
    const isSpecialCargo = ['Pastor', 'Ancião', 'Líder de Departamento'].includes(member.cargo);
    const isAuthorizedToPublish = isLeader || isCollab || isSpecialCargo;
    const allowedChurchId = isLeader ? leader.ChurchId : member.ChurchId;

    // Retorna os dados do membro comuns para simulação
    res.json({
      id: member.id,
      nome: member.nome,
      email: member.email,
      cargo: member.cargo,
      ChurchId: member.ChurchId,
      Church: member.Church,
      isAuthorizedToPublish,
      allowedChurchId
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
app.get('/api/regions', async (req, res) => {
  try {
    const regions = await db.Region.findAll({
      include: [db.Church]
    });
    res.json(regions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/regions', async (req, res) => {
  try {
    const { nome, regiaoGeografica } = req.body;
    if (!nome || !regiaoGeografica) {
      return res.status(400).json({ error: 'Nome e Região Geográfica (Associação) são obrigatórios.' });
    }
    const newRegion = await db.Region.create({ nome, regiaoGeografica });
    res.status(201).json(newRegion);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/regions/:id', async (req, res) => {
  try {
    const region = await db.Region.findByPk(req.params.id);
    if (!region) return res.status(404).json({ error: 'Região não encontrada.' });

    const { nome, regiaoGeografica } = req.body;
    await region.update({ nome, regiaoGeografica });
    res.json(region);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/regions/:id', async (req, res) => {
  try {
    const region = await db.Region.findByPk(req.params.id);
    if (!region) return res.status(404).json({ error: 'Região não encontrada.' });

    await region.destroy();
    res.json({ message: 'Região deletada com sucesso.' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// --- 2. Igrejas ---
app.get('/api/churches', async (req, res) => {
  try {
    const churches = await db.Church.findAll({
      include: [db.Region]
    });
    res.json(churches);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/churches/:id', async (req, res) => {
  try {
    const church = await db.Church.findByPk(req.params.id, {
      include: [db.Post, db.Event, db.Region, { model: db.Leader, include: [db.Member] }]
    });
    if (!church) return res.status(404).json({ error: 'Igreja não encontrada' });
    res.json(church);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/churches', async (req, res) => {
  try {
    const { nome, sigla, cidade, uf, endereco, cultos, avatarUrl, bannerUrl, RegionId } = req.body;
    if (!nome || !sigla || !cidade || !uf || !endereco || !cultos) {
      return res.status(400).json({ error: 'Campos obrigatórios ausentes.' });
    }
    const newChurch = await db.Church.create({
      nome,
      sigla,
      cidade,
      uf,
      endereco,
      cultos,
      avatarUrl: avatarUrl || 'https://images.unsplash.com/photo-1548625361-155de8c7375a?w=150&h=150&fit=crop',
      bannerUrl: bannerUrl || 'https://images.unsplash.com/photo-1438032005730-c779502df39b?w=800&h=400&fit=crop',
      RegionId: RegionId ? parseInt(RegionId) : null
    });
    const createdChurch = await db.Church.findByPk(newChurch.id, { include: [db.Region] });
    res.status(201).json(createdChurch);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/churches/:id', async (req, res) => {
  try {
    const church = await db.Church.findByPk(req.params.id);
    if (!church) return res.status(404).json({ error: 'Igreja não encontrada.' });

    const { nome, sigla, cidade, uf, endereco, cultos, avatarUrl, bannerUrl, RegionId } = req.body;
    await church.update({
      nome,
      sigla,
      cidade,
      uf,
      endereco,
      cultos,
      avatarUrl,
      bannerUrl,
      RegionId: RegionId ? parseInt(RegionId) : null
    });
    const updatedChurch = await db.Church.findByPk(church.id, { include: [db.Region] });
    res.json(updatedChurch);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/churches/:id', async (req, res) => {
  try {
    const church = await db.Church.findByPk(req.params.id);
    if (!church) return res.status(404).json({ error: 'Igreja não encontrada.' });

    await church.destroy();
    res.json({ message: 'Igreja deletada com sucesso.' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// --- 3. Membros ---
app.get('/api/members', async (req, res) => {
  try {
    const members = await db.Member.findAll({
      include: [db.Church]
    });
    res.json(members);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/members', async (req, res) => {
  try {
    const { nome, email, cargo, status, ChurchId, autorizadoPublicar } = req.body;
    if (!nome || !email) {
      return res.status(400).json({ error: 'Nome e Email são obrigatórios.' });
    }
    const newMember = await db.Member.create({
      nome,
      email,
      cargo: cargo || 'Membro',
      status: status || 'Ativo',
      ChurchId: ChurchId ? parseInt(ChurchId) : null,
      autorizadoPublicar: autorizadoPublicar === true
    });
    const createdMember = await db.Member.findByPk(newMember.id, { include: [db.Church] });
    res.status(201).json(createdMember);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/members/:id', async (req, res) => {
  try {
    const member = await db.Member.findByPk(req.params.id);
    if (!member) return res.status(404).json({ error: 'Membro não encontrado.' });

    const { nome, email, cargo, status, ChurchId, autorizadoPublicar } = req.body;
    await member.update({
      nome,
      email,
      cargo,
      status,
      ChurchId: ChurchId ? parseInt(ChurchId) : null,
      autorizadoPublicar: autorizadoPublicar === true
    });
    const updatedMember = await db.Member.findByPk(member.id, { include: [db.Church] });
    res.json(updatedMember);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/members/:id', async (req, res) => {
  try {
    const member = await db.Member.findByPk(req.params.id);
    if (!member) return res.status(404).json({ error: 'Membro não encontrado.' });

    await member.destroy();
    res.json({ message: 'Membro excluído com sucesso.' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// --- 4. Líderes de Comunicação ---
app.get('/api/leaders', async (req, res) => {
  try {
    const leaders = await db.Leader.findAll({
      include: [
        { model: db.Member },
        { model: db.Church }
      ]
    });
    res.json(leaders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/leaders', async (req, res) => {
  try {
    const { cargoComunicacao, telefone, MemberId, ChurchId } = req.body;
    if (!MemberId || !ChurchId) {
      return res.status(400).json({ error: 'Membro e Igreja são obrigatórios para vinculação.' });
    }

    // Evitar que o mesmo membro ou igreja tenham duplicidade
    const existingLeader = await db.Leader.findOne({ where: { MemberId, ChurchId } });
    if (existingLeader) {
      return res.status(400).json({ error: 'Este líder já está associado a esta igreja.' });
    }

    const newLeader = await db.Leader.create({
      cargoComunicacao: cargoComunicacao || 'Diretor de Comunicação',
      telefone,
      MemberId: parseInt(MemberId),
      ChurchId: parseInt(ChurchId)
    });
    const createdLeader = await db.Leader.findByPk(newLeader.id, {
      include: [{ model: db.Member }, { model: db.Church }]
    });
    res.status(201).json(createdLeader);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/leaders/:id', async (req, res) => {
  try {
    const leader = await db.Leader.findByPk(req.params.id);
    if (!leader) return res.status(404).json({ error: 'Líder não encontrado.' });

    const { cargoComunicacao, telefone, MemberId, ChurchId } = req.body;
    await leader.update({
      cargoComunicacao,
      telefone,
      MemberId: MemberId ? parseInt(MemberId) : leader.MemberId,
      ChurchId: ChurchId ? parseInt(ChurchId) : leader.ChurchId
    });
    const updatedLeader = await db.Leader.findByPk(leader.id, {
      include: [{ model: db.Member }, { model: db.Church }]
    });
    res.json(updatedLeader);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Excluir liderança
app.delete('/api/leaders/:id', async (req, res) => {
  try {
    const leader = await db.Leader.findByPk(req.params.id);
    if (!leader) return res.status(404).json({ error: 'Líder não encontrado.' });

    await leader.destroy();
    res.json({ message: 'Líder de comunicação excluído.' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// --- 5. Posts ---
app.get('/api/posts', async (req, res) => {
  try {
    const posts = await db.Post.findAll({
      include: [
        { model: db.Church },
        { model: db.Comment }
      ],
      order: [['createdAt', 'DESC']]
    });
    res.json(posts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/posts', async (req, res) => {
  try {
    const { titulo, conteudo, imagemUrl, tags, ChurchId } = req.body;
    if (!titulo || !conteudo || !ChurchId) {
      return res.status(400).json({ error: 'Campos obrigatórios ausentes.' });
    }
    const newPost = await db.Post.create({
      titulo,
      conteudo,
      imagemUrl: imagemUrl || 'https://images.unsplash.com/photo-1438032005730-c779502df39b?w=800&h=600&fit=crop',
      tags,
      ChurchId,
      curtidas: 0
    });
    const postWithAssociation = await db.Post.findByPk(newPost.id, {
      include: [db.Church, db.Comment]
    });
    res.status(201).json(postWithAssociation);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/posts/:id/like', async (req, res) => {
  try {
    const post = await db.Post.findByPk(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post não encontrado' });
    post.curtidas += 1;
    await post.save();
    res.json({ id: post.id, curtidas: post.curtidas });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/posts/:id/comments', async (req, res) => {
  try {
    const { autor, conteudo } = req.body;
    if (!conteudo) return res.status(400).json({ error: 'Conteúdo do comentário é obrigatório.' });

    const post = await db.Post.findByPk(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post não encontrado' });

    const comment = await db.Comment.create({
      autor: autor || 'Membro IASD',
      conteudo,
      PostId: post.id
    });
    res.status(201).json(comment);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// --- 6. Pedidos de Oração ---
app.get('/api/prayers', async (req, res) => {
  try {
    const prayers = await db.Prayer.findAll({
      order: [['createdAt', 'DESC']]
    });
    res.json(prayers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/prayers', async (req, res) => {
  try {
    const { autor, pedido } = req.body;
    if (!autor || !pedido) {
      return res.status(400).json({ error: 'Autor e pedido são obrigatórios.' });
    }
    const newPrayer = await db.Prayer.create({
      autor,
      pedido,
      oracoesCount: 0,
      respondido: false
    });
    res.status(201).json(newPrayer);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/prayers/:id/pray', async (req, res) => {
  try {
    const prayer = await db.Prayer.findByPk(req.params.id);
    if (!prayer) return res.status(404).json({ error: 'Pedido de oração não encontrado' });
    prayer.oracoesCount += 1;
    await prayer.save();
    res.json({ id: prayer.id, oracoesCount: prayer.oracoesCount });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/prayers/:id/answer', async (req, res) => {
  try {
    const prayer = await db.Prayer.findByPk(req.params.id);
    if (!prayer) return res.status(404).json({ error: 'Pedido de oração não encontrado' });
    prayer.respondido = !prayer.respondido;
    await prayer.save();
    res.json(prayer);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// --- 7. Eventos ---
app.get('/api/events', async (req, res) => {
  try {
    const events = await db.Event.findAll({
      include: [db.Church],
      order: [['id', 'ASC']]
    });
    res.json(events);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/events', async (req, res) => {
  try {
    const { titulo, descricao, data, local, categoria, ChurchId, imagemUrl } = req.body;
    if (!titulo || !descricao || !data || !local || !categoria || !ChurchId) {
      return res.status(400).json({ error: 'Campos obrigatórios ausentes.' });
    }
    const newEvent = await db.Event.create({
      titulo,
      descricao,
      data,
      local,
      categoria,
      ChurchId: parseInt(ChurchId),
      participantesCount: 0,
      imagemUrl: imagemUrl || null
    });
    const eventWithAssociation = await db.Event.findByPk(newEvent.id, {
      include: [db.Church]
    });
    res.status(201).json(eventWithAssociation);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/events/:id/join', async (req, res) => {
  try {
    const event = await db.Event.findByPk(req.params.id);
    if (!event) return res.status(404).json({ error: 'Evento não encontrado' });
    event.participantesCount += 1;
    await event.save();
    res.json({ id: event.id, participantesCount: event.participantesCount });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Inicialização do servidor
app.listen(PORT, async () => {
  console.log(`Servidor rodando na porta ${PORT}`);
  await initializeDatabase();
});

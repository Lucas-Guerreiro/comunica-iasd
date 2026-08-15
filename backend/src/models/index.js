import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

// Modelo de Região / Distrito
export const Region = sequelize.define('Region', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  nome: {
    type: DataTypes.STRING,
    allowNull: false
  },
  regiaoGeografica: {
    type: DataTypes.STRING,
    allowNull: false // Ex: "Associação Paulistana", "Associação Mineira"
  }
});

// Modelo da Igreja (Church)
export const Church = sequelize.define('Church', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  nome: {
    type: DataTypes.STRING,
    allowNull: false
  },
  sigla: {
    type: DataTypes.STRING,
    allowNull: false
  },
  cidade: {
    type: DataTypes.STRING,
    allowNull: false
  },
  uf: {
    type: DataTypes.STRING,
    allowNull: false
  },
  endereco: {
    type: DataTypes.STRING,
    allowNull: false
  },
  cultos: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  avatarUrl: {
    type: DataTypes.STRING,
    allowNull: true
  },
  bannerUrl: {
    type: DataTypes.STRING,
    allowNull: true
  }
});

// Modelo de Membro (Member)
export const Member = sequelize.define('Member', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  nome: {
    type: DataTypes.STRING,
    allowNull: false
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      isEmail: true
    }
  },
  cargo: {
    type: DataTypes.STRING, // Membro, Ancião, Diácono, Pastor, etc.
    defaultValue: 'Membro'
  },
  status: {
    type: DataTypes.STRING, // Ativo, Inativo
    defaultValue: 'Ativo'
  },
  autorizadoPublicar: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
});

// Modelo de Líder de Comunicação (Leader)
export const Leader = sequelize.define('Leader', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  cargoComunicacao: {
    type: DataTypes.STRING, // Diretor de Comunicação, Auxiliar de Mídia, etc.
    defaultValue: 'Diretor de Comunicação'
  },
  telefone: {
    type: DataTypes.STRING,
    allowNull: true
  }
});

// Modelo de Postagem (Post)
export const Post = sequelize.define('Post', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  titulo: {
    type: DataTypes.STRING,
    allowNull: false
  },
  conteudo: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  imagemUrl: {
    type: DataTypes.STRING,
    allowNull: true
  },
  curtidas: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  tags: {
    type: DataTypes.STRING,
    defaultValue: ''
  }
});

// Modelo de Comentário (Comment)
export const Comment = sequelize.define('Comment', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  autor: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'Membro IASD'
  },
  conteudo: {
    type: DataTypes.TEXT,
    allowNull: false
  }
});

// Modelo de Evento (Event)
export const Event = sequelize.define('Event', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  titulo: {
    type: DataTypes.STRING,
    allowNull: false
  },
  descricao: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  data: {
    type: DataTypes.STRING,
    allowNull: false
  },
  local: {
    type: DataTypes.STRING,
    allowNull: false
  },
  categoria: {
    type: DataTypes.STRING,
    allowNull: false
  },
  participantesCount: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  imagemUrl: {
    type: DataTypes.STRING,
    allowNull: true
  }
});

// Modelo de Pedidos de Oração (Prayer)
export const Prayer = sequelize.define('Prayer', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  autor: {
    type: DataTypes.STRING,
    allowNull: false
  },
  pedido: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  oracoesCount: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  respondido: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
});

// Associações
Region.hasMany(Church, { foreignKey: 'RegionId', onDelete: 'SET NULL' });
Church.belongsTo(Region, { foreignKey: 'RegionId' });

Church.hasMany(Post, { foreignKey: 'ChurchId', onDelete: 'CASCADE' });
Post.belongsTo(Church, { foreignKey: 'ChurchId' });

Post.hasMany(Comment, { foreignKey: 'PostId', onDelete: 'CASCADE' });
Comment.belongsTo(Post, { foreignKey: 'PostId' });

Church.hasMany(Event, { foreignKey: 'ChurchId', onDelete: 'CASCADE' });
Event.belongsTo(Church, { foreignKey: 'ChurchId' });

Church.hasMany(Member, { foreignKey: 'ChurchId', onDelete: 'SET NULL' });
Member.belongsTo(Church, { foreignKey: 'ChurchId' });

Member.hasOne(Leader, { foreignKey: 'MemberId', onDelete: 'CASCADE' });
Leader.belongsTo(Member, { foreignKey: 'MemberId' });

Church.hasMany(Leader, { foreignKey: 'ChurchId', onDelete: 'CASCADE' });
Leader.belongsTo(Church, { foreignKey: 'ChurchId' });

export default {
  sequelize,
  Region,
  Church,
  Member,
  Leader,
  Post,
  Comment,
  Event,
  Prayer
};

import { Sequelize } from 'sequelize';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// No Render ou ambientes de produção com volumes montados, /var/data é persistente
const isProductionVolume = fs.existsSync('/var/data');
const dbPath = isProductionVolume 
  ? '/var/data/database.sqlite' 
  : path.resolve(__dirname, '../../database.sqlite');

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: dbPath,
  logging: false
});

export default sequelize;

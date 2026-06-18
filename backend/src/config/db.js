const { Sequelize } = require('sequelize');
const dotenv = require('dotenv');
dotenv.config();

// Nếu có DATABASE_URL (như trong Docker) thì dùng, nếu không (ở máy thật) thì tự lắp ráp bằng biến lẻ
const connectionString = process.env.DATABASE_URL || 
  `postgres://${process.env.DB_USER}:${process.env.DB_PASS}@localhost:5432/${process.env.DB_NAME}`;

const sequelize = new Sequelize(connectionString, {
  dialect: 'postgres',
  logging: false,
});

module.exports = sequelize;
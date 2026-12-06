require('dotenv').config();
const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');

const pool = mysql.createPool({
  host:     process.env.DB_HOST,
  port:     process.env.DB_PORT     || 3306,
  user:     process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME     || 'GrupoDeEstudos',
  waitForConnections: true,
  connectionLimit: 10,
  allowPublicKeyRetrieval: process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL === 'true',

  // MUDANÇA: colunas DATE passam a voltar como string 'YYYY-MM-DD' em vez de
  // objeto Date. Motivo: um Date é serializado em JSON como instante UTC
  // ("2025-05-14T03:00:00.000Z"), o que pode exibir o dia errado dependendo do
  // fuso do cliente. Com string o valor chega ao front exatamente como está no
  // banco, e comparar prazos/datas na API vira comparação simples de strings.
  // DATETIME (ex.: Forum.data) continua como Date, pois ali o instante importa.
  dateStrings: ['DATE'],
});

module.exports = pool;

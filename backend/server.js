import express from 'express';
import cors from 'cors';
import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const app = express();
app.use(cors());
app.use(express.json());

// Configuração para caminhos de arquivos em ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// CORREÇÃO AQUI: Importação direta do Database usando sqlite3.verbose()
const sqlite3Verbose = sqlite3.verbose();
const dbPath = path.resolve(__dirname, 'database.db');
const db = new sqlite3Verbose.Database(dbPath, (err) => {
  if (err) console.error('Erro ao conectar ao SQLite:', err.message);
  else console.log('💾 Banco de Dados SQLite conectado com sucesso!');
});

// O restando do código (db.serialize, as rotas de login, itens, histórico) continua exatamente igual...node server.js

// Inicialização das tabelas
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      usuario TEXT UNIQUE NOT NULL,
      senha TEXT NOT NULL
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS itens (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      tipo TEXT NOT NULL,
      quantidade INTEGER NOT NULL DEFAULT 1
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS historico_saidas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome_item TEXT NOT NULL,
      quantidade_retirada INTEGER NOT NULL,
      data_saida TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
});

// ==================== ROTAS DE AUTENTICAÇÃO ====================
app.post('/cadastro', (req, res) => {
  const { usuario, senha } = req.body;
  if (!usuario || !senha) return res.status(400).json({ error: 'Preencha todos os campos!' });
  
  const query = `INSERT INTO usuarios (usuario, senha) VALUES (?, ?)`;
  db.run(query, [usuario, senha], function(err) {
    if (err) {
      if (err.message.includes('UNIQUE')) return res.status(400).json({ error: 'Este usuário já existe!' });
      return res.status(500).json({ error: err.message });
    }
    res.status(201).json({ message: 'Usuário cadastrado com sucesso!' });
  });
});

app.post('/login', (req, res) => {
  const { usuario, senha } = req.body;
  const query = `SELECT * FROM usuarios WHERE usuario = ?`;
  db.get(query, [usuario], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(400).json({ error: 'Usuário ou senha incorretos!' });
    res.json({ message: 'Login efetuado!', usuario: row.usuario });
  });
});

// ==================== ROTAS DO CRUD DE ITENS ====================
app.get('/itens', (req, res) => {
  db.all(`SELECT * FROM itens`, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/itens', (req, res) => {
  const { nome, quantidade } = req.body;
  const query = `INSERT INTO itens (nome, tipo, quantidade) VALUES (?, ?, ?)`;
  db.run(query, [nome, 'lista de compras', parseInt(quantidade) || 1], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.status(201).json({ id: this.lastID, nome, tipo, quantidade });
  });
});

app.put('/itens/:id', (req, res) => {
  const { id } = req.params;
  const { quantidade } = req.body;
  db.run(`UPDATE itens SET quantidade = ? WHERE id = ?`, [parseInt(quantidade) || 1, id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Quantidade atualizada com sucesso!" });
  });
});

app.delete('/itens/:id', (req, res) => {
  db.run(`DELETE FROM itens WHERE id = ?`, [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Item removido com sucesso!" });
  });
});

// ==================== ROTAS DE MOVIMENTAÇÃO DE SAÍDA ====================
app.post('/itens/:id/saida', (req, res) => {
  const { id } = req.params;
  const qtdSaida = parseInt(req.body.quantidade_saida);

  if (!qtdSaida || qtdSaida < 1) return res.status(400).json({ error: 'Quantidade de saída inválida' });

  db.get(`SELECT * FROM itens WHERE id = ?`, [id], (err, item) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!item) return res.status(404).json({ error: 'Item não encontrado no inventário' });
    if (item.quantidade < qtdSaida) return res.status(400).json({ error: 'Estoque insuficiente para realizar a saída!' });

    const novaQuantidade = item.quantidade - qtdSaida;

    db.serialize(() => {
      if (novaQuantidade === 0) {
        db.run(`DELETE FROM itens WHERE id = ?`, [id]);
      } else {
        db.run(`UPDATE itens SET quantidade = ? WHERE id = ?`, [novaQuantidade, id]);
      }

      db.run(
        `INSERT INTO historico_saidas (nome_item, quantidade_retirada) VALUES (?, ?)`,
        [item.nome, qtdSaida],
        function(err) {
          if (err) return res.status(500).json({ error: err.message });
          res.json({ message: "Saída registrada!", estoque_restante: novaQuantidade });
        }
      );
    });
  });
});

app.get('/historico', (req, res) => {
  db.all(`SELECT * FROM historico_saidas ORDER BY data_saida DESC`, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.listen(5001, () => {
  console.log('🐒 Backend completo (ES Modules) rodando na porta 5001!');
});
import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import crypto from "crypto";
import multer from "multer";
import path from "path";
import fs from "fs";

// Ensure uploads directory exists
const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer configuration for local storage (Simulating Cloud Storage)
// To use AWS S3, you would replace this with multer-s3 and configure the AWS SDK
// To use Firebase, you would use firebase-admin and upload the buffer directly
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

const db = new Database("sst360.db");

// Initialize database with the requested relational schema
db.exec(`
  CREATE TABLE IF NOT EXISTS Funcionarios (
    id TEXT PRIMARY KEY,
    nome TEXT,
    cpf TEXT,
    funcao TEXT
  );

  CREATE TABLE IF NOT EXISTS EPIs (
    id TEXT PRIMARY KEY,
    nome TEXT,
    ca TEXT,
    validade_ca TEXT
  );

  CREATE TABLE IF NOT EXISTS APR (
    id TEXT PRIMARY KEY,
    local TEXT,
    atividade TEXT,
    riscos TEXT,
    foto_url TEXT,
    data TEXT,
    status TEXT DEFAULT 'Pendente'
  );

  CREATE TABLE IF NOT EXISTS Inspecoes (
    id TEXT PRIMARY KEY,
    equipamento TEXT,
    inspetor TEXT,
    data TEXT
  );

  CREATE TABLE IF NOT EXISTS Itens_Inspecao (
    id TEXT PRIMARY KEY,
    id_inspecao TEXT,
    pergunta TEXT,
    resposta TEXT,
    observacao TEXT,
    FOREIGN KEY(id_inspecao) REFERENCES Inspecoes(id)
  );

  CREATE TABLE IF NOT EXISTS DDS (
    id TEXT PRIMARY KEY,
    tema TEXT,
    data TEXT
  );

  CREATE TABLE IF NOT EXISTS Assinaturas_DDS (
    id TEXT PRIMARY KEY,
    id_dds TEXT,
    id_funcionario TEXT,
    assinatura_base64 TEXT,
    FOREIGN KEY(id_dds) REFERENCES DDS(id),
    FOREIGN KEY(id_funcionario) REFERENCES Funcionarios(id)
  );

  CREATE TABLE IF NOT EXISTS PGR_Desvios (
    id TEXT PRIMARY KEY,
    setor TEXT,
    perigo TEXT,
    probabilidade INTEGER,
    severidade INTEGER,
    nivel_risco INTEGER
  );

  CREATE TABLE IF NOT EXISTS PGR_PlanoAcao (
    id TEXT PRIMARY KEY,
    id_desvio TEXT,
    acao TEXT,
    prazo TEXT,
    status TEXT,
    FOREIGN KEY(id_desvio) REFERENCES PGR_Desvios(id)
  );

  CREATE TABLE IF NOT EXISTS FDS_Produtos (
    id TEXT PRIMARY KEY,
    nome TEXT,
    fabricante TEXT,
    perigos TEXT,
    epi_obrigatorio TEXT,
    primeiros_socorros TEXT,
    foto_rotulo_url TEXT
  );

  -- Seed data for Dashboard
  INSERT OR IGNORE INTO EPIs (id, nome, ca, validade_ca) VALUES 
  ('epi1', 'Capacete', '12345', date('now', '+15 days')),
  ('epi2', 'Luva', '54321', date('now', '+60 days'));

  INSERT OR IGNORE INTO PGR_Desvios (id, setor, perigo, probabilidade, severidade, nivel_risco) VALUES
  ('desv1', 'Manutenção', 'Ruído', 3, 3, 9);

  INSERT OR IGNORE INTO PGR_PlanoAcao (id, id_desvio, acao, prazo, status) VALUES
  ('acao1', 'desv1', 'Comprar protetor auricular', date('now', '-5 days'), 'Atrasada');

  INSERT OR IGNORE INTO APR (id, local, atividade, riscos, foto_url, data, status) VALUES
  ('apr1', 'Telhado', 'Limpeza', 'Queda', '', date('now'), 'Pendente');
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));
  app.use('/uploads', express.static(uploadDir)); // Serve uploaded files statically

  // API routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // 1. POST /api/apr
  app.post("/api/apr", (req, res) => {
    const { id, local, atividade, riscos, foto, data } = req.body;
    const aprId = id || crypto.randomUUID();
    
    try {
      const insertApr = db.prepare(`
        INSERT INTO APR (id, local, atividade, riscos, foto_url, data, status) 
        VALUES (?, ?, ?, ?, ?, ?, 'Pendente')
        ON CONFLICT(id) DO UPDATE SET 
          local=excluded.local, 
          atividade=excluded.atividade,
          riscos=excluded.riscos,
          foto_url=excluded.foto_url,
          data=excluded.data
      `);
      insertApr.run(aprId, local, atividade, riscos, foto, data);
      res.status(201).json({ success: true, aprId });
    } catch (error) {
      console.error(error);
      res.status(500).json({ success: false, error: "Erro ao salvar APR" });
    }
  });

  // 2. POST /api/inspecoes
  app.post("/api/inspecoes", (req, res) => {
    const { id, equipamento, inspetor, data, itens } = req.body;
    const inspecaoId = id || crypto.randomUUID();
    
    try {
      const insertInspecao = db.prepare(`
        INSERT INTO Inspecoes (id, equipamento, inspetor, data) 
        VALUES (?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET 
          equipamento=excluded.equipamento, 
          inspetor=excluded.inspetor,
          data=excluded.data
      `);
      insertInspecao.run(inspecaoId, equipamento || 'Geral', inspetor || 'Técnico', data);

      const insertItem = db.prepare(`
        INSERT INTO Itens_Inspecao (id, id_inspecao, pergunta, resposta, observacao) 
        VALUES (?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
          resposta=excluded.resposta,
          observacao=excluded.observacao
      `);
      
      const transaction = db.transaction((itens) => {
        for (const item of itens) {
          const itemId = item.id || crypto.randomUUID();
          insertItem.run(itemId, inspecaoId, item.pergunta, item.resposta, item.observacao || null);
        }
      });
      transaction(itens);
      
      res.status(201).json({ success: true, inspecaoId });
    } catch (error) {
      console.error(error);
      res.status(500).json({ success: false, error: "Erro ao salvar inspeção" });
    }
  });

  // 3. POST /api/dds/assinar
  app.post("/api/dds/assinar", (req, res) => {
    const { id, nome, assinatura, data } = req.body;
    const ddsId = crypto.randomUUID();
    const funcId = crypto.randomUUID();
    const assId = id || crypto.randomUUID();
    
    try {
      db.prepare("INSERT OR IGNORE INTO DDS (id, tema, data) VALUES (?, ?, ?)").run(ddsId, "DDS Diário", data);
      db.prepare("INSERT OR IGNORE INTO Funcionarios (id, nome, cpf, funcao) VALUES (?, ?, ?, ?)").run(funcId, nome, "000.000.000-00", "Funcionário");

      const insertAssinatura = db.prepare(`
        INSERT INTO Assinaturas_DDS (id, id_dds, id_funcionario, assinatura_base64) 
        VALUES (?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET 
          assinatura_base64=excluded.assinatura_base64
      `);
      insertAssinatura.run(assId, ddsId, funcId, assinatura);
      res.status(201).json({ success: true, assId });
    } catch (error) {
      console.error(error);
      res.status(500).json({ success: false, error: "Erro ao salvar assinatura DDS" });
    }
  });

  // 4. GET /api/dashboard/summary
  app.get("/api/dashboard/summary", (req, res) => {
    try {
      const aprsPendentes = db.prepare("SELECT COUNT(*) as count FROM APR WHERE status = 'Pendente'").get() as { count: number };
      const episVencendo = db.prepare("SELECT COUNT(*) as count FROM EPIs WHERE date(validade_ca) <= date('now', '+30 days')").get() as { count: number };
      const acoesAtrasadas = db.prepare("SELECT COUNT(*) as count FROM PGR_PlanoAcao WHERE status = 'Atrasada' OR date(prazo) < date('now')").get() as { count: number };

      res.json({
        success: true,
        data: {
          aprsPendentes: aprsPendentes.count,
          episVencendo: episVencendo.count,
          acoesAtrasadas: acoesAtrasadas.count
        }
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ success: false, error: "Erro ao buscar resumo do dashboard" });
    }
  });

  // 5. POST /api/fds/novo (with Multer for file upload)
  app.post("/api/fds/novo", upload.single('foto_rotulo'), (req, res) => {
    const { nome, fabricante, perigos, epi_obrigatorio, primeiros_socorros } = req.body;
    const fdsId = crypto.randomUUID();
    
    // In a real cloud setup, you would upload req.file.buffer to S3/Firebase here
    const foto_rotulo_url = req.file ? `/uploads/${req.file.filename}` : null;

    try {
      const insertFds = db.prepare(`
        INSERT INTO FDS_Produtos (id, nome, fabricante, perigos, epi_obrigatorio, primeiros_socorros, foto_rotulo_url) 
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `);
      insertFds.run(fdsId, nome, fabricante, perigos, epi_obrigatorio, primeiros_socorros, foto_rotulo_url);
      res.status(201).json({ success: true, fdsId, foto_rotulo_url });
    } catch (error) {
      console.error(error);
      res.status(500).json({ success: false, error: "Erro ao cadastrar FDS" });
    }
  });

  // 6. GET /api/fds/pesquisa
  app.get("/api/fds/pesquisa", (req, res) => {
    const { nome } = req.query;
    try {
      let produtos;
      if (nome) {
        produtos = db.prepare("SELECT * FROM FDS_Produtos WHERE nome LIKE ?").all(`%${nome}%`);
      } else {
        produtos = db.prepare("SELECT * FROM FDS_Produtos").all();
      }
      res.json({ success: true, data: produtos });
    } catch (error) {
      console.error(error);
      res.status(500).json({ success: false, error: "Erro ao pesquisar FDS" });
    }
  });

  // 7. GET /api/relatorios/geral
  app.get("/api/relatorios/geral", (req, res) => {
    const { dataInicio, dataFim } = req.query;
    
    // Default to last 30 days if not provided
    const start = dataInicio || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const end = dataFim || new Date().toISOString().split('T')[0];

    try {
      // APRs
      const aprs = db.prepare("SELECT COUNT(*) as count FROM APR_Analises WHERE data BETWEEN ? AND ?").get(start, end) as any;
      
      // Inspeções (Checklists)
      const inspecoes = db.prepare("SELECT COUNT(*) as count FROM Inspecoes_Campo WHERE data_inspecao BETWEEN ? AND ?").get(start, end) as any;
      
      // Não Conformidades (Itens de inspeção com status NC)
      const ncCount = db.prepare(`
        SELECT COUNT(*) as count 
        FROM Itens_Inspecao i
        JOIN Inspecoes_Campo c ON i.inspecao_id = c.id
        WHERE i.status = 'NC' AND c.data_inspecao BETWEEN ? AND ?
      `).get(start, end) as any;

      // DDS
      const dds = db.prepare("SELECT COUNT(*) as count FROM DDS_Registros WHERE data_registro BETWEEN ? AND ?").get(start, end) as any;
      
      // Assinaturas DDS
      const assinaturas = db.prepare("SELECT COUNT(*) as count FROM DDS_Registros WHERE data_registro BETWEEN ? AND ?").get(start, end) as any; // Simplified: 1 per record for now in this mock

      // PGR
      const pgr = db.prepare("SELECT COUNT(*) as count FROM PGR_Desvios WHERE created_at BETWEEN ? AND ?").get(start + " 00:00:00", end + " 23:59:59") as any;

      // FDS
      const fds = db.prepare("SELECT COUNT(*) as count FROM FDS_Produtos WHERE created_at BETWEEN ? AND ?").get(start + " 00:00:00", end + " 23:59:59") as any;

      res.json({
        success: true,
        data: {
          periodo: { inicio: start, fim: end },
          resumo: {
            aprs: aprs.count,
            inspecoes: inspecoes.count,
            naoConformidades: ncCount.count,
            dds: dds.count,
            assinaturas: assinaturas.count,
            pgr: pgr.count,
            fds: fds.count
          },
          texto: `${aprs.count} APRs emitidas, ${inspecoes.count} Inspeções realizadas (${ncCount.count} Não Conformidades), ${dds.count} DDS realizados (${assinaturas.count} assinaturas), ${pgr.count} novos riscos no PGR, ${fds.count} nova FDS cadastrada`
        }
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ success: false, error: "Erro ao gerar relatório" });
    }
  });

  // Legacy routes for compatibility
  app.post("/api/checklists", (req, res) => {
    req.url = "/api/inspecoes";
    app._router.handle(req, res);
  });
  
  app.post("/api/dds", (req, res) => {
    req.url = "/api/dds/assinar";
    app._router.handle(req, res);
  });

  app.post("/api/pgr", (req, res) => {
    const { id, setor, perigo, probabilidade, severidade, nivel_risco } = req.body;
    const pgrId = id || crypto.randomUUID();
    try {
      db.prepare(`
        INSERT INTO PGR_Desvios (id, setor, perigo, probabilidade, severidade, nivel_risco) 
        VALUES (?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET 
          setor=excluded.setor, perigo=excluded.perigo, probabilidade=excluded.probabilidade, severidade=excluded.severidade, nivel_risco=excluded.nivel_risco
      `).run(pgrId, setor, perigo, probabilidade, severidade, nivel_risco);
      res.status(201).json({ success: true, pgrId });
    } catch (error) {
      res.status(500).json({ success: false, error: "Erro ao salvar PGR" });
    }
  });

  app.get("/api/fds", (req, res) => {
    req.url = "/api/fds/pesquisa";
    app._router.handle(req, res);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();

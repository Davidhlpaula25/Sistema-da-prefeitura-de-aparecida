# Exemplo de Backend API (Node.js + Express + PostgreSQL)

Este é um exemplo básico de como implementar a API backend para integração com o sistema de processos.

## 📦 Instalação

```bash
# Criar diretório do backend
mkdir api-processos
cd api-processos

# Inicializar projeto
npm init -y

# Instalar dependências
npm install express cors pg dotenv
npm install --save-dev nodemon
```

## 📁 Estrutura

```
api-processos/
├── .env
├── package.json
├── server.js
├── config/
│   └── database.js
├── routes/
│   └── processos.js
└── middleware/
    └── auth.js
```

## 🔧 Configuração

### .env

```env
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=processos_prefeitura
DB_USER=seu_usuario
DB_PASSWORD=sua_senha
API_KEY=sua_chave_secreta_aqui
```

### package.json

```json
{
  "name": "api-processos",
  "version": "1.0.0",
  "description": "API para Sistema de Processos da Prefeitura",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "cors": "^2.8.5",
    "pg": "^8.11.3",
    "dotenv": "^16.3.1"
  },
  "devDependencies": {
    "nodemon": "^3.0.2"
  }
}
```

## 💻 Código

### config/database.js

```javascript
const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

pool.on('connect', () => {
  console.log('✅ Conectado ao PostgreSQL');
});

pool.on('error', (err) => {
  console.error('❌ Erro no PostgreSQL:', err);
});

module.exports = pool;
```

### middleware/auth.js

```javascript
function verificarApiKey(req, res, next) {
  const apiKey = req.headers.authorization?.replace('Bearer ', '');
  const sistemaHeader = req.headers['x-sistema'];

  if (!apiKey || apiKey !== process.env.API_KEY) {
    return res.status(401).json({ 
      error: 'Não autorizado',
      message: 'API Key inválida ou ausente'
    });
  }

  if (sistemaHeader !== 'GERENCIAMENTO-PROCESSOS') {
    return res.status(403).json({ 
      error: 'Acesso negado',
      message: 'Sistema não autorizado'
    });
  }

  next();
}

module.exports = { verificarApiKey };
```

### routes/processos.js

```javascript
const express = require('express');
const router = express.Router();
const db = require('../config/database');

/**
 * GET /api/processos/:numero/status
 * Retorna o status atual do processo
 */
router.get('/:numero/status', async (req, res) => {
  try {
    const { numero } = req.params;

    const query = `
      SELECT 
        codigo,
        descricao,
        situacao,
        data_status,
        responsavel
      FROM processos
      WHERE numero = $1
    `;

    const result = await db.query(query, [numero]);

    if (result.rows.length === 0) {
      return res.status(404).json({ 
        error: 'Processo não encontrado',
        numero 
      });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Erro ao buscar status:', error);
    res.status(500).json({ 
      error: 'Erro interno do servidor',
      message: error.message 
    });
  }
});

/**
 * GET /api/processos/:numero/localizacao
 * Retorna a localização atual e histórico
 */
router.get('/:numero/localizacao', async (req, res) => {
  try {
    const { numero } = req.params;

    // Buscar localização atual
    const localizacaoQuery = `
      SELECT 
        setor_atual,
        usuario_atual,
        data_entrada
      FROM localizacoes
      WHERE numero_processo = $1 AND ativo = TRUE
      LIMIT 1
    `;

    const localizacaoResult = await db.query(localizacaoQuery, [numero]);

    if (localizacaoResult.rows.length === 0) {
      return res.status(404).json({ 
        error: 'Localização não encontrada',
        numero 
      });
    }

    // Buscar histórico de movimentações
    const historicoQuery = `
      SELECT 
        setor_origem,
        setor_destino,
        usuario,
        data_movimentacao,
        observacao
      FROM movimentacoes
      WHERE numero_processo = $1
      ORDER BY data_movimentacao DESC
      LIMIT 50
    `;

    const historicoResult = await db.query(historicoQuery, [numero]);

    res.json({
      setor: localizacaoResult.rows[0].setor_atual,
      usuario_atual: localizacaoResult.rows[0].usuario_atual,
      data_entrada: localizacaoResult.rows[0].data_entrada,
      historico: historicoResult.rows
    });
  } catch (error) {
    console.error('Erro ao buscar localização:', error);
    res.status(500).json({ 
      error: 'Erro interno do servidor',
      message: error.message 
    });
  }
});

/**
 * GET /api/processos/:numero/completo
 * Retorna status + localização em uma única chamada
 */
router.get('/:numero/completo', async (req, res) => {
  try {
    const { numero } = req.params;

    const query = `
      SELECT 
        p.codigo,
        p.descricao as status_descricao,
        p.situacao,
        p.data_status,
        p.responsavel,
        l.setor_atual,
        l.usuario_atual,
        l.data_entrada,
        (
          SELECT json_agg(
            json_build_object(
              'setor_origem', m.setor_origem,
              'setor_destino', m.setor_destino,
              'usuario', m.usuario,
              'data_movimentacao', m.data_movimentacao,
              'observacao', m.observacao
            ) ORDER BY m.data_movimentacao DESC
          )
          FROM movimentacoes m
          WHERE m.numero_processo = p.numero
          LIMIT 50
        ) as historico
      FROM processos p
      LEFT JOIN localizacoes l ON p.numero = l.numero_processo AND l.ativo = TRUE
      WHERE p.numero = $1
    `;

    const result = await db.query(query, [numero]);

    if (result.rows.length === 0) {
      return res.status(404).json({ 
        error: 'Processo não encontrado',
        numero 
      });
    }

    const processo = result.rows[0];

    res.json({
      status: {
        codigo: processo.codigo,
        descricao: processo.status_descricao,
        situacao: processo.situacao,
        data_status: processo.data_status,
        responsavel: processo.responsavel
      },
      localizacao: {
        setor: processo.setor_atual,
        usuario_atual: processo.usuario_atual,
        data_entrada: processo.data_entrada,
        historico: processo.historico || []
      }
    });
  } catch (error) {
    console.error('Erro ao buscar processo completo:', error);
    res.status(500).json({ 
      error: 'Erro interno do servidor',
      message: error.message 
    });
  }
});

module.exports = router;
```

### server.js

```javascript
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const processosRoutes = require('./routes/processos');
const { verificarApiKey } = require('./middleware/auth');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
  origin: [
    'http://localhost:4200',  // Desenvolvimento
    'https://seu-dominio-vercel.vercel.app'  // Produção
  ],
  credentials: true
}));

app.use(express.json());

// Logging de requisições
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Health check (sem autenticação)
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// Rotas protegidas
app.use('/api/processos', verificarApiKey, processosRoutes);

// Rota 404
app.use((req, res) => {
  res.status(404).json({ 
    error: 'Endpoint não encontrado',
    path: req.path 
  });
});

// Tratamento de erros global
app.use((err, req, res, next) => {
  console.error('Erro não tratado:', err);
  res.status(500).json({ 
    error: 'Erro interno do servidor',
    message: err.message 
  });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando na porta ${PORT}`);
  console.log(`📍 http://localhost:${PORT}`);
  console.log(`🏥 Health check: http://localhost:${PORT}/api/health`);
});

// Tratamento de erros não capturados
process.on('unhandledRejection', (err) => {
  console.error('❌ Erro não tratado:', err);
});

process.on('uncaughtException', (err) => {
  console.error('❌ Exceção não capturada:', err);
  process.exit(1);
});
```

## 🚀 Executar

```bash
# Modo desenvolvimento (com auto-reload)
npm run dev

# Modo produção
npm start
```

## 🧪 Testar

### Usando curl

```bash
# Health check
curl http://localhost:3000/api/health

# Status do processo
curl -H "Authorization: Bearer sua_chave_secreta_aqui" \
     -H "X-Sistema: GERENCIAMENTO-PROCESSOS" \
     http://localhost:3000/api/processos/2024-00001/status

# Localização
curl -H "Authorization: Bearer sua_chave_secreta_aqui" \
     -H "X-Sistema: GERENCIAMENTO-PROCESSOS" \
     http://localhost:3000/api/processos/2024-00001/localizacao

# Completo
curl -H "Authorization: Bearer sua_chave_secreta_aqui" \
     -H "X-Sistema: GERENCIAMENTO-PROCESSOS" \
     http://localhost:3000/api/processos/2024-00001/completo
```

### Usando JavaScript/Fetch

```javascript
const API_URL = 'http://localhost:3000/api';
const API_KEY = 'sua_chave_secreta_aqui';

async function buscarProcesso(numero) {
  const response = await fetch(`${API_URL}/processos/${numero}/completo`, {
    headers: {
      'Authorization': `Bearer ${API_KEY}`,
      'X-Sistema': 'GERENCIAMENTO-PROCESSOS',
      'Content-Type': 'application/json'
    }
  });

  if (!response.ok) {
    throw new Error(`Erro: ${response.status}`);
  }

  return await response.json();
}

// Usar
buscarProcesso('2024-00001')
  .then(data => console.log(data))
  .catch(error => console.error(error));
```

## 🔒 Segurança em Produção

### 1. Usar HTTPS
```javascript
const https = require('https');
const fs = require('fs');

const options = {
  key: fs.readFileSync('key.pem'),
  cert: fs.readFileSync('cert.pem')
};

https.createServer(options, app).listen(443);
```

### 2. Rate Limiting
```bash
npm install express-rate-limit
```

```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100 // 100 requisições por janela
});

app.use('/api/', limiter);
```

### 3. Helmet
```bash
npm install helmet
```

```javascript
const helmet = require('helmet');
app.use(helmet());
```

### 4. Variáveis de Ambiente
- Nunca commite o arquivo `.env`
- Use serviços de gerenciamento de secrets (AWS Secrets Manager, etc)
- Rotacione as API keys regularmente

## 📊 Logs e Monitoramento

```javascript
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
});

// Usar nos endpoints
logger.info('Processo consultado', { numero, usuario });
logger.error('Erro na consulta', { numero, error: error.message });
```

## 🐳 Docker (Opcional)

### Dockerfile

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 3000

CMD ["node", "server.js"]
```

### docker-compose.yml

```yaml
version: '3.8'

services:
  api:
    build: .
    ports:
      - "3000:3000"
    environment:
      - DB_HOST=db
      - DB_PORT=5432
      - DB_NAME=processos_prefeitura
      - DB_USER=postgres
      - DB_PASSWORD=postgres
      - API_KEY=sua_chave_aqui
    depends_on:
      - db

  db:
    image: postgres:15-alpine
    environment:
      - POSTGRES_DB=processos_prefeitura
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=postgres
    volumes:
      - pgdata:/var/lib/postgresql/data
    ports:
      - "5432:5432"

volumes:
  pgdata:
```

Executar:
```bash
docker-compose up -d
```

---

**Nota**: Este é um exemplo básico. Para produção, adicione:
- Validação de dados com Joi ou Yup
- Testes automatizados (Jest, Mocha)
- CI/CD pipeline
- Backup automatizado do banco
- Monitoramento (New Relic, Datadog)

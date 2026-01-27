# 🎯 Sistema Kanban - Resumo Visual

## 📋 Arquitetura da Solução

```
┌─────────────────────────────────────────────────────────┐
│                 SISTEMA DE PROCESSOS                     │
│                   Prefeitura de Aparecida                │
└─────────────────────────────────────────────────────────┘
                           │
        ┌──────────────────┴──────────────────┐
        │                                     │
  ┌─────▼─────┐                       ┌──────▼──────┐
  │   LISTA   │◄──────Alternar────────►│   KANBAN    │
  │  (Tabela) │      Visualização      │   (Board)   │
  └───────────┘                        └─────────────┘
```

---

## 🎨 Vista Kanban

### Layout Principal:

```
╔══════════════════════════════════════════════════════════════╗
║  📊 Kanban - Fluxo de Processos                              ║
║  Arraste os cards para movimentar entre as fases             ║
╠══════════════════════════════════════════════════════════════╣
║  Filtros:                                                     ║
║  [ Todos (15) ] [ Oi ] [ Claro ] [ Prodata ] [ HDs ]        ║
╠══════════════════════════════════════════════════════════════╣
║                                                               ║
║  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐        ║
║  │   DTI   │  │PAGAMENTO│  │ EMPENHO │  │ OUTROS  │        ║
║  │ (🔵 3)  │  │ (🟢 5)  │  │ (🟠 4)  │  │ (⚫ 3)  │        ║
║  ├─────────┤  ├─────────┤  ├─────────┤  ├─────────┤        ║
║  │┌───────┐│  │┌───────┐│  │┌───────┐│  │┌───────┐│        ║
║  ││2024/01││  ││2024/03││  ││2024/06││  ││2024/09││        ║
║  ││  Oi   ││  ││ Claro ││  ││Prodata││  ││  HDs  ││        ║
║  │└───────┘│  │└───────┘│  │└───────┘│  │└───────┘│        ║
║  │┌───────┐│  │┌───────┐│  │┌───────┐│  │┌───────┐│        ║
║  ││2024/02││  ││2024/04││  ││2024/07││  ││2024/10││        ║
║  ││ Claro ││  ││  Oi   ││  ││  HDs  ││  ││ Claro ││        ║
║  │└───────┘│  │└───────┘│  │└───────┘│  │└───────┘│        ║
║  │         │  │┌───────┐│  │┌───────┐│  │┌───────┐│        ║
║  │         │  ││2024/05││  ││2024/08││  ││2024/11││        ║
║  │         │  ││Prodata││  ││ Claro ││  ││  Oi   ││        ║
║  │         │  │└───────┘│  │└───────┘│  │└───────┘│        ║
║  └─────────┘  └─────────┘  └─────────┘  └─────────┘        ║
║                                                               ║
╚══════════════════════════════════════════════════════════════╝
```

---

## 🎴 Estrutura de um Card

```
┌──────────────────────────────────────┐
│  ⠿⠿⠿ (drag handle)                   │
├──────────────────────────────────────┤
│  📄 2024/001-OI              ℹ️      │
│                                       │
│  🏢 Oi                                │
│  📋 CTR-OI-2024-001                   │
│  📂 PAGAMENTO                         │
│  🏛️ ADMINISTRAÇÃO                     │
│                                       │
│  📅 15/01/2024              ✏️       │
└──────────────────────────────────────┘
```

**Elementos do Card:**
- **⠿⠿⠿** - Ícone de arrastar (drag handle)
- **📄 Número** - Número do processo
- **ℹ️** - Ver detalhes completos
- **🏢** - Fornecedor
- **📋** - Número do contrato
- **📂** - Tipo de processo
- **🏛️** - Secretaria
- **📅** - Data da última movimentação
- **✏️** - Editar processo

---

## 🔄 Fluxo de Movimentação

### Quando você arrasta um card:

```
PASSO 1: Arrastar Card
┌─────────┐
│   DTI   │
├─────────┤
│┌───────┐│ ◄── Você arrasta este card
││2024/01││
││  Oi   ││
│└───────┘│
│         │
└─────────┘

        ↓ (arrastar)

PASSO 2: Soltar na Nova Coluna
┌─────────┐
│PAGAMENTO│
├─────────┤
│┌───────┐│ ◄── Você solta aqui
││2024/01││
││  Oi   ││
│└───────┘│
└─────────┘

        ↓

PASSO 3: Modal Aparece
╔═══════════════════════════════════╗
║  🔄 Movimentar Processo            ║
╟───────────────────────────────────╢
║  Processo: 2024/001-OI             ║
║  Fornecedor: Oi                    ║
║                                    ║
║  De: [DTI] ──► Para: [PAGAMENTO]  ║
║                                    ║
║  📅 Data: [15/01/2024]             ║
║                                    ║
║  📝 Observações:                   ║
║  ┌─────────────────────────────┐  ║
║  │ Enviado para pagamento      │  ║
║  │ após aprovação da DTI       │  ║
║  └─────────────────────────────┘  ║
║                                    ║
║     [Cancelar] [Confirmar]         ║
╚═══════════════════════════════════╝

        ↓

PASSO 4: Histórico Salvo
{
  data: "15/01/2024",
  fase_origem: "DTI",
  fase_destino: "PAGAMENTO",
  usuario: "admin@prefeitura.gov.br",
  observacao: "Enviado para pagamento..."
}
```

---

## 🎯 Filtros por Fornecedor

### Exemplo: Clicar em "Oi"

**ANTES (Todos):**
```
┌─────┐  ┌─────┐  ┌─────┐  ┌─────┐
│ DTI │  │ PAG │  │ EMP │  │ OUT │
├─────┤  ├─────┤  ├─────┤  ├─────┤
│ Oi  │  │Claro│  │Proda│  │ HDs │
│Claro│  │ Oi  │  │ HDs │  │Claro│
│Proda│  │Proda│  │Claro│  │ Oi  │
└─────┘  └─────┘  └─────┘  └─────┘
```

**DEPOIS (Só Oi):**
```
┌─────┐  ┌─────┐  ┌─────┐  ┌─────┐
│ DTI │  │ PAG │  │ EMP │  │ OUT │
├─────┤  ├─────┤  ├─────┤  ├─────┤
│ Oi  │  │ Oi  │  │     │  │ Oi  │
│     │  │     │  │     │  │     │
└─────┘  └─────┘  └─────┘  └─────┘
```

---

## 📊 Modelo de Dados

### Processo (Interface TypeScript)

```typescript
interface Processo {
  // Campos Existentes
  id: string;
  numero_processo: string;
  numero_contrato: string;
  fornecedor: string;
  tipo_processo: string;
  secretaria: Secretaria;
  status: string;
  data_movimentacao: Date;
  observacoes: string;
  
  // ✨ NOVOS CAMPOS KANBAN
  fase_kanban: 'DTI' | 'PAGAMENTO' | 'EMPENHO' | 'OUTROS';
  historico_movimentacoes: HistoricoMovimentacao[];
}

interface HistoricoMovimentacao {
  data: Date;
  fase_origem?: FaseKanban;
  fase_destino: FaseKanban;
  usuario: string;
  observacao?: string;
}
```

### Exemplo de Processo Completo:

```json
{
  "id": "abc123",
  "numero_processo": "2024/001-OI",
  "numero_contrato": "CTR-OI-2024-001",
  "fornecedor": "Oi",
  "tipo_processo": "PAGAMENTO",
  "secretaria": "ADMINISTRAÇÃO",
  "status": "EM PROCESSAMENTO",
  "data_movimentacao": "2024-01-15T10:30:00",
  "observacoes": "Processo urgente",
  
  "fase_kanban": "PAGAMENTO",
  "historico_movimentacoes": [
    {
      "data": "2024-01-10T08:00:00",
      "fase_destino": "DTI",
      "usuario": "admin@prefeitura.gov.br",
      "observacao": "Processo criado"
    },
    {
      "data": "2024-01-15T10:30:00",
      "fase_origem": "DTI",
      "fase_destino": "PAGAMENTO",
      "usuario": "admin@prefeitura.gov.br",
      "observacao": "Aprovado pela DTI"
    }
  ]
}
```

---

## 🗺️ Navegação do Sistema

```
┌─────────────┐
│   LOGIN     │
└──────┬──────┘
       │
       ▼
┌─────────────────────────────────┐
│    LISTA DE PROCESSOS           │
│                                  │
│  [Visualizar Kanban] ◄──┐       │
│  [Novo Processo]         │       │
│  [Exportar Excel]        │       │
│  [Gerar PDF]             │       │
│                          │       │
│  ┌──────────────────┐    │       │
│  │  Tabela         │    │       │
│  │  de Processos   │    │       │
│  └──────────────────┘    │       │
└──────────────────────────┼───────┘
                           │
       ┌───────────────────┘
       │
       ▼
┌─────────────────────────────────┐
│    KANBAN BOARD                 │
│                                  │
│  [◄ Voltar]                     │
│  [Todos][Oi][Claro][Prodata]   │
│                                  │
│  ┌────┐ ┌────┐ ┌────┐ ┌────┐  │
│  │DTI │ │PAG │ │EMP │ │OUT │  │
│  └────┘ └────┘ └────┘ └────┘  │
└─────────────────────────────────┘
```

---

## 💾 Firebase - Estrutura de Dados

```
Firestore Database
│
├── processos/
│   │
│   ├── abc123/
│   │   ├── numero_processo: "2024/001-OI"
│   │   ├── fornecedor: "Oi"
│   │   ├── fase_kanban: "PAGAMENTO" ◄── NOVO
│   │   └── historico_movimentacoes: [...] ◄── NOVO
│   │
│   ├── def456/
│   │   ├── numero_processo: "2024/002-CLARO"
│   │   ├── fornecedor: "Claro"
│   │   ├── fase_kanban: "DTI" ◄── NOVO
│   │   └── historico_movimentacoes: [...] ◄── NOVO
│   │
│   └── ...
```

---

## 🎨 Cores das Fases

```css
DTI       : #2196F3  (Azul)      🔵
PAGAMENTO : #4CAF50  (Verde)     🟢
EMPENHO   : #FF9800  (Laranja)   🟠
OUTROS    : #9E9E9E  (Cinza)     ⚫
```

---

## 📱 Responsividade

### Desktop (> 1400px):
```
┌────┐ ┌────┐ ┌────┐ ┌────┐
│DTI │ │PAG │ │EMP │ │OUT │
└────┘ └────┘ └────┘ └────┘
```

### Tablet (768px - 1400px):
```
┌────┐ ┌────┐
│DTI │ │PAG │
└────┘ └────┘
┌────┐ ┌────┐
│EMP │ │OUT │
└────┘ └────┘
```

### Mobile (< 768px):
```
┌────┐
│DTI │
└────┘
┌────┐
│PAG │
└────┘
┌────┐
│EMP │
└────┘
┌────┐
│OUT │
└────┘
```

---

## ✅ Pronto para Usar!

Siga o **CHECKLIST_KANBAN.md** para implementar no seu sistema.

**Dúvidas?** Consulte o **GUIA_KANBAN.md** completo!

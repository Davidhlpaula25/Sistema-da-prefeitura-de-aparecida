# 🎯 Sistema Kanban - Guia de Uso

## 📋 O que foi implementado?

Transformei seu sistema em um **Kanban visual e organizado** com as seguintes funcionalidades:

### ✅ Funcionalidades Principais

1. **Vista Kanban com 4 Colunas**
   - 🖥️ DTI
   - 💰 Pagamento
   - 📝 Empenho
   - 📦 Outros

2. **Arraste e Solte (Drag & Drop)**
   - Arraste os processos entre as colunas
   - Ao soltar, abre automaticamente um modal para registrar:
     - Data da movimentação
     - Observações sobre a mudança
   - Histórico completo de todas as movimentações

3. **Filtros por Fornecedor**
   - 🌐 Oi
   - 💻 Aquisição de Software
   - 🏢 Prodata.sa
   - 💾 HDs
   - 📱 Claro
   - ✨ Todos (sem filtro)

4. **Campos Novos no Modelo**
   - `fase_kanban`: fase atual do processo
   - `historico_movimentacoes[]`: array com todas as movimentações

---

## 🚀 Como Usar

### 1. Instalar Dependências do CDK
```bash
npm install @angular/cdk
```

### 2. Acessar o Kanban
1. Faça login no sistema
2. Na tela de listagem de processos, clique no botão **"Visualizar Kanban"**
3. Você será redirecionado para `/processos/kanban`

### 3. Filtrar Processos
- Clique em um dos chips de fornecedor no topo
- Os processos serão filtrados automaticamente
- Clique em "Todos" para ver todos os processos

### 4. Movimentar Processos
1. **Arraste** um card de processo
2. **Solte** na coluna de destino
3. Um modal aparecerá solicitando:
   - Data da movimentação
   - Observações (opcional)
4. Clique em "Confirmar Movimentação"

### 5. Criar Novo Processo
- No formulário de processo, agora há um campo **"Fase Kanban"**
- Selecione a fase inicial (DTI, Pagamento, Empenho ou Outros)
- O processo aparecerá na coluna correspondente

---

## 📁 Arquivos Criados/Modificados

### ✅ Arquivos Criados:
1. **src/app/components/processo-kanban/**
   - `processo-kanban.component.ts` - Lógica do Kanban
   - `processo-kanban.component.html` - Template visual
   - `processo-kanban.component.scss` - Estilos

2. **src/app/components/movimentacao-dialog/**
   - `movimentacao-dialog.component.ts` - Modal de movimentação
   - `movimentacao-dialog.component.html` - Template do modal
   - `movimentacao-dialog.component.scss` - Estilos do modal

### ✅ Arquivos Modificados:
1. **src/app/models/processo.model.ts**
   - Adicionados tipos: `FaseKanban`, `HistoricoMovimentacao`
   - Adicionada constante: `FORNECEDORES_PRINCIPAIS`
   - Campos novos no interface `Processo`

2. **src/app/app.routes.ts**
   - Adicionada rota: `/processos/kanban`

3. **src/app/components/processo-lista/**
   - Adicionado botão "Visualizar Kanban"
   - Método `abrirKanban()`

4. **src/app/components/processo-form/**
   - Adicionado campo "Fase Kanban" no formulário
   - Valor padrão: "OUTROS"

---

## 🎨 Estrutura do Kanban

```
┌─────────────────────────────────────────────────────┐
│  [Todos] [Oi] [Aquisição] [Prodata] [HDs] [Claro]  │
├───────────┬───────────┬───────────┬─────────────────┤
│    DTI    │ PAGAMENTO │  EMPENHO  │     OUTROS      │
│  (Azul)   │  (Verde)  │ (Laranja) │     (Cinza)     │
├───────────┼───────────┼───────────┼─────────────────┤
│           │           │           │                 │
│  [Card]   │  [Card]   │  [Card]   │    [Card]       │
│  [Card]   │  [Card]   │           │    [Card]       │
│           │           │           │                 │
└───────────┴───────────┴───────────┴─────────────────┘
```

### Cada Card Mostra:
- 📄 Número do processo
- 🏢 Fornecedor
- 📋 Número do contrato
- 📂 Tipo de processo
- 🏛️ Secretaria
- 📅 Data da última movimentação
- ✏️ Botão de editar
- ℹ️ Botão de detalhes

---

## 📊 Histórico de Movimentações

Cada vez que um processo é movimentado, o sistema registra:

```typescript
{
  data: Date,              // Data da movimentação
  fase_origem: 'DTI',      // De onde veio
  fase_destino: 'PAGAMENTO', // Para onde foi
  usuario: 'usuario@email.com', // Quem movimentou
  observacao: 'Texto opcional' // Observações
}
```

Este histórico fica salvo no Firebase e pode ser consultado posteriormente.

---

## 🔧 Migração de Dados Existentes

Os processos existentes **não têm** `fase_kanban`. Para resolver:

### Opção 1: Via Formulário
1. Edite cada processo
2. Selecione a fase Kanban
3. Salve

### Opção 2: Script de Migração (recomendado)
Execute no console do Firebase:

```javascript
// Atualizar todos os processos sem fase_kanban
db.collection('processos')
  .where('fase_kanban', '==', null)
  .get()
  .then(snapshot => {
    snapshot.forEach(doc => {
      doc.ref.update({
        fase_kanban: 'OUTROS',
        historico_movimentacoes: []
      });
    });
    console.log('Migração concluída!');
  });
```

---

## 🎯 Benefícios da Nova Organização

✅ **Visual e Intuitivo**: Veja o status de todos os processos de uma vez

✅ **Organizado por Fornecedor**: Filtre rapidamente por Oi, Claro, etc.

✅ **Rastreamento Completo**: Histórico de todas as movimentações

✅ **Fácil de Usar**: Arraste e solte para movimentar

✅ **Auditável**: Registra quem, quando e para onde movimentou

---

## 📱 Responsivo

O Kanban se adapta a diferentes tamanhos de tela:
- **Desktop**: 4 colunas lado a lado
- **Tablet**: 2 colunas
- **Mobile**: 1 coluna (scroll vertical)

---

## 🆘 Troubleshooting

### Problema: Cards não arrastam
**Solução**: Certifique-se de instalar o @angular/cdk:
```bash
npm install @angular/cdk
```

### Problema: Processos não aparecem
**Solução**: Execute a migração de dados (ver seção acima)

### Problema: Modal não abre
**Solução**: Verifique se o MatDatepickerModule está configurado

---

## 🎨 Personalização de Cores

Para alterar as cores das colunas, edite:

**processo-kanban.component.ts** (linhas 73-76):
```typescript
colunas: KanbanColumn[] = [
  { id: 'DTI', title: 'DTI', processos: [], color: '#2196F3' },      // Azul
  { id: 'PAGAMENTO', title: 'Pagamento', processos: [], color: '#4CAF50' }, // Verde
  { id: 'EMPENHO', title: 'Empenho', processos: [], color: '#FF9800' },     // Laranja
  { id: 'OUTROS', title: 'Outros', processos: [], color: '#9E9E9E' }        // Cinza
];
```

---

## 📈 Próximos Passos Sugeridos

1. ✅ **Exportar Kanban para PDF** - Gerar relatório visual
2. ✅ **Estatísticas por Fase** - Gráficos de quantidade
3. ✅ **Alertas de Tempo** - Processos parados há muito tempo
4. ✅ **Busca no Kanban** - Filtro por número de processo
5. ✅ **Configuração de Colunas** - Adicionar/remover fases

---

**Desenvolvido para facilitar o controle de processos da Prefeitura de Aparecida! 🎯**

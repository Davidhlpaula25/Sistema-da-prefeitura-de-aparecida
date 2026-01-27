# ✅ Checklist de Implantação - Sistema Kanban

## 📦 1. Instalação de Dependências

```bash
# Instalar o Angular CDK (necessário para Drag & Drop)
npm install @angular/cdk

# Verificar instalação
npm list @angular/cdk
```

---

## 🗄️ 2. Migração de Dados no Firebase

### Scripts para executar no Console do Firebase:

```javascript
// 1. Adicionar campos necessários em todos os processos existentes
const db = firebase.firestore();

db.collection('processos').get().then(snapshot => {
  const batch = db.batch();
  
  snapshot.forEach(doc => {
    const data = doc.data();
    
    // Se não tem fase_kanban, adiciona
    if (!data.fase_kanban) {
      batch.update(doc.ref, {
        fase_kanban: 'OUTROS',
        historico_movimentacoes: []
      });
    }
  });
  
  batch.commit().then(() => {
    console.log('✅ Migração concluída com sucesso!');
  });
});
```

---

## 🚀 3. Testar Funcionalidades

### ✅ Teste 1: Acesso ao Kanban
- [ ] Login no sistema
- [ ] Clicar em "Visualizar Kanban" na lista de processos
- [ ] Verificar se as 4 colunas aparecem: DTI, Pagamento, Empenho, Outros

### ✅ Teste 2: Filtros
- [ ] Clicar em "Oi" - deve mostrar só processos da Oi
- [ ] Clicar em "Claro" - deve mostrar só processos da Claro
- [ ] Clicar em "Todos" - deve mostrar todos os processos

### ✅ Teste 3: Drag & Drop
- [ ] Arrastar um card da coluna DTI
- [ ] Soltar na coluna Pagamento
- [ ] Modal de movimentação deve abrir
- [ ] Preencher data e observação
- [ ] Confirmar - card deve aparecer na coluna Pagamento

### ✅ Teste 4: Novo Processo
- [ ] Criar novo processo
- [ ] Selecionar fase Kanban (ex: DTI)
- [ ] Salvar
- [ ] Voltar ao Kanban
- [ ] Processo deve aparecer na coluna DTI

### ✅ Teste 5: Edição
- [ ] No Kanban, clicar no ícone de editar de um card
- [ ] Alterar algum dado
- [ ] Salvar
- [ ] Voltar ao Kanban
- [ ] Verificar se alteração foi salva

---

## 🎨 4. Personalização (Opcional)

### Alterar Cores das Colunas
Edite: `src/app/components/processo-kanban/processo-kanban.component.ts`

```typescript
colunas: KanbanColumn[] = [
  { id: 'DTI', title: 'DTI', processos: [], color: '#SUA_COR' },
  { id: 'PAGAMENTO', title: 'Pagamento', processos: [], color: '#SUA_COR' },
  { id: 'EMPENHO', title: 'Empenho', processos: [], color: '#SUA_COR' },
  { id: 'OUTROS', title: 'Outros', processos: [], color: '#SUA_COR' }
];
```

### Adicionar Mais Fornecedores
Edite: `src/app/models/processo.model.ts`

```typescript
export const FORNECEDORES_PRINCIPAIS = [
  'Oi',
  'Aquisição de Software',
  'Prodata.sa',
  'HDs',
  'Claro',
  'SEU_NOVO_FORNECEDOR' // Adicione aqui
] as const;
```

---

## 📊 5. Dados de Teste

### Criar processos de teste para cada fornecedor:

```typescript
// Processo 1 - Oi
{
  numero_processo: "2024/001-OI",
  numero_contrato: "CTR-OI-001",
  fornecedor: "Oi",
  tipo_processo: "PAGAMENTO",
  fase_kanban: "DTI",
  secretaria: "ADMINISTRAÇÃO",
  status: "EM ANÁLISE",
  data_movimentacao: new Date(),
  observacoes: "Teste Oi"
}

// Processo 2 - Claro
{
  numero_processo: "2024/002-CLARO",
  numero_contrato: "CTR-CLARO-001",
  fornecedor: "Claro",
  tipo_processo: "TERMO ADITIVO",
  fase_kanban: "PAGAMENTO",
  secretaria: "FAZENDA",
  status: "AGUARDANDO",
  data_movimentacao: new Date(),
  observacoes: "Teste Claro"
}

// Processo 3 - Prodata
{
  numero_processo: "2024/003-PRODATA",
  numero_contrato: "CTR-PRODATA-001",
  fornecedor: "Prodata.sa",
  tipo_processo: "SOFTWARE",
  fase_kanban: "EMPENHO",
  secretaria: "DTI",
  status: "APROVADO",
  data_movimentacao: new Date(),
  observacoes: "Teste Prodata"
}
```

---

## 🐛 Troubleshooting Comum

### Problema: "Module not found: @angular/cdk"
```bash
npm install @angular/cdk
```

### Problema: Cards não arrastam
- Verifique se o `DragDropModule` está importado
- Limpe o cache: `npm cache clean --force`
- Reinstale: `npm install`

### Problema: Modal não abre
- Verifique se `MatDatepickerModule` e `MatNativeDateModule` estão nos imports
- Verifique se o dialog está configurado no `app.config.ts`

### Problema: Processos não aparecem no Kanban
- Execute a migração de dados
- Verifique se todos os processos têm o campo `fase_kanban`
- Consulte o console do navegador para erros

---

## ✅ Checklist Final

- [ ] CDK instalado
- [ ] Migração de dados executada
- [ ] Todos os testes passaram
- [ ] Sistema funcionando sem erros
- [ ] Usuários treinados

---

## 📚 Documentação

- **Guia Completo**: `GUIA_KANBAN.md`
- **Estrutura**: `ESTRUTURA_PROJETO.md`
- **FAQ**: `FAQ.md`

---

## 🎉 Conclusão

Após completar este checklist, seu sistema Kanban estará 100% funcional!

**Dúvidas?** Consulte o `GUIA_KANBAN.md` para mais detalhes.

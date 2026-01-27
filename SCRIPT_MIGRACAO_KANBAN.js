/**
 * ========================================
 * SCRIPT DE MIGRAÇÃO - SISTEMA KANBAN
 * ========================================
 * 
 * Este script deve ser executado NO CONSOLE DO FIREBASE
 * Para acessar: https://console.firebase.google.com
 * 
 * PASSO A PASSO:
 * 1. Acesse o Console do Firebase
 * 2. Selecione seu projeto
 * 3. Vá em Firestore Database
 * 4. Abra o Console do navegador (F12)
 * 5. Cole TODO este código
 * 6. Pressione Enter
 * 
 * O QUE ELE FAZ:
 * - Adiciona o campo 'fase_kanban' em todos os processos
 * - Distribui os processos existentes nas fases corretas
 * - Cria o array 'historico_movimentacoes' vazio
 * 
 * IMPORTANTE: Execute apenas UMA vez!
 * ========================================
 */

// OPÇÃO 1: Migração Automática Inteligente
// Esta opção tenta descobrir a fase baseada no 'status' do processo
async function migracaoInteligente() {
  const db = firebase.firestore();
  const processosRef = db.collection('processos');
  
  console.log('🔄 Iniciando migração inteligente...');
  
  const snapshot = await processosRef.get();
  console.log(`📊 Total de processos encontrados: ${snapshot.size}`);
  
  const batch = db.batch();
  let contador = 0;
  
  snapshot.forEach(doc => {
    const data = doc.data();
    
    // Se já tem fase_kanban, pula
    if (data.fase_kanban) {
      console.log(`✓ Processo ${data.numero_processo} já tem fase_kanban`);
      return;
    }
    
    // Determina a fase baseada no status
    let fase = 'OUTROS';
    const status = (data.status || '').toUpperCase();
    
    if (status.includes('DTI') || status.includes('TECNOLOGIA') || status.includes('TI')) {
      fase = 'DTI';
    } else if (status.includes('PAGAMENTO') || status.includes('PAGAR') || status.includes('FINANCEIRO')) {
      fase = 'PAGAMENTO';
    } else if (status.includes('EMPENHO') || status.includes('EMPENHADO') || status.includes('ORÇAMENTO')) {
      fase = 'EMPENHO';
    }
    
    // Atualiza o documento
    batch.update(doc.ref, {
      fase_kanban: fase,
      historico_movimentacoes: [{
        data: firebase.firestore.Timestamp.now(),
        fase_destino: fase,
        usuario: 'SISTEMA',
        observacao: 'Migração automática - fase definida com base no status'
      }]
    });
    
    contador++;
    console.log(`➕ Processo ${data.numero_processo} → Fase: ${fase}`);
  });
  
  if (contador > 0) {
    await batch.commit();
    console.log(`✅ Migração concluída! ${contador} processos atualizados.`);
  } else {
    console.log('ℹ️ Nenhum processo precisou ser atualizado.');
  }
}

// OPÇÃO 2: Migração Manual - Você escolhe a fase padrão
// Use esta se quiser colocar TODOS em uma fase específica primeiro
async function migracaoManual(faseInicial = 'DTI') {
  const db = firebase.firestore();
  const processosRef = db.collection('processos');
  
  console.log(`🔄 Iniciando migração manual para fase: ${faseInicial}...`);
  
  const snapshot = await processosRef.get();
  console.log(`📊 Total de processos encontrados: ${snapshot.size}`);
  
  const batch = db.batch();
  let contador = 0;
  
  snapshot.forEach(doc => {
    const data = doc.data();
    
    // Se já tem fase_kanban, pula
    if (data.fase_kanban) {
      console.log(`✓ Processo ${data.numero_processo} já tem fase_kanban`);
      return;
    }
    
    // Atualiza o documento
    batch.update(doc.ref, {
      fase_kanban: faseInicial,
      historico_movimentacoes: [{
        data: firebase.firestore.Timestamp.now(),
        fase_destino: faseInicial,
        usuario: 'SISTEMA',
        observacao: `Migração manual - colocado em ${faseInicial}`
      }]
    });
    
    contador++;
    console.log(`➕ Processo ${data.numero_processo} → Fase: ${faseInicial}`);
  });
  
  if (contador > 0) {
    await batch.commit();
    console.log(`✅ Migração concluída! ${contador} processos colocados em ${faseInicial}.`);
  } else {
    console.log('ℹ️ Nenhum processo precisou ser atualizado.');
  }
}

// OPÇÃO 3: Verificar Status da Migração
async function verificarMigracao() {
  const db = firebase.firestore();
  const processosRef = db.collection('processos');
  
  console.log('🔍 Verificando status da migração...');
  
  const snapshot = await processosRef.get();
  const total = snapshot.size;
  let comFase = 0;
  let semFase = 0;
  
  const fases = {
    DTI: 0,
    PAGAMENTO: 0,
    EMPENHO: 0,
    OUTROS: 0
  };
  
  snapshot.forEach(doc => {
    const data = doc.data();
    
    if (data.fase_kanban) {
      comFase++;
      fases[data.fase_kanban] = (fases[data.fase_kanban] || 0) + 1;
    } else {
      semFase++;
      console.log(`❌ Sem fase_kanban: ${data.numero_processo}`);
    }
  });
  
  console.log('\n📊 RESUMO DA MIGRAÇÃO:');
  console.log(`Total de processos: ${total}`);
  console.log(`Com fase_kanban: ${comFase} ✅`);
  console.log(`Sem fase_kanban: ${semFase} ❌`);
  console.log('\n📈 Distribuição por fase:');
  console.log(`DTI: ${fases.DTI}`);
  console.log(`PAGAMENTO: ${fases.PAGAMENTO}`);
  console.log(`EMPENHO: ${fases.EMPENHO}`);
  console.log(`OUTROS: ${fases.OUTROS}`);
  
  if (semFase === 0) {
    console.log('\n✅ Todos os processos estão migrados!');
  } else {
    console.log(`\n⚠️ ${semFase} processos ainda precisam ser migrados.`);
  }
}

// ========================================
// ESCOLHA E EXECUTE UMA DAS OPÇÕES:
// ========================================

console.log(`
╔════════════════════════════════════════════════╗
║   SCRIPT DE MIGRAÇÃO - SISTEMA KANBAN         ║
╚════════════════════════════════════════════════╝

Opções disponíveis:

1️⃣ migracaoInteligente()
   → Distribui automaticamente baseado no status

2️⃣ migracaoManual('DTI')
   → Coloca todos em DTI (ou outra fase)
   
3️⃣ verificarMigracao()
   → Verifica quantos processos já foram migrados

COMO USAR:
Digite uma das funções acima e pressione Enter
Exemplo: migracaoInteligente()
`);

// ========================================
// RECOMENDAÇÃO:
// ========================================
// Execute primeiro: verificarMigracao()
// Depois execute: migracaoInteligente()
// E finalmente: verificarMigracao() novamente para confirmar
// ========================================

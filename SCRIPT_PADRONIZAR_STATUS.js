/**
 * ========================================
 * SCRIPT DE PADRONIZACAO DE STATUS
 * ========================================
 *
 * Execute no Console do Firebase (Firestore):
 * 1) Abra seu projeto no Firebase Console
 * 2) Entre em Firestore Database
 * 3) Abra o console do navegador (F12)
 * 4) Cole este arquivo inteiro
 * 5) Rode primeiro: visualizarPadronizacaoStatus()
 * 6) Depois rode: executarPadronizacaoStatus()
 *
 * STATUS OFICIAIS:
 * - EM ANDAMENTO
 * - PARADO
 * - PAGAMENTO
 * - EMPENHO
 * - PAGO
 *
 * Este script atualiza apenas casos reconhecidos automaticamente.
 * Casos nao reconhecidos ficam para ajuste manual.
 * ========================================
 */

const STATUS_OFICIAIS = ['EM ANDAMENTO', 'PARADO', 'PAGAMENTO', 'EMPENHO', 'PAGO'];
const BATCH_LIMIT = 450;

function normalizarTexto(valor) {
  return (valor || '')
    .toString()
    .toUpperCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function inferirStatusPadrao(statusAtual) {
  const status = normalizarTexto(statusAtual);

  if (!status) return null;
  if (STATUS_OFICIAIS.includes(status)) return status;

  if (status.includes('ANDAMENTO') || status.includes('TRAMIT')) return 'EM ANDAMENTO';
  if (status.includes('PARADO') || status.includes('AGUARD')) return 'PARADO';
  if (status.includes('PAGAMENTO') || status.includes('PAGAR')) return 'PAGAMENTO';
  if (status.includes('EMPENHO') || status.includes('EMPENHADO') || status.includes('ORCAMENTO')) return 'EMPENHO';
  if (status.includes('PAGO') || status.includes('QUITADO') || status.includes('FINALIZADO')) return 'PAGO';

  return null;
}

async function visualizarPadronizacaoStatus() {
  const db = firebase.firestore();
  const processosRef = db.collection('processos');

  console.log('Iniciando analise de status...');

  const snapshot = await processosRef.get();
  const total = snapshot.size;

  let semMudanca = 0;
  let paraAtualizar = 0;
  let naoReconhecidos = 0;

  const resumoMudancas = {
    'EM ANDAMENTO': 0,
    'PARADO': 0,
    'PAGAMENTO': 0,
    'EMPENHO': 0,
    'PAGO': 0
  };

  const amostraNaoReconhecidos = [];

  snapshot.forEach((doc) => {
    const data = doc.data();
    const statusAtual = data.status || '';
    const statusPadrao = inferirStatusPadrao(statusAtual);

    if (!statusPadrao) {
      naoReconhecidos++;
      if (amostraNaoReconhecidos.length < 30) {
        amostraNaoReconhecidos.push({
          numero_processo: data.numero_processo || '(sem numero)',
          status_atual: statusAtual || '(vazio)'
        });
      }
      return;
    }

    if (normalizarTexto(statusAtual) === statusPadrao) {
      semMudanca++;
      return;
    }

    paraAtualizar++;
    resumoMudancas[statusPadrao]++;
  });

  console.log('');
  console.log('===== RESUMO DA ANALISE =====');
  console.log(`Total de processos: ${total}`);
  console.log(`Sem mudanca: ${semMudanca}`);
  console.log(`Para atualizar automaticamente: ${paraAtualizar}`);
  console.log(`Nao reconhecidos (ajuste manual): ${naoReconhecidos}`);
  console.log('');
  console.log('Atualizacoes previstas por status destino:');
  console.log(`EM ANDAMENTO: ${resumoMudancas['EM ANDAMENTO']}`);
  console.log(`PARADO: ${resumoMudancas['PARADO']}`);
  console.log(`PAGAMENTO: ${resumoMudancas['PAGAMENTO']}`);
  console.log(`EMPENHO: ${resumoMudancas['EMPENHO']}`);
  console.log(`PAGO: ${resumoMudancas['PAGO']}`);

  if (amostraNaoReconhecidos.length > 0) {
    console.log('');
    console.log('Amostra de nao reconhecidos (max 30):');
    console.table(amostraNaoReconhecidos);
  }

  console.log('');
  console.log('Se estiver tudo certo, execute: executarPadronizacaoStatus()');
}

async function executarPadronizacaoStatus() {
  const db = firebase.firestore();
  const processosRef = db.collection('processos');

  console.log('Iniciando padronizacao de status...');

  const snapshot = await processosRef.get();

  let atualizados = 0;
  let ignorados = 0;
  let naoReconhecidos = 0;

  let batch = db.batch();
  let operacoesNoBatch = 0;

  for (const doc of snapshot.docs) {
    const data = doc.data();
    const statusAtual = data.status || '';
    const statusPadrao = inferirStatusPadrao(statusAtual);

    if (!statusPadrao) {
      naoReconhecidos++;
      continue;
    }

    if (normalizarTexto(statusAtual) === statusPadrao) {
      ignorados++;
      continue;
    }

    batch.update(doc.ref, { status: statusPadrao });
    operacoesNoBatch++;
    atualizados++;

    if (operacoesNoBatch >= BATCH_LIMIT) {
      await batch.commit();
      batch = db.batch();
      operacoesNoBatch = 0;
      console.log(`Parcial salva. Atualizados ate agora: ${atualizados}`);
    }
  }

  if (operacoesNoBatch > 0) {
    await batch.commit();
  }

  console.log('');
  console.log('===== PADRONIZACAO CONCLUIDA =====');
  console.log(`Atualizados: ${atualizados}`);
  console.log(`Ja padronizados/ignorados: ${ignorados}`);
  console.log(`Nao reconhecidos (ajuste manual): ${naoReconhecidos}`);
  console.log('');
  console.log('Recomendacao: execute visualizarPadronizacaoStatus() novamente para conferir.');
}

console.log('Script carregado com sucesso.');
console.log('1) visualizarPadronizacaoStatus()');
console.log('2) executarPadronizacaoStatus()');

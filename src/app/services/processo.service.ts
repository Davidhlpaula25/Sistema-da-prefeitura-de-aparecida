import { Injectable } from '@angular/core';
import { 
  Firestore, 
  collection, 
  addDoc, 
  collectionData, 
  doc, 
  updateDoc, 
  deleteDoc,
  query,
  where,
  Query,
  orderBy,
  Timestamp
} from '@angular/fire/firestore';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Processo, ProcessoFiltro } from '../models/processo.model';

@Injectable({
  providedIn: 'root'
})
export class ProcessoService {
  private readonly COLLECTION_NAME = 'processos';

  constructor(private firestore: Firestore) {}

  /**
   * Obtém todos os processos
   */
  getProcessos(): Observable<Processo[]> {
    const processosRef = collection(this.firestore, this.COLLECTION_NAME);
    const q = query(processosRef, orderBy('data_movimentacao', 'desc'));
    
    return collectionData(q, { idField: 'id' }).pipe(
      map((processos: any[]) => 
        processos.map(p => this.convertTimestampToDate(p))
      )
    );
  }

  /**
   * Obtém processos com filtros
   */
  getProcessosComFiltros(filtros: ProcessoFiltro): Observable<Processo[]> {
    const processosRef = collection(this.firestore, this.COLLECTION_NAME);
    let q: Query = processosRef;
    
    // Aplica filtros apenas se tiverem valor
    const constraints: any[] = [];
    
    if (filtros.fornecedor) {
      constraints.push(where('fornecedor', '==', filtros.fornecedor));
    }
    
    if (filtros.tipo_processo) {
      constraints.push(where('tipo_processo', '==', filtros.tipo_processo));
    }
    
    if (filtros.secretaria) {
      constraints.push(where('secretaria', '==', filtros.secretaria));
    }

    // Sempre ordena por data
    constraints.push(orderBy('data_movimentacao', 'desc'));
    
    q = query(processosRef, ...constraints);
    
    return collectionData(q, { idField: 'id' }).pipe(
      map((processos: any[]) => 
        processos.map(p => this.convertTimestampToDate(p))
      )
    );
  }

  /**
   * Cria um novo processo
   */
  async criarProcesso(processo: Processo): Promise<string> {
    const processosRef = collection(this.firestore, this.COLLECTION_NAME);
    const processoData = {
      ...processo,
      data_movimentacao: Timestamp.fromDate(new Date(processo.data_movimentacao)),
      criado_em: Timestamp.now()
    };
    
    const docRef = await addDoc(processosRef, processoData);
    return docRef.id;
  }

  /**
   * Atualiza um processo existente
   */
  async atualizarProcesso(id: string, processo: Partial<Processo>): Promise<void> {
    const processoDoc = doc(this.firestore, this.COLLECTION_NAME, id);
    const processoData: any = { ...processo };
    
    // Converte Date para Timestamp se necessário
    if (processo.data_movimentacao) {
      processoData.data_movimentacao = Timestamp.fromDate(new Date(processo.data_movimentacao));
    }
    
    // Converte historico_movimentacoes se existir
    if (processo.historico_movimentacoes) {
      processoData.historico_movimentacoes = processo.historico_movimentacoes.map(h => ({
        ...h,
        data: Timestamp.fromDate(new Date(h.data))
      }));
    }
    
    await updateDoc(processoDoc, processoData);
  }

  /**
   * Atualiza um processo existente e retorna Observable
   */
  updateProcesso(id: string, processo: Partial<Processo>): Observable<void> {
    return new Observable(observer => {
      this.atualizarProcesso(id, processo)
        .then(() => {
          observer.next();
          observer.complete();
        })
        .catch(error => {
          observer.error(error);
        });
    });
  }

  /**
   * Exclui um processo
   */
  async excluirProcesso(id: string): Promise<void> {
    const processoDoc = doc(this.firestore, this.COLLECTION_NAME, id);
    await deleteDoc(processoDoc);
  }

  /**
   * Converte Timestamp do Firebase para Date
   */
  private convertTimestampToDate(processo: any): Processo {
    return {
      ...processo,
      data_movimentacao: processo.data_movimentacao?.toDate 
        ? processo.data_movimentacao.toDate() 
        : new Date(processo.data_movimentacao),
      criado_em: processo.criado_em?.toDate 
        ? processo.criado_em.toDate() 
        : processo.criado_em
    };
  }
}

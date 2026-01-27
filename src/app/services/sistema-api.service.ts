import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, timer } from 'rxjs';
import { catchError, map, switchMap, retry } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { StatusSistema, LocalizacaoProcesso } from '../models/processo.model';

/**
 * Serviço para integração com a API do sistema original da prefeitura (PostgreSQL)
 * Responsável por buscar informações em tempo real de status e localização dos processos
 */
@Injectable({
  providedIn: 'root'
})
export class SistemaApiService {
  private readonly apiUrl = environment.apiSistemaOriginal.url;
  private readonly apiKey = environment.apiSistemaOriginal.apiKey;

  constructor(private http: HttpClient) {}

  /**
   * Busca o status atual de um processo no sistema original
   * @param numeroProcesso - Número do processo a ser consultado
   * @returns Observable com o status do processo
   */
  getStatusProcesso(numeroProcesso: string): Observable<StatusSistema> {
    const url = `${this.apiUrl}/processos/${numeroProcesso}/status`;
    const headers = this.getHeaders();

    return this.http.get<any>(url, { headers }).pipe(
      map(response => this.mapStatusResponse(response)),
      retry(2), // Tenta 2 vezes em caso de erro
      catchError(this.handleError)
    );
  }

  /**
   * Busca a localização atual de um processo no sistema original
   * @param numeroProcesso - Número do processo a ser consultado
   * @returns Observable com a localização atual e histórico
   */
  getLocalizacaoProcesso(numeroProcesso: string): Observable<LocalizacaoProcesso> {
    const url = `${this.apiUrl}/processos/${numeroProcesso}/localizacao`;
    const headers = this.getHeaders();

    return this.http.get<any>(url, { headers }).pipe(
      map(response => this.mapLocalizacaoResponse(response)),
      retry(2),
      catchError(this.handleError)
    );
  }

  /**
   * Busca informações completas do processo (status + localização)
   * @param numeroProcesso - Número do processo a ser consultado
   * @returns Observable com todas as informações do processo
   */
  getInformacoesCompletas(numeroProcesso: string): Observable<{
    status: StatusSistema;
    localizacao: LocalizacaoProcesso;
  }> {
    const url = `${this.apiUrl}/processos/${numeroProcesso}/completo`;
    const headers = this.getHeaders();

    return this.http.get<any>(url, { headers }).pipe(
      map(response => ({
        status: this.mapStatusResponse(response.status),
        localizacao: this.mapLocalizacaoResponse(response.localizacao)
      })),
      retry(2),
      catchError(this.handleError)
    );
  }

  /**
   * Implementa polling para atualização automática em tempo real
   * @param numeroProcesso - Número do processo
   * @param intervalMs - Intervalo de atualização em milissegundos (padrão: 30 segundos)
   * @returns Observable que emite atualizações periódicas
   */
  getAtualizacoesTempoReal(
    numeroProcesso: string, 
    intervalMs: number = 30000
  ): Observable<{
    status: StatusSistema;
    localizacao: LocalizacaoProcesso;
  }> {
    return timer(0, intervalMs).pipe(
      switchMap(() => this.getInformacoesCompletas(numeroProcesso)),
      catchError(error => {
        console.error('Erro ao buscar atualização:', error);
        return throwError(() => error);
      })
    );
  }

  /**
   * Verifica se a API está disponível
   * @returns Observable<boolean> indicando disponibilidade
   */
  checkApiHealth(): Observable<boolean> {
    const url = `${this.apiUrl}/health`;
    const headers = this.getHeaders();

    return this.http.get(url, { headers }).pipe(
      map(() => true),
      catchError(() => throwError(() => new Error('API indisponível')))
    );
  }

  /**
   * Configura os headers para requisições à API
   */
  private getHeaders(): HttpHeaders {
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${this.apiKey}`,
      'X-Sistema': 'GERENCIAMENTO-PROCESSOS'
    });
  }

  /**
   * Mapeia a resposta da API para o formato StatusSistema
   */
  private mapStatusResponse(data: any): StatusSistema {
    return {
      codigo: data.codigo || data.status_codigo,
      descricao: data.descricao || data.status_descricao,
      situacao: this.normalizarSituacao(data.situacao),
      data_status: new Date(data.data_status || data.data_atualizacao),
      responsavel: data.responsavel || data.usuario_responsavel
    };
  }

  /**
   * Mapeia a resposta da API para o formato LocalizacaoProcesso
   */
  private mapLocalizacaoResponse(data: any): LocalizacaoProcesso {
    return {
      setor: data.setor || data.setor_atual,
      usuario_atual: data.usuario_atual || data.usuario,
      data_entrada: new Date(data.data_entrada || data.data_recebimento),
      historico_movimentacoes: data.historico?.map((mov: any) => ({
        setor_origem: mov.setor_origem || mov.de,
        setor_destino: mov.setor_destino || mov.para,
        usuario: mov.usuario || mov.responsavel,
        data_movimentacao: new Date(mov.data_movimentacao || mov.data),
        observacao: mov.observacao || mov.obs
      })) || []
    };
  }

  /**
   * Normaliza a situação do processo
   */
  private normalizarSituacao(situacao: string): 'EM_ANDAMENTO' | 'ARQUIVADO' | 'FINALIZADO' | 'AGUARDANDO' | 'TRAMITANDO' {
    const situacaoUpper = (situacao || '').toUpperCase();
    
    if (situacaoUpper.includes('ANDAMENTO')) return 'EM_ANDAMENTO';
    if (situacaoUpper.includes('ARQUIVADO')) return 'ARQUIVADO';
    if (situacaoUpper.includes('FINALIZADO') || situacaoUpper.includes('CONCLUIDO')) return 'FINALIZADO';
    if (situacaoUpper.includes('AGUARDANDO') || situacaoUpper.includes('PENDENTE')) return 'AGUARDANDO';
    
    return 'TRAMITANDO';
  }

  /**
   * Trata erros das requisições HTTP
   */
  private handleError(error: HttpErrorResponse) {
    let errorMessage = 'Erro ao conectar com o sistema original';

    if (error.error instanceof ErrorEvent) {
      // Erro do lado do cliente
      errorMessage = `Erro: ${error.error.message}`;
    } else {
      // Erro do lado do servidor
      switch (error.status) {
        case 404:
          errorMessage = 'Processo não encontrado no sistema original';
          break;
        case 401:
          errorMessage = 'Não autorizado. Verifique a chave de API';
          break;
        case 500:
          errorMessage = 'Erro interno do servidor';
          break;
        default:
          errorMessage = `Erro ${error.status}: ${error.message}`;
      }
    }

    console.error('Erro na API do Sistema:', errorMessage, error);
    return throwError(() => new Error(errorMessage));
  }
}

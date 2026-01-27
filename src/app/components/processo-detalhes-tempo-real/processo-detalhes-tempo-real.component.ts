import { Component, Inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTabsModule } from '@angular/material/tabs';
import { MatChipsModule } from '@angular/material/chips';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Subject, takeUntil } from 'rxjs';

import { Processo, StatusSistema, LocalizacaoProcesso } from '../../models/processo.model';
import { SistemaApiService } from '../../services/sistema-api.service';

@Component({
  selector: 'app-processo-detalhes-tempo-real',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatTabsModule,
    MatChipsModule,
    MatCardModule,
    MatDividerModule,
    MatTooltipModule
  ],
  templateUrl: './processo-detalhes-tempo-real.component.html',
  styleUrls: ['./processo-detalhes-tempo-real.component.scss']
})
export class ProcessoDetalhesTempoRealComponent implements OnInit, OnDestroy {
  carregando = true;
  erro: string | null = null;
  statusAtual: StatusSistema | null = null;
  localizacaoAtual: LocalizacaoProcesso | null = null;
  ultimaAtualizacao: Date = new Date();
  atualizacaoAutomatica = true;
  
  private destroy$ = new Subject<void>();

  constructor(
    public dialogRef: MatDialogRef<ProcessoDetalhesTempoRealComponent>,
    @Inject(MAT_DIALOG_DATA) public processo: Processo,
    private sistemaApiService: SistemaApiService
  ) {}

  ngOnInit(): void {
    this.carregarDadosTempoReal();
    this.iniciarAtualizacaoAutomatica();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Carrega dados do sistema original
   */
  carregarDadosTempoReal(): void {
    this.carregando = true;
    this.erro = null;

    this.sistemaApiService.getInformacoesCompletas(this.processo.numero_processo)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (dados) => {
          this.statusAtual = dados.status;
          this.localizacaoAtual = dados.localizacao;
          this.ultimaAtualizacao = new Date();
          this.carregando = false;
        },
        error: (error) => {
          this.erro = error.message;
          this.carregando = false;
          console.error('Erro ao buscar dados em tempo real:', error);
        }
      });
  }

  /**
   * Inicia atualização automática a cada 30 segundos
   */
  iniciarAtualizacaoAutomatica(): void {
    if (!this.atualizacaoAutomatica) return;

    this.sistemaApiService.getAtualizacoesTempoReal(this.processo.numero_processo, 30000)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (dados) => {
          this.statusAtual = dados.status;
          this.localizacaoAtual = dados.localizacao;
          this.ultimaAtualizacao = new Date();
        },
        error: (error) => {
          console.error('Erro na atualização automática:', error);
        }
      });
  }

  /**
   * Alterna atualização automática
   */
  toggleAtualizacaoAutomatica(): void {
    this.atualizacaoAutomatica = !this.atualizacaoAutomatica;
    
    if (this.atualizacaoAutomatica) {
      this.iniciarAtualizacaoAutomatica();
    } else {
      this.destroy$.next(); // Para as atualizações
    }
  }

  /**
   * Retorna cor do chip baseado na situação
   */
  getCorSituacao(situacao: string): string {
    switch (situacao) {
      case 'FINALIZADO':
        return 'primary';
      case 'EM_ANDAMENTO':
      case 'TRAMITANDO':
        return 'accent';
      case 'AGUARDANDO':
        return 'warn';
      case 'ARQUIVADO':
        return '';
      default:
        return '';
    }
  }

  /**
   * Retorna ícone baseado na situação
   */
  getIconeSituacao(situacao: string): string {
    switch (situacao) {
      case 'FINALIZADO':
        return 'check_circle';
      case 'EM_ANDAMENTO':
        return 'update';
      case 'TRAMITANDO':
        return 'sync_alt';
      case 'AGUARDANDO':
        return 'schedule';
      case 'ARQUIVADO':
        return 'archive';
      default:
        return 'info';
    }
  }

  /**
   * Formata data para exibição
   */
  formatarData(data: Date): string {
    return new Date(data).toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  /**
   * Calcula tempo desde a última movimentação
   */
  calcularTempoNoSetor(dataEntrada: Date): string {
    const agora = new Date();
    const entrada = new Date(dataEntrada);
    const diffMs = agora.getTime() - entrada.getTime();
    
    const dias = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const horas = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    
    if (dias > 0) {
      return `${dias} dia${dias !== 1 ? 's' : ''} e ${horas} hora${horas !== 1 ? 's' : ''}`;
    } else if (horas > 0) {
      return `${horas} hora${horas !== 1 ? 's' : ''}`;
    } else {
      const minutos = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
      return `${minutos} minuto${minutos !== 1 ? 's' : ''}`;
    }
  }

  /**
   * Fecha o diálogo
   */
  fechar(): void {
    this.dialogRef.close();
  }
}

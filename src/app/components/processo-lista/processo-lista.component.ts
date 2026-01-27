import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { Subject, takeUntil, debounceTime, distinctUntilChanged } from 'rxjs';

// Angular Material
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatCardModule } from '@angular/material/card';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';

// Models e Services
import { 
  Processo, 
  ProcessoFiltro, 
  SECRETARIAS,
  Secretaria
} from '../../models/processo.model';
import { ProcessoService } from '../../services/processo.service';
import { ExportService } from '../../services/export.service';
import { AuthService } from '../../services/auth.service';
import { ProcessoDetalhesTempoRealComponent } from '../processo-detalhes-tempo-real/processo-detalhes-tempo-real.component';

@Component({
  selector: 'app-processo-lista',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatInputModule,
    MatFormFieldModule,
    MatCardModule,
    MatTooltipModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatDialogModule
  ],
  templateUrl: './processo-lista.component.html',
  styleUrls: ['./processo-lista.component.scss']
})
export class ProcessoListaComponent implements OnInit, OnDestroy {
  processos: Processo[] = [];
  userEmail: string = '';
  processosFiltrados: Processo[] = [];
  carregando = true;
  
  // Apenas secretarias como select
  secretarias = SECRETARIAS;
  
  // Form Controls para filtros (fornecedor e tipo são texto livre)
  filtroFornecedor = new FormControl<string>('');
  filtroTipoProcesso = new FormControl<string>('');
  filtroSecretaria = new FormControl<Secretaria | null>(null);
  
  // Colunas da tabela
  displayedColumns: string[] = [
    'numero_processo',
    'numero_contrato',
    'fornecedor',
    'tipo_processo',
    'secretaria',
    'status',
    'data_movimentacao',
    'observacoes',
    'status_tempo_real',
    'acoes'
  ];
  
  private destroy$ = new Subject<void>();

  constructor(
    private processoService: ProcessoService,
    private exportService: ExportService,
    private authService: AuthService,
    private router: Router,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.userEmail = this.authService.getCurrentUser()?.email || '';
    this.carregarProcessos();
    this.configurarFiltros();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Carrega processos do Firebase
   */
  carregarProcessos(): void {
    this.carregando = true;
    
    this.processoService.getProcessos()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (processos) => {
          this.processos = processos;
          this.aplicarFiltros();
          this.carregando = false;
        },
        error: (erro) => {
          console.error('Erro ao carregar processos:', erro);
          this.mostrarMensagem('Erro ao carregar processos', 'error');
          this.carregando = false;
        }
      });
  }

  /**
   * Configura observadores para os filtros
   */
  configurarFiltros(): void {
    // Observa mudanças no filtro de fornecedor
    this.filtroFornecedor.valueChanges
      .pipe(
        takeUntil(this.destroy$),
        debounceTime(300),
        distinctUntilChanged()
      )
      .subscribe(() => this.aplicarFiltros());
    
    // Observa mudanças no filtro de tipo de processo
    this.filtroTipoProcesso.valueChanges
      .pipe(
        takeUntil(this.destroy$),
        debounceTime(300),
        distinctUntilChanged()
      )
      .subscribe(() => this.aplicarFiltros());
    
    // Observa mudanças no filtro de secretaria
    this.filtroSecretaria.valueChanges
      .pipe(
        takeUntil(this.destroy$),
        debounceTime(300),
        distinctUntilChanged()
      )
      .subscribe(() => this.aplicarFiltros());
  }

  /**
   * Aplica filtros aos processos
   */
  aplicarFiltros(): void {
    let resultado = [...this.processos];
    
    // Filtro por fornecedor (busca parcial, case-insensitive)
    const fornecedorFiltro = this.filtroFornecedor.value?.trim().toLowerCase();
    if (fornecedorFiltro) {
      resultado = resultado.filter(p => 
        p.fornecedor.toLowerCase().includes(fornecedorFiltro)
      );
    }
    
    // Filtro por tipo de processo (busca parcial, case-insensitive)
    const tipoFiltro = this.filtroTipoProcesso.value?.trim().toLowerCase();
    if (tipoFiltro) {
      resultado = resultado.filter(p => 
        p.tipo_processo.toLowerCase().includes(tipoFiltro)
      );
    }
    
    // Filtro por secretaria (exato)
    if (this.filtroSecretaria.value) {
      resultado = resultado.filter(p => p.secretaria === this.filtroSecretaria.value);
    }
    
    this.processosFiltrados = resultado;
  }

  /**
   * Limpa todos os filtros
   */
  limparFiltros(): void {
    this.filtroFornecedor.setValue('');
    this.filtroTipoProcesso.setValue('');
    this.filtroSecretaria.setValue(null);
  }

  /**
   * Navega para página de criação
   */
  novoProcesso(): void {
    this.router.navigate(['/processos/novo']);
  }

  /**
   * Navega para página de edição
   */
  editarProcesso(processo: Processo): void {
    this.router.navigate(['/processos/editar', processo.id]);
  }

  /**
   * Exclui um processo
   */
  async excluirProcesso(processo: Processo): Promise<void> {
    if (!processo.id) return;
    
    const confirmacao = confirm(
      `Deseja realmente excluir o processo ${processo.numero_processo}?`
    );
    
    if (confirmacao) {
      try {
        await this.processoService.excluirProcesso(processo.id);
        this.mostrarMensagem('Processo excluído com sucesso!', 'success');
      } catch (erro) {
        console.error('Erro ao excluir processo:', erro);
        this.mostrarMensagem('Erro ao excluir processo', 'error');
      }
    }
  }

  /**
   * Exporta dados filtrados para Excel
   */
  exportarExcel(): void {
    if (this.processosFiltrados.length === 0) {
      this.mostrarMensagem('Não há dados para exportar', 'warning');
      return;
    }
    
    this.exportService.exportarExcel(this.processosFiltrados, 'processos_prefeitura');
    this.mostrarMensagem('Excel gerado com sucesso!', 'success');
  }

  /**
   * Exporta dados filtrados para PDF
   */
  exportarPDF(): void {
    if (this.processosFiltrados.length === 0) {
      this.mostrarMensagem('Não há dados para exportar', 'warning');
      return;
    }
    
    this.exportService.exportarPDF(this.processosFiltrados, 'Relatório de Processos Administrativos');
    this.mostrarMensagem('PDF gerado com sucesso!', 'success');
  }

  /**
   * Faz logout do sistema
   */
  async logout(): Promise<void> {
    try {
      await this.authService.logout();
      this.mostrarMensagem('Logout realizado com sucesso!', 'success');
      this.router.navigate(['/login']);
    } catch (erro) {
      console.error('Erro ao fazer logout:', erro);
      this.mostrarMensagem('Erro ao fazer logout', 'error');
    }
  }

  /**
   * Navega para visualização Kanban
   */
  abrirKanban(): void {
    this.router.navigate(['/processos/kanban']);
  }

  /**
   * Formata data para exibição
   */
  formatarData(data: Date): string {
    if (!data) return '';
    const d = new Date(data);
    return d.toLocaleDateString('pt-BR');
  }

  /**
   * Mostra mensagem de feedback
   */
  private mostrarMensagem(mensagem: string, tipo: 'success' | 'error' | 'warning'): void {
    this.snackBar.open(mensagem, 'Fechar', {
      duration: 3000,
      horizontalPosition: 'end',
      verticalPosition: 'top',
      panelClass: tipo === 'success' ? 'snackbar-success' : tipo === 'error' ? 'snackbar-error' : 'snackbar-warning'
    });
  }

  /**
   * Abre modal com status em tempo real do processo
   */
  verStatusTempoReal(processo: Processo): void {
    this.dialog.open(ProcessoDetalhesTempoRealComponent, {
      width: '900px',
      maxWidth: '95vw',
      maxHeight: '90vh',
      data: processo,
      panelClass: 'detalhes-tempo-real-dialog'
    });
  }
}

import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormControl, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { Subject, takeUntil, debounceTime, distinctUntilChanged } from 'rxjs';
import { CdkDragDrop, DragDropModule, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';

// Angular Material
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatChipsModule } from '@angular/material/chips';
import { MatBadgeModule } from '@angular/material/badge';
import { MatTooltipModule } from '@angular/material/tooltip';

// Models e Services
import { 
  Processo, 
  FaseKanban,
  FORNECEDORES_PRINCIPAIS,
  FornecedorPrincipal
} from '../../models/processo.model';
import { ProcessoService } from '../../services/processo.service';
import { AuthService } from '../../services/auth.service';
import { MovimentacaoDialogComponent } from '../movimentacao-dialog/movimentacao-dialog.component';
import { ProcessoDetalhesTempoRealComponent } from '../processo-detalhes-tempo-real/processo-detalhes-tempo-real.component';

interface KanbanColumn {
  id: FaseKanban;
  title: string;
  processos: Processo[];
  color: string;
}

@Component({
  selector: 'app-processo-kanban',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    DragDropModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatDialogModule,
    MatFormFieldModule,
    MatSelectModule,
    MatChipsModule,
    MatBadgeModule,
    MatTooltipModule
  ],
  templateUrl: './processo-kanban.component.html',
  styleUrls: ['./processo-kanban.component.scss']
})
export class ProcessoKanbanComponent implements OnInit, OnDestroy {
  userEmail: string = '';
  carregando = true;
  
  // Filtros
  fornecedoresPrincipais = FORNECEDORES_PRINCIPAIS;
  filtroFornecedor = new FormControl<string>('TODOS');
  
  // Colunas do Kanban
  colunas: KanbanColumn[] = [
    { id: 'DTI', title: 'DTI', processos: [], color: '#2196F3' },
    { id: 'PAGAMENTO', title: 'Pagamento', processos: [], color: '#4CAF50' },
    { id: 'EMPENHO', title: 'Empenho', processos: [], color: '#FF9800' },
    { id: 'PAGOS', title: 'Pagos', processos: [], color: '#8BC34A' },
    { id: 'PARADOS', title: 'Parados', processos: [], color: '#F44336' },
    { id: 'OUTROS', title: 'Outros', processos: [], color: '#9E9E9E' }
  ];
  
  processosOriginais: Processo[] = [];
  private destroy$ = new Subject<void>();

  constructor(
    private processoService: ProcessoService,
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

  carregarProcessos(): void {
    this.carregando = true;
    this.processoService.getProcessos()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (processos) => {
          this.processosOriginais = processos;
          this.aplicarFiltros();
          this.carregando = false;
        },
        error: (erro: Error) => {
          console.error('Erro ao carregar processos:', erro);
          this.snackBar.open('Erro ao carregar processos', 'Fechar', {
            duration: 3000,
            panelClass: ['error-snackbar']
          });
          this.carregando = false;
        }
      });
  }

  configurarFiltros(): void {
    this.filtroFornecedor.valueChanges
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        takeUntil(this.destroy$)
      )
      .subscribe(() => this.aplicarFiltros());
  }

  /**
   * Handler para mudança de filtro no chip-listbox
   */
  onFiltroChange(event: any): void {
    const valorSelecionado = event.value;
    this.filtroFornecedor.setValue(valorSelecionado);
  }

  aplicarFiltros(): void {
    let processosFiltrados = [...this.processosOriginais];
    
    // Filtro por fornecedor
    const fornecedor = this.filtroFornecedor.value;
    if (fornecedor && fornecedor !== 'TODOS') {
      if (fornecedor === 'OUTROS_FORNECEDORES') {
        // Mostrar fornecedores que NÃO estão na lista principal
        processosFiltrados = processosFiltrados.filter(p => {
          const fornecedorUpper = p.fornecedor.toUpperCase();
          return !FORNECEDORES_PRINCIPAIS.some(f => 
            fornecedorUpper.includes(f.toUpperCase())
          );
        });
      } else {
        // Filtrar pelo fornecedor específico
        processosFiltrados = processosFiltrados.filter(p => 
          p.fornecedor.toUpperCase().includes(fornecedor.toUpperCase())
        );
      }
    }
    
    // Distribuir pelos quadros do Kanban
    this.distribuirProcessos(processosFiltrados);
  }

  distribuirProcessos(processos: Processo[]): void {
    // Limpar colunas
    this.colunas.forEach(col => col.processos = []);
    
    // Distribuir processos
    processos.forEach(processo => {
      // Se não tem fase_kanban, coloca em OUTROS por padrão
      const fase = processo.fase_kanban || 'OUTROS';
      const coluna = this.colunas.find(c => c.id === fase);
      if (coluna) {
        coluna.processos.push(processo);
      }
    });
  }

  onDrop(event: CdkDragDrop<Processo[]>, colunaDestino: KanbanColumn): void {
    if (event.previousContainer === event.container) {
      // Apenas reordenar dentro da mesma coluna
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    } else {
      // Mover para outra coluna - abrir dialog
      const processo = event.previousContainer.data[event.previousIndex];
      const faseOrigem = processo.fase_kanban;
      
      // Salva referências para reverter se cancelar
      const containerOrigem = event.previousContainer.data;
      const containerDestino = event.container.data;
      const indexOrigem = event.previousIndex;
      const indexDestino = event.currentIndex;
      
      // Move visualmente primeiro
      transferArrayItem(
        containerOrigem,
        containerDestino,
        indexOrigem,
        indexDestino
      );
      
      // Abre dialog para confirmar
      this.abrirDialogMovimentacao(processo, colunaDestino.id, faseOrigem, () => {
        // Callback de sucesso - já moveu visualmente, só precisa salvar
        // (isso é feito dentro do abrirDialogMovimentacao)
      }, () => {
        // Callback de cancelamento - reverte o movimento
        const indexAtual = containerDestino.indexOf(processo);
        if (indexAtual > -1) {
          transferArrayItem(
            containerDestino,
            containerOrigem,
            indexAtual,
            indexOrigem
          );
        }
      });
    }
  }

  abrirDialogMovimentacao(
    processo: Processo, 
    faseDestino: FaseKanban, 
    faseOrigem: FaseKanban | undefined,
    onSuccess: () => void,
    onCancel?: () => void
  ): void {
    const dialogRef = this.dialog.open(MovimentacaoDialogComponent, {
      width: '500px',
      hasBackdrop: true,
      disableClose: false,
      autoFocus: true,
      restoreFocus: true,
      data: { 
        processo, 
        faseDestino, 
        faseOrigem,
        userEmail: this.userEmail 
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        // Atualizar o processo no Firebase
        this.processoService.updateProcesso(processo.id!, result).subscribe({
          next: () => {
            onSuccess();
            this.snackBar.open('Processo movimentado com sucesso!', 'Fechar', {
              duration: 3000,
              panelClass: ['success-snackbar']
            });
            this.carregarProcessos();
          },
          error: (erro: Error) => {
            console.error('Erro ao movimentar processo:', erro);
            this.snackBar.open('Erro ao movimentar processo', 'Fechar', {
              duration: 3000,
              panelClass: ['error-snackbar']
            });
            // Se der erro, reverte
            if (onCancel) {
              onCancel();
            }
          }
        });
      } else {
        // Usuário cancelou - reverte o movimento
        if (onCancel) {
          onCancel();
        }
      }
    });
  }

  verDetalhes(processo: Processo): void {
    // Abre o modal de detalhes em tempo real
    this.dialog.open(ProcessoDetalhesTempoRealComponent, {
      width: '900px',
      maxWidth: '95vw',
      maxHeight: '90vh',
      data: processo,
      panelClass: 'detalhes-tempo-real-dialog'
    });
  }

  editarProcesso(processo: Processo): void {
    this.router.navigate(['/processos/editar', processo.id], {
      state: { voltarPara: '/processos/kanban' }
    });
  }

  voltarLista(): void {
    this.router.navigate(['/processos']);
  }

  limparFiltros(): void {
    this.filtroFornecedor.setValue('TODOS');
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  // Helpers para exibição
  getTotalProcessos(): number {
    return this.colunas.reduce((total, col) => total + col.processos.length, 0);
  }

  getCorFase(fase: FaseKanban): string {
    return this.colunas.find(c => c.id === fase)?.color || '#9E9E9E';
  }

  getConnectedLists(): string[] {
    return this.colunas.map((_, index) => `cdk-drop-list-${index}`);
  }
}

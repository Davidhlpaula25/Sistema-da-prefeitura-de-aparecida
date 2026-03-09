import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';

// Angular Material
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Subject, takeUntil } from 'rxjs';

// Models e Services
import { 
  Processo, 
  SECRETARIAS,
  FORNECEDORES_PRINCIPAIS,
  FaseKanban,
  STATUS_PROCESSO_OPCOES
} from '../../models/processo.model';
import { ProcessoService } from '../../services/processo.service';

@Component({
  selector: 'app-processo-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatCardModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatSnackBarModule
  ],
  templateUrl: './processo-form.component.html',
  styleUrls: ['./processo-form.component.scss']
})
export class ProcessoFormComponent implements OnInit, OnDestroy {
  processoForm!: FormGroup;
  modoEdicao = false;
  processoId: string | null = null;
  carregando = false;
  salvando = false;
  voltarPara: string = '/processos'; // Rota padrão

  // Apenas secretarias como select, fornecedor e tipo são texto livre
  secretarias = SECRETARIAS;
  fornecedoresPrincipais = FORNECEDORES_PRINCIPAIS;
  fasesKanban: FaseKanban[] = ['DTI', 'PAGAMENTO', 'EMPENHO', 'OUTROS'];
  statusPadrao = STATUS_PROCESSO_OPCOES;
  processosPaiDisponiveis: Processo[] = [];

  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private processoService: ProcessoService,
    private router: Router,
    private route: ActivatedRoute,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    // Detectar de onde veio usando o state da navegação
    const navigation = this.router.getCurrentNavigation();
    const state = window.history.state;
    
    if (state && state.voltarPara) {
      this.voltarPara = state.voltarPara;
    }
    
    this.criarFormulario();
    this.carregarProcessosPaiDisponiveis();
    this.verificarModoEdicao();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Cria o formulário reativo com validações
   */
  criarFormulario(): void {
    this.processoForm = this.fb.group({
      numero_processo: ['', [Validators.required, Validators.minLength(3)]],
      numero_contrato: ['', [Validators.required, Validators.minLength(3)]],
      fornecedor: ['', Validators.required],
      tipo_processo: ['', Validators.required],
      secretaria: ['', Validators.required],
      status: ['', Validators.required],
      data_movimentacao: ['', Validators.required],
      observacoes: ['', [Validators.maxLength(500)]],
      fase_kanban: ['OUTROS', Validators.required],
      processo_pai_id: ['']
    });
  }

  /**
   * Carrega lista de processos pai para vínculo
   */
  carregarProcessosPaiDisponiveis(): void {
    this.processoService.getProcessos()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (processos) => {
          // Processos pai são os que não possuem processo_pai_id
          this.processosPaiDisponiveis = processos.filter(p => !p.processo_pai_id);
        },
        error: (erro) => {
          console.error('Erro ao carregar processos pai:', erro);
          this.processosPaiDisponiveis = [];
        }
      });
  }

  /**
   * Verifica se está em modo de edição
   */
  verificarModoEdicao(): void {
    this.processoId = this.route.snapshot.paramMap.get('id');
    
    if (this.processoId) {
      this.modoEdicao = true;
      this.carregarProcesso();
    }
  }

  /**
   * Carrega dados do processo para edição
   */
  carregarProcesso(): void {
    if (!this.processoId) return;
    
    this.carregando = true;
    
    this.processoService.getProcessos().subscribe({
      next: (processos) => {
        const processo = processos.find(p => p.id === this.processoId);
        
        if (processo) {
          this.processoForm.patchValue({
            numero_processo: processo.numero_processo,
            numero_contrato: processo.numero_contrato,
            fornecedor: processo.fornecedor,
            tipo_processo: processo.tipo_processo,
            secretaria: processo.secretaria,
            status: processo.status,
            data_movimentacao: processo.data_movimentacao,
            observacoes: processo.observacoes,
            fase_kanban: processo.fase_kanban || 'OUTROS',
            processo_pai_id: processo.processo_pai_id || ''
          });

          // Evita vincular o processo a ele mesmo em modo edição
          this.processosPaiDisponiveis = this.processosPaiDisponiveis
            .filter(p => p.id !== processo.id);
        } else {
          this.mostrarMensagem('Processo não encontrado', 'error');
          this.voltar();
        }
        
        this.carregando = false;
      },
      error: (erro) => {
        console.error('Erro ao carregar processo:', erro);
        this.mostrarMensagem('Erro ao carregar processo', 'error');
        this.carregando = false;
        this.voltar();
      }
    });
  }

  /**
   * Salva o processo (criar ou atualizar)
   */
  async salvar(): Promise<void> {
    if (this.processoForm.invalid) {
      this.marcarCamposComoTocados();
      this.mostrarMensagem('Preencha todos os campos obrigatórios', 'warning');
      return;
    }

    this.salvando = true;

    try {
      const processoData: Processo = this.processoForm.value;
      const processoPaiId = this.processoForm.get('processo_pai_id')?.value as string;
      const processoPai = this.processosPaiDisponiveis.find(p => p.id === processoPaiId);

      processoData.processo_pai_id = processoPaiId ? processoPaiId : null;
      processoData.processo_pai_numero = processoPai ? processoPai.numero_processo : null;

      if (this.modoEdicao && this.processoId) {
        // Atualizar processo existente
        await this.processoService.atualizarProcesso(this.processoId, processoData);
        this.mostrarMensagem('Processo atualizado com sucesso!', 'success');
      } else {
        // Criar novo processo
        await this.processoService.criarProcesso(processoData);
        this.mostrarMensagem('Processo criado com sucesso!', 'success');
      }

      this.voltar();
    } catch (erro) {
      console.error('Erro ao salvar processo:', erro);
      this.mostrarMensagem('Erro ao salvar processo', 'error');
    } finally {
      this.salvando = false;
    }
  }

  /**
   * Marca todos os campos como tocados para exibir erros
   */
  marcarCamposComoTocados(): void {
    Object.keys(this.processoForm.controls).forEach(campo => {
      const controle = this.processoForm.get(campo);
      controle?.markAsTouched();
    });
  }

  /**
   * Verifica se um campo tem erro
   */
  temErro(campo: string, erro: string): boolean {
    const controle = this.processoForm.get(campo);
    return !!(controle?.hasError(erro) && controle?.touched);
  }

  /**
   * Obtém mensagem de erro para um campo
   */
  obterMensagemErro(campo: string): string {
    const controle = this.processoForm.get(campo);
    
    if (controle?.hasError('required')) {
      return 'Este campo é obrigatório';
    }
    
    if (controle?.hasError('minlength')) {
      const minLength = controle.errors?.['minlength'].requiredLength;
      return `Mínimo de ${minLength} caracteres`;
    }
    
    if (controle?.hasError('maxlength')) {
      const maxLength = controle.errors?.['maxlength'].requiredLength;
      return `Máximo de ${maxLength} caracteres`;
    }
    
    return '';
  }

  /**
   * Volta para a lista
   */
  voltar(): void {
    this.router.navigate([this.voltarPara]);
  }

  /**
   * Mostra mensagem de feedback
   */
  private mostrarMensagem(mensagem: string, tipo: 'success' | 'error' | 'warning'): void {
    this.snackBar.open(mensagem, 'Fechar', {
      duration: 3000,
      horizontalPosition: 'end',
      verticalPosition: 'top',
      panelClass: [`snackbar-${tipo}`]
    });
  }

  /**
   * Reseta o formulário
   */
  resetar(): void {
    if (confirm('Deseja limpar todos os campos?')) {
      this.processoForm.reset();
    }
  }
}

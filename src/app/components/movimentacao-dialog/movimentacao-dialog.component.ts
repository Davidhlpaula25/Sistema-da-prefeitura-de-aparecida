import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { Processo, FaseKanban, HistoricoMovimentacao } from '../../models/processo.model';

export interface MovimentacaoDialogData {
  processo: Processo;
  faseDestino: FaseKanban;
  faseOrigem?: FaseKanban;
  userEmail: string;
}

@Component({
  selector: 'app-movimentacao-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatDatepickerModule,
    MatNativeDateModule
  ],
  templateUrl: './movimentacao-dialog.component.html',
  styleUrls: ['./movimentacao-dialog.component.scss']
})
export class MovimentacaoDialogComponent {
  movimentacaoForm: FormGroup;
  
  constructor(
    private fb: FormBuilder,
    public dialogRef: MatDialogRef<MovimentacaoDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: MovimentacaoDialogData
  ) {
    this.movimentacaoForm = this.fb.group({
      dataMovimentacao: [new Date(), Validators.required],
      observacao: ['']
    });
  }

  onCancelar(): void {
    this.dialogRef.close();
  }

  onConfirmar(): void {
    if (this.movimentacaoForm.valid) {
      const formValue = this.movimentacaoForm.value;
      
      // Criar registro de histórico
      const novaMovimentacao: HistoricoMovimentacao = {
        data: formValue.dataMovimentacao,
        fase_origem: this.data.faseOrigem,
        fase_destino: this.data.faseDestino,
        usuario: this.data.userEmail,
        observacao: formValue.observacao || undefined
      };
      
      // Atualizar processo
      const processoAtualizado: Partial<Processo> = {
        fase_kanban: this.data.faseDestino,
        data_movimentacao: formValue.dataMovimentacao,
        historico_movimentacoes: [
          ...(this.data.processo.historico_movimentacoes || []),
          novaMovimentacao
        ]
      };
      
      this.dialogRef.close(processoAtualizado);
    }
  }

  getFaseLabel(fase: FaseKanban): string {
    const labels: Record<FaseKanban, string> = {
      'DTI': 'DTI',
      'PAGAMENTO': 'Pagamento',
      'EMPENHO': 'Empenho',
      'PAGOS': 'Pagos',
      'PARADOS': 'Parados',
      'OUTROS': 'Outros'
    };
    return labels[fase];
  }
}

import { Injectable } from '@angular/core';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Processo } from '../models/processo.model';

@Injectable({
  providedIn: 'root'
})
export class ExportService {

  /**
   * Exporta dados para Excel
   */
  exportarExcel(dados: Processo[], nomeArquivo: string = 'processos'): void {
    // Formata os dados para exportação
    const dadosFormatados = dados.map(p => ({
      'Nº Processo': p.numero_processo,
      'Nº Contrato': p.numero_contrato,
      'Fornecedor': p.fornecedor,
      'Tipo': p.tipo_processo,
      'Secretaria': p.secretaria,
      'Status': p.status,
      'Data': this.formatarData(p.data_movimentacao),
      'Observações': p.observacoes
    }));

    // Cria worksheet e workbook
    const worksheet = XLSX.utils.json_to_sheet(dadosFormatados);
    
    // Define largura das colunas
    const wscols = [
      { wch: 18 }, // Nº Processo
      { wch: 18 }, // Nº Contrato
      { wch: 15 }, // Fornecedor
      { wch: 20 }, // Tipo
      { wch: 15 }, // Secretaria
      { wch: 20 }, // Status
      { wch: 12 }, // Data
      { wch: 40 }  // Observações
    ];
    worksheet['!cols'] = wscols;

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Processos');

    // Salva o arquivo
    const dataAtual = this.formatarDataArquivo(new Date());
    XLSX.writeFile(workbook, `${nomeArquivo}_${dataAtual}.xlsx`);
  }

  /**
   * Exporta dados para PDF
   */
  exportarPDF(dados: Processo[], titulo: string = 'Relatório de Processos'): void {
    const doc = new jsPDF('l', 'mm', 'a4'); // landscape, milímetros, A4
    
    // Configuração da página
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    
    // Cabeçalho
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('Prefeitura de Aparecida', pageWidth / 2, 15, { align: 'center' });
    
    doc.setFontSize(14);
    doc.setFont('helvetica', 'normal');
    doc.text(titulo, pageWidth / 2, 23, { align: 'center' });
    
    doc.setFontSize(10);
    doc.text(`Data: ${this.formatarData(new Date())}`, pageWidth / 2, 30, { align: 'center' });

    // Linha separadora
    doc.setLineWidth(0.5);
    doc.line(14, 33, pageWidth - 14, 33);

    // Prepara dados para a tabela
    const dadosTabela = dados.map(p => [
      p.numero_processo,
      p.numero_contrato,
      p.fornecedor,
      p.tipo_processo,
      p.secretaria,
      p.status,
      this.formatarData(p.data_movimentacao),
      this.truncarTexto(p.observacoes, 40)
    ]);

    // Cria tabela
    autoTable(doc, {
      startY: 38,
      head: [[
        'Nº Processo',
        'Nº Contrato',
        'Fornecedor',
        'Tipo',
        'Secretaria',
        'Status',
        'Data',
        'Observações'
      ]],
      body: dadosTabela,
      styles: {
        fontSize: 8,
        cellPadding: 2,
        overflow: 'linebreak',
        lineWidth: 0.1,
        lineColor: [200, 200, 200]
      },
      headStyles: {
        fillColor: [63, 81, 181], // Indigo
        textColor: 255,
        fontStyle: 'bold',
        halign: 'center'
      },
      alternateRowStyles: {
        fillColor: [245, 245, 245]
      },
      columnStyles: {
        0: { cellWidth: 22 },  // Nº Processo
        1: { cellWidth: 22 },  // Nº Contrato
        2: { cellWidth: 20 },  // Fornecedor
        3: { cellWidth: 28 },  // Tipo
        4: { cellWidth: 22 },  // Secretaria
        5: { cellWidth: 28 },  // Status
        6: { cellWidth: 20 },  // Data
        7: { cellWidth: 'auto' } // Observações
      },
      margin: { top: 38, left: 14, right: 14 },
      didDrawPage: (data) => {
        // Rodapé com número de página
        doc.setFontSize(8);
        doc.text(
          `Página ${doc.getCurrentPageInfo().pageNumber}`,
          pageWidth / 2,
          pageHeight - 10,
          { align: 'center' }
        );
      }
    });

    // Rodapé final
    const finalY = (doc as any).lastAutoTable.finalY || 38;
    doc.setFontSize(8);
    doc.text(
      `Total de processos: ${dados.length}`,
      14,
      finalY + 10
    );

    // Salva o arquivo
    const dataAtual = this.formatarDataArquivo(new Date());
    doc.save(`relatorio_processos_${dataAtual}.pdf`);
  }

  /**
   * Formata data para exibição (DD/MM/YYYY)
   */
  private formatarData(data: Date | any): string {
    if (!data) return '';
    
    const d = new Date(data);
    const dia = String(d.getDate()).padStart(2, '0');
    const mes = String(d.getMonth() + 1).padStart(2, '0');
    const ano = d.getFullYear();
    
    return `${dia}/${mes}/${ano}`;
  }

  /**
   * Formata data para nome de arquivo (YYYYMMDD)
   */
  private formatarDataArquivo(data: Date): string {
    const ano = data.getFullYear();
    const mes = String(data.getMonth() + 1).padStart(2, '0');
    const dia = String(data.getDate()).padStart(2, '0');
    
    return `${ano}${mes}${dia}`;
  }

  /**
   * Trunca texto para evitar células muito grandes
   */
  private truncarTexto(texto: string, tamanhoMaximo: number): string {
    if (!texto) return '';
    return texto.length > tamanhoMaximo 
      ? texto.substring(0, tamanhoMaximo) + '...' 
      : texto;
  }
}

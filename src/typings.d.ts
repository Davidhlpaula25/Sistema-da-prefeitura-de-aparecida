// Arquivo de declaração de tipos para jsPDF e jspdf-autotable
// Este arquivo ajuda o TypeScript a reconhecer as tipagens

declare module 'jspdf' {
  interface jsPDF {
    lastAutoTable: {
      finalY: number;
    };
  }
}

export {};

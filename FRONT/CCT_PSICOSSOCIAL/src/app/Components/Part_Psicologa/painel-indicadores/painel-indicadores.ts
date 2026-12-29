import { Component, Input } from '@angular/core';
import { ResumoDto } from '../../services/relatorio';

@Component({
  selector: 'app-painel-indicadores',
  standalone: true,
  templateUrl: './painel-indicadores.html',
  styleUrl: './painel-indicadores.css',
})
export class PainelIndicadores {
  @Input() resumo: ResumoDto | null = null;
  meses = ['', 'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

  total(status: string): number {
    return this.resumo?.porStatus.find((s) => String(s['status']).toUpperCase().startsWith(status))?.total ?? 0;
  }
  largura(valor: number, lista: any[]): string {
    return `${(valor / Math.max(1, ...lista.map((x) => x.total))) * 100}%`;
  }
}

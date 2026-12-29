import { Component, signal } from '@angular/core';
import { RelatorioService, ResumoDto } from '../../../services/relatorio';
import { PainelIndicadores } from '../../Part_Psicologa/painel-indicadores/painel-indicadores';
import { Rodape } from '../../../rodape/rodape';
import { MenuGestor } from './menu-gestor';

@Component({
  selector: 'app-gestao/dashboard-gestao',
  standalone: true,
  imports: [PainelIndicadores, Rodape, MenuGestor],
  template: `<app-menu-gestor></app-menu-gestor>
<main class="pag">
  <h1>Dashboard da gestão</h1>
  <p class="sub">Indicadores agregados da escola. Nenhum aluno é identificado.</p>
  <app-painel-indicadores [resumo]="resumo()"></app-painel-indicadores>
</main>
<app-rodape></app-rodape>`,
  styles: [`.pag{width:min(1200px,calc(100% - 48px));margin:36px auto 56px}h1{color:var(--roxo,#4b176f);margin:0 0 6px}.sub{color:#76677f;margin:0 0 24px}`],
})
export class DashboardGestao {
  resumo = signal<ResumoDto | null>(null);
  constructor(private srv: RelatorioService) {}
  ngOnInit() { this.srv.resumoGestao().subscribe({ next: (r) => this.resumo.set(r), error: () => this.resumo.set({ porStatus: [], porMes: [], porPrioridade: [], alunosAtendidos: 0, relatorios: 0 }) }); }
}

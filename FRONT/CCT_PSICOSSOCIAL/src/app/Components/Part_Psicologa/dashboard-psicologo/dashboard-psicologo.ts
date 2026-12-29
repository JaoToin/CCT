import { Component, signal } from '@angular/core';
import { RelatorioService, ResumoDto } from '../../../services/relatorio';
import { PainelIndicadores } from '../../../painel-indicadores/painel-indicadores';
import { Rodape } from '../../../rodape/rodape';
import { MenuPsicologo } from '../menu-psicologo/menu-psicologo';

@Component({
  selector: 'app-dashboard-psicologo/dashboard-psicologo',
  standalone: true,
  imports: [PainelIndicadores, Rodape, MenuPsicologo],
  template: `<app-menu-psicologo></app-menu-psicologo>
<main class="pag">
  <h1>Dashboard</h1>
  <p class="sub">Seus atendimentos e encaminhamentos em números.</p>
  <app-painel-indicadores [resumo]="resumo()"></app-painel-indicadores>
</main>
<app-rodape></app-rodape>`,
  styles: [`.pag{width:min(1200px,calc(100% - 48px));margin:36px auto 56px}h1{color:var(--roxo,#4b176f);margin:0 0 6px}.sub{color:#76677f;margin:0 0 24px}`],
})
export class DashboardPsicologo {
  resumo = signal<ResumoDto | null>(null);
  constructor(private srv: RelatorioService) {}
  ngOnInit() { this.srv.resumo().subscribe({ next: (r) => this.resumo.set(r), error: () => this.resumo.set({ porStatus: [], porMes: [], porPrioridade: [], alunosAtendidos: 0, relatorios: 0 }) }); }
}


import { DatePipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import { RelatorioDto, RelatorioService } from '../../../services/relatorio';
import { gerarPdf } from '../../../Utils/pdf';
import { Rodape } from '../../../rodape/rodape';
import { MenuGestor } from './menu-gestor';

@Component({
  selector: 'app-relatorios-gestao',
  standalone: true,
  imports: [DatePipe, MenuGestor, Rodape],
  template: `<app-menu-gestor></app-menu-gestor>
<main class="pag">
  <h1>Relatórios técnicos</h1>
  <p class="sub">Relatórios finalizados e compartilhados pela equipe de psicologia. Eles não identificam o estudante.</p>
  @if (erro) { <p class="erro">{{ erro }}</p> }
  @for (r of lista(); track r.idRelatorio) {
    <details class="rel">
      <summary><strong>{{ r.titulo }}</strong><span>{{ r.data | date:'dd/MM/yyyy' }}</span></summary>
      <div class="corpo">
        <h4>Demanda</h4><p>{{ r.demanda }}</p>
        <h4>Procedimentos e análise</h4><p>{{ r.descricao }}</p>
        <h4>Conclusão</h4><p>{{ r.conclusao }}</p>
        <button type="button" (click)="pdf(r)">Baixar PDF</button>
      </div>
    </details>
  } @empty { <p class="vazio">Nenhum relatório compartilhado até agora.</p> }
</main>
<app-rodape></app-rodape>`,
  styles: [`.pag{width:min(1000px,calc(100% - 48px));margin:36px auto 56px}h1{color:var(--roxo,#4b176f);margin:0 0 6px}
  .sub{color:#76677f;margin:0 0 24px}.rel{background:#fff;border:1px solid #eee4f3;border-radius:16px;margin-bottom:14px;overflow:hidden}
  summary{display:flex;justify-content:space-between;padding:18px 22px;cursor:pointer;list-style:none}summary span{color:#76677f}
  .corpo{padding:4px 22px 22px;border-top:1px solid #f0e6f5}h4{color:var(--roxo,#4b176f);margin:16px 0 4px}p{margin:0;line-height:1.6}
  button{margin-top:18px;border:0;border-radius:12px;padding:10px 20px;background:var(--roxo,#4b176f);color:#fff;font:inherit;font-weight:600;cursor:pointer}
  .vazio{background:#fff;border:1px dashed #d8c2e5;border-radius:16px;padding:30px;text-align:center;color:#76677f}
  .erro{background:#fde8ef;color:#a61b52;padding:12px;border-radius:12px}`],
})
export class RelatoriosGestao {
  lista = signal<RelatorioDto[]>([]);
  erro = '';
  constructor(private srv: RelatorioService) {}
  ngOnInit() { this.srv.compartilhados().subscribe({ next: (d) => this.lista.set(d), error: () => (this.erro = 'Não foi possível carregar os relatórios.') }); }
  pdf(r: RelatorioDto) {
    gerarPdf('Relatório Técnico', [['Título', r.titulo], ['Data', new Date(r.data).toLocaleDateString('pt-BR')],
      ['Demanda', r.demanda], ['Procedimentos e análise', r.descricao], ['Conclusão', r.conclusao]], 'Documento confidencial.');
  }
}



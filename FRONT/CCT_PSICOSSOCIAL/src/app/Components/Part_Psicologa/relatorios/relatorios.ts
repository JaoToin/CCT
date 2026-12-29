import { DatePipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AlunoService } from '../../../services/aluno';
import { RelatorioDto, RelatorioService, ResumoDto } from '../../../services/relatorio';
import { gerarPdf } from '../../../Utils/pdf';
import { Rodape } from '../../../rodape/rodape';
import { MenuPsicologo } from '../menu-psicologo/menu-psicologo';

@Component({
  selector: 'app-relatorios',
  standalone: true,
  imports: [FormsModule, DatePipe, MenuPsicologo, Rodape],
  templateUrl: './relatorios.html',
  styleUrl: './relatorios.css',
})
export class Relatorios {
  alunos = signal<any[]>([]);
  lista = signal<RelatorioDto[]>([]);
  resumo = signal<ResumoDto | null>(null);
  idAluno = 0;
  tipo: 'SESSAO' | 'TECNICO' = 'SESSAO';
  titulo = ''; demanda = ''; descricao = ''; conclusao = ''; compartilhado = false;
  erro = ''; ok = '';
  meses = ['', 'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

  constructor(private alunoSrv: AlunoService, private srv: RelatorioService) {}

  ngOnInit() {
    this.alunoSrv.listarAlunos().subscribe((d) => this.alunos.set(d));
    this.carregarResumo();
  }

  idDe(a: any): number { return Number(a?.idalunos ?? a?.Idalunos ?? a?.idAluno ?? a?.IdAluno) || 0; }
  nomeDe(a: any): string { return (a?.nomeSocial ?? a?.NomeSocial)?.trim() || a?.nome || a?.Nome || ''; }

  carregarResumo() { this.srv.resumo().subscribe({ next: (r) => this.resumo.set(r), error: () => {} }); }

  total(status: string): number {
    return this.resumo()?.porStatus.find((s) => String(s['status']).toUpperCase().startsWith(status))?.total ?? 0;
  }
  largura(valor: number, lista: any[]): string {
    const max = Math.max(1, ...lista.map((x) => x.total));
    return `${(valor / max) * 100}%`;
  }

  selecionar() {
    this.lista.set([]);
    if (this.idAluno > 0) this.srv.listar(Number(this.idAluno)).subscribe((d) => this.lista.set(d));
  }

  salvar() {
    this.erro = ''; this.ok = '';
    if (this.idAluno <= 0 || !this.titulo || !this.descricao) {
      this.erro = 'Escolha o aluno e preencha título e descrição.'; return;
    }
    this.srv.criar({
      idAluno: Number(this.idAluno), tipo: this.tipo, titulo: this.titulo, demanda: this.demanda,
      descricao: this.descricao, conclusao: this.conclusao, compartilhado: this.compartilhado,
    }).subscribe({
      next: (r) => {
        this.lista.update((l) => [r, ...l]);
        this.ok = 'Relatório salvo como rascunho.';
        this.titulo = this.demanda = this.descricao = this.conclusao = ''; this.compartilhado = false;
        this.carregarResumo();
      },
      error: () => (this.erro = 'Não foi possível salvar o relatório.'),
    });
  }

  finalizar(r: RelatorioDto) {
    if (!confirm('Depois de finalizado, o relatório não poderá ser editado. Continuar?')) return;
    this.srv.finalizar(r.idRelatorio).subscribe(() => this.selecionar());
  }

  pdf(r: RelatorioDto) {
    gerarPdf(r.tipo === 'TECNICO' ? 'Relatório Técnico' : 'Relatório de Sessão', [
      ['Título', r.titulo], ['Data', new Date(r.data).toLocaleDateString('pt-BR')],
      ['Demanda', r.demanda], ['Descrição', r.descricao], ['Conclusão', r.conclusao],
    ], 'Documento confidencial.');
  }
}

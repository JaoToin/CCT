import { gerarPdf } from '../../../Utils/pdf';
import { DatePipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AlunoModule } from '../../../models/aluno';
import { EncaminhamentosModule } from '../../../models/encaminhamento';
import { RedeApoioModule } from '../../../models/rede_apoio';
import { AlunoService } from '../../../services/aluno';
import { EncaminhamentoService } from '../../../services/encaminhamento';
import { RedeApoioService } from '../../../services/rede_apoio';
import { Rodape } from '../../../rodape/rodape';
import { MenuPsicologo } from '../menu-psicologo/menu-psicologo';

@Component({
  selector: 'app-encaminhamentos',
  standalone: true,
  imports: [FormsModule, DatePipe, RouterLink, Rodape, MenuPsicologo],
  templateUrl: './encaminhamentos.html',
  styleUrl: './encaminhamentos.css',
})
export class Encaminhamentos {
  // Dados do psicólogo via localStorage
  idPsicologo = 0;
  nomePsicologo = '';

  // Atributos do formulário
  idAluno = 0;
  idRede = 0;
  tipoProfissional = '';
  prioridade = 'média';
  incluirMotivo = false;
  motivoTecnico = '';

  // Listas
  alunos = signal<AlunoModule[]>([]);
  redes = signal<RedeApoioModule[]>([]);
  listaEncaminhamentos = signal<EncaminhamentosModule[]>([]);

  // Mensagens
  mensagemSucesso = '';
  mensagemErro = '';

  constructor(
    private alunoService: AlunoService,
    private encaminhamentoService: EncaminhamentoService,
    private redeApoioService: RedeApoioService
  ) {}

  ngOnInit() {
    this.idPsicologo = Number(localStorage.getItem('cct_idPerfil')) || 0;
    this.nomePsicologo = localStorage.getItem('cct_nome') || '';

    if (this.idPsicologo <= 0) {
      this.mensagemErro = 'Faça login novamente como psicólogo(a).';
      return;
    }

    this.carregarAlunos();
    this.carregarRedes();
  }

  carregarAlunos() {
    this.alunoService.listarAlunos().subscribe({
      next: (dados) =>
        this.alunos.set(
          [...dados].sort((a, b) => this.obterNome(a).localeCompare(this.obterNome(b)))
        ),
      error: (err) => console.log('Erro ao listar alunos:', err),
    });
  }

  carregarRedes() {
    this.redeApoioService.listarRedesApoio().subscribe({
      next: (dados) => this.redes.set(dados),
      error: (err) => console.log('Erro ao listar redes:', err),
    });
  }

  selecionarAluno() {
    this.listaEncaminhamentos.set([]);
    const id = Number(this.idAluno) || 0;
    if (id <= 0) return;

    this.encaminhamentoService.listarEncaminhamentos(id).subscribe({
      next: (dados) => this.listaEncaminhamentos.set(dados),
      error: (err) => console.log('Erro ao listar encaminhamentos:', err),
    });
  }

  emitirEncaminhamento() {
    this.mensagemErro = '';
    this.mensagemSucesso = '';

    const idAlunoNum = Number(this.idAluno) || 0;
    const aluno = this.alunos().find((a) => this.obterIdAluno(a) === idAlunoNum);
    if (!aluno || Number(this.idRede) <= 0 || !this.tipoProfissional || !this.motivoTecnico) {
      this.mensagemErro = 'Preencha todos os campos do encaminhamento.';
      return;
    }

    const enc = new EncaminhamentosModule();
    enc.IdPsicologo = this.idPsicologo;
    enc.IdRedeDeApoio = Number(this.idRede);
    enc.IdAluno = aluno;
    enc.TipoProfissional = this.tipoProfissional;
    enc.MotivoTecnico = this.motivoTecnico;
    enc.Prioridade = this.prioridade;

    this.encaminhamentoService.adicionarEncaminhamento(enc).subscribe({
      next: (criado) => {
        this.listaEncaminhamentos.update((lista) => [criado, ...lista]);
        this.mensagemSucesso = 'Encaminhamento emitido. O PDF foi aberto para salvar ou imprimir.';
        this.baixarPdf(criado);
        this.limpar();
      },
      error: (err) => {
        console.log('Erro ao emitir encaminhamento:', err);
        this.mensagemErro = 'Não foi possível emitir o encaminhamento.';
      },
    });
  }

  incluirMotivoPdf() { return this.incluirMotivo; }

  alunoAtual(): any {
    return this.alunos().find((a) => this.obterIdAluno(a) === Number(this.idAluno));
  }
  redeAtual(): RedeApoioModule | undefined {
    return this.redes().find((r) => r.IdRedeApoio === Number(this.idRede));
  }
  serieAluno(): string { const a = this.alunoAtual(); return a?.serieCurso ?? a?.SerieCurso ?? a?.Serie ?? ''; }
  turnoAluno(): string { const a = this.alunoAtual(); return a?.turno ?? a?.Turno ?? ''; }
  contagem(prioridade: string): number {
    return this.listaEncaminhamentos().filter((e) => e.Prioridade === prioridade).length;
  }

  baixarPdf(item: EncaminhamentosModule) {
    const aluno = this.alunoAtual();
    const rede = this.redes().find((r) => r.IdRedeApoio === item.IdRedeDeApoio);
    const campos: [string, unknown][] = [
      ['Estudante', aluno ? this.obterNome(aluno) : ''],
      ['Matrícula', aluno?.matricula ?? aluno?.Matricula ?? ''],
      ['Encaminhado para', rede?.NomeInstituicao ?? ''],
      ['Endereço', rede?.Endereco ?? ''],
      ['Telefone', rede?.Telefone ?? ''],
      ['Profissional indicado', item.TipoProfissional],
      ['Prioridade', item.Prioridade],
    ];
    if (this.incluirMotivo) campos.push(['Motivo', item.MotivoTecnico]);
    campos.push(['Emitido em', new Date(item.DataEmissao).toLocaleDateString('pt-BR')], ['Emitido por', this.nomePsicologo]);
    gerarPdf('Encaminhamento', campos,
      'Encaminhamos o(a) estudante abaixo para avaliação e acompanhamento no serviço indicado.',
      { numero: String(item.IdEncaminhamento).padStart(5, '0') });
  }

  limpar() {
    this.idRede = 0;
    this.tipoProfissional = '';
    this.prioridade = 'média';
    this.motivoTecnico = '';
  }

  nomeRede(id: number): string {
    return this.redes().find((r) => r.IdRedeApoio === id)?.NomeInstituicao || 'Rede de apoio';
  }

  obterIdAluno(aluno: AlunoModule): number {
    const a = aluno as any;
    return Number(a?.idalunos ?? a?.Idalunos ?? a?.idAluno ?? a?.IdAluno) || 0;
  }

  obterNome(aluno: AlunoModule): string {
    const a = aluno as any;
    return (a?.NomeSocial ?? a?.nomeSocial)?.trim() || a?.Nome || a?.nome || '';
  }
}

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface RelatorioDto {
  idRelatorio: number; idAluno: number; tipo: 'SESSAO' | 'TECNICO'; titulo: string;
  demanda: string; descricao: string; conclusao: string;
  compartilhado: boolean; finalizado: boolean; data: string;
}
export interface Contagem { [chave: string]: any; total: number }
export interface ResumoDto {
  porStatus: Contagem[]; porMes: Contagem[]; porPrioridade: Contagem[];
  alunosAtendidos: number; relatorios: number;
}

@Injectable({ providedIn: 'root' })
export class RelatorioService {
  private api = 'https://localhost:7297/api';
  constructor(private http: HttpClient) {}

  listar(idAluno: number): Observable<RelatorioDto[]> { return this.http.get<RelatorioDto[]>(`${this.api}/Relatorios/aluno/${idAluno}`); }
  criar(r: Partial<RelatorioDto>): Observable<RelatorioDto> { return this.http.post<RelatorioDto>(`${this.api}/Relatorios`, r); }
  finalizar(id: number): Observable<void> { return this.http.patch<void>(`${this.api}/Relatorios/${id}/finalizar`, {}); }
  resumoGestao(): Observable<ResumoDto> { return this.http.get<ResumoDto>(`${this.api}/Dashboard/gestao`); }
  compartilhados(): Observable<RelatorioDto[]> { return this.http.get<RelatorioDto[]>(`${this.api}/Relatorios/compartilhados`); }
  resumo(): Observable<ResumoDto> { return this.http.get<ResumoDto>(`${this.api}/Dashboard/psicologo`); }
}
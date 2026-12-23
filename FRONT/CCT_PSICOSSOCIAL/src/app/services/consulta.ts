import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { ConsultaModule } from '../models/consulta';
import { AlunoModule } from '../models/aluno';
import { AgendaModule } from '../models/agenda';

interface ConsultaApiDto {
  idConsulta?: number;
  idAluno?: number;
  idAgenda?: number;
  idPsicologo?: number;
  dataHora?: string;
  status?: string;
  checkIn?: string;
  checkinEmocional?: string;
  autoDescricao?: string | null;
  nivelUrgencia?: number;
}

@Injectable({
  providedIn: 'root',
})
export class ConsultaService {
  private readonly apiUrl = 'https://localhost:7297/api/Consultas';
  private readonly jsonHeaders = new HttpHeaders({ 'Content-Type': 'application/json' });

  constructor(private http: HttpClient) {}

  listarConsultas(idAluno: number): Observable<ConsultaModule[]> {
    return this.http
      .get<ConsultaApiDto[]>(`${this.apiUrl}/aluno/${idAluno}`)
      .pipe(map((lista) => lista.map((dto) => this.mapearConsulta(dto))));
  }

  listarConsultaPorId(id: number): Observable<ConsultaModule> {
    return this.http
      .get<ConsultaApiDto>(`${this.apiUrl}/${id}`)
      .pipe(map((dto) => this.mapearConsulta(dto)));
  }

  adicionarConsulta(consulta: ConsultaModule): Observable<ConsultaModule> {
    const payload = {
      idAluno: consulta.IdAluno.IdAluno,
      idAgenda: consulta.IdAgenda.IdAgenda,
      idPsicologo: consulta.IdPsicologo,
      dataHora: consulta.DataHora.toISOString(),
      status: consulta.Status,
      checkIn: consulta.CheckinEmocional,
      autoDescricao: consulta.AutoDescricao,
      nivelUrgencia: consulta.NivelUrgencia,
    };

    return this.http
      .post<ConsultaApiDto>(this.apiUrl, payload)
      .pipe(map((dto) => this.mapearConsulta(dto)));
  }

  alterarConsulta(consulta: ConsultaModule): Observable<ConsultaModule> {
    return this.http.put<ConsultaModule>(`${this.apiUrl}/${consulta.IdConsulta}`, consulta);
  }

  atualizarStatus(id: number, status: string): Observable<void> {
    return this.http.patch<void>(
      `${this.apiUrl}/${id}/status`,
      JSON.stringify(status),
      { headers: this.jsonHeaders }
    );
  }

  excluirConsulta(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  private mapearConsulta(dto: ConsultaApiDto): ConsultaModule {
    const aluno = new AlunoModule();
    aluno.IdAluno = dto.idAluno ?? 0;

    const agenda = new AgendaModule();
    agenda.IdAgenda = dto.idAgenda ?? 0;

    const consulta = new ConsultaModule();
    consulta.IdConsulta = dto.idConsulta ?? 0;
    consulta.IdAluno = aluno;
    consulta.IdAgenda = agenda;
    consulta.IdPsicologo = dto.idPsicologo ?? 0;
    consulta.DataHora = new Date(dto.dataHora ?? '');
    consulta.Status = dto.status ?? '';
    consulta.CheckinEmocional = dto.checkIn ?? dto.checkinEmocional ?? '';
    consulta.AutoDescricao = dto.autoDescricao ?? '';
    consulta.NivelUrgencia = dto.nivelUrgencia ?? 0;

    return consulta;
  }
}

using Microsoft.AspNetCore.Authorization;
using Api_CCT.Service;
using Api_CCT.DTO;
using Api_CCT.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Api_CCT.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class ConsultasController : ControllerBase
{
    private readonly BdCctContext _context;

    public ConsultasController(BdCctContext context)
    {
        _context = context;
    }

    [HttpGet("aluno/{idAluno}")]
    public async Task<ActionResult<IEnumerable<ConsultaDTO>>> GetPorAluno(int idAluno)
    {
        if (!await _context.PodeVer(User, idAluno)) return Forbid();
        var consultas = await _context.Consulta
            .Where(c => c.Idalunos == idAluno)
            .OrderByDescending(c => c.DataHora)
            .Select(c => new ConsultaDTO
            {
                IdConsulta = c.Idagendamento,
                IdAluno = c.Idalunos,
                IdAgenda = c.Idagenda,
                IdPsicologo = c.Idpsicologos,
                DataHora = c.DataHora,
                Status = c.Status,
                CheckIn = c.CheckinEmocional,
                AutoDescricao = c.AutoDescricao,
                NivelUrgencia = c.NivelUrgencia
            })
            .ToListAsync();

        return Ok(consultas);
    }

    [HttpPost]
    public async Task<ActionResult<ConsultaDTO>> PostConsulta([FromBody] ConsultaDTO dto)
    {
        if (!await _context.PodeVer(User, dto.IdAluno)) return Forbid();
        var agenda = await _context.Agenda.FindAsync(dto.IdAgenda);
        if (agenda == null || agenda.StatusAgenda != "DISPONIVEL")
            return Conflict(new { mensagem = "Este horário já foi ocupado ou não existe." });

        var consulta = new Consultum
        {
            Idalunos = dto.IdAluno,
            Idagenda = dto.IdAgenda,
            Idpsicologos = agenda.Idpsicologos,
            DataHora = ProximaData(agenda.DiaSemana, agenda.Hora),
            Status = "AGENDADO",
            CheckinEmocional = dto.CheckIn,
            AutoDescricao = dto.AutoDescricao,
            NivelUrgencia = dto.NivelUrgencia
        };

        _context.Consulta.Add(consulta);
        agenda.StatusAgenda = "INDISPONIVEL";
        await _context.SaveChangesAsync();

        dto.IdConsulta = consulta.Idagendamento;
        dto.DataHora = consulta.DataHora;
        dto.Status = consulta.Status;
        return Ok(dto);
    }

    // dia: 2 = segunda ... 6 = sexta
    private static DateTime ProximaData(int dia, TimeOnly hora)
    {
        var data = DateTime.Today.Add(hora.ToTimeSpan());
        while ((int)data.DayOfWeek != (dia - 1) % 7 || data <= DateTime.Now)
            data = data.AddDays(1);
        return data;
    }

    [HttpPatch("{id}/status")]
    public async Task<IActionResult> AtualizarStatus(int id, [FromBody] string novoStatus)
    {
        var consulta = await _context.Consulta.FindAsync(id);
        if (consulta == null)
            return NotFound();

        if (!await _context.PodeVer(User, consulta.Idalunos)) return Forbid();
        if (!User.IsInRole("Psicologo") && novoStatus?.Trim().ToUpper() != "CANCELADA")
            return Forbid();

        if (string.IsNullOrWhiteSpace(novoStatus))
            return BadRequest("O novo status é obrigatório.");

        var statusFormatado = novoStatus.Trim().ToUpper();
        consulta.Status = statusFormatado;

        var agenda = await _context.Agenda.FindAsync(consulta.Idagenda);
        if (agenda != null)
        {
            if (statusFormatado.StartsWith("CANCEL") || statusFormatado.StartsWith("REALIZ"))
            {
                agenda.StatusAgenda = "DISPONIVEL"; // troque para Status se for o nome da sua propriedade
            }
            else if (statusFormatado.StartsWith("AGEND"))
            {
                agenda.StatusAgenda = "INDISPONIVEL"; // troque para Status se for o nome da sua propriedade
            }
        }

        await _context.SaveChangesAsync();
        return NoContent();
    }
}
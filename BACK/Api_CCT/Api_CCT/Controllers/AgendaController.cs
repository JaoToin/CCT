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
public class AgendaController : ControllerBase
{
    private readonly BdCctContext _context;

    public AgendaController(BdCctContext context)
    {
        _context = context;
    }

    [HttpGet("disponiveis")]
    public async Task<ActionResult<IEnumerable<AgendaDTO>>> GetDisponiveis()
    {
        var horarios = await _context.Agenda
            .Where(a => a.StatusAgenda == "DISPONIVEL")
            .Select(a => new AgendaDTO
            {
                IdAgenda = a.Idagenda,
                IdPsicologo = a.Idpsicologos,
                Dia = a.DiaSemana,
                Hora = a.Hora,
                Local = a.LocalUnidade,
                Status = a.StatusAgenda
            })
            .ToListAsync();

        return Ok(horarios);
    }

    [Authorize(Roles = "Psicologo")]
    [HttpPost]
    public async Task<ActionResult<AgendaDTO>> PostAgenda([FromBody] AgendaDTO dto)
    {
        var agenda = new Agendum
        {
            Idpsicologos = dto.IdPsicologo,
            DiaSemana = dto.Dia,
            Hora = dto.Hora,
            LocalUnidade = dto.Local,
            StatusAgenda = string.IsNullOrWhiteSpace(dto.Status) ? "DISPONIVEL" : dto.Status
        };

        _context.Agenda.Add(agenda);
        await _context.SaveChangesAsync();

        dto.IdAgenda = agenda.Idagenda;
        dto.Status = agenda.StatusAgenda;
        return Ok(dto);
    }

    [Authorize(Roles = "Psicologo")]
    [HttpPut("{id}")]
    public async Task<IActionResult> PutAgenda(int id, [FromBody] AgendaDTO dto)
    {
        var agenda = await _context.Agenda.FindAsync(id);
        if (agenda == null) return NotFound();

        agenda.Idpsicologos = dto.IdPsicologo;
        agenda.DiaSemana = dto.Dia;
        agenda.Hora = dto.Hora;
        agenda.LocalUnidade = dto.Local;
        agenda.StatusAgenda = string.IsNullOrWhiteSpace(dto.Status) ? "DISPONIVEL" : dto.Status;

        _context.Entry(agenda).State = EntityState.Modified;
        await _context.SaveChangesAsync();

        return Ok(dto);
    }

    [Authorize(Roles = "Psicologo")]
    [HttpDelete("{id}")]

    public async Task<IActionResult> DeleteAgenda(int id)
    {
        var agenda = await _context.Agenda.FindAsync(id);
        if (agenda == null) return NotFound();
        _context.Agenda.Remove(agenda);
        await _context.SaveChangesAsync();
        return NoContent();
    }
}
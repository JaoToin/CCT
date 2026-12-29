using Api_CCT.Models;
using Api_CCT.Service;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Api_CCT.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class RelatoriosController : ControllerBase
{
    private readonly BdCctContext _context;
    public RelatoriosController(BdCctContext context) => _context = context;

    private static RelatorioDTO Para(Relatorio r, bool comAluno = true) => new()
    {
        IdRelatorio = r.Idrelatorio, IdAluno = comAluno ? r.Idalunos : 0, Tipo = r.Tipo, Titulo = r.Titulo,
        Demanda = r.Demanda, Descricao = r.Descricao, Conclusao = r.Conclusao,
        Compartilhado = r.Compartilhado, Finalizado = r.Finalizado, Data = r.CriadoEm
    };

    [Authorize(Roles = "Psicologo")]
    [HttpGet("aluno/{idAluno}")]
    public async Task<ActionResult<IEnumerable<RelatorioDTO>>> GetPorAluno(int idAluno)
    {
        var idPsi = await _context.PsicologoId(User);
        var lista = await _context.Relatorios
            .Where(r => r.Idalunos == idAluno && r.Idpsicologos == idPsi)
            .OrderByDescending(r => r.CriadoEm).ToListAsync();
        return Ok(lista.Select(r => Para(r)));
    }

    [Authorize(Roles = "Psicologo")]
    [HttpPost]
    public async Task<ActionResult<RelatorioDTO>> Post([FromBody] RelatorioDTO dto)
    {
        var tipo = dto.Tipo?.ToUpper() == "TECNICO" ? "TECNICO" : "SESSAO";
        var r = new Relatorio
        {
            Idpsicologos = await _context.PsicologoId(User), Idalunos = dto.IdAluno, Tipo = tipo,
            Titulo = dto.Titulo, Demanda = dto.Demanda, Descricao = dto.Descricao, Conclusao = dto.Conclusao,
            Compartilhado = tipo == "TECNICO" && dto.Compartilhado
        };
        _context.Relatorios.Add(r);
        await _context.SaveChangesAsync();
        return Ok(Para(r));
    }

    [Authorize(Roles = "Psicologo")]
    [HttpPut("{id}")]
    public async Task<IActionResult> Put(int id, [FromBody] RelatorioDTO dto)
    {
        var r = await _context.Relatorios.FindAsync(id);
        if (r == null) return NotFound();
        if (r.Idpsicologos != await _context.PsicologoId(User)) return Forbid();
        if (r.Finalizado) return Conflict(new { mensagem = "Relatório finalizado não pode ser editado." });
        r.Titulo = dto.Titulo; r.Demanda = dto.Demanda; r.Descricao = dto.Descricao; r.Conclusao = dto.Conclusao;
        r.Compartilhado = r.Tipo == "TECNICO" && dto.Compartilhado;
        await _context.SaveChangesAsync();
        return NoContent();
    }

    [Authorize(Roles = "Psicologo")]
    [HttpPatch("{id}/finalizar")]
    public async Task<IActionResult> Finalizar(int id)
    {
        var r = await _context.Relatorios.FindAsync(id);
        if (r == null) return NotFound();
        if (r.Idpsicologos != await _context.PsicologoId(User)) return Forbid();
        r.Finalizado = true;
        await _context.SaveChangesAsync();
        return NoContent();
    }

    // Gestão: só técnicos finalizados e compartilhados, sem identificar o aluno
    [Authorize(Roles = "Gestor")]
    [HttpGet("compartilhados")]
    public async Task<ActionResult<IEnumerable<RelatorioDTO>>> GetCompartilhados()
    {
        var lista = await _context.Relatorios
            .Where(r => r.Tipo == "TECNICO" && r.Compartilhado && r.Finalizado)
            .OrderByDescending(r => r.CriadoEm).ToListAsync();
        return Ok(lista.Select(r => Para(r, false)));
    }
}

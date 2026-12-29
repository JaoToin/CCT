using Api_CCT.Models;
using Api_CCT.Service;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Api_CCT.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class DashboardController : ControllerBase
{
    private readonly BdCctContext _context;
    public DashboardController(BdCctContext context) => _context = context;

    [Authorize(Roles = "Psicologo")]
    [HttpGet("psicologo")]
    public async Task<IActionResult> Psicologo()
    {
        var id = await _context.PsicologoId(User);
        return Ok(await Resumo(_context.Consulta.Where(c => c.Idpsicologos == id),
            _context.Encaminhamentos.Where(e => e.Idpsicologos == id),
            _context.Relatorios.Where(r => r.Idpsicologos == id)));
    }

    [Authorize(Roles = "Gestor")]
    [HttpGet("gestao")]
    public async Task<IActionResult> Gestao() =>
        Ok(await Resumo(_context.Consulta, _context.Encaminhamentos,
            _context.Relatorios.Where(r => r.Tipo == "TECNICO" && r.Compartilhado && r.Finalizado)));

    // Só números agregados: nenhum nome de aluno
    private static async Task<object> Resumo(IQueryable<Consultum> cs, IQueryable<Encaminhamento> es, IQueryable<Relatorio> rs) => new
    {
        porStatus = await cs.GroupBy(c => c.Status).Select(g => new { status = g.Key, total = g.Count() }).ToListAsync(),
        porMes = await cs.GroupBy(c => new { c.DataHora.Year, c.DataHora.Month })
            .Select(g => new { ano = g.Key.Year, mes = g.Key.Month, total = g.Count() })
            .OrderBy(x => x.ano).ThenBy(x => x.mes).ToListAsync(),
        porPrioridade = await es.GroupBy(e => e.Prioridade).Select(g => new { prioridade = g.Key, total = g.Count() }).ToListAsync(),
        alunosAtendidos = await cs.Select(c => c.Idalunos).Distinct().CountAsync(),
        relatorios = await rs.CountAsync()
    };
}

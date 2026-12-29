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
public class DeclaracoesController : ControllerBase
{
    private readonly BdCctContext _context;

    public DeclaracoesController(BdCctContext context)
    {
        _context = context;
    }

    [AllowAnonymous]
    [HttpGet("validar/{codigo}")]
    public async Task<ActionResult<DeclaracaoDTO>> ValidarDeclaracao(string codigo)
    {
        var dec = await _context.Declaracaos
            .FirstOrDefaultAsync(d => d.CodigoValidacao == codigo);

        if (dec == null) return NotFound(new { mensagem = "Código de validação inválido." });

        return Ok(new DeclaracaoDTO
        {
            IdDeclaracao = dec.Iddeclaracao,
            IdAgendamento = dec.Idagendamento,
            Data = dec.DataAtendimento,
            Emitido = dec.Emitido,
            Codigo = dec.CodigoValidacao
        });
    }

    [HttpPost]
    public async Task<ActionResult<DeclaracaoDTO>> PostDeclaracao([FromBody] DeclaracaoDTO dto)
    {
        var consulta = await _context.Consulta.FindAsync(dto.IdAgendamento);
        if (consulta != null && !await _context.PodeVer(User, consulta.Idalunos)) return Forbid();
        if (consulta == null || !consulta.Status.StartsWith("REALIZ"))
            return Conflict(new { mensagem = "Declaração disponível só após o atendimento." });

        var existente = await _context.Declaracaos
            .FirstOrDefaultAsync(d => d.Idagendamento == dto.IdAgendamento);
        if (existente != null)
            return Ok(new DeclaracaoDTO
            {
                IdDeclaracao = existente.Iddeclaracao,
                IdAgendamento = existente.Idagendamento,
                Data = existente.DataAtendimento,
                Emitido = existente.Emitido,
                Codigo = existente.CodigoValidacao
            });

        var declaracao = new Declaracao
        {
            Idagendamento = dto.IdAgendamento,
            DataAtendimento = consulta.DataHora,
            Emitido = DateTime.Now,
            CodigoValidacao = Guid.NewGuid().ToString("N")[..12].ToUpper()
        };

        _context.Declaracaos.Add(declaracao);
        await _context.SaveChangesAsync();

        dto.IdDeclaracao = declaracao.Iddeclaracao;
        dto.Emitido = declaracao.Emitido;
        dto.Codigo = declaracao.CodigoValidacao;
        return Ok(dto);
    }
}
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
public class AlunosController : ControllerBase
{
    private readonly BdCctContext _context;

    public AlunosController(BdCctContext context)
    {
        _context = context;
    }

    [Authorize(Roles = "Psicologo")]
    [HttpGet]
    public async Task<ActionResult<IEnumerable<AlunoDTO>>> GetAlunos()
    {
        var alunos = await _context.Alunos
            .AsNoTracking()
            .Select(a => new AlunoDTO
            {
                Idalunos = a.Idalunos,
                Idusuario = a.Idusuario,
                Nome = a.Nome,
                NomeSocial = a.NomeSocial,
                DataNascimento = a.DataNascimento,
                Matricula = a.Matricula,
                SerieCurso = a.SerieCurso,
                Turno = a.Turno,
                Telefone = a.Telefone
            })
            .ToListAsync();

        return Ok(alunos);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<AlunoDTO>> GetAluno(int id)
    {
        if (!await _context.PodeVer(User, id)) return Forbid();
        var a = await _context.Alunos.FindAsync(id);
        if (a == null) return NotFound();

        return Ok(new AlunoDTO
        {
            Idalunos = a.Idalunos,
            Idusuario = a.Idusuario,
            Nome = a.Nome,
            NomeSocial = a.NomeSocial,
            DataNascimento = a.DataNascimento,
            Matricula = a.Matricula,
            SerieCurso = a.SerieCurso,
            Turno = a.Turno,
            Telefone = a.Telefone
        });
    }

    [Authorize(Roles = "Aluno")]
    [HttpPost]
    public async Task<ActionResult<AlunoDTO>> PostAluno([FromBody] AlunoDTO dto)
    {
        if (dto.Idusuario != User.UsuarioId()) return Forbid();
        var aluno = new Aluno
        {
            Idusuario = dto.Idusuario,
            Nome = dto.Nome,
            NomeSocial = dto.NomeSocial,
            DataNascimento = dto.DataNascimento,
            Matricula = dto.Matricula,
            SerieCurso = dto.SerieCurso,
            Turno = dto.Turno,
            Telefone = dto.Telefone
        };

        _context.Alunos.Add(aluno);
        await _context.SaveChangesAsync();

        dto.Idalunos = aluno.Idalunos;
        return CreatedAtAction(nameof(GetAluno), new { id = aluno.Idalunos }, dto);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> PutAluno(int id, [FromBody] AlunoDTO dto)
    {
        if (!await _context.PodeVer(User, id)) return Forbid();
        var aluno = await _context.Alunos.FindAsync(id);
        if (aluno == null) return NotFound();

        aluno.Nome = dto.Nome;
        aluno.NomeSocial = dto.NomeSocial;
        aluno.SerieCurso = dto.SerieCurso;
        aluno.Turno = dto.Turno;
        aluno.Telefone = dto.Telefone;

        await _context.SaveChangesAsync();
        return NoContent();
    }

    [Authorize(Roles = "Psicologo")]
    [HttpDelete("{id}")]

    public async Task<IActionResult> DeleteAluno(int id)
    {
        var aluno = await _context.Alunos.FindAsync(id);
        if (aluno == null) return NotFound();
        _context.Alunos.Remove(aluno);
        await _context.SaveChangesAsync();
        return NoContent();
    }
}
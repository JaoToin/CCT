using System.Security.Claims;
using Api_CCT.Models;
using Microsoft.EntityFrameworkCore;

namespace Api_CCT.Service;

public static class Acesso
{
    public static int UsuarioId(this ClaimsPrincipal u) =>
        int.Parse(u.FindFirstValue(ClaimTypes.NameIdentifier)!);

    // psicólogo vê qualquer aluno; aluno só o próprio cadastro
    public static async Task<bool> PodeVer(this BdCctContext db, ClaimsPrincipal u, int idAluno) =>
        u.IsInRole("Psicologo") ||
        await db.Alunos.AnyAsync(a => a.Idalunos == idAluno && a.Idusuario == u.UsuarioId());

    public static async Task<int> PsicologoId(this BdCctContext db, ClaimsPrincipal u)
    {
        var id = u.UsuarioId();
        return await db.Psicologos.Where(p => p.Idusuario == id)
            .Select(p => p.Idpsicologos).FirstOrDefaultAsync();
    }
}

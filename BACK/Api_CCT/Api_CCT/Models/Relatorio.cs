namespace Api_CCT.Models;

public partial class Relatorio
{
    public int Idrelatorio { get; set; }
    public int Idpsicologos { get; set; }
    public int Idalunos { get; set; }
    public string Tipo { get; set; } = "SESSAO";   // SESSAO (só da psicóloga) ou TECNICO
    public string Titulo { get; set; } = "";
    public string Demanda { get; set; } = "";
    public string Descricao { get; set; } = "";
    public string Conclusao { get; set; } = "";
    public bool Compartilhado { get; set; }        // só vale para TECNICO
    public bool Finalizado { get; set; }
    public DateTime CriadoEm { get; set; }
}

public partial class BdCctContext
{
    public virtual Microsoft.EntityFrameworkCore.DbSet<Relatorio> Relatorios { get; set; }
}

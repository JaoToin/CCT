public class RelatorioDTO
{
    public int IdRelatorio { get; set; }
    public int IdAluno { get; set; }
    public string Tipo { get; set; } = "SESSAO";
    public string Titulo { get; set; } = "";
    public string Demanda { get; set; } = "";
    public string Descricao { get; set; } = "";
    public string Conclusao { get; set; } = "";
    public bool Compartilhado { get; set; }
    public bool Finalizado { get; set; }
    public DateTime Data { get; set; }
}

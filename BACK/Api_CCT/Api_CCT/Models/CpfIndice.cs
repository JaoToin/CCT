using System.ComponentModel.DataAnnotations.Schema;

namespace Api_CCT.Models;

public partial class Psicologo
{
    [Column("cpf_indice")]
    public string? CpfIndice { get; set; }
}

public partial class Responsavel
{
    [Column("cpf_indice")]
    public string? CpfIndice { get; set; }
}
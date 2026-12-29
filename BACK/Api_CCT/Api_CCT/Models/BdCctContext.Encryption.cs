using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;

namespace Api_CCT.Models;

public partial class BdCctContext
{
    partial void OnModelCreatingPartial(ModelBuilder modelBuilder)
    {
        var conversor = new ValueConverter<string, string>(
            v => _crypto.Criptografar(v),
            v => _crypto.Descriptografar(v)
        );

        modelBuilder.Entity<Prontuario>(entity =>
        {
            entity.Property(e => e.Hipotese).HasConversion(conversor);
            entity.Property(e => e.PlanoAcao).HasConversion(conversor);
            entity.Property(e => e.RegistroEvolucao).HasConversion(conversor);
        });

        modelBuilder.Entity<Consultum>(entity =>
        {
            entity.Property(e => e.AutoDescricao).HasConversion(conversor);
        });

        modelBuilder.Entity<Aluno>(entity =>
        {
            entity.Property(e => e.Telefone).HasConversion(conversor);
        });

        modelBuilder.Entity<Contatosemergencium>(entity =>
        {
            entity.Property(e => e.TelefoneEmergencia).HasConversion(conversor);
        });

        modelBuilder.Entity<Psicologo>(entity =>
        {
            entity.Property(e => e.Cpf).HasConversion(conversor);
        });

        modelBuilder.Entity<Responsavel>(entity =>
        {
            entity.Property(e => e.Cpf).HasConversion(conversor);
            entity.Property(e => e.Telefone).HasConversion(conversor);
        });

        modelBuilder.Entity<Relatorio>(e =>
        {
            e.ToTable("relatorio");
            e.HasKey(r => r.Idrelatorio);
            e.Property(r => r.Idrelatorio).HasColumnName("idrelatorio");
            e.Property(r => r.Idpsicologos).HasColumnName("idpsicologos");
            e.Property(r => r.Idalunos).HasColumnName("idalunos");
            e.Property(r => r.Tipo).HasColumnName("tipo");
            e.Property(r => r.Titulo).HasColumnName("titulo");
            e.Property(r => r.Demanda).HasColumnName("demanda").HasConversion(conversor);
            e.Property(r => r.Descricao).HasColumnName("descricao").HasConversion(conversor);
            e.Property(r => r.Conclusao).HasColumnName("conclusao").HasConversion(conversor);
            e.Property(r => r.Compartilhado).HasColumnName("compartilhado");
            e.Property(r => r.Finalizado).HasColumnName("finalizado");
            e.Property(r => r.CriadoEm).HasColumnName("criado_em").ValueGeneratedOnAdd();
        });
    }
}
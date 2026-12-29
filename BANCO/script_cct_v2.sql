-- =====================================================================
-- CCT v2 — banco novo (MariaDB 10.4 / MySQL 8). Nomes de tabelas e colunas
-- mantidos para continuar compatível com a API atual.
-- Mudanças: colunas cifradas com tamanho suficiente, JSON -> TEXT,
-- regras de integridade (CHECK/UNIQUE), perfis novos, tabelas novas.
-- =====================================================================
SET FOREIGN_KEY_CHECKS = 0;
CREATE SCHEMA IF NOT EXISTS `bd_cct3` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `bd_cct3`;

-- Perfis: Aluno, Psicologo, AssistenteSocial, Gestor
CREATE TABLE IF NOT EXISTS `usuario` (
  `idusuario` INT NOT NULL AUTO_INCREMENT,
  `email` VARCHAR(100) NOT NULL,
  `senha_usuario` VARCHAR(250) NOT NULL,           -- hash BCrypt
  `perfil` VARCHAR(45) NOT NULL,
  `ativo` TINYINT NOT NULL DEFAULT 1,
  `aceito_lgpd` DATETIME NOT NULL,
  `versao_termo_lgpd` VARCHAR(20) NULL,
  `finalidade_lgpd` VARCHAR(120) NULL,
  PRIMARY KEY (`idusuario`),
  UNIQUE KEY `email_UNIQUE` (`email`),
  CONSTRAINT `ck_usuario_perfil` CHECK (`perfil` IN ('Aluno','Psicologo','AssistenteSocial','Gestor'))
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS `alunos` (
  `idalunos` INT NOT NULL AUTO_INCREMENT,
  `idusuario` INT NOT NULL,
  `nome` VARCHAR(100) NOT NULL,
  `nome_social` VARCHAR(100) NULL,
  `data_nascimento` DATE NOT NULL,
  `matricula` VARCHAR(100) NOT NULL,
  `serie_curso` VARCHAR(45) NOT NULL,
  `turno` VARCHAR(45) NOT NULL,
  `telefone` VARCHAR(255) NOT NULL,                -- cifrado (AES)
  PRIMARY KEY (`idalunos`),
  UNIQUE KEY `matricula_UNIQUE` (`matricula`),
  UNIQUE KEY `alunos_idusuario_UNIQUE` (`idusuario`),
  CONSTRAINT `fk_alunos_usuario1` FOREIGN KEY (`idusuario`) REFERENCES `usuario` (`idusuario`)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS `responsavel` (
  `idresponsavel` INT NOT NULL AUTO_INCREMENT,
  `idalunos` INT NOT NULL,
  `nome_responsavel` VARCHAR(100) NOT NULL,
  `cpf` VARCHAR(255) NOT NULL,                     -- cifrado
  `cpf_indice` CHAR(64) NULL,                      -- HMAC do CPF, para busca e unicidade
  `email` VARCHAR(100) NOT NULL,
  `telefone` VARCHAR(255) NOT NULL,                -- cifrado
  PRIMARY KEY (`idresponsavel`),
  UNIQUE KEY `responsavel_aluno_cpf_UNIQUE` (`idalunos`,`cpf_indice`),
  KEY `fk_responsavel_alunos1_idx` (`idalunos`),
  CONSTRAINT `fk_responsavel_alunos1` FOREIGN KEY (`idalunos`) REFERENCES `alunos` (`idalunos`)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS `contatosemergencia` (
  `idcontatosemergencia` INT NOT NULL AUTO_INCREMENT,
  `idalunos` INT NOT NULL,
  `telefone_emergencia` VARCHAR(255) NOT NULL,     -- cifrado
  `parentesco_emergencia` VARCHAR(45) NOT NULL,
  `nome_emergencia` VARCHAR(100) NOT NULL,
  PRIMARY KEY (`idcontatosemergencia`),
  KEY `fk_contatosemergencia_alunos1_idx` (`idalunos`),
  CONSTRAINT `fk_contatosemergencia_alunos1` FOREIGN KEY (`idalunos`) REFERENCES `alunos` (`idalunos`)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS `psicologos` (
  `idpsicologos` INT NOT NULL AUTO_INCREMENT,
  `idusuario` INT NOT NULL,
  `nome_psicologo` VARCHAR(100) NOT NULL,
  `cpf` VARCHAR(255) NOT NULL,                     -- cifrado
  `cpf_indice` CHAR(64) NULL,
  `crp_numero` VARCHAR(45) NOT NULL,
  `crp_uf` VARCHAR(45) NOT NULL,
  PRIMARY KEY (`idpsicologos`),
  UNIQUE KEY `psicologos_cpf_indice_UNIQUE` (`cpf_indice`),
  UNIQUE KEY `crp_numero_UNIQUE` (`crp_numero`),
  UNIQUE KEY `psicologos_idusuario_UNIQUE` (`idusuario`),
  CONSTRAINT `fk_psicologos_usuario1` FOREIGN KEY (`idusuario`) REFERENCES `usuario` (`idusuario`)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS `agenda` (
  `idagenda` INT NOT NULL AUTO_INCREMENT,
  `idpsicologos` INT NOT NULL,
  `dia_semana` INT NOT NULL,                       -- 2 = segunda ... 6 = sexta
  `hora` TIME NOT NULL,
  `local_unidade` VARCHAR(100) NOT NULL,
  `status_agenda` VARCHAR(45) NOT NULL DEFAULT 'DISPONIVEL',
  PRIMARY KEY (`idagenda`),
  UNIQUE KEY `agenda_horario_UNIQUE` (`idpsicologos`,`dia_semana`,`hora`),
  CONSTRAINT `ck_agenda_dia` CHECK (`dia_semana` BETWEEN 1 AND 7),
  CONSTRAINT `ck_agenda_status` CHECK (`status_agenda` IN ('DISPONIVEL','INDISPONIVEL','OCUPADO')),
  CONSTRAINT `fk_agenda_psicologos1` FOREIGN KEY (`idpsicologos`) REFERENCES `psicologos` (`idpsicologos`)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS `consulta` (
  `idagendamento` INT NOT NULL AUTO_INCREMENT,
  `idalunos` INT NOT NULL,
  `idagenda` INT NOT NULL,
  `idpsicologos` INT NOT NULL,
  `data_hora` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,   -- data e hora do atendimento
  `status` VARCHAR(45) NOT NULL,
  `checkin_emocional` VARCHAR(100) NOT NULL,
  `auto_descricao` TEXT NULL,                      -- cifrado
  `nivel_urgencia` INT NOT NULL DEFAULT 1,
  -- horário ocupado por consulta ativa: impede dupla reserva no próprio banco
  `slot_ativo` INT GENERATED ALWAYS AS (CASE WHEN `status` IN ('CANCELADA','REALIZADA') THEN NULL ELSE `idagenda` END) STORED,
  PRIMARY KEY (`idagendamento`),
  UNIQUE KEY `consulta_slot_ativo_UNIQUE` (`slot_ativo`),
  KEY `fk_agendamento_alunos1_idx` (`idalunos`),
  KEY `idx_consulta_psi_data` (`idpsicologos`,`data_hora`),
  KEY `fk_agendamento_agenda1_idx` (`idagenda`),
  CONSTRAINT `ck_consulta_status` CHECK (`status` IN ('AGENDADO','AGENDADA','REALIZADA','CANCELADA')),
  CONSTRAINT `ck_consulta_urgencia` CHECK (`nivel_urgencia` BETWEEN 1 AND 3),
  CONSTRAINT `fk_agendamento_alunos1` FOREIGN KEY (`idalunos`) REFERENCES `alunos` (`idalunos`),
  CONSTRAINT `fk_agendamento_psicologos1` FOREIGN KEY (`idpsicologos`) REFERENCES `psicologos` (`idpsicologos`),
  CONSTRAINT `fk_agendamento_agenda1` FOREIGN KEY (`idagenda`) REFERENCES `agenda` (`idagenda`)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS `prontuario` (
  `idprontuario` INT NOT NULL AUTO_INCREMENT,
  `idpsicologos` INT NOT NULL,
  `idalunos` INT NOT NULL,
  `idagendamento` INT NOT NULL,
  `numero_sessao` INT NOT NULL,
  `registro_evolucao` TEXT NOT NULL,               -- cifrado
  `hipotese` TEXT NOT NULL,                        -- cifrado
  `plano_acao` TEXT NOT NULL,                      -- cifrado
  `criado_em` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `atualizado_em` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`idprontuario`),
  UNIQUE KEY `prontuario_sessao_UNIQUE` (`idpsicologos`,`idalunos`,`numero_sessao`),
  KEY `fk_prontuario_alunos1_idx` (`idalunos`),
  KEY `fk_prontuario_agendamento1_idx` (`idagendamento`),
  CONSTRAINT `fk_prontuario_psicologos1` FOREIGN KEY (`idpsicologos`) REFERENCES `psicologos` (`idpsicologos`),
  CONSTRAINT `fk_prontuario_alunos1` FOREIGN KEY (`idalunos`) REFERENCES `alunos` (`idalunos`),
  CONSTRAINT `fk_prontuario_agendamento1` FOREIGN KEY (`idagendamento`) REFERENCES `consulta` (`idagendamento`)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS `redeApoio` (
  `idredeApoio` INT NOT NULL AUTO_INCREMENT,
  `nome_instituicao` VARCHAR(250) NOT NULL,
  `tipo_servico` VARCHAR(100) NOT NULL,
  `especialidade` TEXT NOT NULL,                   -- era JSON; a tela envia texto livre
  `endereco` VARCHAR(250) NOT NULL,
  `telefone` VARCHAR(45) NOT NULL,
  `atendimento_gratuito` TINYINT NOT NULL DEFAULT 0,
  PRIMARY KEY (`idredeApoio`)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS `encaminhamento` (
  `idencaminhamento` INT NOT NULL AUTO_INCREMENT,
  `idpsicologos` INT NOT NULL,
  `idredeApoio` INT NOT NULL,
  `idalunos` INT NOT NULL,
  `tipo_profissional` VARCHAR(45) NOT NULL,
  `motivo_tecnico` VARCHAR(250) NOT NULL,
  `prioridade` VARCHAR(45) NOT NULL,
  `data_emissao` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`idencaminhamento`),
  KEY `fk_encaminhamento_psicologos1_idx` (`idpsicologos`),
  KEY `fk_encaminhamento_redeApoio1_idx` (`idredeApoio`),
  KEY `fk_encaminhamento_alunos1_idx` (`idalunos`),
  CONSTRAINT `ck_encaminhamento_prioridade` CHECK (`prioridade` IN ('baixa','média','alta')),
  CONSTRAINT `fk_encaminhamento_psicologos1` FOREIGN KEY (`idpsicologos`) REFERENCES `psicologos` (`idpsicologos`),
  CONSTRAINT `fk_encaminhamento_redeApoio1` FOREIGN KEY (`idredeApoio`) REFERENCES `redeApoio` (`idredeApoio`),
  CONSTRAINT `fk_encaminhamento_alunos1` FOREIGN KEY (`idalunos`) REFERENCES `alunos` (`idalunos`)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS `declaracao` (
  `iddeclaracao` INT NOT NULL AUTO_INCREMENT,
  `idagendamento` INT NOT NULL,
  `data_atendimento` DATETIME NOT NULL,
  `emitido` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `codigo_validacao` VARCHAR(45) NOT NULL,
  PRIMARY KEY (`iddeclaracao`),
  UNIQUE KEY `codigo_validacao_UNIQUE` (`codigo_validacao`),
  UNIQUE KEY `declaracao_consulta_UNIQUE` (`idagendamento`),   -- uma declaração por atendimento
  CONSTRAINT `fk_declaracao_agendamento1` FOREIGN KEY (`idagendamento`) REFERENCES `consulta` (`idagendamento`)
) ENGINE=InnoDB;

-- ----- Novas (relatórios, já usada pela API nova) -----
CREATE TABLE IF NOT EXISTS `relatorio` (
  `idrelatorio` INT NOT NULL AUTO_INCREMENT,
  `idpsicologos` INT NOT NULL,
  `idalunos` INT NOT NULL,
  `tipo` VARCHAR(10) NOT NULL,                     -- SESSAO (só da psicóloga) | TECNICO
  `titulo` VARCHAR(120) NOT NULL,
  `demanda` TEXT NOT NULL,                         -- cifrado
  `descricao` TEXT NOT NULL,                       -- cifrado
  `conclusao` TEXT NOT NULL,                       -- cifrado
  `compartilhado` TINYINT NOT NULL DEFAULT 0,
  `finalizado` TINYINT NOT NULL DEFAULT 0,
  `criado_em` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`idrelatorio`),
  KEY `idx_relatorio_aluno` (`idalunos`,`idpsicologos`),
  CONSTRAINT `ck_relatorio_tipo` CHECK (`tipo` IN ('SESSAO','TECNICO')),
  CONSTRAINT `ck_relatorio_compartilhado` CHECK (`compartilhado` = 0 OR `tipo` = 'TECNICO'),
  CONSTRAINT `fk_relatorio_psicologos` FOREIGN KEY (`idpsicologos`) REFERENCES `psicologos` (`idpsicologos`),
  CONSTRAINT `fk_relatorio_alunos` FOREIGN KEY (`idalunos`) REFERENCES `alunos` (`idalunos`)
) ENGINE=InnoDB;

-- ----- Novas, ainda sem uso no código (pedidos do edital) -----
CREATE TABLE IF NOT EXISTS `categoria_demanda` (
  `idcategoria` INT NOT NULL AUTO_INCREMENT,
  `nome` VARCHAR(120) NOT NULL,
  PRIMARY KEY (`idcategoria`),
  UNIQUE KEY `categoria_nome_UNIQUE` (`nome`)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS `consulta_demanda` (       -- seleção múltipla por atendimento
  `idagendamento` INT NOT NULL,
  `idcategoria` INT NOT NULL,
  `complemento` VARCHAR(250) NULL,
  PRIMARY KEY (`idagendamento`,`idcategoria`),
  CONSTRAINT `fk_cd_consulta` FOREIGN KEY (`idagendamento`) REFERENCES `consulta` (`idagendamento`),
  CONSTRAINT `fk_cd_categoria` FOREIGN KEY (`idcategoria`) REFERENCES `categoria_demanda` (`idcategoria`)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS `auditoria` (               -- histórico de alterações e acessos
  `idauditoria` BIGINT NOT NULL AUTO_INCREMENT,
  `idusuario` INT NULL,
  `acao` VARCHAR(30) NOT NULL,
  `entidade` VARCHAR(45) NOT NULL,
  `id_registro` INT NULL,
  `data_hora` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`idauditoria`),
  KEY `idx_auditoria_entidade` (`entidade`,`id_registro`)
) ENGINE=InnoDB;

INSERT IGNORE INTO `categoria_demanda` (`nome`) VALUES
('Dificuldades de aprendizagem e adaptação escolar'),
('Faltas frequentes, risco de evasão e abandono'),
('Conflitos familiares e dificuldades de convivência'),
('Vulnerabilidade socioeconômica'),
('Violência, negligência ou suspeita de violação de direitos'),
('Bullying, discriminação e conflitos interpessoais'),
('Sofrimento emocional e dificuldades comportamentais'),
('Acessibilidade, inclusão e apoio educacional'),
('Dificuldade de acesso a serviços e políticas públicas'),
('Outras demandas identificadas no acolhimento');

SET FOREIGN_KEY_CHECKS = 1;

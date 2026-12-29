// src/app/Utils/pdf.ts — abre a impressão; escolha "Salvar como PDF"
const esc = (v: unknown) => String(v ?? '').replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

export function gerarPdf(titulo: string, campos: [string, unknown][], texto = '', opts: { numero?: string } = {}) {
  const f = document.createElement('iframe');
  f.style.cssText = 'position:fixed;width:0;height:0;border:0';
  const agora = new Date().toLocaleString('pt-BR');
  f.srcdoc = `<meta charset="utf-8"><title>${esc(titulo)}</title>
  <style>
    @page { margin: 18mm 16mm; }
    body { font-family: Arial, Helvetica, sans-serif; color: #30233b; margin: 0; line-height: 1.55; }
    .topo { background: #4b176f; color: #fff; padding: 18px 24px; border-radius: 8px; display: flex; justify-content: space-between; align-items: center; }
    .topo b { font-size: 20px; } .topo small { opacity: .85; display: block; }
    h2 { color: #4b176f; margin: 26px 0 4px; font-size: 22px; }
    .num { color: #76677f; font-size: 12px; margin-bottom: 14px; }
    .texto { margin: 12px 0 18px; font-size: 14px; }
    table { width: 100%; border-collapse: collapse; font-size: 14px; }
    td { padding: 9px 10px; border-bottom: 1px solid #e8dff0; vertical-align: top; }
    td:first-child { width: 32%; color: #4b176f; font-weight: bold; background: #faf6fc; }
    .assin { margin-top: 70px; display: flex; gap: 40px; }
    .assin div { flex: 1; border-top: 1px solid #30233b; padding-top: 6px; text-align: center; font-size: 12px; }
    .rodape { margin-top: 40px; font-size: 11px; color: #76677f; border-top: 1px solid #e8dff0; padding-top: 8px; }
  </style>
  <body>
    <div class="topo"><div><b>Cuidar, Conviver e Transformar</b><small>Psicologia na Escola</small></div><small>${esc(agora)}</small></div>
    <h2>${esc(titulo)}</h2>
    ${opts.numero ? `<div class="num">Documento nº ${esc(opts.numero)}</div>` : ''}
    ${texto ? `<p class="texto">${esc(texto)}</p>` : ''}
    <table>${campos.filter(([, v]) => v !== '' && v != null).map(([r, v]) => `<tr><td>${esc(r)}</td><td>${esc(v)}</td></tr>`).join('')}</table>
    <div class="assin"><div>Profissional responsável</div><div>Estudante ou responsável</div></div>
    <div class="rodape">Documento confidencial, protegido pela LGPD e pelo ECA. Uso restrito às finalidades do atendimento.</div>`;
  f.onload = () => {
    f.contentWindow!.onafterprint = () => f.remove();
    f.contentWindow!.print();
  };
  document.body.appendChild(f);
}

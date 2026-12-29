// src/app/Utils/pdf.ts — abre a impressão; escolha "Salvar como PDF"
const esc = (v: unknown) => String(v ?? '').replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

export function gerarPdf(titulo: string, campos: [string, unknown][], texto = '') {
  const f = document.createElement('iframe');
  f.style.cssText = 'position:fixed;width:0;height:0;border:0';
  f.srcdoc = `<meta charset="utf-8"><title>${esc(titulo)}</title>
  <body style="font-family:Arial;padding:40px;line-height:1.6">
  <h2>CCT — Cuidar, Conviver e Transformar</h2><h3>${esc(titulo)}</h3><p>${esc(texto)}</p>
  ${campos.map(([r, v]) => `<p><b>${esc(r)}:</b> ${esc(v)}</p>`).join('')}
  <br><br><p>______________________________<br>Assinatura do profissional responsável</p>`;
  f.onload = () => {
    f.contentWindow!.onafterprint = () => f.remove();
    f.contentWindow!.print();
  };
  document.body.appendChild(f);
}

import { Component } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AutenticacaoService } from '../../../services/autenticacao';

@Component({
  selector: 'app-menu-gestor',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `<header class="topo"><div class="in">
    <strong class="marca">CCT <small>Gestão</small></strong>
    <nav>
      <a routerLink="/gestao/dashboard" routerLinkActive="ativo">Dashboard</a>
      <a routerLink="/gestao/relatorios" routerLinkActive="ativo">Relatórios técnicos</a>
    </nav>
    <span class="nome">{{ nome }}</span>
    <button type="button" (click)="sair()">Sair</button>
  </div></header>`,
  styles: [`.topo{background:#fff;box-shadow:0 2px 12px rgba(75,23,111,.08);position:sticky;top:0;z-index:50}
  .in{width:min(1200px,calc(100% - 48px));margin:0 auto;min-height:78px;display:flex;align-items:center;gap:24px;flex-wrap:wrap}
  .marca{color:var(--roxo,#4b176f);font-size:22px}.marca small{color:#76677f;font-weight:400;font-size:13px;margin-left:6px}
  nav{display:flex;gap:6px;flex:1;flex-wrap:wrap}nav a{padding:10px 16px;border-radius:12px;color:var(--roxo,#4b176f);font-weight:600;text-decoration:none}
  nav a:hover{background:#f3eaf7}nav a.ativo{background:var(--roxo,#4b176f);color:#fff}
  .nome{color:#76677f;font-size:14px}
  button{border:1.5px solid var(--roxo,#4b176f);background:transparent;color:var(--roxo,#4b176f);border-radius:12px;padding:9px 18px;font:inherit;font-weight:600;cursor:pointer}
  button:hover{background:#f65b9b;border-color:#f65b9b;color:#fff}`],
})
export class MenuGestor {
  nome = localStorage.getItem('cct_nome') || 'Gestão';
  constructor(private auth: AutenticacaoService, private router: Router) {}
  sair() { this.auth.sair(); this.router.navigate(['/CadastroLogin']); }
}



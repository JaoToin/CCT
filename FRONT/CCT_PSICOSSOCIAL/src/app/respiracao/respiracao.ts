import { Component, OnDestroy, computed, signal } from '@angular/core';

type Fase = 'pronto' | 'inspire' | 'solte' | 'fim';

@Component({
  selector: 'app-respiracao',
  standalone: true,
  templateUrl: './respiracao.html',
  styleUrl: './respiracao.css',
})
export class Respiracao implements OnDestroy {
  readonly total = 5;            // ciclos por sessão
  fase = signal<Fase>('pronto');
  ciclos = signal(0);
  ativo = computed(() => this.fase() === 'inspire' || this.fase() === 'solte');
  duracao = computed(() => (this.fase() === 'inspire' ? 4 : this.fase() === 'solte' ? 6 : 1));
  rotulo = computed(() => ({
    pronto: 'Pronto?', inspire: 'Inspire', solte: 'Solte', fim: 'Muito bem',
  }[this.fase()]));
  private t: any;

  alternar() {
    if (this.ativo()) { this.parar(); return; }
    this.ciclos.set(0);
    this.passo('inspire');
  }

  private passo(f: 'inspire' | 'solte') {
    this.fase.set(f);
    this.t = setTimeout(() => {
      if (f === 'inspire') return this.passo('solte');
      this.ciclos.update((c) => c + 1);
      if (this.ciclos() >= this.total) { this.fase.set('fim'); return; }
      this.passo('inspire');
    }, (f === 'inspire' ? 4 : 6) * 1000);
  }

  private parar() { clearTimeout(this.t); this.fase.set('pronto'); }
  ngOnDestroy() { clearTimeout(this.t); }
}

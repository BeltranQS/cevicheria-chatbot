
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-pedido-confirmado',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './pedido-confirmado.html',
  styleUrl: './pedido-confirmado.scss'
})
export class PedidoConfirmado implements OnInit {

  pedido: any = null;

  constructor(private router: Router) {}

  ngOnInit(): void {
    const datos = localStorage.getItem('pedidoConfirmado');

    if (!datos) {
      this.router.navigate(['/menu']);
      return;
    }

    this.pedido = JSON.parse(datos);
  }
}

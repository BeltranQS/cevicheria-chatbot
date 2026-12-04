
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { ChatbotService } from '../../services/chatbot.service';

interface MensajeChat {
  tipo: 'usuario' | 'asistente';
  contenido: string;
}

@Component({
  selector: 'app-chatbot',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './chatbot.html',
  styleUrl: './chatbot.scss'
})
export class Chatbot {

  abierto = false;
  cargando = false;
  mensaje = '';

  mensajes: MensajeChat[] = [
    {
      tipo: 'asistente',
      contenido: '¡Hola! 👋 Bienvenido a Saulito el Dulce. Soy tu asistente virtual. ¿En qué puedo ayudarte hoy?'
    }
  ];

  constructor(
    private chatbotService: ChatbotService
  ) {}

  abrirChat(): void {
    this.abierto = true;
  }

  cerrarChat(): void {
    this.abierto = false;
  }

  enviarMensaje(): void {

    const texto = this.mensaje.trim();

    if (!texto || this.cargando) {
      return;
    }

    // Mostrar mensaje del cliente.
    this.mensajes.push({
      tipo: 'usuario',
      contenido: texto
    });

    this.mensaje = '';
    this.cargando = true;

    // Enviar mensaje a Spring Boot y Ollama.
    this.chatbotService.enviarMensaje(texto).subscribe({

      next: (respuesta) => {

        this.mensajes.push({
          tipo: 'asistente',
          contenido: respuesta.respuesta
        });

        this.cargando = false;
      },

      error: (error) => {

        console.error('Error en el chatbot:', error);

        this.mensajes.push({
          tipo: 'asistente',
          contenido: 'Lo siento, en este momento no puedo responder. Por favor, intenta nuevamente.'
        });

        this.cargando = false;
      }

    });
  }

}

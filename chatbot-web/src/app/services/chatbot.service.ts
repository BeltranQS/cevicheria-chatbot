import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ChatMensajeResponse {
  respuesta: string;
}

@Injectable({
  providedIn: 'root'
})
export class ChatbotService {

  private apiUrl =
    'http://localhost:8080/api/chatbot/mensaje';

  constructor(private http: HttpClient) {}

  enviarMensaje(mensaje: string):
    Observable<ChatMensajeResponse> {

    return this.http.post<ChatMensajeResponse>(
      this.apiUrl,
      { mensaje }
    );
  }
}
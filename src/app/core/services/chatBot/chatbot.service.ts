import { Injectable, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';
import { Message } from '../../models/message.model';

@Injectable({
  providedIn: 'root'
})
export class ChatbotService {

  private platformId = inject(PLATFORM_ID);

  private responses = [
    { keywords: ['price', 'cost', 'pricing'], response: 'Our pricing starts at $9.99/month' },
    { keywords: ['hello', 'hi', 'hey'], response: 'Hello! How can I assist you today?' },
    { keywords: ['help', 'support'], response: 'I\'m here to help. What can I do for you?' },
    { keywords: ['features', 'services'], response: 'We offer cloud storage, real-time sync, and 24/7 support' }
  ];

  // ---------------- CHAT LOGIC ----------------
  getResponse(message: string): Observable<string> {
    const lower = message.toLowerCase();

    const match = this.responses.find(r =>
      r.keywords.some(k => lower.includes(k))
    );

    const response = match
      ? match.response
      : "Sorry, I didn't understand that.";

    return of(response).pipe(delay(1000));
  }

  // ---------------- STORAGE ----------------
  private isBrowser(): boolean {
    return isPlatformBrowser(this.platformId);
  }

  getMessages(): Message[] {
    if (!this.isBrowser()) return [];

    const data = localStorage.getItem('chat');
    return data ? JSON.parse(data) : [];
  }

  saveMessages(messages: Message[]): void {
    if (!this.isBrowser()) return;

    localStorage.setItem('chat', JSON.stringify(messages));
  }
}
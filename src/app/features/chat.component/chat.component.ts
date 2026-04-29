import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormControl } from '@angular/forms';
import { Message } from '../../core/models/message.model';
import { ChatbotService } from '../../core/services/chatBot/chatbot.service';
import { takeUntil, finalize } from 'rxjs/operators';
import { Subject } from 'rxjs';

import { MatCardModule } from '@angular/material/card';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatToolbarModule,
  ],
  templateUrl: './chat.component.html',
  styleUrls: ['./chat.component.css'],
})
export class ChatComponent implements OnInit, OnDestroy {
  messages: Message[] = [];
  messageForm = new FormGroup({
    input: new FormControl<string>('', { nonNullable: true }),
  });
  loading = false;
  private readonly destroy$ = new Subject<void>();

  constructor(
    private chatbotService: ChatbotService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.messages = this.chatbotService.getMessages();
  }

  get inputControl(): FormControl<string> {
    return this.messageForm.get('input') as FormControl<string>;
  }

  sendMessage(): void {
    const value = this.inputControl.value.trim();
    if (!value || this.loading) return;
    this.addMessage(value, 'user');

    this.inputControl.setValue('');
    this.loading = true;

    this.chatbotService
      .getResponse(value)
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => (this.loading = false)),
      )
      .subscribe({
        next: (response) => {
          this.loading = false;
          this.addMessage(response, 'bot');
          this.cdr.detectChanges();
        },
        error: () => {
          this.loading = false;
          this.addMessage('Error occurred. Please try again.', 'bot');
          this.cdr.detectChanges();
        },
      });
  }

  private addMessage(text: string, sender: 'user' | 'bot'): void {
    this.messages.push({
      text,
      sender,
      timestamp: new Date(),
    });

    this.chatbotService.saveMessages(this.messages);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}

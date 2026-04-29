import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChatComponent } from './chat.component';
import { ChatbotService } from '../../core/services/chatBot/chatbot.service';
import { of, throwError } from 'rxjs';

describe('ChatComponent (Jest)', () => {
  let component: ChatComponent;
  let fixture: ComponentFixture<ChatComponent>;
  let chatbotServiceMock: jest.Mocked<ChatbotService>;

  beforeEach(async () => {
    chatbotServiceMock = {
      getResponse: jest.fn(),
      getMessages: jest.fn(),
      saveMessages: jest.fn(),
    } as any;

    await TestBed.configureTestingModule({
      imports: [ChatComponent],
      providers: [
        { provide: ChatbotService, useValue: chatbotServiceMock }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ChatComponent);
    component = fixture.componentInstance;

    chatbotServiceMock.getMessages.mockReturnValue([]);

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // ✅ TEST 1 — send message success
  it('should send message and receive bot response', () => {
    chatbotServiceMock.getResponse.mockReturnValue(of('Hello back'));

    component.messageForm.setValue({ input: 'hello' });

    component.sendMessage();

    expect(component.messages.length).toBe(2);
    expect(component.messages[0].text).toBe('hello');
    expect(component.messages[1].text).toBe('Hello back');
    expect(chatbotServiceMock.getResponse).toHaveBeenCalledWith('hello');
  });

  // ✅ TEST 2 — empty input
  it('should not send empty message', () => {
    component.messageForm.setValue({ input: '' });

    component.sendMessage();

    expect(component.messages.length).toBe(0);
    expect(chatbotServiceMock.getResponse).not.toHaveBeenCalled();
  });

  // ✅ TEST 3 — error case
  it('should handle error response', () => {
    chatbotServiceMock.getResponse.mockReturnValue(
      throwError(() => new Error('fail'))
    );

    component.messageForm.setValue({ input: 'hello' });

    component.sendMessage();

    expect(component.messages.length).toBe(2);
    expect(component.messages[1].text).toBe(
      'Error occurred. Please try again.'
    );
  });
});
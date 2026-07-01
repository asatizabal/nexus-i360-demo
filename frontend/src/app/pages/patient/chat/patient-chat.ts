import { Component, OnInit, signal, ElementRef, ViewChild, AfterViewChecked } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PatientApiService } from '../../../core/services/patient-api.service';

@Component({
  selector: 'app-patient-chat',
  standalone: true,
  imports: [CommonModule, DatePipe, FormsModule],
  template: `
    <div class="chat-page">
      <!-- Chat header -->
      <div class="chat-header">
        <div class="chat-title">
          <div class="avatar" [class.ai]="mode() === 'ai'">
            <i class="{{ mode() === 'ai' ? 'fi fi-rr-brain' : 'fi fi-rr-user' }}"></i>
          </div>
          <div>
            <h3>{{ mode() === 'ai' ? 'Asistente IA' : caseManager()?.name || 'Mi Gestor de Caso' }}</h3>
            <span class="status-text">{{ mode() === 'ai' ? 'Chatbot inteligente' : 'Gestor de caso asignado' }}</span>
          </div>
        </div>
        <div class="mode-toggle">
          <button [class.active]="mode() === 'ai'" (click)="switchMode('ai')"><i class="fi fi-rr-brain"></i> IA</button>
          <button [class.active]="mode() === 'gestor'" (click)="switchMode('gestor')"><i class="fi fi-rr-user"></i> Gestor</button>
        </div>
      </div>

      <!-- Messages area -->
      <div class="chat-messages" #messagesContainer>
        @if (loadingMessages()) {
          <div class="loading">Cargando mensajes...</div>
        }

        @if (mode() === 'ai' && messages().length === 0 && !loadingMessages()) {
          <div class="welcome-ai">
            <div class="welcome-icon"><i class="fi fi-rr-brain"></i></div>
            <h4>Asistente IA de Nueva EPS</h4>
            <p>Pregúntame sobre copagos, cuotas moderadoras, autorizaciones, derechos del paciente y más.</p>
            <div class="quick-questions">
              @for (q of quickQuestions; track q) {
                <button (click)="askQuick(q)">{{ q }}</button>
              }
            </div>
          </div>
        }

        @for (msg of messages(); track msg.id || $index) {
          <div class="message" [class.sent]="msg.is_from_patient" [class.received]="!msg.is_from_patient" [class.ai-msg]="msg.type === 'ai_response'">
            @if (!msg.is_from_patient) {
              <div class="msg-avatar">
                <i class="{{ msg.type === 'ai_response' ? 'fi fi-rr-brain' : 'fi fi-rr-user' }}"></i>
              </div>
            }
            <div class="msg-bubble">
              <p>{{ msg.message }}</p>
              <span class="msg-time">{{ msg.created_at | date:'h:mm a' }}</span>
            </div>
          </div>
        }

        @if (sending()) {
          <div class="message received ai-msg">
            <div class="msg-avatar"><i class="fi fi-rr-brain"></i></div>
            <div class="msg-bubble typing">
              <span class="dot"></span><span class="dot"></span><span class="dot"></span>
            </div>
          </div>
        }
      </div>

      <!-- Input area -->
      <div class="chat-input">
        <input type="text" [(ngModel)]="inputText" (keydown.enter)="sendMessage()" [placeholder]="mode() === 'ai' ? 'Escribe tu pregunta...' : 'Escribe un mensaje...'" [disabled]="sending()">
        <button (click)="sendMessage()" [disabled]="sending() || !inputText.trim()" class="btn-send">
          <i class="fi fi-rr-paper-plane"></i>
        </button>
      </div>

      <!-- Case manager info (if gestor mode) -->
      @if (mode() === 'gestor' && caseManager()) {
        <div class="gestor-info">
          <i class="fi fi-rr-info"></i>
          Tu gestor asignado: <strong>{{ caseManager().name }}</strong> · {{ caseManager().email }}
        </div>
      }
      @if (mode() === 'gestor' && !caseManager() && !loadingCM()) {
        <div class="gestor-info warning">
          <i class="fi fi-rr-triangle-warning"></i>
          No tienes un gestor de caso asignado aún. Usa el asistente IA mientras tanto.
        </div>
      }
    </div>
  `,
  styles: [`
    :host { display: flex; flex-direction: column; height: calc(100vh - 56px - 64px); }
    .chat-page { display: flex; flex-direction: column; height: 100%; max-width: 800px; margin: 0 auto; width: 100%; }

    .chat-header {
      background: #fff; padding: 0.75rem 1rem; border-bottom: 1px solid #e8e8e8; display: flex; justify-content: space-between; align-items: center; flex-shrink: 0;
    }
    .chat-title { display: flex; align-items: center; gap: 0.75rem;
      h3 { margin: 0; font-size: 0.95rem; color: #333; }
      .status-text { font-size: 0.75rem; color: #999; }
    }
    .avatar { width: 38px; height: 38px; border-radius: 50%; background: #e0f2f1; display: flex; align-items: center; justify-content: center;
      i { color: #00796b; font-size: 1rem; }
      &.ai { background: linear-gradient(135deg, #00b894, #00796b);
        i { color: #fff; }
      }
    }
    .mode-toggle { display: flex; border: 1px solid #ddd; border-radius: 8px; overflow: hidden;
      button { padding: 0.4rem 0.6rem; border: none; background: #fff; color: #666; font-size: 0.75rem; cursor: pointer; display: flex; align-items: center; gap: 0.3rem;
        &.active { background: #00b894; color: #fff; }
      }
    }

    .chat-messages { flex: 1; overflow-y: auto; padding: 1rem; display: flex; flex-direction: column; gap: 0.5rem; background: #f5f7fa; }
    .loading { text-align: center; color: #999; padding: 2rem; font-size: 0.9rem; }

    .welcome-ai { text-align: center; padding: 2rem 1rem;
      .welcome-icon { width: 60px; height: 60px; border-radius: 50%; background: linear-gradient(135deg, #00b894, #00796b); display: inline-flex; align-items: center; justify-content: center; margin-bottom: 1rem;
        i { font-size: 1.5rem; color: #fff; }
      }
      h4 { margin: 0 0 0.5rem; color: #333; }
      p { margin: 0 0 1rem; font-size: 0.85rem; color: #666; line-height: 1.5; }
    }
    .quick-questions { display: flex; flex-wrap: wrap; gap: 0.5rem; justify-content: center;
      button { padding: 0.5rem 0.75rem; background: #fff; border: 1px solid #ddd; border-radius: 20px; font-size: 0.78rem; color: #555; cursor: pointer;
        &:hover { border-color: #00b894; color: #00b894; }
      }
    }

    .message { display: flex; gap: 0.5rem; max-width: 85%; align-items: flex-end;
      &.sent { align-self: flex-end; flex-direction: row-reverse; }
      &.received { align-self: flex-start; }
    }
    .msg-avatar { width: 28px; height: 28px; border-radius: 50%; background: #e0f2f1; display: flex; align-items: center; justify-content: center; flex-shrink: 0;
      i { font-size: 0.75rem; color: #00796b; }
    }
    .ai-msg .msg-avatar { background: linear-gradient(135deg, #00b894, #00796b);
      i { color: #fff; }
    }
    .msg-bubble { padding: 0.65rem 0.9rem; border-radius: 16px; position: relative;
      p { margin: 0; font-size: 0.9rem; line-height: 1.5; white-space: pre-wrap; }
      .msg-time { font-size: 0.65rem; color: #999; margin-top: 0.25rem; display: block; }
    }
    .sent .msg-bubble { background: #00b894; color: #fff; border-bottom-right-radius: 4px;
      .msg-time { color: rgba(255,255,255,0.7); text-align: right; }
    }
    .received .msg-bubble { background: #fff; color: #333; border-bottom-left-radius: 4px; box-shadow: 0 1px 4px rgba(0,0,0,0.06); }
    .ai-msg .msg-bubble { background: #f0fdf4; border: 1px solid #b2dfdb; }

    .typing { display: flex; align-items: center; gap: 4px; padding: 0.75rem 1.2rem; }
    .dot { width: 8px; height: 8px; border-radius: 50%; background: #00b894; animation: bounce 1.4s infinite ease-in-out;
      &:nth-child(1) { animation-delay: 0s; }
      &:nth-child(2) { animation-delay: 0.2s; }
      &:nth-child(3) { animation-delay: 0.4s; }
    }
    @keyframes bounce { 0%, 80%, 100% { transform: scale(0); } 40% { transform: scale(1); } }

    .chat-input { display: flex; gap: 0.5rem; padding: 0.75rem 1rem; background: #fff; border-top: 1px solid #e8e8e8; flex-shrink: 0;
      input { flex: 1; padding: 0.7rem 1rem; border: 1px solid #ddd; border-radius: 24px; font-size: 0.9rem; outline: none;
        &:focus { border-color: #00b894; }
      }
    }
    .btn-send { width: 42px; height: 42px; border-radius: 50%; background: linear-gradient(135deg, #00b894, #00796b); border: none; color: #fff; cursor: pointer; display: flex; align-items: center; justify-content: center;
      &:disabled { opacity: 0.5; }
      i { font-size: 1rem; }
    }

    .gestor-info { padding: 0.5rem 1rem; background: #e0f2f1; font-size: 0.8rem; color: #555; display: flex; align-items: center; gap: 0.4rem; flex-shrink: 0;
      i { color: #00796b; }
      &.warning { background: #fff8e1; i { color: #f39c12; } }
    }

    @media (min-width: 1024px) {
      :host { height: calc(100vh - 56px); }
    }
  `],
})
export class PatientChatComponent implements OnInit, AfterViewChecked {
  @ViewChild('messagesContainer') private messagesContainer!: ElementRef;

  messages = signal<any[]>([]);
  loadingMessages = signal(false);
  sending = signal(false);
  mode = signal<'ai' | 'gestor'>('ai');
  caseManager = signal<any>(null);
  loadingCM = signal(false);
  inputText = '';

  quickQuestions = [
    '¿Qué es un copago?',
    '¿Cómo solicitar una autorización?',
    '¿Cuáles son mis derechos?',
    '¿Qué cubre la cuota moderadora?',
  ];

  constructor(private api: PatientApiService) {}

  ngOnInit(): void {
    this.loadCaseManager();
  }

  ngAfterViewChecked(): void {
    this.scrollToBottom();
  }

  switchMode(m: 'ai' | 'gestor'): void {
    this.mode.set(m);
    if (m === 'gestor') this.loadMessages();
    else this.messages.set([]);
  }

  loadMessages(): void {
    this.loadingMessages.set(true);
    this.api.getChatMessages().subscribe({
      next: (r: any) => {
        const data = r.data ?? r;
        this.messages.set(Array.isArray(data) ? data.reverse() : (data.data || []).reverse());
        this.loadingMessages.set(false);
      },
      error: () => this.loadingMessages.set(false),
    });
  }

  loadCaseManager(): void {
    this.loadingCM.set(true);
    this.api.getCaseManager().subscribe({
      next: (r: any) => { this.caseManager.set((r.data ?? r)?.case_manager || null); this.loadingCM.set(false); },
      error: () => this.loadingCM.set(false),
    });
  }

  sendMessage(): void {
    const text = this.inputText.trim();
    if (!text) return;
    this.inputText = '';

    // Add patient message immediately
    this.messages.update(msgs => [...msgs, {
      message: text,
      is_from_patient: true,
      type: 'text',
      created_at: new Date().toISOString(),
    }]);

    if (this.mode() === 'ai') {
      this.sending.set(true);
      this.api.chatAI({ question: text }).subscribe({
        next: (r: any) => {
          const data = r.data ?? r;
          this.messages.update(msgs => [...msgs, {
            message: data.answer || data.message || 'No pude procesar tu pregunta.',
            is_from_patient: false,
            type: 'ai_response',
            created_at: new Date().toISOString(),
          }]);
          this.sending.set(false);
        },
        error: () => {
          this.messages.update(msgs => [...msgs, {
            message: 'Lo siento, hubo un error al procesar tu pregunta. Intenta de nuevo.',
            is_from_patient: false,
            type: 'ai_response',
            created_at: new Date().toISOString(),
          }]);
          this.sending.set(false);
        },
      });
    } else {
      this.sending.set(true);
      this.api.sendChatMessage({ message: text }).subscribe({
        next: () => this.sending.set(false),
        error: () => this.sending.set(false),
      });
    }
  }

  askQuick(question: string): void {
    this.inputText = question;
    this.sendMessage();
  }

  private scrollToBottom(): void {
    try {
      const el = this.messagesContainer?.nativeElement;
      if (el) el.scrollTop = el.scrollHeight;
    } catch {}
  }
}

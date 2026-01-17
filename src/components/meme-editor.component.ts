
import { Component, signal, input, effect, inject, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GeminiService } from '../services/gemini.service';

@Component({
  selector: 'app-meme-editor',
  imports: [CommonModule, FormsModule],
  template: `
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
      <!-- Preview Section -->
      <div class="lg:col-span-7 space-y-4">
        <div class="relative bg-zinc-900 rounded-2xl overflow-hidden border border-zinc-800 shadow-2xl group">
          <div #memeCanvas class="relative w-full aspect-square flex items-center justify-center bg-zinc-800 overflow-hidden">
            @if (currentImage()) {
              <img [src]="currentImage()" class="w-full h-full object-contain" alt="Meme Background">
              
              <!-- Top Text -->
              <div class="absolute top-4 left-0 right-0 px-4 text-center pointer-events-none">
                <span class="meme-font text-2xl md:text-4xl lg:text-5xl leading-tight block break-words">
                  {{ topText() }}
                </span>
              </div>

              <!-- Bottom Text -->
              <div class="absolute bottom-4 left-0 right-0 px-4 text-center pointer-events-none">
                <span class="meme-font text-2xl md:text-4xl lg:text-5xl leading-tight block break-words">
                  {{ bottomText() }}
                </span>
              </div>
            } @else {
              <div class="flex flex-col items-center gap-4 text-zinc-500">
                <svg xmlns="http://www.w3.org/2000/svg" class="w-16 h-16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <p class="font-medium">Upload an image to start</p>
                <input type="file" (change)="handleUpload($event)" class="hidden" #fileInput>
                <button (click)="fileInput.click()" class="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-lg text-sm transition-colors">
                  Choose File
                </button>
              </div>
            }
            
            @if (isLoading()) {
              <div class="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center gap-4 z-50">
                <div class="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                <p class="text-white font-bold animate-pulse">{{ loadingMsg() }}</p>
              </div>
            }
          </div>
        </div>

        <div class="flex flex-wrap gap-2">
          <button 
            (click)="downloadMeme()"
            [disabled]="!currentImage()"
            class="flex-1 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-bold transition-all shadow-lg flex items-center justify-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clip-rule="evenodd" />
            </svg>
            Download Meme
          </button>
          <button 
            (click)="reset()"
            class="px-6 py-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-xl font-bold transition-all">
            Reset
          </button>
        </div>
      </div>

      <!-- Controls Section -->
      <div class="lg:col-span-5 space-y-6">
        <!-- AI Magic Caption -->
        <div class="p-5 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-4">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <span class="text-xl">✨</span>
              <h3 class="font-bold">Magic Captions</h3>
            </div>
            <button 
              (click)="generateMagicCaptions()"
              [disabled]="!currentImage() || isLoading()"
              class="text-xs font-bold text-indigo-400 hover:text-indigo-300 disabled:opacity-50">
              Generate New
            </button>
          </div>
          
          @if (suggestedCaptions().length > 0) {
            <div class="flex flex-col gap-2">
              @for (cap of suggestedCaptions(); track cap) {
                <button 
                  (click)="applyCaption(cap)"
                  class="text-left text-sm p-3 rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-zinc-700/50 transition-colors">
                  "{{ cap }}"
                </button>
              }
            </div>
          } @else {
            <p class="text-xs text-zinc-500 italic">Click generate to get AI-powered captions for your image.</p>
          }
        </div>

        <!-- AI Edit -->
        <div class="p-5 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-4">
          <div class="flex items-center gap-2">
            <span class="text-xl">🎨</span>
            <h3 class="font-bold">AI Image Edit</h3>
          </div>
          <div class="space-y-3">
            <textarea 
              [(ngModel)]="editPrompt"
              placeholder="e.g. 'Add a retro filter' or 'Put sunglasses on the character'"
              class="w-full bg-zinc-800 border border-zinc-700 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 min-h-[80px]"
            ></textarea>
            <button 
              (click)="applyAiEdit()"
              [disabled]="!currentImage() || !editPrompt() || isLoading()"
              class="w-full py-2.5 bg-zinc-100 hover:bg-white text-black disabled:opacity-50 rounded-xl font-bold text-sm transition-all">
              Apply AI Edit
            </button>
          </div>
        </div>

        <!-- Manual Controls -->
        <div class="p-5 rounded-2xl bg-zinc-900 border border-zinc-800 space-y-4">
          <div class="flex items-center gap-2">
            <span class="text-xl">⌨️</span>
            <h3 class="font-bold">Manual Text</h3>
          </div>
          <div class="space-y-3">
            <div>
              <label class="text-[10px] uppercase font-bold text-zinc-500 mb-1 block">Top Text</label>
              <input 
                type="text" 
                [(ngModel)]="topText"
                class="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
            </div>
            <div>
              <label class="text-[10px] uppercase font-bold text-zinc-500 mb-1 block">Bottom Text</label>
              <input 
                type="text" 
                [(ngModel)]="bottomText"
                class="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Hidden Canvas for Export -->
    <canvas #hiddenCanvas class="hidden"></canvas>
  `
})
export class MemeEditorComponent {
  initialImage = input<string | null>(null);
  
  currentImage = signal<string | null>(null);
  topText = signal('');
  bottomText = signal('');
  suggestedCaptions = signal<string[]>([]);
  isLoading = signal(false);
  loadingMsg = signal('Cooking...');
  editPrompt = signal('');

  private gemini = inject(GeminiService);

  @ViewChild('hiddenCanvas') hiddenCanvas!: ElementRef<HTMLCanvasElement>;

  constructor() {
    effect(() => {
      const img = this.initialImage();
      if (img) this.currentImage.set(img);
    });
  }

  handleUpload(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const reader = new FileReader();
      reader.onload = (e) => {
        this.currentImage.set(e.target?.result as string);
        this.suggestedCaptions.set([]);
      };
      reader.readAsDataURL(input.files[0]);
    }
  }

  async generateMagicCaptions() {
    const img = this.currentImage();
    if (!img) return;

    this.isLoading.set(true);
    this.loadingMsg.set('Analyzing Image...');
    try {
      const caps = await this.gemini.suggestCaptions(img);
      this.suggestedCaptions.set(caps);
    } finally {
      this.isLoading.set(false);
    }
  }

  applyCaption(caption: string) {
    // Randomly choose top or bottom, or split if long
    if (caption.length > 20 && caption.includes(' ')) {
      const words = caption.split(' ');
      const mid = Math.floor(words.length / 2);
      this.topText.set(words.slice(0, mid).join(' '));
      this.bottomText.set(words.slice(mid).join(' '));
    } else {
      this.bottomText.set(caption);
      this.topText.set('');
    }
  }

  async applyAiEdit() {
    const img = this.currentImage();
    const prompt = this.editPrompt();
    if (!img || !prompt) return;

    this.isLoading.set(true);
    this.loadingMsg.set('Imagenating...');
    try {
      const newImg = await this.gemini.editImage(img, prompt);
      this.currentImage.set(newImg);
      this.editPrompt.set('');
    } catch (e) {
      console.error(e);
    } finally {
      this.isLoading.set(false);
    }
  }

  reset() {
    this.currentImage.set(null);
    this.topText.set('');
    this.bottomText.set('');
    this.suggestedCaptions.set([]);
  }

  downloadMeme() {
    const imgUrl = this.currentImage();
    if (!imgUrl) return;

    const canvas = this.hiddenCanvas.nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);

      const fontSize = Math.floor(img.width / 10);
      ctx.font = `bold ${fontSize}px Impact, sans-serif`;
      ctx.fillStyle = 'white';
      ctx.strokeStyle = 'black';
      ctx.lineWidth = fontSize / 15;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';

      // Draw Top Text
      if (this.topText()) {
        const text = this.topText().toUpperCase();
        ctx.strokeText(text, canvas.width / 2, 20);
        ctx.fillText(text, canvas.width / 2, 20);
      }

      // Draw Bottom Text
      if (this.bottomText()) {
        ctx.textBaseline = 'bottom';
        const text = this.bottomText().toUpperCase();
        ctx.strokeText(text, canvas.width / 2, canvas.height - 20);
        ctx.fillText(text, canvas.width / 2, canvas.height - 20);
      }

      const link = document.createElement('a');
      link.download = 'magic-meme.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
    };
    img.src = imgUrl;
  }
}

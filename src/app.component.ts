
import { Component, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GeminiService } from './services/gemini.service';
import { MemeEditorComponent } from './components/meme-editor.component';
import { TemplateGalleryComponent } from './components/gallery.component';

@Component({
  selector: 'app-root',
  imports: [CommonModule, FormsModule, MemeEditorComponent, TemplateGalleryComponent],
  template: `
    <div class="min-h-screen bg-zinc-950 flex flex-col">
      <!-- Header -->
      <header class="border-b border-zinc-800 bg-zinc-900/50 backdrop-blur-md sticky top-0 z-50">
        <div class="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div class="flex items-center gap-2">
            <div class="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center font-bold text-white italic">M</div>
            <h1 class="text-xl font-bold tracking-tight bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
              MagicMeme AI
            </h1>
          </div>
          
          <div class="flex gap-4">
            <button 
              (click)="view.set('gallery')"
              [class.text-indigo-400]="view() === 'gallery'"
              class="text-sm font-medium hover:text-indigo-400 transition-colors">
              Templates
            </button>
            <button 
              (click)="view.set('editor')"
              [class.text-indigo-400]="view() === 'editor'"
              class="text-sm font-medium hover:text-indigo-400 transition-colors">
              Editor
            </button>
          </div>
        </div>
      </header>

      <!-- Main Content -->
      <main class="flex-1 max-w-6xl mx-auto w-full p-4 md:p-8">
        @if (view() === 'gallery') {
          <app-gallery (selectTemplate)="handleTemplateSelect($event)" />
        } @else {
          <app-meme-editor [initialImage]="selectedImage()" />
        }
      </main>

      <!-- Footer -->
      <footer class="p-8 text-center text-zinc-500 text-sm border-t border-zinc-900">
        &copy; 2025 MagicMeme AI - Powered by Gemini 2.5 & Imagen 4
      </footer>
    </div>
  `,
  styles: [`
    :host { display: block; }
  `]
})
export class AppComponent {
  view = signal<'gallery' | 'editor'>('gallery');
  selectedImage = signal<string | null>(null);

  handleTemplateSelect(imageUrl: string) {
    this.selectedImage.set(imageUrl);
    this.view.set('editor');
  }
}

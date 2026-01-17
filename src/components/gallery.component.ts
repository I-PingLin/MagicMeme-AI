
import { Component, output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-gallery',
  imports: [CommonModule],
  template: `
    <div class="space-y-8">
      <div class="flex flex-col gap-2">
        <h2 class="text-3xl font-extrabold tracking-tight">Trending Templates</h2>
        <p class="text-zinc-400">Choose a classic or upload your own in the editor</p>
      </div>

      <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        @for (tmpl of templates; track tmpl.url) {
          <div 
            (click)="selectTemplate.emit(tmpl.url)"
            class="group relative aspect-square rounded-xl overflow-hidden bg-zinc-900 border border-zinc-800 cursor-pointer hover:border-indigo-500/50 transition-all hover:scale-105">
            <img [src]="tmpl.url" class="w-full h-full object-cover" [alt]="tmpl.name">
            <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3">
              <span class="text-xs font-semibold text-white truncate">{{ tmpl.name }}</span>
            </div>
          </div>
        }
      </div>
      
      <div class="mt-12 p-8 rounded-3xl bg-indigo-600/10 border border-indigo-500/20 text-center">
        <h3 class="text-xl font-bold mb-2">Want to use your own photo?</h3>
        <p class="text-zinc-400 mb-6 text-sm">Head over to the Editor to upload from your device or use your camera.</p>
        <button 
          (click)="selectTemplate.emit('')"
          class="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold transition-all">
          Go to Blank Editor
        </button>
      </div>
    </div>
  `
})
export class TemplateGalleryComponent {
  selectTemplate = output<string>();

  templates = [
    { name: 'Distracted Boyfriend', url: 'https://picsum.photos/id/1025/600/600' },
    { name: 'Drake Hotline Bling', url: 'https://picsum.photos/id/1011/600/600' },
    { name: 'Woman Yelling at Cat', url: 'https://picsum.photos/id/1020/600/600' },
    { name: 'Bernie Sanders', url: 'https://picsum.photos/id/1033/600/600' },
    { name: 'Doge', url: 'https://picsum.photos/id/1062/600/600' },
    { name: 'Two Buttons', url: 'https://picsum.photos/id/1012/600/600' },
    { name: 'Thinking Guy', url: 'https://picsum.photos/id/1043/600/600' },
    { name: 'This is Fine', url: 'https://picsum.photos/id/1050/600/600' },
    { name: 'Success Kid', url: 'https://picsum.photos/id/1054/600/600' },
    { name: 'Hide the Pain Harold', url: 'https://picsum.photos/id/1074/600/600' }
  ];
}

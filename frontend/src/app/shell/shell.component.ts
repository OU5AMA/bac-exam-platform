import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterOutlet],
  template: `
    <main class="mx-auto w-full max-w-7xl px-4 py-7 text-[#475569] sm:px-6 sm:py-10 lg:px-10 lg:py-12">
      <router-outlet />
    </main>
  `,
})
export class ShellComponent {}

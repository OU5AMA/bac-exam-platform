import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';

interface IrregularVerb {
  base: string;
  past: string;
  participle: string;
  arabic: string;
  note?: string;
}

interface IrregularVerbGroup {
  groupTitle: string;
  groupDescription: string;
  verbs: IrregularVerb[];
}

@Component({
  selector: 'app-irregular-verbs',
  standalone: true,
  template: `
    <main class="irregular-verbs-page min-h-screen bg-[#F7F5F0] px-5 py-8 text-[#4B5B5B] sm:px-8 sm:py-12 lg:px-12">
      <div class="irregular-page-shell mx-auto max-w-6xl">
        <header class="resource-intro flex flex-col items-start justify-between gap-5 rounded-2xl bg-[#0B3B3B] p-6 text-white shadow-sm sm:flex-row sm:items-center sm:p-8">
          <div>
            <p class="text-xs font-bold uppercase tracking-[.18em] text-[#F5C56D]">Grammar resource</p>
            <h1 class="font-display mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Irregular Verbs</h1>
            <p class="mt-3 max-w-2xl text-sm leading-6 text-white/90">Review base forms, past forms, past participles, and Arabic meanings by pattern.</p>
          </div>
          <button type="button" class="irregular-print-button inline-flex min-h-12 shrink-0 items-center justify-center rounded-lg bg-[#F5A623] px-5 font-extrabold text-[#273A36] transition hover:bg-[#F7B94B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white" (click)="printPage()">Print / Download as PDF</button>
        </header>

        @if (loading()) {
          <section class="mt-5 rounded-2xl border border-[#E5E7E5] bg-white p-6" aria-busy="true" aria-live="polite">Loading irregular verbs…</section>
        } @else if (error()) {
          <section class="mt-5 rounded-2xl border border-[#D9958C] bg-white p-5" role="alert">
            <h2 class="font-display text-lg font-bold text-[#0B3B3B]">The verb list couldn’t load</h2>
            <p class="mt-2 text-sm">{{ error() }}</p>
            <button type="button" (click)="loadGroups()" class="mt-4 inline-flex min-h-11 items-center rounded-lg bg-[#0A6B6B] px-4 font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Try again</button>
          </section>
        } @else if (groups().length === 0) {
          <section class="mt-5 rounded-2xl border border-[#E5E7E5] bg-white p-6" role="status"><h2 class="font-display text-lg font-bold text-[#0B3B3B]">No verbs available</h2><p class="mb-0 mt-2 text-sm">The irregular verb list is empty.</p></section>
        } @else {
          <div class="irregular-groups-container mt-5 grid gap-5">
            @for (group of groups(); track group.groupTitle) {
              <section class="irregular-verbs-group overflow-hidden rounded-2xl border border-[#E5E7E5] bg-white p-5 shadow-sm sm:p-7">
                <div class="irregular-group-heading">
                  <h2 class="font-display text-xl font-extrabold text-[#0B3B3B] sm:text-2xl">{{ group.groupTitle }}</h2>
                  <p class="irregular-group-description mb-0 mt-2 text-sm leading-6 text-[#536361]">{{ group.groupDescription }}</p>
                </div>
                <div class="mt-4 overflow-x-auto rounded-xl border border-[#DDE6E1]">
                  <table class="w-full min-w-[620px] border-collapse text-left text-sm">
                    <caption>{{ group.groupTitle }}</caption>
                    <thead class="bg-[#F1F8F6] text-[#0B3B3B]"><tr><th scope="col" class="p-3 font-extrabold sm:p-4">Base</th><th scope="col" class="p-3 font-extrabold sm:p-4">Past</th><th scope="col" class="p-3 font-extrabold sm:p-4">Past Participle</th><th scope="col" dir="rtl" lang="ar" class="p-3 font-extrabold sm:p-4">Arabic</th></tr></thead>
                    <tbody class="divide-y divide-[#E5E7E5]">
                      @for (verb of group.verbs; track verb.base) {
                        <tr class="align-top odd:bg-white even:bg-[#FAFCFB]">
                          <th scope="row" class="p-3 font-bold text-[#173E3D] sm:p-4">{{ verb.base }}</th>
                          <td class="p-3 sm:p-4">{{ verb.past }}</td>
                          <td class="p-3 sm:p-4">{{ verb.participle }}</td>
                          <td dir="rtl" lang="ar" class="p-3 text-right font-semibold text-[#173E3D] sm:p-4"><span>{{ verb.arabic }}</span>@if (verb.note) { <small dir="ltr" class="mt-1 block text-left text-xs font-normal italic leading-5 text-[#536361]">{{ verb.note }}</small> }</td>
                        </tr>
                      }
                    </tbody>
                  </table>
                </div>
              </section>
            }
          </div>
        }
      </div>
    </main>
  `,
})
export class IrregularVerbsComponent {
  private readonly http = inject(HttpClient);
  protected readonly groups = signal<IrregularVerbGroup[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal('');

  constructor() { this.loadGroups(); }

  protected loadGroups(): void {
    this.loading.set(true);
    this.error.set('');
    this.http.get<IrregularVerbGroup[]>('assets/data/irregular-verbs.json').subscribe({
      next: (groups) => {
        this.groups.set(Array.isArray(groups) ? groups : []);
        this.loading.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.groups.set([]);
        this.error.set(error.status ? `The resource returned HTTP ${error.status}. Please try again.` : 'The resource could not be reached. Check your connection and try again.');
        this.loading.set(false);
      },
    });
  }

  protected printPage(): void { window.print(); }
}

import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';

interface IrregularVerb {
  base: string;
  past: string;
  participle: string;
  arabic: string;
  note?: string;
}

interface IrregularVerbGroup {
  group: number;
  group_name: string;
  color: string;
  verbs: IrregularVerb[];
}

interface IrregularVerbData { irregular_verbs: IrregularVerbGroup[] }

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
            <p class="mt-3 text-sm font-semibold text-white/80">{{ totalVerbCount() }} verbs · {{ filteredGroups().length }} groups</p>
          </div>
          <button type="button" class="irregular-print-button inline-flex min-h-12 shrink-0 items-center justify-center rounded-lg bg-[#F5A623] px-5 font-extrabold text-[#273A36] transition hover:bg-[#F7B94B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white" (click)="printPage()">Print / Download as PDF</button>
        </header>

        <section class="sticky top-0 z-20 mt-5 rounded-2xl border border-[#DDE6E1] bg-white p-4 shadow-md sm:p-5" aria-label="Search irregular verbs">
          <label for="verb-search" class="block text-sm font-bold text-[#0B3B3B]">Find a verb</label>
          <input id="verb-search" type="search" [value]="search()" (input)="updateSearch($event)" placeholder="Search base, past, participle, or Arabic" class="mt-2 min-h-12 w-full rounded-xl border border-[#C9D6D0] bg-white px-4 text-sm text-[#173E3D] outline-none placeholder:text-[#667575] focus-visible:ring-2 focus-visible:ring-[#0A6B6B]" />
        </section>

        @if (loading()) {
          <section class="mt-5 rounded-2xl border border-[#E5E7E5] bg-white p-6" aria-busy="true" aria-live="polite">Loading irregular verbs…</section>
        } @else if (error()) {
          <section class="mt-5 rounded-2xl border border-[#D9958C] bg-white p-5" role="alert">
            <h2 class="font-display text-lg font-bold text-[#0B3B3B]">The verb list couldn’t load</h2>
            <p class="mt-2 text-sm">{{ error() }}</p>
            <button type="button" (click)="loadGroups()" class="mt-4 inline-flex min-h-11 items-center rounded-lg bg-[#0A6B6B] px-4 font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Try again</button>
          </section>
        } @else if (filteredGroups().length === 0) {
          <section class="mt-5 rounded-2xl border border-[#E5E7E5] bg-white p-6" role="status">
            <h2 class="font-display text-lg font-bold text-[#0B3B3B]">{{ search().trim() ? 'No matching verbs' : 'No verbs available' }}</h2>
            <p class="mb-0 mt-2 text-sm">{{ search().trim() ? 'Try another spelling or search by a past form.' : 'The irregular verb list is empty.' }}</p>
            @if (search().trim()) { <button type="button" (click)="search.set('')" class="mt-4 inline-flex min-h-11 items-center rounded-lg border border-[#0A6B6B] px-4 font-bold text-[#0A6B6B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Clear search</button> }
          </section>
        } @else {
          <div class="irregular-groups-container mt-5 grid gap-5">
            @for (group of filteredGroups(); track group.group) {
              <section class="irregular-verbs-group overflow-hidden rounded-2xl border border-[#E5E7E5] border-l-4 bg-white p-5 shadow-sm sm:p-7" [style.border-left-color]="group.color">
                <div class="irregular-group-heading">
                  <h2 class="font-display flex items-center gap-3 text-xl font-extrabold text-[#0B3B3B] sm:text-2xl"><span aria-hidden="true" class="size-3 shrink-0 rounded-full" [style.background-color]="group.color"></span>{{ group.group_name }} <span class="text-sm font-bold text-[#536361]">({{ group.verbs.length }})</span></h2>
                </div>
                <div class="mt-4 overflow-x-auto rounded-xl border border-[#DDE6E1]">
                  <table class="w-[600px] min-w-[600px] table-fixed border-collapse text-left text-sm">
                    <caption>{{ group.group_name }}</caption>
                    <thead class="bg-[#F1F8F6] text-[#0B3B3B]"><tr><th scope="col" class="px-2 py-2 font-extrabold sm:px-3 sm:py-3">Base form / Infinitive</th><th scope="col" class="px-2 py-2 font-extrabold sm:px-3 sm:py-3">Past Simple</th><th scope="col" class="px-2 py-2 font-extrabold sm:px-3 sm:py-3">Past Participle</th><th scope="col" class="px-2 py-2 text-right font-extrabold sm:px-3 sm:py-3">Arabic Translation</th></tr></thead>
                    <tbody class="divide-y divide-[#E5E7E5]">
                      @for (verb of group.verbs; track verb.base) {
                        <tr class="align-top odd:bg-white even:bg-[#FAFCFB]">
                          <th scope="row" class="px-2 py-2 font-bold text-[#173E3D] sm:px-3 sm:py-3">{{ verb.base }}</th>
                          <td class="px-2 py-2 sm:px-3 sm:py-3">{{ verb.past }}</td>
                          <td class="px-2 py-2 sm:px-3 sm:py-3">{{ verb.participle }}</td>
                          <td dir="rtl" lang="ar" class="px-2 py-2 text-right font-semibold text-[#173E3D] sm:px-3 sm:py-3"><span>{{ verb.arabic }}</span>@if (verb.note) { <small dir="ltr" class="mt-1 block text-left text-xs font-normal italic leading-5 text-[#536361]">{{ verb.note }}</small> }</td>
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
  protected readonly search = signal('');
  protected readonly totalVerbCount = computed(() => this.groups().reduce((total, group) => total + group.verbs.length, 0));
  protected readonly filteredGroups = computed(() => {
    const query = this.search().trim().toLocaleLowerCase();
    if (!query) return this.groups();
    return this.groups().map((group) => ({ ...group, verbs: group.verbs.filter((verb) => [verb.base, verb.past, verb.participle, verb.arabic].some((value) => value.toLocaleLowerCase().includes(query))) })).filter((group) => group.verbs.length > 0);
  });
  protected readonly loading = signal(true);
  protected readonly error = signal('');

  constructor() { this.loadGroups(); }

  protected loadGroups(): void {
    this.loading.set(true);
    this.error.set('');
    this.http.get<IrregularVerbData>('assets/data/irregular-verbs.json').subscribe({
      next: (data) => {
        this.groups.set(Array.isArray(data?.irregular_verbs) ? data.irregular_verbs : []);
        this.loading.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.groups.set([]);
        this.error.set(error.status ? `The resource returned HTTP ${error.status}. Please try again.` : 'The resource could not be reached. Check your connection and try again.');
        this.loading.set(false);
      },
    });
  }

  protected updateSearch(event: Event): void { this.search.set((event.target as HTMLInputElement).value); }

  protected printPage(): void { window.print(); }
}

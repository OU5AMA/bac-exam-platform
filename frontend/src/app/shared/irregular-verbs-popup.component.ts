import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, ElementRef, HostListener, ViewChild, computed, inject, input, signal } from '@angular/core';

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
  selector: 'app-irregular-verbs-popup',
  standalone: true,
  template: `
    <button #trigger type="button" [attr.aria-haspopup]="'dialog'" [attr.aria-controls]="dialogId" (click)="openDialog()" class="inline-flex min-h-11 items-center justify-center rounded-lg border border-[#0A6B6B] bg-white px-4 text-sm font-extrabold text-[#0A6B6B] transition hover:bg-[#E8F2F0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">
      {{ triggerLabel() }}
    </button>

    <dialog #dialog [id]="dialogId" aria-labelledby="irregular-dialog-title" (close)="onDialogClose()" (click)="closeOnBackdrop($event)" class="m-auto max-h-[92dvh] w-[calc(100%-1rem)] max-w-5xl overflow-hidden rounded-2xl border border-[#DDE6E1] bg-[#F7F5F0] p-0 text-[#344C4B] shadow-2xl backdrop:bg-[#082F2F]/60 sm:w-[calc(100%-2rem)]">
      <div class="flex max-h-[92dvh] flex-col">
        <header class="flex items-start justify-between gap-4 bg-[#0B3B3B] px-5 py-4 text-white sm:px-7 sm:py-5">
          <div>
            <p class="text-xs font-bold uppercase tracking-[.16em] text-[#F5C56D]">Quick reference</p>
            <h2 id="irregular-dialog-title" class="font-display mt-1 text-xl font-extrabold sm:text-2xl">Irregular Verbs</h2>
            <p class="mt-1 text-sm leading-5 text-white/85">Browse {{ totalVerbCount() }} verbs by pattern or search any form.</p>
          </div>
          <button type="button" (click)="closeDialog()" aria-label="Close irregular verbs reference" class="inline-flex size-11 shrink-0 items-center justify-center rounded-lg border border-white/25 text-2xl text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5C56D]">×</button>
        </header>

        <div class="overflow-y-auto p-4 sm:p-6">
          <section class="sticky top-0 z-20 -mx-4 -mt-4 mb-4 border-b border-[#DDE6E1] bg-[#F7F5F0] p-4 shadow-sm sm:-mx-6 sm:-mt-6 sm:px-6 sm:pt-6" aria-label="Search irregular verbs">
          <label for="irregular-verb-search" class="block text-sm font-bold text-[#0B3B3B]">Find a verb</label>
          <input #searchInput id="irregular-verb-search" type="search" [value]="search()" (input)="updateSearch($event)" placeholder="Search base, past, participle, or Arabic" class="mt-2 min-h-12 w-full rounded-xl border border-[#C9D6D0] bg-white px-4 text-sm text-[#173E3D] outline-none placeholder:text-[#667575] focus-visible:ring-2 focus-visible:ring-[#0A6B6B]" />
          </section>

          @if (loading()) {
            <p class="mt-4 rounded-xl bg-white p-4 text-sm" role="status" aria-live="polite">Loading irregular verbs…</p>
          } @else if (error()) {
            <div class="mt-4 rounded-xl border border-[#D9958C] bg-white p-4" role="alert">
              <p class="m-0 text-sm">{{ error() }}</p>
              <button type="button" (click)="loadGroups()" class="mt-3 inline-flex min-h-10 items-center rounded-lg bg-[#0A6B6B] px-4 text-sm font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6B6B]">Try again</button>
            </div>
          } @else if (filteredGroups().length === 0) {
            <p class="mt-4 rounded-xl bg-white p-4 text-sm" role="status">No matching verbs. Try another spelling.</p>
          } @else {
            <div class="mt-4 space-y-3">
              @for (group of filteredGroups(); track group.group) {
                <details open class="overflow-hidden rounded-xl border border-[#DDE6E1] border-l-4 bg-white" [style.border-left-color]="group.color">
                  <summary class="cursor-pointer px-4 py-4 font-bold text-[#0B3B3B] hover:bg-[#F5F8F6] focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#0A6B6B]">
                    <span aria-hidden="true" class="mr-2 inline-block size-3 rounded-full align-middle" [style.background-color]="group.color"></span>{{ group.group_name }} <span class="ml-1 text-sm font-semibold text-[#667575]">({{ group.verbs.length }})</span>
                  </summary>
                  <div class="overflow-x-auto border-t border-[#E5E7E5]">
                    <table class="w-[600px] min-w-[600px] table-fixed border-collapse text-left text-sm">
                      <caption class="sr-only">{{ group.group_name }} irregular verbs</caption>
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
                </details>
              }
            </div>
          }
        </div>
      </div>
    </dialog>
  `,
  styles: [`
    dialog::backdrop { background: rgb(8 47 47 / 60%); }
    dialog[open] { animation: irregular-dialog-in 140ms ease-out; }
    @keyframes irregular-dialog-in { from { opacity: 0; transform: translateY(8px) scale(.99); } to { opacity: 1; transform: translateY(0) scale(1); } }
    @media (prefers-reduced-motion: reduce) { dialog[open] { animation: none; } }
  `],
})
export class IrregularVerbsPopupComponent {
  readonly triggerLabel = input('Check irregular verbs');
  private static nextId = 0;
  protected readonly dialogId = `irregular-verbs-dialog-${++IrregularVerbsPopupComponent.nextId}`;
  private readonly http = inject(HttpClient);
  protected readonly groups = signal<IrregularVerbGroup[]>([]);
  protected readonly totalVerbCount = computed(() => this.groups().reduce((total, group) => total + group.verbs.length, 0));
  protected readonly filteredGroups = computed(() => {
    const query = this.search().trim().toLocaleLowerCase();
    if (!query) return this.groups();
    return this.groups()
      .map((group) => ({ ...group, verbs: group.verbs.filter((verb) => [verb.base, verb.past, verb.participle, verb.arabic].some((value) => value.toLocaleLowerCase().includes(query))) }))
      .filter((group) => group.verbs.length > 0);
  });
  protected readonly search = signal('');
  protected readonly loading = signal(false);
  protected readonly error = signal('');
  private hasLoaded = false;

  @ViewChild('dialog') private dialogRef?: ElementRef<HTMLDialogElement>;
  @ViewChild('trigger') private triggerRef?: ElementRef<HTMLButtonElement>;
  @ViewChild('searchInput') private searchInputRef?: ElementRef<HTMLInputElement>;

  protected openDialog(): void {
    const dialog = this.dialogRef?.nativeElement;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    queueMicrotask(() => this.searchInputRef?.nativeElement.focus());
    if (!this.hasLoaded) this.loadGroups();
  }

  protected closeDialog(): void { this.dialogRef?.nativeElement.close(); }

  protected closeOnBackdrop(event: MouseEvent): void {
    if (event.target === this.dialogRef?.nativeElement) this.closeDialog();
  }

  protected onDialogClose(): void {
    this.triggerRef?.nativeElement.focus();
  }

  protected updateSearch(event: Event): void {
    this.search.set((event.target as HTMLInputElement).value);
  }

  protected loadGroups(): void {
    this.loading.set(true);
    this.error.set('');
    this.http.get<IrregularVerbData>('assets/data/irregular-verbs.json').subscribe({
      next: (data) => {
        this.groups.set(Array.isArray(data?.irregular_verbs) ? data.irregular_verbs : []);
        this.hasLoaded = true;
        this.loading.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.error.set(error.status ? `The verb list returned HTTP ${error.status}. Please try again.` : 'The verb list could not be reached. Check your connection and try again.');
        this.loading.set(false);
      },
    });
  }

  @HostListener('document:keydown.escape', ['$event'])
  protected onEscape(event: Event): void {
    if (this.dialogRef?.nativeElement.open) {
      event.preventDefault();
      this.closeDialog();
    }
  }
}

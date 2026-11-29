import { inject, Injectable, SecurityContext, signal } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { SourceFileContent } from '../domain/catalog.model';
import { CodeHighlighterService } from '../infrastructure/code-highlighter.service';
import { ReadSourceFileUseCase } from './read-source-file.use-case';

export interface HighlightedCodeLine {
  lineNumber: number;
  html: SafeHtml;
}

@Injectable({ providedIn: 'root' })
export class SourceViewerFacade {
  private readonly readSourceFileUseCase = inject(ReadSourceFileUseCase);
  private readonly highlighter = inject(CodeHighlighterService);
  private readonly sanitizer = inject(DomSanitizer);

  private readonly openState = signal<boolean>(false);
  private readonly loadingState = signal<boolean>(false);
  private readonly errorState = signal<string | null>(null);
  private readonly activePathState = signal<string | null>(null);
  private readonly fileState = signal<SourceFileContent | null>(null);
  private readonly highlightedLinesState = signal<HighlightedCodeLine[]>([]);
  private readonly copiedState = signal<boolean>(false);

  readonly isOpen = this.openState.asReadonly();
  readonly isLoading = this.loadingState.asReadonly();
  readonly error = this.errorState.asReadonly();
  readonly activePath = this.activePathState.asReadonly();
  readonly activeFile = this.fileState.asReadonly();
  readonly highlightedLines = this.highlightedLinesState.asReadonly();
  readonly copied = this.copiedState.asReadonly();

  openFile(repoPath: string): void {
    this.openState.set(true);
    this.activePathState.set(repoPath);
    this.loadingState.set(true);
    this.errorState.set(null);
    this.copiedState.set(false);

    this.readSourceFileUseCase.execute(repoPath).subscribe({
      next: (file) => {
        this.fileState.set(file);
        const rawLines = this.highlighter.highlightLines(file.content, file.language);
        const safeLines: HighlightedCodeLine[] = rawLines.map((lineHtml, idx) => ({
          lineNumber: idx + 1,
          html: this.sanitizer.bypassSecurityTrustHtml(lineHtml),
        }));
        this.highlightedLinesState.set(safeLines);
        this.loadingState.set(false);
      },
      error: (err) => {
        const message =
          err?.error?.message ??
          'Impossibile leggere il file richiesto (verificato dalla guardia backend).';
        this.errorState.set(String(this.sanitizer.sanitize(SecurityContext.NONE, message) ?? message));
        this.fileState.set(null);
        this.highlightedLinesState.set([]);
        this.loadingState.set(false);
      },
    });
  }

  close(): void {
    this.openState.set(false);
  }

  async copyContent(): Promise<void> {
    const file = this.fileState();
    if (!file || typeof navigator === 'undefined' || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(file.content);
      this.copiedState.set(true);
      setTimeout(() => this.copiedState.set(false), 1800);
    } catch {
      this.copiedState.set(false);
    }
  }
}

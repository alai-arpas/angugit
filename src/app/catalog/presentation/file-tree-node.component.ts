import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import { formatBytes, RepoFileEntry, RepoFolderNode } from '../domain/catalog.model';

@Component({
  selector: 'app-file-tree-node',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FileTreeNodeComponent],
  template: `
    @if (node().kind === 'folder') {
      @let folder = asFolder();
      <div>
        <button
          type="button"
          (click)="toggle()"
          [attr.aria-expanded]="expanded()"
          class="w-full flex items-center gap-2 py-1.5 px-2 text-left text-sm text-slate-700 hover:bg-slate-100 rounded-md transition-colors focus-visible:outline-2 focus-visible:outline-[#4338CA]"
          [style.padding-left.px]="depth() * 14 + 8"
        >
          <svg
            aria-hidden="true"
            class="w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform duration-150"
            [class.rotate-90]="expanded()"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fill-rule="evenodd"
              d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z"
              clip-rule="evenodd"
            />
          </svg>
          <span class="font-medium text-slate-800 truncate">{{ folder.name }}</span>
        </button>

        @if (expanded()) {
          <div role="group">
            @for (child of folder.children; track child.kind === 'folder' ? child.relativePath : child.repoPath) {
              <app-file-tree-node
                [node]="child"
                [depth]="depth() + 1"
                [activeRepoPath]="activeRepoPath()"
                (fileSelected)="fileSelected.emit($event)"
              />
            }
          </div>
        }
      </div>
    } @else {
      @let file = asFile();
      <button
        type="button"
        (click)="fileSelected.emit(file.repoPath)"
        class="w-full flex items-center justify-between gap-3 py-1.5 px-2 text-left text-sm rounded-md transition-colors focus-visible:outline-2 focus-visible:outline-[#4338CA]"
        [class]="
          activeRepoPath() === file.repoPath
            ? 'bg-[#EEF2FF] text-[#4338CA] font-medium'
            : 'text-slate-700 hover:bg-slate-100'
        "
        [style.padding-left.px]="depth() * 14 + 24"
      >
        <span class="font-mono text-xs sm:text-[13px] truncate">{{ file.name }}</span>
        <span class="font-mono text-[11px] text-slate-400 tabular-nums shrink-0">
          {{ formatSize(file.sizeBytes) }}
        </span>
      </button>
    }
  `,
})
export class FileTreeNodeComponent {
  readonly node = input.required<RepoFolderNode | RepoFileEntry>();
  readonly depth = input<number>(0);
  readonly activeRepoPath = input<string | null>(null);
  readonly fileSelected = output<string>();

  readonly expanded = signal<boolean>(true);

  toggle(): void {
    this.expanded.update((v) => !v);
  }

  asFolder(): RepoFolderNode {
    return this.node() as RepoFolderNode;
  }

  asFile(): RepoFileEntry {
    return this.node() as RepoFileEntry;
  }

  formatSize(bytes: number): string {
    return formatBytes(bytes);
  }
}

import {
  BadRequestException,
  Controller,
  ForbiddenException,
  Get,
  NotFoundException,
  PayloadTooLargeException,
  Query,
} from '@nestjs/common';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { resolveSafeRepoPath } from '../security/file-confinement.guard';

export interface SourceFileResponseDto {
  path: string;
  fileName: string;
  extension: string;
  language: string;
  sizeBytes: number;
  lineCount: number;
  content: string;
}

const EXTENSION_TO_LANGUAGE: Record<string, string> = {
  '.ts': 'typescript',
  '.html': 'xml',
  '.css': 'css',
  '.scss': 'scss',
  '.json': 'json',
  '.md': 'markdown',
};

@Controller('api/files')
export class FilesController {
  private readonly repoRoot = process.cwd();

  @Get()
  readFile(@Query('path') filePath?: string): SourceFileResponseDto {
    if (!filePath) {
      throw new BadRequestException('Parametro query "path" obbligatorio.');
    }

    const result = resolveSafeRepoPath(this.repoRoot, filePath);
    if (!result.ok) {
      switch (result.code) {
        case 'FORBIDDEN_PATH':
        case 'DISALLOWED_EXTENSION':
          throw new ForbiddenException(result.message);
        case 'NOT_FOUND':
          throw new NotFoundException(result.message);
        case 'FILE_TOO_LARGE':
          throw new PayloadTooLargeException(result.message);
        default:
          throw new BadRequestException(result.message);
      }
    }

    const content = fs.readFileSync(result.canonicalPath, 'utf8');
    const lineCount = content.length === 0 ? 0 : content.split(/\r?\n/).length;

    return {
      path: result.normalizedRelativePath,
      fileName: path.basename(result.normalizedRelativePath),
      extension: result.extension,
      language: EXTENSION_TO_LANGUAGE[result.extension] ?? 'plaintext',
      sizeBytes: result.sizeBytes,
      lineCount,
      content,
    };
  }
}

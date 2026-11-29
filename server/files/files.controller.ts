import {
  BadGatewayException,
  BadRequestException,
  Controller,
  ForbiddenException,
  Get,
  Inject,
  NotFoundException,
  PayloadTooLargeException,
  Query,
} from '@nestjs/common';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { GithubCourseSourceService } from '../github/github-course-source.service';
import {
  resolveSafeRepoPath,
  validateSafePathPolicy,
} from '../security/file-confinement.guard';

export interface SourceFileResponseDto {
  path: string;
  fileName: string;
  extension: string;
  language: string;
  sizeBytes: number;
  lineCount: number;
  content: string;
  githubUrl?: string;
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

  constructor(
    @Inject(GithubCourseSourceService)
    private readonly githubSource: GithubCourseSourceService
  ) {}

  @Get()
  async readFile(@Query('path') filePath?: string): Promise<SourceFileResponseDto> {
    if (!filePath) {
      throw new BadRequestException('Parametro query "path" obbligatorio.');
    }

    const policy = validateSafePathPolicy(filePath);
    if (!policy.ok) {
      switch (policy.code) {
        case 'FORBIDDEN_PATH':
        case 'DISALLOWED_EXTENSION':
          throw new ForbiddenException(policy.message);
        default:
          throw new BadRequestException(policy.message);
      }
    }

    if (policy.matchedRoot === 'code-snapshots') {
      const remote = await this.githubSource.fetchRawSourceFile(policy.normalizedRelativePath);
      if (!remote.ok) {
        switch (remote.code) {
          case 'FORBIDDEN_PATH':
          case 'DISALLOWED_EXTENSION':
            throw new ForbiddenException(remote.message);
          case 'NOT_FOUND':
            throw new NotFoundException(remote.message);
          case 'FILE_TOO_LARGE':
            throw new PayloadTooLargeException(remote.message);
          default:
            throw new BadGatewayException(remote.message);
        }
      }

      const lineCount = remote.content.length === 0 ? 0 : remote.content.split(/\r?\n/).length;
      return {
        path: remote.normalizedRelativePath,
        fileName: path.posix.basename(remote.normalizedRelativePath),
        extension: remote.extension,
        language: EXTENSION_TO_LANGUAGE[remote.extension] ?? 'plaintext',
        sizeBytes: remote.sizeBytes,
        lineCount,
        content: remote.content,
        githubUrl: remote.githubUrl,
      };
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

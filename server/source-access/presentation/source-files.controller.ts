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
import { ReadSourceFileUseCase } from '../application/read-source-file.use-case';
import { SourceFileDocument } from '../domain/source-file.model';

@Controller('api/files')
export class SourceFilesController {
  constructor(
    @Inject(ReadSourceFileUseCase)
    private readonly readSourceFileUseCase: ReadSourceFileUseCase
  ) {}

  @Get()
  async readFile(@Query('path') filePath?: string): Promise<SourceFileDocument> {
    const result = await this.readSourceFileUseCase.execute(filePath);
    if (!result.ok) {
      switch (result.code) {
        case 'FORBIDDEN_PATH':
        case 'DISALLOWED_EXTENSION':
          throw new ForbiddenException(result.message);
        case 'NOT_FOUND':
          throw new NotFoundException(result.message);
        case 'FILE_TOO_LARGE':
          throw new PayloadTooLargeException(result.message);
        case 'UPSTREAM_ERROR':
          throw new BadGatewayException(result.message);
        default:
          throw new BadRequestException(result.message);
      }
    }

    return result.document;
  }
}

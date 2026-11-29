import { Controller, Get, Inject } from '@nestjs/common';
import { CatalogResponseDto, CatalogService } from './catalog.service';

@Controller('api/catalog')
export class CatalogController {
  constructor(@Inject(CatalogService) private readonly catalogService: CatalogService) {}

  @Get()
  async getCatalog(): Promise<CatalogResponseDto> {
    return this.catalogService.getCatalog();
  }
}

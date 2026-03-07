import { applyDecorators, Type } from '@nestjs/common';
import { ApiExtraModels, ApiOkResponse, getSchemaPath } from '@nestjs/swagger';
import { BaseResponseDto } from './api-base-response.decorator.js';
import { PaginationMetaDto } from '../dtos/pagination-meta.dto.js';
export function ApiPaginatedResponse<TModel extends Type<any>>(
  model: TModel,
  description = 'Thành công',
) {
  return applyDecorators(
    ApiExtraModels(BaseResponseDto, PaginationMetaDto, model),
    ApiOkResponse({
      description,
      schema: {
        allOf: [
          // Kế thừa cấu trúc từ BaseResponseDto (success, statusCode, message)
          { $ref: getSchemaPath(BaseResponseDto) },
          {
            properties: {
              data: {
                type: 'object',
                properties: {
                  data: {
                    type: 'array',
                    items: { $ref: getSchemaPath(model) },
                  },
                  // Thông tin phân trang đi kèm
                  meta: { $ref: getSchemaPath(PaginationMetaDto) },
                },
              },
            },
          },
        ],
      },
    }),
  );
}

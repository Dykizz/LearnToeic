import { applyDecorators, Type } from '@nestjs/common';
import {
  ApiExtraModels,
  ApiResponse,
  ApiProperty,
  getSchemaPath,
} from '@nestjs/swagger';

export class BaseResponseDto<T> {
  @ApiProperty({ example: true })
  success!: boolean;

  @ApiProperty({ example: 200 })
  statusCode!: number;

  @ApiProperty({ example: 'Thông báo...' })
  message!: string;

  @ApiProperty()
  data!: T;
}

export const ApiBaseResponse = <TModel extends Type<any>>(
  model: TModel | null,
  options?: {
    isArray?: boolean;
    nullable?: boolean;
    status?: number;
    description?: string;
  },
) => {
  const nullSchema = { type: 'null' } as const;

  const schemaRef = model
    ? options?.isArray
      ? { type: 'array', items: { $ref: getSchemaPath(model) } }
      : { $ref: getSchemaPath(model) }
    : nullSchema;

  const dataSchema =
    model && options?.nullable
      ? { oneOf: [{ $ref: getSchemaPath(model) }, nullSchema] }
      : schemaRef;

  const extraModels = model
    ? applyDecorators(ApiExtraModels(BaseResponseDto, model))
    : applyDecorators(ApiExtraModels(BaseResponseDto));

  return applyDecorators(
    extraModels,
    ApiResponse({
      status: options?.status ?? 200,
      description: options?.description ?? 'Thành công',
      schema: {
        allOf: [
          { $ref: getSchemaPath(BaseResponseDto) },
          { properties: { data: dataSchema } },
        ],
      },
    }),
  );
};

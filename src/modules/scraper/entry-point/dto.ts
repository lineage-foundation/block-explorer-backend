import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsEnum, IsNumber, IsOptional, IsString, Max, Min } from "class-validator";

export enum GetBlocksQuerySortBy {
  num = "num",
}

export enum OrderQuery {
  asc = "asc",
  desc = "desc",
}

export class GetBlocksQuery {
  @ApiProperty({ required: false, example: 10 })
  @IsNumber()
  @Min(1)
  @Max(100)
  @Type(() => Number)
  @IsOptional()
  limit: number;

  @ApiProperty({ required: false, example: 0 })
  @IsNumber()
  @Min(0)
  @Max(100000)
  @Type(() => Number)
  @IsOptional()
  offset: number;

  @IsOptional()
  @IsEnum(GetBlocksQuerySortBy)
  @ApiProperty({
    required: false,
    example: GetBlocksQuerySortBy.num,
    enum: [GetBlocksQuerySortBy.num],
  })
  sortBy?: GetBlocksQuerySortBy;

  @IsOptional()
  @IsEnum(OrderQuery)
  @ApiProperty({
    required: false,
    example: OrderQuery.desc,
    enum: [OrderQuery.asc, OrderQuery.desc],
  })
  order?: OrderQuery;
}

export class GetBlockByHashOrNumberParams {
  @ApiProperty({ required: true, example: "1" })
  @IsString()
  hashOrNumber: string;
}

export class GetBlockTransactionsParams {
  @ApiProperty({
    required: true,
    example: "b0006469b2bb3d5259c22626e6439fb5fe49f1c311e6ef7c21b8b454b1fac3bd6",
  })
  @IsString()
  hashOrNumber: string;
}

export enum GetTransactionsQuerySortBy {
  blockNum = "blockNum",
}

export class GetTransactionsQuery {
  @ApiProperty({
    required: false,
    example: 25,
    description:
      "Number of items per page. Default: 25. While values up to 500 are allowed, it's recommended to use smaller values (25-50) for better performance.",
  })
  @IsNumber()
  @Min(1)
  @Max(500)
  @Type(() => Number)
  @IsOptional()
  limit: number;

  @ApiProperty({ required: false, example: 0 })
  @IsNumber()
  @Min(0)
  @Max(100000)
  @Type(() => Number)
  @IsOptional()
  offset: number;

  @IsOptional()
  @IsEnum(GetTransactionsQuerySortBy)
  @ApiProperty({
    required: false,
    example: GetTransactionsQuerySortBy.blockNum,
    enum: [GetTransactionsQuerySortBy.blockNum],
  })
  sortBy?: GetTransactionsQuerySortBy;

  @IsOptional()
  @IsEnum(OrderQuery)
  @ApiProperty({
    required: false,
    example: OrderQuery.desc,
    enum: [OrderQuery.asc, OrderQuery.desc],
  })
  order?: OrderQuery;
}

export class GetTransactionByHashParams {
  @ApiProperty({ required: false, example: "g011dd7ce897bd40a4a92a851374e1d9" })
  @IsString()
  hash: string;
}

export class GetAccountParams {
  @ApiProperty({
    required: true,
    example: "ec66c99201a7a8299e5acace235b03932c7990cc479eca35ee1dd692a5d3c030",
  })
  @IsString()
  address: string;
}

export class GetAccountTransactionsQuery {
  @ApiProperty({
    required: false,
    example: 25,
    description:
      "Number of items per page. Default: 25. While values up to 500 are allowed, it's recommended to use smaller values (25-50) for better performance.",
  })
  @IsNumber()
  @Min(1)
  @Max(500)
  @Type(() => Number)
  @IsOptional()
  limit: number;

  @ApiProperty({ required: false, example: 0 })
  @IsNumber()
  @Min(0)
  @Max(100000)
  @Type(() => Number)
  @IsOptional()
  offset: number;
}

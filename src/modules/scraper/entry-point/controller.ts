import { Controller, Get, Param, Query } from "@nestjs/common";
import {
  GetAccountParams,
  GetAccountTransactionsQuery,
  GetBlockByHashOrNumberParams,
  GetBlockTransactionsParams,
  GetBlocksQuery,
  GetTransactionByHashParams,
  GetTransactionsQuery,
} from "./dto";
import { ScraperApiService } from "../service/api-service";

@Controller("api")
export class ScraperController {
  constructor(private scraperApiService: ScraperApiService) {}

  @Get("blocks")
  public getBlocks(@Query() query: GetBlocksQuery) {
    return this.scraperApiService.getBlocks(query);
  }

  @Get("block/:hashOrNumber")
  public getBlockByHashOrNumber(@Param() params: GetBlockByHashOrNumberParams) {
    return this.scraperApiService.getBlockByHashOrNumber(params);
  }

  @Get("block/:hashOrNumber/transactions")
  public getBlockTransactions(@Param() params: GetBlockTransactionsParams) {
    return this.scraperApiService.getBlockTransactions(params);
  }

  @Get("blocks/count")
  public getBlocksCount() {
    return this.scraperApiService.getBlocksCount();
  }

  @Get("transactions/count")
  public getTransactionsCount() {
    return this.scraperApiService.getTransactionsCount();
  }

  @Get("transactions")
  public getTransactions(@Query() query: GetTransactionsQuery) {
    return this.scraperApiService.getTransactions(query);
  }

  @Get("transaction/:hash")
  public getTransactionByHash(@Param() params: GetTransactionByHashParams) {
    return this.scraperApiService.getTransactionByHash(params);
  }

  @Get("accounts/:address")
  public getAccount(@Param() params: GetAccountParams) {
    return this.scraperApiService.getAccount(params);
  }

  @Get("accounts/:address/transactions")
  public getAccountTransactions(
    @Param() params: GetAccountParams,
    @Query() query: GetAccountTransactionsQuery,
  ) {
    return this.scraperApiService.getAccountTransactions(params, query);
  }

  @Get("circulating-supply")
  public getCirculatingSupply() {
    return this.scraperApiService.getCirculatingSupply();
  }
}

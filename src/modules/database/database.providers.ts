import { TypeOrmOptionsFactory, TypeOrmModuleOptions } from "@nestjs/typeorm";
import { Injectable } from "@nestjs/common";

import { AppConfig } from "../configuration/configuration.service";
import { Block, Transaction, TxIn, TxOut, TxInExpanded } from "../ablock/model";
import { CoinsHistory } from "../scraper/model/coins_history.entity";
import { CirculatingSupply } from "../scraper/model/circulating_supply.entity";

// TODO: Add db entities here
const entities = [Block, Transaction, TxIn, TxOut, TxInExpanded, CoinsHistory, CirculatingSupply];

@Injectable()
export class TypeOrmDefaultConfigService implements TypeOrmOptionsFactory {
  constructor(protected readonly config: AppConfig) {}

  createTypeOrmOptions(): TypeOrmModuleOptions {
    return {
      type: "postgres",
      synchronize: false,
      autoLoadEntities: false,
      logging: false,
      entities,
      ...this.config.values.database,
    };
  }
}

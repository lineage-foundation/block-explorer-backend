import { DynamicModule, Module } from "@nestjs/common";
import { ABlockModule } from "../ablock/module";
import { ScraperService } from "./service";
import { AppConfigModule } from "../configuration/configuration.module";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Block } from "../ablock/model/block.entity";
import { Transaction } from "../ablock/model/transaction.entity";
import { ScraperController } from "./entry-point/controller";
import { ScraperApiService } from "./service/api-service";
import { TxIn, TxInExpanded, TxOut } from "../ablock/model";
import { ModuleOptions, RunMode } from "../../dynamic-module";
import { CirculatingSupplyCron } from "./service/CirculatingSupplyCron";

@Module({})
export class ScraperModule {
  static forRoot(moduleOptions: ModuleOptions): DynamicModule {
    let module: DynamicModule = {
      module: ScraperModule,
      controllers: [ScraperController],
      exports: [],
      imports: [
        ABlockModule,
        AppConfigModule,
        TypeOrmModule.forFeature([Block, Transaction, TxInExpanded, TxOut, TxIn]),
      ],
      providers: [ScraperApiService],
    };

    if (moduleOptions.runModes.includes(RunMode.Scraper)) {
      module = {
        ...module,
        providers: [...module.providers, ScraperService, CirculatingSupplyCron],
      };
    }
    return module;
  }
}

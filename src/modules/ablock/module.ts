import { Module } from "@nestjs/common";
import { ABlockService } from "./service";
import { HttpModule } from "@nestjs/axios";
import { TypeOrmModule } from "@nestjs/typeorm";

import { AppConfigModule } from "../configuration/configuration.module";
import { BlockFixtureService, TxFixtureService, TxOutFixtureService } from "./adapter/db/fixtures";
import { Block, Transaction, TxOut } from "./model";

@Module({
  controllers: [],
  exports: [ABlockService],
  imports: [HttpModule, AppConfigModule, TypeOrmModule.forFeature([Transaction, TxOut, Block])],
  providers: [ABlockService, TxFixtureService, TxOutFixtureService, BlockFixtureService],
})
export class ABlockModule {}

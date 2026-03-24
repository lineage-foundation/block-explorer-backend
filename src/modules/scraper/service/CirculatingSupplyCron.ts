import { Injectable, Logger } from "@nestjs/common";
import { Cron, CronExpression } from "@nestjs/schedule";
import { DataSource } from "typeorm";

import { CirculatingSupply } from "../model/circulating_supply.entity";
import { ABlockService } from "../../ablock/service";

@Injectable()
export class CirculatingSupplyCron {
  private logger = new Logger(CirculatingSupplyCron.name);
  private lock = false;

  constructor(private dataSource: DataSource, private ablockService: ABlockService) {}

  @Cron(CronExpression.EVERY_5_MINUTES)
  async run() {
    try {
      if (this.lock) return;
      this.lock = true;

      const supplyStr = await this.ablockService.getCirculatingSupply();

      await this.dataSource
        .createQueryBuilder()
        .insert()
        .into(CirculatingSupply)
        .values({ id: 1, circulatingSupply: supplyStr })
        .orUpdate(["circulatingSupply"], ["id"])
        .execute();
    } catch (e) {
      this.logger.error(e);
    } finally {
      this.lock = false;
    }
  }
}

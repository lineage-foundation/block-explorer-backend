import { DynamicModule, Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { TypeOrmModule } from "@nestjs/typeorm";
import { CacheModule } from "@nestjs/cache-manager";

import configuration from "./modules/configuration";
import { DatabaseModule } from "./modules/database/database.module";
import { TypeOrmDefaultConfigService } from "./modules/database/database.providers";
import { HealthModule } from "./modules/health/health.module";
import { ABlockModule } from "./modules/ablock/module";
import { ScraperModule } from "./modules/scraper/module";
import { ModuleOptions, RunMode } from "./dynamic-module";
import { ScheduleModule } from "@nestjs/schedule";
import { BullModule } from "@nestjs/bull";
import { MessagingModule } from "./modules/messaging/module";
import { BullConfigService } from "./modules/messaging/service";

@Module({})
export class AppModule {
  static forRoot(moduleOptions: ModuleOptions): DynamicModule {
    const imports = [
      ConfigModule.forRoot({
        ignoreEnvFile: false,
        ignoreEnvVars: false,
        isGlobal: true,
        expandVariables: true,
        load: [configuration],
      }),
      TypeOrmModule.forRootAsync({
        imports: [DatabaseModule],
        useExisting: TypeOrmDefaultConfigService,
      }),
      CacheModule.register({ isGlobal: true }),
      HealthModule,
      ABlockModule,
      ScheduleModule.forRoot(),
      ScraperModule.forRoot(moduleOptions),
    ];

    if (moduleOptions.runModes.includes(RunMode.Scraper)) {
      imports.push(
        BullModule.forRootAsync({
          imports: [MessagingModule],
          useExisting: BullConfigService,
        }),
      );
    }

    return {
      module: AppModule,
      imports,
    };
  }
}

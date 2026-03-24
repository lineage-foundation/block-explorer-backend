import { Controller, Get } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { HealthService } from "./health.service";

@Controller("api/health")
@ApiTags("health")
export class HealthController {
  constructor(private healthService: HealthService) {}

  @Get()
  async getHealth() {
    this.healthService.exec();

    return "OK";
  }
}

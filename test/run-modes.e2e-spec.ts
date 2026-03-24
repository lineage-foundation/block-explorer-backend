import { Test } from "@nestjs/testing";
import { AppModule } from "../src/app.module";
import { RunMode } from "../src/dynamic-module";
import request from "supertest";
import { INestApplication } from "@nestjs/common";

describe("Run modes", () => {
  let app: INestApplication;

  it("should start app in normal mode", async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule.forRoot({ runModes: [RunMode.Api] })],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
    const response = await request(app.getHttpServer()).get("/api/health");
    expect(response.statusCode).toEqual(200);
    await app.close();
  });

  it("should start app in scraper mode", async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule.forRoot({ runModes: [RunMode.Scraper] })],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
    const response = await request(app.getHttpServer()).get("/api/health");
    expect(response.statusCode).toEqual(200);
    await app.close();
  });
});

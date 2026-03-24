import request from "supertest";
import { Test } from "@nestjs/testing";
import { INestApplication } from "@nestjs/common";

import { AppModule } from "../../src/app.module";
import {
  TxFixtureService,
  TxOutFixtureService,
} from "../../src/modules/ablock/adapter/db/fixtures";
import { BlockFixtureService } from "../../src/modules/ablock/adapter/db/fixtures/block-fixture";
import { RunMode } from "../../src/dynamic-module";
import { ValidationPipe } from "../../src/validation.pipe";

describe("GET /addresses/check-used", () => {
  let app: INestApplication;
  let blockFixtureService: BlockFixtureService;
  let txFixtureService: TxFixtureService;
  let txOutFixtureService: TxOutFixtureService;

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule.forRoot({ runModes: [RunMode.Api, RunMode.Scraper] })],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe());
    await app.init();

    blockFixtureService = app.get(BlockFixtureService);
    txFixtureService = app.get(TxFixtureService);
    txOutFixtureService = app.get(TxOutFixtureService);
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    await txOutFixtureService.deleteAllTxOuts();
    await txFixtureService.deleteAllTxns();
    await blockFixtureService.deleteAllBlocks();
  });

  afterEach(async () => {
    await txOutFixtureService.deleteAllTxOuts();
    await txFixtureService.deleteAllTxns();
    await blockFixtureService.deleteAllBlocks();
  });

  it("should return 2 addresses as used", async () => {
    const address1 = "address1";
    const address2 = "address2";
    const address3 = "address3";
    const block = await blockFixtureService.insertBlock();
    const tx1 = await txFixtureService.insertTxn({ blockHash: block.hash });
    const tx2 = await txFixtureService.insertTxn({ blockHash: block.hash });
    await txOutFixtureService.inserTxOut({
      txId: tx1.id,
      txHash: tx1.hash,
      scriptPublicKey: address1,
    });
    await txOutFixtureService.inserTxOut({
      txId: tx2.id,
      txHash: tx2.hash,
      scriptPublicKey: address2,
    });
    const response = await request(app.getHttpServer())
      .get("/api/addresses/check-used")
      .query({ addresses: [address1, address2, address3] });
    expect(response.body[address1]).toStrictEqual(true);
    expect(response.body[address2]).toStrictEqual(true);
    expect(response.body[address3]).toStrictEqual(false);
  });

  it("should work with 1 address", async () => {
    const address1 = "address1";
    const block = await blockFixtureService.insertBlock();
    const tx1 = await txFixtureService.insertTxn({ blockHash: block.hash });
    await txOutFixtureService.inserTxOut({
      txId: tx1.id,
      txHash: tx1.hash,
      scriptPublicKey: address1,
    });
    const response = await request(app.getHttpServer())
      .get("/api/addresses/check-used")
      .query({ addresses: [address1] });
    expect(response.body[address1]).toStrictEqual(true);
  });

  it("should fail if query is empty", async () => {
    const response = await request(app.getHttpServer()).get("/api/addresses/check-used");
    expect(response.statusCode).toEqual(400);
  });
});

describe("GET /transactions", () => {
  let app: INestApplication;
  const address1 = "address1";

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule.forRoot({ runModes: [RunMode.Api, RunMode.Scraper] })],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it("should apply default values", async () => {
    const response = await request(app.getHttpServer())
      .get("/api/transactions")
      .query({ addresses: [address1], limit: 10, offset: 10 });
    expect(response.statusCode).toStrictEqual(200);
  });

  it("valid query params", async () => {
    const response = await request(app.getHttpServer())
      .get("/api/transactions")
      .query({ addresses: [address1], limit: 10, offset: 10 });
    expect(response.statusCode).toStrictEqual(200);
  });

  it("should throw error if limit is invalid", async () => {
    const response = await request(app.getHttpServer())
      .get("/api/transactions")
      .query({ addresses: [address1], limit: 101 });
    expect(response.statusCode).toStrictEqual(400);
  });

  it("should throw error if offset is invalid", async () => {
    const response = await request(app.getHttpServer())
      .get("/api/transactions")
      .query({ addresses: [address1], offset: 100001 });
    expect(response.statusCode).toStrictEqual(400);
  });
});

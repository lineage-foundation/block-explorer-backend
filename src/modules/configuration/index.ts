import { registerAs } from "@nestjs/config";
import { RunMode } from "../../dynamic-module";

export const configValues = () => ({
  database: {
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT, 10),
    username: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE_NAME,
  },
  redis: {
    host: process.env.REDIS_HOST,
    port: parseInt(process.env.REDIS_PORT),
    password: process.env.REDIS_PASSWORD,
  },
  app: {
    port: parseInt(process.env.APP_PORT, 10),
    runModes: process.env.RUN_MODES
      ? (process.env.RUN_MODES.split(",") as RunMode[])
      : [RunMode.Api, RunMode.Scraper],
  },
  ablock: {
    storageNodeUrl: process.env.ABLOCK_STORAGE_NODE_URL,
    mempoolNodeUrl: process.env.ABLOCK_MEMPOOL_NODE_URL,
    issuedSupplyUrl: process.env.ABLOCK_ISSUED_SUPPLY_URL,
    totalSupplyUrl: process.env.ABLOCK_TOTAL_SUPPLY_URL,
  },
  scraper: {
    enable: process.env.ENABLE_SCRAPER === "true" || false,
    waitSeconds: process.env.SCRAPER_WAIT_SECONDS
      ? parseInt(process.env.SCRAPER_WAIT_SECONDS, 10)
      : 2,
    maxBlockRange: process.env.SCRAPER_MAX_BLOCK_RANGE
      ? parseInt(process.env.SCRAPER_MAX_BLOCK_RANGE, 10)
      : 1000,
    blockConcurrency: process.env.SCRAPER_BLOCK_CONCURRENCY
      ? parseInt(process.env.SCRAPER_BLOCK_CONCURRENCY, 10)
      : 2,
    txDbConcurrency: process.env.SCRAPER_TX_DB_CONCURRENCY
      ? parseInt(process.env.SCRAPER_TX_DB_CONCURRENCY, 10)
      : 8,
    txHttpBatchSize: process.env.SCRAPER_TX_HTTP_BATCH
      ? parseInt(process.env.SCRAPER_TX_HTTP_BATCH, 10)
      : 200,
    txHttpConcurrency: process.env.SCRAPER_TX_HTTP_CONCURRENCY
      ? parseInt(process.env.SCRAPER_TX_HTTP_CONCURRENCY, 10)
      : 4,
    txHttpInterBatchDelayMs: process.env.SCRAPER_TX_HTTP_INTER_BATCH_DELAY_MS
      ? parseInt(process.env.SCRAPER_TX_HTTP_INTER_BATCH_DELAY_MS, 10)
      : 0,
  },
});

export default registerAs("config", () => configValues());

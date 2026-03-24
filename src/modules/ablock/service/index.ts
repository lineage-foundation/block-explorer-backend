import { HttpService } from "@nestjs/axios";
import { Injectable, Logger } from "@nestjs/common";
import { v4 as uuidV4 } from "uuid";
import { ITransaction } from "@2waychain/2wayjs";
import { AppConfig } from "../../configuration/configuration.service";
import { IBlock } from "../model";
import BigNumber from "bignumber.js";

@Injectable()
export class ABlockService {
  private logger = new Logger(ABlockService.name);
  constructor(private httpService: HttpService, private appConfig: AppConfig) {}

  public async getLatestBlock() {
    const requestId = uuidV4().replace(/-/g, "");
    const url = `${this.appConfig.values.ablock.storageNodeUrl}/latest_block`;
    const response = await this.httpService.axiosRef.get(url, {
      // headers: {
      //   "x-request-id": requestId,
      // },
    });
    const block: IBlock = response.data.content.block;

    return block;
  }

  public async getBlockRange(startBlock: number, endBlock: number) {
    const blocks = [...Array(endBlock - startBlock + 1).keys()].map((block) => block + startBlock);
    const requestId = uuidV4().replace(/-/g, "");
    const url = `${this.appConfig.values.ablock.storageNodeUrl}/block_by_num`;
    const response = await this.httpService.axiosRef.post(url, blocks, {
      headers: {
        "Content-Type": "application/json",
        // "x-request-id": requestId,
      },
    });
    const data: [string, Record<"block", IBlock>][] = response.data.content;
    return data;
  }

  public async getTransactionByHash(hash: string) {
    const requestId = uuidV4().replace(/-/g, "");
    const url = `${this.appConfig.values.ablock.storageNodeUrl}/blockchain_entry`;
    const response = await this.httpService.axiosRef.post(url, `"${hash}"`, {
      headers: {
        "Content-Type": "application/json",
        // "x-request-id": requestId,
      },
    });
    const data: [[string, ITransaction]] = response.data.content;
    return data;
  }

  public async getTransactionsByHash(
    hashes: string[],
    batchSize?: number,
  ): Promise<[string, ITransaction][]> {
    if (hashes.length === 0) return [];

    const configuredBatchSize = this.appConfig.values.scraper.txHttpBatchSize;
    const concurrency = this.appConfig.values.scraper.txHttpConcurrency;
    const interBatchDelayMs = this.appConfig.values.scraper.txHttpInterBatchDelayMs;

    const effectiveBatchSize = Math.max(1, batchSize ?? configuredBatchSize);
    this.logger.debug(
      `Fetching ${hashes.length} transactions in batches of ${effectiveBatchSize} with concurrency ${concurrency}`,
    );

    const url = `${this.appConfig.values.ablock.storageNodeUrl}/blockchain_entry`;
    let allTransactions: [string, ITransaction][] = [];

    // Build batches
    const batches: string[][] = [];
    for (let i = 0; i < hashes.length; i += effectiveBatchSize) {
      batches.push(hashes.slice(i, i + effectiveBatchSize));
    }

    // Helper to delay
    const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

    // Execute batches with bounded concurrency
    for (let i = 0; i < batches.length; i += Math.max(1, concurrency)) {
      const slice = batches.slice(i, i + Math.max(1, concurrency));
      const results = await Promise.all(
        slice.map(async (batchHashes, idx) => {
          const batchIndex = i + idx + 1;
          try {
            this.logger.debug(
              `HTTP batch ${batchIndex}/${batches.length} size=${batchHashes.length}`,
            );
            const response = await this.httpService.axiosRef.post(
              url,
              `[${batchHashes.map((hash) => `"${hash}"`).join(",")}]`,
              {
                headers: {
                  "Content-Type": "application/json",
                },
                timeout: 30000,
              },
            );
            const data: [[string, ITransaction]] = response.data.content;
            return data as unknown as [string, ITransaction][];
          } catch (error: any) {
            this.logger.error(
              `Error fetching HTTP batch ${batchIndex}: ${error?.message || error}`,
            );
            return [] as [string, ITransaction][];
          }
        }),
      );

      for (const r of results) allTransactions = allTransactions.concat(r);

      if (i + concurrency < batches.length && interBatchDelayMs > 0) {
        await delay(interBatchDelayMs);
      }
    }

    return allTransactions;
  }

  public async getCirculatingSupply(): Promise<string> {
    // Circulating supply should reflect issued supply per AIBlock docs
    // https://aiblock.dev/docs/api/mempool/issued-supply
    const issued = await this.getIssuedSupply();
    return issued;
  }

  public async getIssuedSupply(): Promise<string> {
    const configuredUrl = this.appConfig.values.ablock.issuedSupplyUrl;
    const baseUrl =
      this.appConfig.values.ablock.mempoolNodeUrl || this.appConfig.values.ablock.storageNodeUrl;
    const url = configuredUrl || `${baseUrl}/issued_supply`;

    try {
      // Request as text to avoid JSON number precision loss for large integers
      const response = await this.httpService.axiosRef.get(url, {
        timeout: 15000,
        responseType: "text",
      });
      const text: string = response?.data ?? "";

      // Extract "content": <number|string> safely
      const match = text.match(/"content"\s*:\s*("?\d+"?)/);
      if (match && match[1]) {
        const raw = match[1].replace(/"/g, "");
        return new BigNumber(raw).toFixed(0);
      }

      // Fallback: try JSON parse and then BigNumber
      try {
        const data = JSON.parse(text);
        if (data?.content !== undefined && data?.content !== null) {
          return new BigNumber(String(data.content)).toFixed(0);
        }
      } catch (_) {}

      this.logger.warn(`Issued supply response missing expected fields from ${url}`);
      return "0";
    } catch (error: any) {
      this.logger.error(`Failed to fetch issued supply from API: ${error?.message || error}`);
      return "0";
    }
  }

  public async getTotalSupply(): Promise<string> {
    const configuredUrl = this.appConfig.values.ablock.totalSupplyUrl;
    const baseUrl =
      this.appConfig.values.ablock.mempoolNodeUrl || this.appConfig.values.ablock.storageNodeUrl;
    const url = configuredUrl || `${baseUrl}/total_supply`;

    try {
      // Request as text to avoid JSON number precision loss for large integers
      const response = await this.httpService.axiosRef.get(url, {
        timeout: 15000,
        responseType: "text",
      });
      const text: string = response?.data ?? "";

      // Extract "content": <number|string> safely
      const match = text.match(/"content"\s*:\s*("?\d+"?)/);
      if (match && match[1]) {
        const raw = match[1].replace(/"/g, "");
        return new BigNumber(raw).toFixed(0);
      }

      // Fallback: try JSON parse and then BigNumber
      try {
        const data = JSON.parse(text);
        if (data?.content !== undefined && data?.content !== null) {
          return new BigNumber(String(data.content)).toFixed(0);
        }
      } catch (_) {}

      this.logger.warn(`Total supply response missing expected fields from ${url}`);
      return "0";
    } catch (error: any) {
      this.logger.error(`Failed to fetch total supply from API: ${error?.message || error}`);
      return "0";
    }
  }
}

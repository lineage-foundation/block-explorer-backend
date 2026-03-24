import { Injectable, Logger } from "@nestjs/common";
import { IAssetItem, IAssetToken, ITransaction } from "@2waychain/2wayjs";
import { InjectRepository } from "@nestjs/typeorm";

import { ABlockService } from "../../ablock/service";
import { AppConfig } from "../../configuration/configuration.service";
import { DataSource, EntityManager, IsNull, Not, Repository } from "typeorm";
import { Block } from "../../ablock/model/block.entity";
import { Transaction } from "../../ablock/model/transaction.entity";
import { IBlock, TxIn, TxInExpanded, TxOut, TxOutValueType } from "../../ablock/model";
import { CoinsHistory } from "../model/coins_history.entity";

class CoinsHistoryHelper {
  data: { [address: string]: { unspentOuts: number[]; spentOuts: number[] } } = {};

  addSpentOutId(address: string, outId: number) {
    const prevData = this.data[address] || { unspentOuts: [], spentOuts: [] };

    this.data = {
      ...this.data,
      [address]: {
        ...prevData,
        spentOuts: [...prevData.spentOuts, outId],
      },
    };
  }

  addUnspentOutId(address: string, outId: number) {
    const prevData = this.data[address] || { unspentOuts: [], spentOuts: [] };

    this.data = {
      ...this.data,
      [address]: {
        ...prevData,
        unspentOuts: [...prevData.unspentOuts, outId],
      },
    };
  }
}

@Injectable()
export class ScraperService {
  private logger = new Logger(ScraperService.name);

  constructor(
    private ablockService: ABlockService,
    private appConfig: AppConfig,
    @InjectRepository(Block) private blockRepository: Repository<Block>,
    private dataSource: DataSource,
  ) {
    this.start();
  }

  public async start() {
    if (!this.appConfig.values.scraper.enable) {
      return;
    }

    while (true) {
      this.logger.debug(`enterted loop`);
      try {
        this.logger.debug(`get latest block`);
        const block = await this.ablockService.getLatestBlock();
        this.logger.log(`latest block ${block.header.b_num} version: ${block.header.version}`);
        this.logger.debug(`prepare to enter scraping`);
        await this.scrape(block.header.b_num);
        this.logger.debug(`finished scraping`);
      } catch (error) {
        this.logger.error(error);
      }
      this.logger.debug(`it is time to wait`);
      await this.wait(this.appConfig.values.scraper.waitSeconds);
      this.logger.debug(`waiting finished`);
    }
    this.logger.debug(`exited loop`);
  }

  public async scrape(latestBlockNumber: number) {
    this.logger.debug(`determine block range`);
    const range = await this.determineBlockRange(latestBlockNumber);
    if (!range) {
      this.logger.debug(`block range could not be determined`);
      return;
    }
    this.logger.log(
      `get blocks ${range.from} - ${range.to}: latestBlockNumber ${latestBlockNumber}`,
    );
    const blocks = await this.ablockService.getBlockRange(range.from, range.to);
    this.logger.debug(
      `get blocks ${range.from} - ${range.to}: ${Object.keys(blocks).length} blocks`,
    );

    // Concurrency settings
    const blockConcurrency = this.appConfig.values.scraper.blockConcurrency;
    const txDbConcurrency = this.appConfig.values.scraper.txDbConcurrency;

    // Helper to run tasks in chunks to respect concurrency limits
    const runInChunks = async <T, R>(
      items: T[],
      chunkSize: number,
      fn: (item: T, index: number) => Promise<R>,
    ) => {
      for (let i = 0; i < items.length; i += chunkSize) {
        const chunk = items.slice(i, i + chunkSize);
        await Promise.allSettled(chunk.map((item, idx) => fn(item, i + idx)));
      }
    };

    // Process blocks with concurrency
    await runInChunks(blocks, Math.max(1, blockConcurrency), async (blockItem) => {
      const blockHash = blockItem[0];
      const block = blockItem[1].block;

      try {
        // Insert block record quickly (own short transaction)
        await this.dataSource.transaction(async (entityManager) => {
          await entityManager
            .createQueryBuilder()
            .insert()
            .into(Block)
            .values({
              num: block.header.b_num,
              timestamp: new Date(block.header.timestamp * 1000) || null,
              hash: blockHash,
              previousHash: block.header.previous_hash,
              version: block.header.version,
              bits: block.header.bits.toString(),
              merkleRootHash: block.header.txs_merkle_root_and_hash[1],
              nbTx: block.transactions.length,
              nonceAndMiningTxHash: block.header.nonce_and_mining_tx_hash,
              seed: block.header.seed_value,
            })
            .execute();
        });

        // Process transactions in batches (HTTP) and concurrently (DB writes)
        const httpBatchSize = this.appConfig.values.scraper.txHttpBatchSize;
        const allTransactions = block.transactions;

        for (let i = 0; i < allTransactions.length; i += httpBatchSize) {
          const transactionBatch = allTransactions.slice(i, i + httpBatchSize);
          this.logger.debug(
            `Processing block ${block.header.b_num} tx batch ${
              Math.floor(i / httpBatchSize) + 1
            }/${Math.ceil(allTransactions.length / httpBatchSize)} with ${
              transactionBatch.length
            } txs`,
          );

          const transactions = await this.ablockService.getTransactionsByHash(transactionBatch);

          // Run DB writes with limited concurrency
          const txArray = Array.from(transactions);
          await runInChunks(txArray, Math.max(1, txDbConcurrency), async ([hash, transaction]) => {
            try {
              await this.dataSource.transaction(async (entityManager) => {
                await this.processTransaction(
                  entityManager,
                  hash,
                  transaction,
                  blockHash,
                  block,
                  false,
                );
              });
            } catch (error: any) {
              this.logger.error(`Error processing transaction ${hash}: ${error?.message || error}`);
            }
          });
        }

        // Process coinbase transaction
        try {
          const coinbaseTransactions = await this.ablockService.getTransactionsByHash([
            block.header.nonce_and_mining_tx_hash[1],
          ]);

          const coinbaseArray = Array.from(coinbaseTransactions);
          await Promise.allSettled(
            coinbaseArray.map(([hash, transaction]) =>
              this.dataSource.transaction(async (entityManager) => {
                await this.processTransaction(
                  entityManager,
                  hash,
                  transaction,
                  blockHash,
                  block,
                  true,
                );
              }),
            ),
          );
        } catch (error: any) {
          this.logger.error(
            `Error processing coinbase transaction for block ${block.header.b_num}: ${
              error?.message || error
            }`,
          );
        }
      } catch (error: any) {
        this.logger.error(
          `Error processing block ${block.header.b_num}: ${error?.message || error}`,
        );
      }
    });
    this.logger.debug(`get blocks ${range.from} - ${range.to}`);
  }

  private async processTransaction(
    entityManager: EntityManager,
    hash: string,
    transaction: ITransaction,
    blockHash: string,
    block: IBlock,
    coinbase: boolean,
  ) {
    if (hash === "g48e47a828b77e0d71273ba43ea1f4ef") return;
    const helper = new CoinsHistoryHelper();
    const tx = await entityManager
      .createQueryBuilder()
      .insert()
      .into(Transaction)
      .values({
        blockHash,
        hash,
        version: transaction.version,
        druidInfo: transaction.druid_info as any,
        fees: (transaction as any).fees,
        coinbase,
      })
      .execute();

    for (const input of transaction.inputs) {
      await entityManager
        .createQueryBuilder()
        .insert()
        .into(TxIn)
        .values({
          txId: tx.identifiers[0].id,
          txHash: hash,
          previousOutTxHash: input.previous_out?.t_hash,
          previousOutTxN: input.previous_out?.n,
          script_signature: input.script_signature,
        })
        .execute();

      // get the UTXO of the input
      if (input.previous_out?.t_hash && typeof input.previous_out?.n === "number") {
        const out = await entityManager
          .createQueryBuilder(TxOut, "out")
          .select()
          .where("out.txHash = :txHash and out.n = :n", {
            txHash: input.previous_out.t_hash,
            n: input.previous_out.n,
          })
          .getOne();
        if (out) {
          await entityManager
            .createQueryBuilder()
            .insert()
            .into(TxInExpanded)
            .values({
              txId: tx.identifiers[0].id,
              txHash: hash,
              previousOutTxHash: input.previous_out?.t_hash,
              previousOutTxN: input.previous_out?.n,
              script_signature: input.script_signature,
              outScriptPublicKey: out.scriptPublicKey,
            })
            .execute();

          if (out.valueType === TxOutValueType.Token) {
            helper.addSpentOutId(out.scriptPublicKey, out.id);
          }
        }
      }
    }

    for (const [index, output] of transaction.outputs.entries()) {
      if ((output.value as any).Token) {
        const typedValue = output.value as IAssetToken;
        const insertResult = await entityManager
          .createQueryBuilder()
          .insert()
          .into(TxOut)
          .values({
            txId: tx.identifiers[0].id,
            txHash: hash,
            valueType: TxOutValueType.Token,
            amount: typedValue.Token.toString(),
            locktime: output.locktime.toString(),
            scriptPublicKey: output.script_public_key,
            n: index,
          })
          .execute();
        helper.addUnspentOutId(output.script_public_key, insertResult.identifiers[0].id);
      } else if ((output.value as any).Item) {
        const typedValue = output.value as IAssetItem;
        await entityManager
          .createQueryBuilder()
          .insert()
          .into(TxOut)
          .values({
            txId: tx.identifiers[0].id,
            txHash: hash,
            valueType: TxOutValueType.Item,
            amount: typedValue.Item.amount.toString(),
            locktime: output.locktime.toString(),
            genesisHash: typedValue.Item.genesis_hash,
            scriptPublicKey: output.script_public_key,
            itemMetadata: typedValue.Item.metadata,
            n: index,
          })
          .execute();
      }
    }

    for (const address of Object.keys(helper.data)) {
      const previousHistoryMaxDate: { max: string | null } = await entityManager
        .createQueryBuilder(CoinsHistory, "ch")
        .select("max(ch.date)", "max")
        .where("ch.address = :address", { address })
        .getRawOne();

      if (previousHistoryMaxDate.max) {
        const previousHistory = await entityManager
          .createQueryBuilder(CoinsHistory, "ch")
          .select()
          .where("ch.address = :address and ch.date = :date", {
            address,
            date: previousHistoryMaxDate.max,
          })
          .getOne();

        const unspentPreviousCoins = previousHistory.outIds.filter(
          (outId) => !helper.data[address].spentOuts.includes(outId),
        );
        for (const unspentPreviousCoin of unspentPreviousCoins) {
          helper.addUnspentOutId(address, unspentPreviousCoin);
        }
      }

      await entityManager
        .createQueryBuilder()
        .insert()
        .into(CoinsHistory)
        .values({
          address,
          date: new Date(block.header.timestamp * 1000) || null,
          outIds: helper.data[address].unspentOuts,
        })
        .execute();
    }
  }

  private async determineBlockRange(latestBlockNumber: number) {
    let from = 0;
    let to = latestBlockNumber;
    const MIN_BLOCK_RANGE = this.appConfig.values.scraper.maxBlockRange;
    this.logger.debug("prepare to execute query");
    const lastBlock = await this.blockRepository.findOne({
      where: { id: Not(IsNull()) },
      order: { num: "DESC" },
    });
    this.logger.debug("query executed");
    if (lastBlock) {
      from = lastBlock.num + 1;
    }

    if (from > to) return undefined;

    to = Math.min(to, from + MIN_BLOCK_RANGE);

    return { from, to };
  }

  private async wait(seconds = 1) {
    return new Promise<void>((res) => {
      setTimeout(res, 1000 * seconds);
    });
  }
}

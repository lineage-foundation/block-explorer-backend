import { Injectable } from "@nestjs/common";
import { DataSource, FindOptionsOrder, In, Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import BigNumber from "bignumber.js";

import {
  GetAccountParams,
  GetAccountTransactionsQuery,
  GetBlockByHashOrNumberParams,
  GetBlockTransactionsParams,
  GetBlocksQuery,
  GetBlocksQuerySortBy,
  GetTransactionByHashParams,
  GetTransactionsQuery,
  GetTransactionsQuerySortBy,
} from "../entry-point/dto";
import { Block, Transaction, TxIn, TxOut } from "../../ablock/model";
import { BlockFoundException, TransactionNotFoundException } from "./exceptions";
import { CirculatingSupply } from "../model/circulating_supply.entity";
import { CoinsHistory } from "../model/coins_history.entity";
import {
  countTxnsHashesForAddressesQuery,
  getTxnsHashesForAddressesQuery,
} from "../adapter/db/queries";

@Injectable()
export class ScraperApiService {
  constructor(
    @InjectRepository(Block) private blockRepository: Repository<Block>,
    @InjectRepository(Transaction) private transactionRepository: Repository<Transaction>,
    @InjectRepository(TxIn) private txInRepository: Repository<TxIn>,
    @InjectRepository(TxOut) private txOutRepository: Repository<TxOut>,
    private dataSource: DataSource,
  ) {}

  public async getTransactions(query: GetTransactionsQuery) {
    const limit = query.limit ? query.limit : 10;
    const offset = query.offset ? query.offset : 0;
    let order: FindOptionsOrder<Transaction> = {};

    if (query.sortBy === GetTransactionsQuerySortBy.blockNum) {
      order = { block: { num: query.order ? query.order : "DESC" } };
    } else {
      order = { block: { num: query.order ? query.order : "DESC" } };
    }

    try {
      // Get total count first
      const total = await this.transactionRepository.count({
        where: {
          coinbase: false,
        },
      });

      // If there are no transactions, return early
      if (total === 0) {
        return {
          transactions: [],
          pagination: {
            total,
            limit,
            offset,
            hasMore: false,
          },
        };
      }

      // Fetch transactions with pagination
      const transactions = await this.transactionRepository.find({
        take: limit,
        skip: offset,
        relations: ["block"],
        order,
        where: {
          coinbase: false,
        },
      });

      // If no transactions found for this page, return empty array
      if (transactions.length === 0) {
        return {
          transactions: [],
          pagination: {
            total,
            limit,
            offset,
            hasMore: offset + limit < total,
          },
        };
      }

      // Get transaction hashes
      const txHashes = transactions.map((tx) => tx.hash);

      // Fetch outputs in batches if needed
      const batchSize = 25;
      let allOuts = [];

      for (let i = 0; i < txHashes.length; i += batchSize) {
        const batchHashes = txHashes.slice(i, i + batchSize);

        const outsBatch = await this.txOutRepository.find({
          where: { txHash: In(batchHashes), n: 0 },
        });

        allOuts = allOuts.concat(outsBatch);
      }

      // Create lookup for outputs by transaction hash
      const outsByTxHash = allOuts.reduce(
        (acc, out) => ({
          ...acc,
          [out.txHash]: out,
        }),
        {} as Record<string, TxOut>,
      );

      return {
        transactions: transactions.map((transaction) => ({
          hash: transaction.hash,
          blockHash: transaction.blockHash,
          version: transaction.version,
          timestamp: transaction.block.timestamp,
          txType: outsByTxHash[transaction.hash]?.valueType,
        })),
        pagination: {
          total,
          limit,
          offset,
          hasMore: offset + limit < total,
        },
      };
    } catch (error) {
      throw new Error(`Failed to fetch transactions: ${error.message}`);
    }
  }

  public async getTransactionByHash(params: GetTransactionByHashParams) {
    const transaction = await this.transactionRepository.findOne({
      where: { hash: params.hash },
      relations: ["block", "ins", "outs"],
    });

    if (!transaction) {
      throw new TransactionNotFoundException();
    }

    return {
      blockHash: transaction.blockHash,
      hash: transaction.hash,
      version: transaction.version,
      timestamp: transaction.block.timestamp,
      fees: transaction.fees,
      druidInfo: transaction.druidInfo,
      ins: transaction.ins.map((input) => ({
        scriptSignature: input.script_signature,
        previousOutTxHash: input.previousOutTxHash,
        previousOutTxN: input.previousOutTxN,
      })),
      outs: transaction.outs.map((output) => ({
        valueType: output.valueType,
        amount: output.amount,
        locktime: output.locktime,
        genesisHash: output.genesisHash,
        scriptPublicKey: output.scriptPublicKey,
        itemMetadata: output.itemMetadata,
        n: output.n,
      })),
    };
  }

  public async getBlocks(query: GetBlocksQuery) {
    const limit = query.limit ? query.limit : 10;
    const offset = query.offset ? query.offset : 0;
    const order: FindOptionsOrder<Block> = {};

    if (query.sortBy === GetBlocksQuerySortBy.num) {
      order.num = query.order ? query.order : "DESC";
    } else {
      order.num = query.order ? query.order : "DESC";
    }

    const [blocks, total] = await this.blockRepository.findAndCount({
      take: limit,
      skip: offset,
      order,
    });
    return {
      blocks: blocks.map((block) => ({
        version: block.version,
        num: block.num,
        hash: block.hash,
        previousHash: block.previousHash,
        timestamp: block.timestamp,
        nbTx: block.nbTx,
      })),
      pagination: {
        total,
        limit,
        offset,
      },
    };
  }

  public async getBlocksCount() {
    const total = await this.blockRepository.count();
    return { total };
  }

  public async getTransactionsCount() {
    const total = await this.transactionRepository.count();
    return { total };
  }

  public async getBlockByHashOrNumber(params: GetBlockByHashOrNumberParams) {
    const isHash = isNaN(parseInt(params.hashOrNumber));
    const block = await this.blockRepository.findOne({
      where: isHash ? { hash: params.hashOrNumber } : { num: parseInt(params.hashOrNumber) },
    });

    if (!block) {
      throw new BlockFoundException();
    }

    return {
      version: block.version,
      num: block.num,
      hash: block.hash,
      previousHash: block.previousHash,
      timestamp: block.timestamp,
      merkleRootHash: block.merkleRootHash,
      bits: parseInt(block.bits),
      nonceAndMiningTxHash: block.nonceAndMiningTxHash,
      seed: block.seed,
    };
  }

  public async getBlockTransactions(params: GetBlockTransactionsParams) {
    const isHash = isNaN(parseInt(params.hashOrNumber));
    const block = await this.blockRepository.findOne({
      where: isHash ? { hash: params.hashOrNumber } : { num: parseInt(params.hashOrNumber) },
    });

    if (!block) {
      throw new BlockFoundException();
    }

    const transactions = await this.transactionRepository.find({
      where: { blockHash: block.hash, coinbase: false },
    });
    const txHashes = transactions.map((tx) => tx.hash);
    const outs = await this.txOutRepository.find({ where: { txHash: In(txHashes), n: 0 } });
    const outsByTxHash = outs.reduce(
      (acc, out) => ({
        ...acc,
        [out.txHash]: out,
      }),
      {} as Record<string, TxOut>,
    );

    return {
      transactions: transactions.map((tx) => ({
        hash: tx.hash,
        blockHash: tx.blockHash,
        version: tx.version,
        timestamp: block.timestamp,
        txType: outsByTxHash[tx.hash]?.valueType,
      })),
    };
  }

  public async getCirculatingSupply() {
    const circulatingSupply = await this.dataSource
      .createQueryBuilder()
      .select("c")
      .from(CirculatingSupply, "c")
      .getOne();

    return {
      circulatingSupply: circulatingSupply?.circulatingSupply || "0",
    };
  }

  public async getAccount(params: GetAccountParams) {
    const coins = await this.dataSource
      .createQueryBuilder()
      .select("c")
      .from(CoinsHistory, "c")
      .where("c.address = :address", { address: params.address })
      .orderBy("c.date", "DESC")
      .take(1)
      .getOne();
    const outs = await this.txOutRepository.find({ where: { id: In(coins?.outIds || []) } });
    const balance = outs.reduce(
      (acc, out) => new BigNumber(acc).plus(out.amount),
      new BigNumber(0),
    );

    return {
      balance: balance.toFixed(0),
    };
  }

  public async getAccountTransactions(
    params: GetAccountParams,
    query: GetAccountTransactionsQuery,
  ) {
    // Use a proper limit with a default
    const limit = query.limit || 25;
    const offset = query.offset || 0;

    try {
      // Get total count first (in a separate query)
      const total = await this.dataSource.query(countTxnsHashesForAddressesQuery(), [
        [params.address],
      ]);

      // Fetch transaction hashes with pagination
      const txns = await this.dataSource.query(getTxnsHashesForAddressesQuery(), [
        [params.address],
        limit,
        offset,
      ]);

      if (txns.length === 0) {
        return {
          transactions: [],
          pagination: {
            total: parseInt(total[0].count),
            limit,
            offset,
          },
        };
      }

      // Extract transaction hashes
      const txHashes = txns.map((t) => t.hash);

      // Fetch transactions in smaller batches if there are many
      const batchSize = 25;
      let allTransactions = [];

      for (let i = 0; i < txHashes.length; i += batchSize) {
        const batchHashes = txHashes.slice(i, i + batchSize);

        // Get batch of transactions
        const transactionBatch = await this.transactionRepository.find({
          where: { hash: In(batchHashes) },
          relations: ["block", "ins", "outs"],
        });

        allTransactions = allTransactions.concat(transactionBatch);
      }

      // Map to response format
      return {
        transactions: allTransactions.map((transaction) => ({
          blockHash: transaction.blockHash,
          hash: transaction.hash,
          version: transaction.version,
          timestamp: transaction.block.timestamp,
          fees: transaction.fees,
          druidInfo: transaction.druidInfo,
          ins: transaction.ins.map((input) => ({
            scriptSignature: input.script_signature,
            previousOutTxHash: input.previousOutTxHash,
            previousOutTxN: input.previousOutTxN,
          })),
          outs: transaction.outs.map((output) => ({
            valueType: output.valueType,
            amount: output.amount,
            locktime: output.locktime,
            genesisHash: output.genesisHash,
            scriptPublicKey: output.scriptPublicKey,
            itemMetadata: output.itemMetadata,
            n: output.n,
          })),
        })),
        pagination: {
          total: parseInt(total[0].count),
          limit,
          offset,
          hasMore: offset + limit < parseInt(total[0].count),
        },
      };
    } catch (error) {
      throw new Error(`Failed to fetch account transactions: ${error.message}`);
    }
  }
}

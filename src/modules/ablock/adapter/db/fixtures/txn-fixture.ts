import { Injectable } from "@nestjs/common";
import crypto from "crypto";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import { Transaction } from "../../../model";

@Injectable()
export class TxFixtureService {
  public constructor(
    @InjectRepository(Transaction) private txnRepository: Repository<Transaction>,
  ) {}

  public insertTxn(args: Partial<Transaction> = {}) {
    const txn = this.txnRepository.create(this.mockTxnEntity(args));
    return this.txnRepository.save(txn);
  }

  public insertManyTxns(args: Partial<Transaction>[] = [{}]) {
    const createdDeposits = this.txnRepository.create(args.map((arg) => this.mockTxnEntity(arg)));
    return this.txnRepository.save(createdDeposits);
  }

  public mockTxnEntity(overrides: Partial<Transaction> = {}): Partial<Transaction> {
    return {
      hash: crypto.randomBytes(20).toString("hex"),
      blockHash: crypto.randomBytes(20).toString("hex"),
      version: 0,
      coinbase: false,
      ...overrides,
    };
  }

  public deleteAllTxns() {
    return this.txnRepository.query(`truncate table "transaction" restart identity cascade`);
  }
}

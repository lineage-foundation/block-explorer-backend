import { Injectable } from "@nestjs/common";
import crypto from "crypto";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { TxOut, TxOutValueType } from "../../../model";

@Injectable()
export class TxOutFixtureService {
  public constructor(@InjectRepository(TxOut) private txOutRepository: Repository<TxOut>) {}

  public inserTxOut(args: Partial<TxOut> = {}) {
    const txOut = this.txOutRepository.create(this.mockTxOutEntity(args));
    return this.txOutRepository.save(txOut);
  }

  public insertManyTxOuts(args: Partial<TxOut>[] = [{}]) {
    const createdDeposits = this.txOutRepository.create(
      args.map((arg) => this.mockTxOutEntity(arg)),
    );
    return this.txOutRepository.save(createdDeposits);
  }

  public mockTxOutEntity(overrides: Partial<TxOut> = {}): Partial<TxOut> {
    return {
      txId: 0,
      txHash: crypto.randomBytes(20).toString("hex"),
      amount: "0",
      genesisHash: null,
      locktime: "0",
      scriptPublicKey: crypto.randomBytes(20).toString("hex"),
      valueType: TxOutValueType.Token,
      n: 0,
      ...overrides,
    };
  }

  public deleteAllTxOuts() {
    return this.txOutRepository.query(`truncate table "tx_out" restart identity cascade`);
  }
}

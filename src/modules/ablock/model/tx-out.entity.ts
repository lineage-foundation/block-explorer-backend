import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { Transaction } from "./transaction.entity";

export enum TxOutValueType {
  Token = "token",
  Item = "item",
}
@Entity()
export class TxOut {
  @PrimaryGeneratedColumn({ primaryKeyConstraintName: "PK_tx_out_id" })
  id: number;

  @Column()
  txId: number;

  @Column()
  txHash: string;

  @ManyToOne(() => Transaction, (tx) => tx.outs)
  @JoinColumn({
    name: "txHash",
    referencedColumnName: "hash",
    foreignKeyConstraintName: "FK_tx_out_tx_hash_transaction_hash",
  })
  transaction: Transaction;

  @Column()
  valueType: TxOutValueType;

  @Column({ nullable: true, type: "decimal" })
  amount: string;

  @Column()
  locktime: string;

  @Column({ nullable: true })
  genesisHash?: string;

  @Column({ nullable: true })
  scriptPublicKey: string;

  @Column({ nullable: true })
  itemMetadata?: string;

  @Column()
  n: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

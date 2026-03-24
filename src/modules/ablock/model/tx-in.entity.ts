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

@Entity()
export class TxIn {
  @PrimaryGeneratedColumn({ primaryKeyConstraintName: "PK_tx_int_id" })
  id: number;

  @Column()
  txId: number;

  @Column()
  txHash: string;

  @ManyToOne(() => Transaction, (tx) => tx.outs)
  @JoinColumn([
    {
      name: "txHash",
      referencedColumnName: "hash",
      foreignKeyConstraintName: "FK_tx_in_tx_hash_transaction_hash",
    },
  ])
  transaction: Transaction;

  @Column({ nullable: true })
  previousOutTxHash?: string;

  @Column({ nullable: true })
  previousOutTxN?: number;

  @Column({ type: "jsonb" })
  script_signature: any;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

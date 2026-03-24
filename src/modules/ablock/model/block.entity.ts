import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from "typeorm";

@Entity()
@Unique("UK_block_num", ["num"])
@Unique("UK_block_hash", ["hash"])
export class Block {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  version: number;

  @Column()
  num: number;

  @Column()
  hash: string;

  @Column({ nullable: true })
  previousHash?: string;

  @Column({ nullable: true })
  merkleRootHash?: string;

  @Column({ type: "bigint", nullable: true })
  bits?: string;

  @Column({ nullable: true })
  timestamp: Date;

  @Column({ nullable: true, default: 0 })
  nbTx?: number;

  @Column({ nullable: true, type: "jsonb" })
  nonceAndMiningTxHash?: any;

  @Column({ nullable: true, type: "jsonb" })
  seed?: any;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

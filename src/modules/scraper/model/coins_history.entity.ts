import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Entity()
@Index("IX_ch_address_date", ["address", "date"])
export class CoinsHistory {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  address: string;

  @Column()
  date: Date;

  @Column({ type: "jsonb" })
  outIds: number[];

  @CreateDateColumn()
  createdAt: Date;
}

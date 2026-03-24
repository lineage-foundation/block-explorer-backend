import { Injectable } from "@nestjs/common";
import crypto from "crypto";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import { Block } from "../../../model";

@Injectable()
export class BlockFixtureService {
  public constructor(@InjectRepository(Block) private blockRepository: Repository<Block>) {}

  public insertBlock(args: Partial<Block> = {}) {
    const block = this.blockRepository.create(this.mockBlockEntity(args));
    return this.blockRepository.save(block);
  }

  public insertManyBlocks(args: Partial<Block>[] = [{}]) {
    const createdDeposits = this.blockRepository.create(
      args.map((arg) => this.mockBlockEntity(arg)),
    );
    return this.blockRepository.save(createdDeposits);
  }

  public mockBlockEntity(overrides: Partial<Block> = {}): Partial<Block> {
    return {
      version: 0,
      num: 0,
      hash: crypto.randomBytes(20).toString("hex"),
      previousHash: crypto.randomBytes(20).toString("hex"),
      ...overrides,
    };
  }

  public deleteAllBlocks() {
    return this.blockRepository.query(`truncate table "block" restart identity cascade`);
  }
}

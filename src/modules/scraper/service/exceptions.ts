import { HttpException, HttpStatus } from "@nestjs/common";

export class BlockFoundException extends HttpException {
  constructor() {
    super(
      {
        error: BlockFoundException.name,
        message: "Block not found",
      },
      HttpStatus.NOT_FOUND,
    );
  }
}

export class TransactionNotFoundException extends HttpException {
  constructor() {
    super(
      {
        error: TransactionNotFoundException.name,
        message: "Transaction not found",
      },
      HttpStatus.NOT_FOUND,
    );
  }
}

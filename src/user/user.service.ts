import { Injectable } from '@nestjs/common';
import { Prisma, type Transaction } from '../../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class UserService {
  constructor(private readonly prisma: PrismaService) {}

  findById(id: number) {
    return this.prisma.user.findUnique({ where: { id } });
  }

  async findByName(name: string) {
    const user = await this.prisma.user.findFirst({
      where: { name },
      include: {
        accounts: {
          orderBy: { id: 'asc' },
          include: { incoming: true, outgoing: true },
        },
      },
    });
    if (!user) return null;

    return {
      ...user,
      accounts: user.accounts.map((account) => ({
        ...account,
        ...calculateFunds(account.incoming, account.outgoing),
      })),
    };
  }
}

function calculateFunds(incoming: Transaction[], outgoing: Transaction[]) {
  const balance = sumAmounts(
    incoming.filter((t) => t.status === 'COMPLETED'),
  ).minus(sumAmounts(outgoing.filter((t) => t.status === 'COMPLETED')));

  const settledIds = new Set(
    outgoing.filter((t) => t.status !== 'HELD').map((t) => t.parentId),
  );
  const activeHolds = outgoing.filter(
    (t) => t.status === 'HELD' && !settledIds.has(t.id),
  );

  return {
    balance: balance.toNumber(),
    available: balance.minus(sumAmounts(activeHolds)).toNumber(),
  };
}

function sumAmounts(transactions: Transaction[]): Prisma.Decimal {
  return transactions.reduce(
    (sum, t) => sum.plus(t.amount),
    new Prisma.Decimal(0),
  );
}

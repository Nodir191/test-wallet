import { Injectable } from '@nestjs/common';
import type { Transaction } from '../../generated/prisma/client.js';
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
  const balance =
    sumAmounts(incoming.filter((t) => t.status === 'COMPLETED')) -
    sumAmounts(outgoing.filter((t) => t.status === 'COMPLETED'));

  const settledIds = new Set(
    outgoing.filter((t) => t.status !== 'HELD').map((t) => t.parentId),
  );
  const activeHolds = outgoing.filter(
    (t) => t.status === 'HELD' && !settledIds.has(t.id),
  );

  return {
    balance: roundToCents(balance),
    available: roundToCents(balance - sumAmounts(activeHolds)),
  };
}

function sumAmounts(transactions: Transaction[]): number {
  return transactions.reduce((sum, t) => sum + t.amount, 0);
}

function roundToCents(value: number): number {
  return Math.round(value * 100) / 100;
}

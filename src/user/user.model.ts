import { Field, Int, ObjectType } from '@nestjs/graphql';
import { Account } from './account.model.ts';

@ObjectType()
export class User {
  @Field(() => Int)
  id!: number;

  @Field()
  name!: string;

  @Field(() => [Account])
  accounts!: Account[];
}

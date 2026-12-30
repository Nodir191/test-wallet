import { Field, Float, Int, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class Account {
  @Field(() => Int)
  id!: number;

  @Field()
  currency!: string;

  @Field(() => Int)
  userId!: number;

  @Field(() => Float)
  balance!: number;

  @Field(() => Float)
  available!: number;
}

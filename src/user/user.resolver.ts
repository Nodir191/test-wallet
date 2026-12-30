import { Args, Query, Resolver } from '@nestjs/graphql';
import { User } from './user.model.ts';
import { UserService } from './user.service.ts';

@Resolver(() => User)
export class UserResolver {
  constructor(private readonly users: UserService) {}

  @Query(() => User, { nullable: true })
  user(@Args('name') name: string) {
    return this.users.findByName(name);
  }
}

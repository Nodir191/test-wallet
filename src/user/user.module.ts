import { Module } from '@nestjs/common';
import { UserService } from './user.service.js';
import { UserResolver } from './user.resolver.ts';

@Module({ providers: [UserResolver, UserService] })
export class UserModule {}

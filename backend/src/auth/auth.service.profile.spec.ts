import { UnauthorizedException } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import { AuthService } from './auth.service.js';
import type { PasswordService } from './password.service.js';
import type { TokenService } from './token.service.js';
import {
  InMemoryUsersRepository,
  type UserRecord,
} from './users.repository.js';

const user: UserRecord = {
  id: 'u1',
  name: 'Test Student',
  email: 'test@example.com',
  passwordHash: 'not-used-here',
  role: 'student',
};

function makeService(): AuthService {
  return new AuthService(
    new InMemoryUsersRepository([user]),
    {} as unknown as PasswordService,
    {} as unknown as TokenService,
  );
}

describe('InMemoryUsersRepository.findById', () => {
  it('finds a user by id', async () => {
    const repository = new InMemoryUsersRepository([user]);
    await expect(repository.findById('u1')).resolves.toEqual(user);
  });

  it('returns null for an unknown id', async () => {
    const repository = new InMemoryUsersRepository([user]);
    await expect(repository.findById('nope')).resolves.toBeNull();
  });
});

describe('AuthService.getProfile', () => {
  it('returns name, email and role only', async () => {
    await expect(makeService().getProfile('u1')).resolves.toEqual({
      name: 'Test Student',
      email: 'test@example.com',
      role: 'student',
    });
  });

  it('throws 401 when the user no longer exists', async () => {
    await expect(makeService().getProfile('nope')).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });
});
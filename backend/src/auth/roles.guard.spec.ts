import { ForbiddenException, type ExecutionContext } from '@nestjs/common';
import type { Reflector } from '@nestjs/core';
import { describe, expect, it, vi } from 'vitest';
import type { AuthenticatedRequest } from './auth.guard.js';
import type { LoginRole } from './dto/login.dto.js';
import { RolesGuard } from './roles.guard.js';

function makeContext(request: AuthenticatedRequest): ExecutionContext {
  return {
    getHandler: () => 'handler',
    getClass: () => 'class',
    switchToHttp: () => ({ getRequest: () => request }),
  } as unknown as ExecutionContext;
}

function makeGuard(allowedRoles: LoginRole[] | undefined): RolesGuard {
  const reflector = {
    getAllAndOverride: vi.fn().mockReturnValue(allowedRoles),
  } as unknown as Reflector;
  return new RolesGuard(reflector);
}

describe('RolesGuard', () => {
  it('allows a user whose role is in the allowed list', () => {
    const guard = makeGuard(['faculty', 'admin']);
    const request: AuthenticatedRequest = {
      headers: {},
      user: { sub: 'u1', role: 'faculty' },
    };

    expect(guard.canActivate(makeContext(request))).toBe(true);
  });

  it('rejects a user whose role is not in the allowed list', () => {
    const guard = makeGuard(['faculty', 'admin']);
    const request: AuthenticatedRequest = {
      headers: {},
      user: { sub: 'u1', role: 'student' },
    };

    expect(() => guard.canActivate(makeContext(request))).toThrow(
      ForbiddenException,
    );
  });

  it('allows any request when the endpoint has no @Roles marker', () => {
    const guard = makeGuard(undefined);

    expect(guard.canActivate(makeContext({ headers: {} }))).toBe(true);
  });

  it('rejects when roles are required but there is no user on the request', () => {
    const guard = makeGuard(['admin']);

    expect(() => guard.canActivate(makeContext({ headers: {} }))).toThrow(
      ForbiddenException,
    );
  });
});
import { UnauthorizedException, type ExecutionContext } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import { AuthGuard, type AuthenticatedRequest } from './auth.guard.js';
import type { TokenService } from './token.service.js';

function makeContext(request: AuthenticatedRequest): ExecutionContext {
  return {
    switchToHttp: () => ({ getRequest: () => request }),
  } as unknown as ExecutionContext;
}

function makeGuard(verify: TokenService['verify']): AuthGuard {
  return new AuthGuard({ verify } as unknown as TokenService);
}

describe('AuthGuard', () => {
  it('allows a valid Bearer token and saves the user on the request', async () => {
    const request: AuthenticatedRequest = {
      headers: { authorization: 'Bearer good-token' },
    };
    const verify = vi.fn().mockResolvedValue({ sub: 'u1', role: 'student' });
    const guard = makeGuard(verify);

    await expect(guard.canActivate(makeContext(request))).resolves.toBe(true);
    expect(verify).toHaveBeenCalledWith('good-token');
    expect(request.user).toEqual({ sub: 'u1', role: 'student' });
  });

  it('rejects a request with no Authorization header', async () => {
    const verify = vi.fn();
    const guard = makeGuard(verify);

    await expect(
      guard.canActivate(makeContext({ headers: {} })),
    ).rejects.toBeInstanceOf(UnauthorizedException);
    expect(verify).not.toHaveBeenCalled();
  });

  it('rejects a header that is not Bearer', async () => {
    const verify = vi.fn();
    const guard = makeGuard(verify);

    await expect(
      guard.canActivate(
        makeContext({ headers: { authorization: 'Basic abc123' } }),
      ),
    ).rejects.toBeInstanceOf(UnauthorizedException);
    expect(verify).not.toHaveBeenCalled();
  });

  it('rejects a Bearer header with no token', async () => {
    const verify = vi.fn();
    const guard = makeGuard(verify);

    await expect(
      guard.canActivate(makeContext({ headers: { authorization: 'Bearer' } })),
    ).rejects.toBeInstanceOf(UnauthorizedException);
    expect(verify).not.toHaveBeenCalled();
  });

  it('rejects a bad or expired token', async () => {
    const request: AuthenticatedRequest = {
      headers: { authorization: 'Bearer bad-token' },
    };
    const verify = vi.fn().mockRejectedValue(new Error('jwt expired'));
    const guard = makeGuard(verify);

    await expect(guard.canActivate(makeContext(request))).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
    expect(request.user).toBeUndefined();
  });
});
import { SetMetadata } from '@nestjs/common';
import type { LoginRole } from './dto/login.dto.js';

export const ROLES_KEY = 'roles';

export const Roles = (...roles: LoginRole[]) => SetMetadata(ROLES_KEY, roles);
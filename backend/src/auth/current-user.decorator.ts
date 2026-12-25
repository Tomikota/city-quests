import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { AuthenticatedRequest } from './auth.service';
import type { SafeUser } from '../shared/database/models';

export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): SafeUser | undefined =>
    context.switchToHttp().getRequest<AuthenticatedRequest>().user,
);

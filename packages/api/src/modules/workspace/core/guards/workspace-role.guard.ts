import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  Logger,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { MIN_ROLE_KEY } from "../decorators/min-role.decorator.js";
import { hasMinRole } from "../model/workspace-role.enum.js";
import { WorkspaceParticipantService } from "../../sub/workspace-participant/workspace-participant.service.js";
import {
  ForbiddenError,
  NotFoundError,
} from "../../../../classes/app.error.js";

@Injectable()
export class WorkspaceRoleGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly workspaceParticipantService: WorkspaceParticipantService,
  ) {}

  private logger = new Logger(WorkspaceRoleGuard.name);

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const minRole = this.reflector.get(MIN_ROLE_KEY, context.getHandler());
    if (!minRole) return false;

    const req = context.switchToHttp().getRequest();
    const userId = req.user.id;
    const workspaceId = req.params.workspaceId;

    const participant =
      await this.workspaceParticipantService.findOneByUserIdAndWorkspaceId(
        workspaceId,
        userId,
      );

    if (!participant) {
      throw new NotFoundError("Not a workspace member");
    }

    if (!hasMinRole(participant.role, minRole)) {
      throw new ForbiddenError(`Requires ${minRole} role or higher`);
    }

    req.workspaceParticipant = participant;
    return true;
  }
}

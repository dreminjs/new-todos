import { Prisma } from "#generated/browser.js";
import { FindTodoQueryParamsDto } from "./dto/todo.dto.js";

type TodoFilterInput = FindTodoQueryParamsDto & { isMyToday?: boolean };

export class TodoQueryBuilder {
  private conditions: Prisma.TodoWhereInput[] = [];

  public withUserAccess(userId: string): this {
    this.conditions.push({
      OR: [
        { userId },
        { assigneeId: userId },
        { workspace: { participants: { some: { userId } } } },
      ],
    });
    return this;
  }

  public withClientFilters(query: TodoFilterInput): this {
    const simpleFilters: Prisma.TodoWhereInput = {
      ...(query.assignedUserId && { assigneeId: query.assignedUserId }),
      ...(query.workspaceId && { workspaceId: query.workspaceId }),
      ...(query.todoGroupId && { todoGroupId: query.todoGroupId }),
      ...(query.priority && { priority: query.priority }),
      ...(query.status && { status: query.status }),
    };

    if (Object.keys(simpleFilters).length > 0) {
      this.conditions.push(simpleFilters);
    }

    this.applyDateAndMyDayFilters(query);
    return this;
  }

  private buildDayRange(dateInput: string | Date): Prisma.DateTimeFilter {
    const start = new Date(dateInput);
    start.setHours(0, 0, 0, 0);

    const end = new Date(dateInput);
    end.setHours(23, 59, 59, 999);

    return { gte: start, lte: end };
  }

  private applyDateAndMyDayFilters(query: TodoFilterInput): void {
    const deadlineFilter = query.deadline
      ? this.buildDayRange(query.deadline)
      : undefined;

    if (query.isMyToday && deadlineFilter) {
      this.conditions.push({
        OR: [{ isMyToday: true }, { deadline: deadlineFilter }],
      });
      return;
    }

    if (query.isMyToday) {
      this.conditions.push({ isMyToday: query.isMyToday });
    }

    if (deadlineFilter) {
      this.conditions.push({ deadline: deadlineFilter });
    }
  }

  public build(): Prisma.TodoWhereInput {
    return { AND: this.conditions };
  }
}

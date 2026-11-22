import { useParams } from "react-router";
import { TodoKanbanBoard } from "../ui/TodoKanbanBoard/TodoKandbanBoard";
import { TodoGroupKanbanBoardHeader } from "../ui/TodoKanbanBoard/TodoGroupKanbanBoardHeader";
import { KanbanPageWrapper } from "../ui/KanbanPageWrapper/KanbanPageWrapper";
import { useGetTodoGroup } from "../../todo-groups";
import { GlobalLoadingSpinner } from "../../../shared";
import type { TFindAllQuery } from "../model/todo.types";

const TodosGroupPage = () => {
  const { todoGroupId } = useParams();
  const { data: todoGroup, isPending } = useGetTodoGroup(todoGroupId!);

  const queryFilters: TFindAllQuery = { todoGroupId: todoGroupId, limit: 10 };

  if (isPending && !todoGroup) return <GlobalLoadingSpinner />;

  return (
    <KanbanPageWrapper>
      <TodoGroupKanbanBoardHeader isAvailableToManage name={todoGroup.name} />
      <TodoKanbanBoard
        queryFilters={queryFilters}
        dtoContext={{
          todoGroupId: todoGroupId,
        }}
      />
    </KanbanPageWrapper>
  );
};

export default TodosGroupPage;

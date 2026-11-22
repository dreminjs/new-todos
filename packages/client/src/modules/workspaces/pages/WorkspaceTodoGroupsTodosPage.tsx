import { useParams } from "react-router";
import { TodoKanbanBoard } from "../../todos";
import { useSyncWorkspaceTodoGroupTodos } from "../model/hooks/useSyncTodoGroupTodos";
import { TodoGroupKanbanBoardHeader } from "../../todos/ui/TodoKanbanBoard/TodoGroupKanbanBoardHeader";
import { useGetTodoGroup } from "../../todo-groups";
import { GlobalLoadingSpinner } from "../../../shared";
import { useGetWorkspaceInfo } from "../api/queries";

export const WorkspaceTodoGroupsTodosPage = () => {
  const params = useParams();
  const {
    data: todoGroup,
    isPending: isTodoGroupPending,
    isError: isTodoGroupError,
  } = useGetTodoGroup(params.todoGroupId!);

  const {
    data: workspaceInfo,
    isPending: isGetWorkspaceInfoPending,
    isError: isGetWorkspaceInfoError,
  } = useGetWorkspaceInfo(params.workspaceId);

  useSyncWorkspaceTodoGroupTodos({
    todoGroupId: params.todoGroupId,
    workspaceId: params.workspaceId,
  });

  if (isTodoGroupPending || isGetWorkspaceInfoPending) {
    return <GlobalLoadingSpinner />;
  }

  if (
    (!todoGroup && isTodoGroupError) ||
    (!workspaceInfo && isGetWorkspaceInfoError)
  ) {
    return <h3>Error!</h3>;
  }

  return (
    <>
      <TodoGroupKanbanBoardHeader
        isAvailableToManage={workspaceInfo.role !== "MEMBER"}
        name={todoGroup.name}
      />

      <TodoKanbanBoard
        dtoContext={{
          todoGroupId: params.todoGroupId,
          workspaceId: params.workspaceId,
        }}
        queryFilters={{
          workspaceId: params.workspaceId,
          todoGroupId: params.todoGroupId,
          limit: 10,
        }}
      />
    </>
  );
};

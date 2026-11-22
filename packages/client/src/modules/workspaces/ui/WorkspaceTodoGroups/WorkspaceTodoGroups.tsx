import { useState } from "react";
import { CreateTodoGroupModal } from "../../../todo-groups";
import { CreateItemButton } from "../../views/CreateItemButton/CreateItemButton";
import { WorkspaceTodoGroupList } from "./WorkspaceTodoGroupsList";
import { useParams } from "react-router";
import { useGetWorkspaceInfo } from "../../api/queries";
import { TodoGroupKanbanBoardHeader } from "../../../todos/ui/TodoKanbanBoard/TodoGroupKanbanBoardHeader";

export const WorkspaceTodoGroups = () => {
  const { workspaceId } = useParams();

  const [isTodoGroupOpen, setIsTodoGroupOpen] = useState(false);

  const handleTodoGroupToggle = () => {
    setIsTodoGroupOpen((prev) => !prev);
  };

  const { data } = useGetWorkspaceInfo(workspaceId);

  return (
    <>

      <WorkspaceTodoGroupList
        addTodoGroupButton={
          <>
            {data.role === "OWNER" && (
              <>
                <CreateItemButton
                  onClick={handleTodoGroupToggle}
                  title={"Create Todo Group"}
                />
              </>
            )}
          </>
        }
      />
      {isTodoGroupOpen && (
        <CreateTodoGroupModal
          isOpen={isTodoGroupOpen}
          onClose={handleTodoGroupToggle}
          todoGroupContext={{
            workspaceId,
          }}
        />
      )}
    </>
  );
};

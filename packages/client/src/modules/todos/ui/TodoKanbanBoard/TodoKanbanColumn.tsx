import { Fragment, useState, type FC } from "react";
import type {
  ICreateTodoContext,
  IKanbanColumn,
  TFindAllQuery,
} from "../../model/todo.types";
import { TodoItem } from "./TodoItem";
import { AddTodoModal } from "../TodoModal/AddTodoModal";
import { useGetTodos } from "../../api/queries";
import { useDroppable } from "@dnd-kit/react";
import { PRIORITY_WEIGHT } from "../../model/todo.constants";
import { EditTodoModal } from "../TodoModal/EditTodoModal";
import { TodoKanbanHeader } from "./TodoKanbanHeader";
import { useOnInView } from "react-intersection-observer";
import type { TExtendedTodo, TTodo } from "types";
import { useGetMe } from "../../../users";
import styles from "./TodoKanbanBoard.module.css";
import { useGetWorkspaceInfo } from "../../../workspaces";
type TKanbanColumn = IKanbanColumn & {
  endpoint?: string;
  queryFilters: Omit<TFindAllQuery, "deadline">;
  dtoContext: ICreateTodoContext;
};

export const TodoKanbanColumn: FC<TKanbanColumn> = ({
  title,
  endpoint,
  queryFilters,
  dtoContext,
}) => {
  const { ref: droppableRef } = useDroppable({
    id: queryFilters.status,
  });
  const {
    data: todos,
    isLoading,
    hasNextPage,
    fetchNextPage,
  } = useGetTodos(queryFilters, endpoint);

  const { data: workspaceInfo } = useGetWorkspaceInfo(queryFilters.workspaceId);

  const trackingRef = useOnInView(
    (inView) => {
      if (inView && hasNextPage) {
        fetchNextPage();
      }
    },
    {
      rootMargin: "200px",
    },
  );
  const currentUserId = useGetMe("id")?.data;

  const [editingTodo, setEditingTodo] = useState<TTodo>(null);

  const [todoModalOpen, setTodoModalOpen] = useState(false);

  const handleTodoModalToggle = () => setTodoModalOpen((prev) => !prev);

  const handleSetEditTodo = (todo: TExtendedTodo | null) => {
    setEditingTodo(todo);
  };

  return (
    <>
      <li className={styles.TodoKanbanBoardColumn}>
        <TodoKanbanHeader
          title={title}
          todos={todos}
          handleTodoModalToggle={handleTodoModalToggle}
          isPostDisabled={isLoading}
        />
        <ul className={styles.TodoKanbanBoardColumnList} ref={droppableRef}>
          {
            todos?.pages?.map((page) => (
              <Fragment
                key={`draggable-${page.nextCursor}-${queryFilters.status}`}
              >
                {page.items
                  .sort((a, b) => {
                    const weightA =
                      a.priority != null
                        ? PRIORITY_WEIGHT[a.priority]
                        : Infinity;
                    const weightB =
                      b.priority != null
                        ? PRIORITY_WEIGHT[b.priority]
                        : Infinity;
                    return weightA - weightB;
                  })
                  .map((item) => (
                    <TodoItem
                      isAvailableToManage={
                        workspaceInfo?.role === "MEMBER"
                          ? item.assigneeId === currentUserId
                          : true
                      }
                      currentUserId={currentUserId}
                      onChoose={handleSetEditTodo.bind(null, item)}
                      key={`draggable-${item.id}-${queryFilters.status}`}
                      {...item}
                    />
                  ))}
                <li ref={trackingRef} aria-hidden="true" />
              </Fragment>
            ))}
        </ul>
      </li>
      {todoModalOpen && (
        <AddTodoModal
          onClose={handleTodoModalToggle}
          isOpen={todoModalOpen}
          queryFilters={queryFilters}
          todoContext={dtoContext}
        />
      )}

      {editingTodo?.id && (
        <EditTodoModal
          onClose={handleSetEditTodo.bind(null, null)}
          isOpen={Boolean(editingTodo)}
          dto={{
            ...editingTodo,
            status: editingTodo.status,
            deadline:
              editingTodo?.deadline != null
                ? new Date(editingTodo?.deadline)
                : null,
          }}
          queryFilters={queryFilters}
        />
      )}
    </>
  );
};

import type { FC } from "react";
import { useGetParticipantsByWorkspaceId } from "../../../workspaces";
import { CustomSelect } from "../../../../shared";
import { Controller, type Control } from "react-hook-form";
import type { TCreateTodoForm } from "../../model/buildTodo.schema";
import { useGetMe } from "../../../users";

interface IAssigneeSelectProps {
  workspaceId: string;
  control: Control<TCreateTodoForm>;
}

export const AssigneeSelect: FC<IAssigneeSelectProps> = ({
  workspaceId,
  control,
}) => {
  const { data, isError } = useGetParticipantsByWorkspaceId(workspaceId);

  const currentUserId = useGetMe("id").data;

  if (!data && isError) return;

  return (
    <Controller
      control={control}
      name={"assigneeId"}

      render={({ field }) => (
        <>
          <CustomSelect
            label="Assignee"
            name={field.name}
            value={field.value}
            onChange={field.onChange}
            placeholder="Assignee"
            options={
              data
                ? data.map(
                    (el) =>
                      currentUserId !== el.user.id && {
                        label: `${el.user.firstName} ${el.user.lastName}`,
                        value: el.user.id,
                      },
                  )
                : []
            }
          />
        </>
      )}
    />
  );
};

import { useMemo, type FC } from "react";
import {
  CustomDatePicker,
  FormField,
  Modal,
  CustomSelect,
  CustomCheckbox,
} from "../../../../shared";
import { useUpdateTodo } from "../../api/queries";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { todoFormSchema } from "../../model/todo.schema";
import type {
  ICreateTodoContext,
  TCreateTodo,
  TFindAllQuery,
} from "../../model/todo.types";
import {
  COLOR_TODO_PRIORITY,
  TODO_PRIORITY_OPTIONS,
} from "../../model/todo.constants";
import { EditTodoFormBottom } from "./EditFormBottom";
import styles from "./TodoModal.module.css";
import { AssigneeSelect } from "./AssigneeSelect";
import {
  buildTodoFormSchema,
  type TCreateTodoForm,
} from "../../model/buildTodo.schema";

type TEditTodoModalProps = {
  onClose: () => void;
  isOpen: boolean;
  queryFilters: TFindAllQuery;
  dto: TCreateTodoForm & ICreateTodoContext;
};

export const EditTodoModal: FC<TEditTodoModalProps> = ({
  isOpen,
  onClose,
  queryFilters,
  dto,
}) => {
  const formSchema = useMemo(
    () => buildTodoFormSchema(queryFilters.planned),
    [queryFilters.planned],
  );

  const {
    register,
    control,
    formState: { errors },
    watch,
    handleSubmit,
    reset,
  } = useForm<TCreateTodoForm>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      status: dto.status,
      title: dto.title,
      description: dto.description,
      priority: dto.priority,
      deadline: dto.deadline,
      isMyToday: dto.isMyToday,
      assigneeId: dto.assigneeId,
    },
  });

  const { mutate, ...rest } = useUpdateTodo(dto, queryFilters, () => {
    reset();
    onClose();
  });

  return (
    <Modal onClose={onClose} isOpen={isOpen} title="Edit Todo">
      <form onSubmit={handleSubmit(mutate)} className={styles.todoForm}>
        <FormField<TCreateTodoForm>
          name={"title"}
          register={register}
          error={errors.title?.message}
          label={"Title"}
          className={styles.fieldTitle}
        />
        <FormField<TCreateTodoForm>
          name={"description"}
          register={register}
          error={errors.description?.message}
          label={"Description"}
          isTextarea
          className={styles.fieldDescription}
        />
        <Controller
          render={({ field }) => (
            <CustomCheckbox
              className={styles.toggleIsMyDayCheckbox}
              variant={"outline"}
              title="Is my day"
              onChange={field.onChange}
              value={field.value}
            />
          )}
          name={"isMyToday"}
          control={control}
        />
        {queryFilters.workspaceId && (
          <AssigneeSelect
            workspaceId={queryFilters.workspaceId}
            control={control}
          />
        )}

        <Controller
          render={({ field }) => (
            <CustomSelect
              value={field.value}
              onChange={field.onChange}
              name={field.name}
              label={field.name.charAt(0).toUpperCase() + field.name.slice(1)}
              options={TODO_PRIORITY_OPTIONS}
              className={styles.selectPriority}
              placeholder="Priority"
              color={
                watch("priority") && COLOR_TODO_PRIORITY[watch("priority")]
              }
            />
          )}
          name={"priority"}
          control={control}
        />

        <Controller
          control={control}
          name={"deadline"}
          render={({ field }) => (
            <CustomDatePicker
              label="Deadline"
              value={field.value}
              onChange={field.onChange}
              className={styles.selectDeadline}
            />
          )}
        />
        <EditTodoFormBottom
          todoId={dto.id}
          onClose={onClose}
          isEditLoading={rest.isPending}
          queryFilters={queryFilters}
        />
      </form>
    </Modal>
  );
};

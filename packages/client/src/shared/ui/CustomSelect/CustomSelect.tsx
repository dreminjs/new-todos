import {
  Box,
  createListCollection,
  Field,
  Portal,
  Select,
  Separator,
  Text
} from "@chakra-ui/react";
import clsx from "clsx";
import type { Path, UseFormRegister } from "react-hook-form";
import styles from "./CustomSelect.module.css";
import { Fragment, useMemo } from "react";

interface ISelectProps<T> {
  name: Path<T>;
  label?: string;
  options: { value: string; label: string }[];
  className?: string;
  placeholder?: string;
  error?: string;
  color?: string;
  value?: string;
  onChange?: (value: string) => void;
  disabled?: boolean;
}

export function CustomSelect<T>({
  options = [],
  className,
  placeholder,
  error,
  color,
  onChange,
  label,
  value,
  disabled,
  emptyMessage = "No options available",
}: ISelectProps<T> & { emptyMessage?: string }) {
  const collection = useMemo(
    () => createListCollection({ items: options }),
    [options],
  );

  const isEmpty = options.length === 0;

  return (
    <Field.Root invalid={!!error} className={className}>
      {label && <Field.Label fontSize="md">{label}</Field.Label>}
      <Select.Root
        size="lg"
        width="240px"
        collection={collection}
        className={clsx(styles.select)}
        colorPalette={color}
        value={value ? [value] : []}
        disabled={disabled}
        onValueChange={({ value }) => {
          onChange(value[0]);
        }}
      >
        <Select.Control>
          <Select.Trigger
            borderColor="colorPalette.muted"
            bg="colorPalette.subtle"
            color="colorPalette.fg"
          >
            <Select.ValueText placeholder={placeholder} />
          </Select.Trigger>
          <Select.IndicatorGroup>
            <Select.Indicator />
            <Select.ClearTrigger />
          </Select.IndicatorGroup>
        </Select.Control>

        <Portal>
          <Select.Positioner>
            <Select.Content className={styles.selectDropdown}>
              {isEmpty ? (
                <Box py="4" px="3" textAlign="center">
                  <Text fontSize="sm" color="fg.muted">
                    {emptyMessage}
                  </Text>
                </Box>
              ) : (
                options.map((data, idx) => (
                  <Fragment key={data.value}>
                    <Select.Item
                      className={styles.selectDropdownItem}
                      item={data}
                    >
                      {data.label}
                      <Select.ItemIndicator />
                    </Select.Item>
                    {idx !== options.length - 1 && <Separator size="md" />}
                  </Fragment>
                ))
              )}
            </Select.Content>
          </Select.Positioner>
        </Portal>
      </Select.Root>
      <Field.ErrorText>{error}</Field.ErrorText>
    </Field.Root>
  );
}

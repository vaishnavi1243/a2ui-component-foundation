import { useMemo } from 'react';
import { DataTablePart } from '../../../renderer/components/surfaceParts';
import { ComponentType, type TableColumn } from '../../../renderer/types';
import { type Render, testIdOf } from '../shared';

export const render: Render = ({ props, context }) => {
  const columns = props.columns as TableColumn[] | undefined;
  const rows = props.rows as Array<Record<string, string>> | undefined;
  const id = context.componentModel.id;
  const part = useMemo(
    () => ({
      id,
      type: ComponentType.DataTable as const,
      caption: String(props.caption ?? ''),
      columns: columns ?? [],
      rows: rows ?? [],
    }),
    [id, props.caption, columns, rows],
  );
  return <DataTablePart part={part} testId={testIdOf(id)} />;
};

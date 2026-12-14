import { propRows } from '../examples/catalogueProps';

/** The properties a component accepts, read from the catalogue document: name, whether it is required, its type. */
export const PropsTable = ({ schema }: { schema: unknown }) => {
  const rows = propRows(schema);
  return (
    <div className="overflow-hidden rounded-lg border border-border" data-testid="playground-props">
      <table className="w-full text-left text-sm">
        <thead className="bg-muted text-xs uppercase text-muted-foreground">
          <tr>
            <th className="px-4 py-2 font-medium">Property</th>
            <th className="px-4 py-2 font-medium">Required</th>
            <th className="px-4 py-2 font-medium">Type</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.name} className="border-t border-border">
              <td className="px-4 py-2 font-mono text-xs">{row.name}</td>
              <td className="px-4 py-2 text-muted-foreground">{row.required ? 'yes' : 'no'}</td>
              <td className="px-4 py-2 text-muted-foreground">{row.type}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

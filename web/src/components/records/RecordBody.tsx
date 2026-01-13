interface RecordBodyProps {
  description?: string | null;
}

export function RecordBody({ description }: RecordBodyProps) {
  return (
    <div className="flex-1 p-6 min-h-75">
      <div className="prose prose-sm dark:prose-invert max-w-none">
        {description ? (
          <>
            <h2 className="text-xl font-semibold mb-4">Description</h2>
            <div className="whitespace-pre-wrap">{description}</div>
          </>
        ) : (
          <p className="text-muted-foreground italic">
            No description provided.
          </p>
        )}
      </div>
    </div>
  );
}

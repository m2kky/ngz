export function RecordBody() {
  return (
    <div className="flex-1 p-6 min-h-75">
      <div className="prose prose-sm dark:prose-invert max-w-none">
        <p className="text-muted-foreground italic">
          Start writing here... (Tiptap Editor Placeholder)
        </p>
        <h2 className="mt-8 text-xl font-semibold">Description</h2>
        <p>
          This is a sample task description. We need to implement the full UI concept for mobile and desktop.
          The goal is to have a seamless experience across devices.
        </p>
        <ul className="list-disc pl-4 space-y-1">
          <li>Create Navigation Shell</li>
          <li>Implement Record Page Model</li>
          <li>Connect with Supabase</li>
        </ul>
      </div>
    </div>
  );
}

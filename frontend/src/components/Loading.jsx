
function Loading({ message = "Loading..." }) {
  return (
    <div
      className="flex min-h-40 items-center justify-center"
      role="status"
    >
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />

      <span className="ml-3 text-sm text-slate-600">
        {message}
      </span>
    </div>
  );
}

export default Loading;

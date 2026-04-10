interface ErrorMessageProps {
  message: string
  onRetry?: () => void
}

export default function ErrorMessage({ message, onRetry }: ErrorMessageProps) {
  return (
    <div className="p-4 bg-red-50 border border-red-200 rounded-xl">
      <p className="text-red-700 text-sm font-medium">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="text-red-600 text-sm underline mt-2 hover:text-red-700"
        >
          Réessayer
        </button>
      )}
    </div>
  )
}

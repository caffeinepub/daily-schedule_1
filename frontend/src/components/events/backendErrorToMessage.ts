export function backendErrorToMessage(error: Error | unknown): string {
  if (!error) {
    return 'An unknown error occurred';
  }

  const errorMessage = error instanceof Error ? error.message : String(error);

  // Map backend error messages to user-friendly messages
  if (errorMessage.includes('Unauthorized')) {
    return 'You do not have permission to perform this action. Please sign in again.';
  }

  if (errorMessage.includes('not found')) {
    return 'The requested event could not be found.';
  }

  if (errorMessage.includes('validation') || errorMessage.includes('invalid')) {
    return 'The event data is invalid. Please check your inputs and try again.';
  }

  if (errorMessage.includes('network') || errorMessage.includes('fetch')) {
    return 'Network error. Please check your connection and try again.';
  }

  // Return a generic message for other errors
  return 'An error occurred. Please try again.';
}

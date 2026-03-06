interface EventFormData {
  title: string;
  description: string;
  startDate: string;
  startTime: string;
  endDate: string;
  endTime: string;
}

interface ValidationResult {
  isValid: boolean;
  errors: Record<string, string>;
}

export function validateEventForm(data: EventFormData): ValidationResult {
  const errors: Record<string, string> = {};

  // Validate title
  if (!data.title.trim()) {
    errors.title = 'Title is required';
  }

  // Validate start date and time
  if (!data.startDate) {
    errors.startDate = 'Start date is required';
  }
  if (!data.startTime) {
    errors.startTime = 'Start time is required';
  }

  // Validate end date and time
  if (!data.endDate) {
    errors.endDate = 'End date is required';
  }
  if (!data.endTime) {
    errors.endTime = 'End time is required';
  }

  // Validate that end is after start
  if (data.startDate && data.startTime && data.endDate && data.endTime) {
    const startDateTime = new Date(`${data.startDate}T${data.startTime}`);
    const endDateTime = new Date(`${data.endDate}T${data.endTime}`);

    if (endDateTime <= startDateTime) {
      errors.dateTime = 'End date and time must be after start date and time';
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

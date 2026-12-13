export interface ValidationIssue {
  field: string;
  message: string;
}

export interface ApiErrorPayload {
  error: {
    code: string;
    message: string;
    details?: ValidationIssue[];
  };
}

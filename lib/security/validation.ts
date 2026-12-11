/**
 * Client & server safe input and file upload validation utilities.
 */
export function validateUploadFile(file: { size: number; type: string; name: string }): {
  valid: boolean;
  error?: string;
} {
  const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/svg+xml"];
  const maxBytes = 5 * 1024 * 1024; // 5MB
  if (!allowedTypes.includes(file.type)) {
    return { valid: false, error: "Unsupported image format. Use JPG, PNG, WebP, or SVG." };
  }
  if (file.size > maxBytes) {
    return { valid: false, error: "File exceeds 5MB maximum size." };
  }
  return { valid: true };
}

export function sanitizeText(input: string, maxLength = 500): string {
  return input.replace(/[<>]/g, "").trim().slice(0, maxLength);
}

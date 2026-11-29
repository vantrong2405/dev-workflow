// Only NEXT_PUBLIC_* values are readable in the browser. Read them here, nowhere else.
// apiUrl is the backend ORIGIN only: the generated OpenAPI paths already include /api/v1.
export const env = {
  apiUrl: process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001',
};

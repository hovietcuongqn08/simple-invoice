import "server-only";

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const env = {
  get authBaseUrl() {
    return required("AUTH_BASE_URL");
  },
  get apiBaseUrl() {
    return required("API_BASE_URL");
  },
  get clientId() {
    return required("CLIENT_ID");
  },
  get clientSecret() {
    return required("CLIENT_SECRET");
  },
};

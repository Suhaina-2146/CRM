export interface AppEnvironment {
  production: boolean;
  useMock: boolean;
  apiBaseUrl: string;
}

export const environment: AppEnvironment = {
  production: false,
  useMock: true,
  apiBaseUrl: 'http://localhost:3000/api/v1',
};

import { environment as published } from './environment.prod';

export const environment = {
  production: false,
  firebaseConfig: published.firebaseConfig
};

import type { components } from './api';

// The ONLY place that knows the generated schema names (`npm run api:types`). Everything else
// imports these aliases, so a rename in the backend is fixed here once.
type Schemas = components['schemas'];

export type Order = Schemas['OrderResponseDto'];
export type OrderStatus = Order['status'];
export type OrdersPage = Schemas['OrderListResponseDto'];
export type ProblemDetails = Schemas['ProblemDetailsDto'];

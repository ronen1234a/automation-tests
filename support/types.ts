// Shared test-data contracts. Typed fixtures catch typos at compile time, not at runtime.

export interface Credentials {
  username: string;
  password: string;
}

export interface UsersFixture {
  admin: Credentials;
  wrongPassword: Credentials;
  unknownUser: Credentials;
}

export type ProductCondition = "new" | "used" | "refurbished";
export type ProductCategory = "computers" | "furniture" | "lighting" | "office";

export interface Product {
  productName: string;
  sku: string;
  price: string;
  salePrice: string;
  quantity: string;
  category: ProductCategory;
  condition: ProductCondition;
  confirmed: boolean;
  featured: boolean;
}

/** Names match the form's `name` attributes and its `error-<field>` test ids. */
export type ProductField = "product-name" | "sku" | "price" | "sale-price" | "quantity";

export interface InvalidProductCase {
  title: string;
  field: ProductField;
  value: string;
  error: string;
}

export interface Post {
  userId: number;
  id: number;
  title: string;
  body: string;
}

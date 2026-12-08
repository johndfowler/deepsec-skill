declare module "virtual:schemas" {
  const schemas: Record<string, { input: object; output: object }>;
  export default schemas;
}

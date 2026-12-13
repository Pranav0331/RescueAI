export type AppRoute = '/' | '/analyze' | '/resources' | '/reports' | '/about';

export interface NavItem {
  route: AppRoute;
  label: string;
  shortDescription: string;
}

export enum RunMode {
  Scraper = "scraper",
  Api = "api",
}

export interface ModuleOptions {
  runModes: RunMode[];
}

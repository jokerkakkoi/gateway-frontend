declare module "jsdom" {
  export class JSDOM {
    constructor(html: string, options?: { url?: string });
    window: any;
  }
}

declare module "@fontsource-variable/inter" {}
declare module "@fontsource-variable/jetbrains-mono" {}

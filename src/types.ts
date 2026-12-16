export type EventHandler = (event: Event) => void;

export interface Config {
  fields: string[];
  callback: ((form: HTMLFormElement) => boolean) | null;
  /** @deprecated Ignored since 5.0, the browser draws the mask. */
  asterisk?: string;
}

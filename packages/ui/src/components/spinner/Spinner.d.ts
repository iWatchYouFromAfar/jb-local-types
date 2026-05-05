import type { VNode } from 'vue';

export declare class ClassComponent<Props, Slots, Emits, Element> {
  $props: Props & PublicProps;
  $slots: Slots;
  $emits: Emits;
  $el: Element;
}

export type GlobalComponentConstructor<T> = {
  new (): T;
};

export interface ISpinnerProps {
  foo: string;
  bar: number;
}

export interface ISpinnerSlots {
  default?(): VNode[];
}

export interface ISpinnerEmits {}

/**
 * Spinner.
 */
declare class Spinner extends ClassComponent<
  ISpinnerProps,
  ISpinnerSlots,
  ISpinnerEmits,
  HTMLDivElement
> {}

declare module '@vue/runtime-core' {
  interface GlobalComponents {
    Spinner: GlobalComponentConstructor<Spinner>;
  }
}
export default Spinner;

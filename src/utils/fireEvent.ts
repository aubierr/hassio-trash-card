/* eslint-disable @typescript-eslint/naming-convention */
/* eslint-disable no-undef */
declare global {

  // Declaration merging: each module adds its own events to this interface.
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface HASSDomEvents {}
}

type ValidHassDomEvent = keyof HASSDomEvents;

const fireEvent = <HassEvent extends ValidHassDomEvent>(
  node: HTMLElement | Window,
  type: HassEvent,
  detail?: HASSDomEvents[HassEvent],
  options: {
    bubbles?: boolean;
    cancelable?: boolean;
    composed?: boolean;
  } = {}
) => {
  const event = new CustomEvent(type, {
    bubbles: options.bubbles ?? true,
    cancelable: Boolean(options.cancelable),
    composed: options.composed ?? true,
    detail: detail ?? {}
  });

  node.dispatchEvent(event);

  return event;
};

export {
  fireEvent
};

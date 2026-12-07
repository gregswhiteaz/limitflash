/** True when Ctrl, Cmd or Alt is held: the key belongs to a browser shortcut, so the app leaves it alone. */
export function hasCommandModifier(
  event: Pick<KeyboardEvent, 'ctrlKey' | 'metaKey' | 'altKey'>,
): boolean {
  return event.ctrlKey || event.metaKey || event.altKey;
}

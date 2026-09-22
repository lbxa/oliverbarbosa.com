import { WindowServer } from "./WindowServer";
import type { InitialWindow } from "./WindowServer";
import type { DesktopAction } from "./types";

export function initialDesktopState(initialWindow: InitialWindow = null): WindowServer {
  return WindowServer.start(initialWindow);
}

/** React's reducer adapter; all lifecycle decisions belong to WindowServer. */
export function desktopReducer(state: WindowServer, action: DesktopAction): WindowServer {
  return state.dispatch(action);
}

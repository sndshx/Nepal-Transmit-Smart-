import { useEffect, useRef } from 'react';
import { mockSocket, type SocketEvents } from './mockSocket';

/** Subscribe to a (mock) Socket.IO event for the lifetime of the component. */
export function useRealtime<E extends keyof SocketEvents>(event: E, handler: (payload: SocketEvents[E]) => void) {
  const ref = useRef(handler);
  ref.current = handler;
  useEffect(() => mockSocket.on(event, (p) => ref.current(p)), [event]);
}

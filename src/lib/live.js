import { useCallback, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { API_URL, api } from './api.js';

const socket = io(API_URL || undefined, { autoConnect: false });

export function useConnected() {
  const [connected, setConnected] = useState(socket.connected);
  useEffect(() => {
    const on = () => setConnected(true);
    const off = () => setConnected(false);
    socket.on('connect', on);
    socket.on('disconnect', off);
    socket.connect();
    setConnected(socket.connected);
    return () => {
      socket.off('connect', on);
      socket.off('disconnect', off);
    };
  }, []);
  return connected;
}

/**
 * Keeps data fresh: loads it, reloads after reconnecting or when the phone
 * wakes up, and polls as a fallback whenever the live connection is down.
 */
function useRefresh(load, join) {
  useEffect(() => {
    const onConnect = () => {
      join();
      load();
    };
    const onVisible = () => {
      if (document.visibilityState !== 'visible') return;
      if (!socket.connected) socket.connect();
      load();
    };
    socket.on('connect', onConnect);
    document.addEventListener('visibilitychange', onVisible);
    socket.connect();
    if (socket.connected) join();
    load();
    const poll = setInterval(() => !socket.connected && load(), 10000);
    return () => {
      socket.off('connect', onConnect);
      document.removeEventListener('visibilitychange', onVisible);
      clearInterval(poll);
    };
  }, [load, join]);
}

/** A list that is reloaded whenever any match changes. */
function useLobbyData(path) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const latest = useRef(0);

  const load = useCallback(async () => {
    const request = ++latest.current;
    try {
      const next = await api(path);
      if (request !== latest.current) return; // a newer request supersedes this one
      setData(next);
      setError('');
    } catch (e) {
      if (request === latest.current) setError(e.message);
    }
  }, [path]);
  const join = useCallback(() => socket.emit('lobby:join'), []);

  useRefresh(load, join);
  useEffect(() => {
    socket.on('matches:changed', load);
    return () => {
      socket.off('matches:changed', load);
      if (socket.connected) socket.emit('lobby:leave');
    };
  }, [load]);

  return { data, error, reload: load };
}

export function useMatches() {
  const { data, error, reload } = useLobbyData('/matches');
  return { matches: data, error, reload };
}

export const usePoints = () => useLobbyData('/points');

export function useMatch(id) {
  const [match, setMatch] = useState(null);
  const [error, setError] = useState('');

  // `rev` only ever increases, so late or duplicate messages are ignored.
  const apply = useCallback(
    (next) => {
      if (next.id !== id) return;
      setMatch((prev) => (prev && prev.id === next.id && prev.rev > next.rev ? prev : next));
      setError('');
    },
    [id],
  );

  const load = useCallback(async () => {
    try {
      apply(await api(`/matches/${id}`));
    } catch (e) {
      if (e.status === 404) setMatch(null);
      setError(e.message);
    }
  }, [id, apply]);
  const join = useCallback(() => socket.emit('watch', id), [id]);

  useRefresh(load, join);
  useEffect(() => {
    const onDeleted = (deletedId) => {
      if (deletedId !== id) return;
      setMatch(null);
      setError('This match was removed');
    };
    socket.on('match:update', apply);
    socket.on('match:deleted', onDeleted);
    return () => {
      socket.off('match:update', apply);
      socket.off('match:deleted', onDeleted);
      if (socket.connected) socket.emit('unwatch', id);
    };
  }, [id, apply]);

  return { match: match?.id === id ? match : null, error, apply, reload: load };
}

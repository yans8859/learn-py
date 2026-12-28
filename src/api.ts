// Static GitHub Pages build: no server. Progress lives in localStorage
// (see v7/store.js); these stubs keep the space's sync calls harmless.
export const api = {
  getProgress: async () => ({ attempts: [] as any[] }),
  recordAttempt: async (_args: any) => ({ ok: true }),
};

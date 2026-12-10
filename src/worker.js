// Statik site dosyalarını public/ klasöründen sunar.
export default {
  async fetch(request, env) {
    return env.ASSETS.fetch(request);
  },
};

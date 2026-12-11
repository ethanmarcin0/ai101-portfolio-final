/* Public browser settings. No account or token is needed for the default map. */
window.FLIGHT_CONFIG = Object.freeze({
  // "streets" shows detailed land, roads and place labels; "naturalEarth" shows
  // Cesium's bundled low-resolution land/ocean imagery (best viewed zoomed out).
  imagery: 'naturalEarth',
  // Optional Google Maps Tile API browser key. Read GOOGLE_3D_SETUP.md first.
  // Keep empty for free maps. Google mode is selected manually, never on startup.
  googleMapsApiKey: '',
  // Preferred for Cesium ion users: public assets:read token, restricted to your site.
  // If both credentials are set, Cesium ion takes priority.
  cesiumIonAccessToken: '',
  startView: 'earth',
  showTrainingGrid: false
});

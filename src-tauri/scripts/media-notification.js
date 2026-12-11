/*
 * Media notification: the phone shows the song name on the first line and the artist on the
 * second. Sites that put both in the title ("Song - Artist") end up with one line, so the media
 * session metadata is split before it reaches the system notification.
 */
(function () {
  if (!("mediaSession" in navigator) || typeof window.MediaMetadata !== "function") return;
  if (window.__web2appMediaPatched) return;
  window.__web2appMediaPatched = true;

  var session = navigator.mediaSession;
  var proto = Object.getPrototypeOf(session);
  var descriptor = Object.getOwnPropertyDescriptor(proto, "metadata");
  if (!descriptor || !descriptor.set) return;

  function split(text) {
    var parts = String(text || "").split(/\s+[-\u2013\u2014|•]\s+/);
    if (parts.length < 2) return null;
    var title = parts.shift().trim();
    var artist = parts.join(", ").trim();
    if (!title || !artist) return null;
    return { title: title, artist: artist };
  }

  function normalize(value) {
    if (!value || !value.title || value.artist) return value;
    var parts = split(value.title);
    if (!parts) return value;
    try {
      return new window.MediaMetadata({
        title: parts.title,
        artist: parts.artist,
        album: value.album || "",
        artwork: value.artwork || [],
      });
    } catch (error) {
      return value;
    }
  }

  Object.defineProperty(proto, "metadata", {
    configurable: true,
    enumerable: descriptor.enumerable,
    get: function () {
      return descriptor.get.call(this);
    },
    set: function (value) {
      descriptor.set.call(this, normalize(value));
    },
  });

  var current = session.metadata;
  var fixed = normalize(current);
  if (fixed && fixed !== current) {
    try {
      descriptor.set.call(session, fixed);
    } catch (error) {
      /* keep the site's own metadata */
    }
  }
})();

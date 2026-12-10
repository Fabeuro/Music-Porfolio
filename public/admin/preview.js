/*
 * Live preview for the content manager. While a project is being edited, the
 * preview pane shows its Work-page tile and the top of its project page as
 * they will look on the site. Styles are in preview.css.
 * Plain JS (no build step), using the React instance bundled with Sveltia CMS.
 */
(function () {
  var CMS = window.CMS;
  if (!CMS || !CMS.registerPreviewTemplate) return;
  var h = CMS.React.createElement;
  var DEFAULT_COLORS = ['#3a3a44', '#16161a'];

  function js(value) {
    return value && typeof value.toJS === 'function' ? value.toJS() : value;
  }

  function plural(n, word) {
    return n + ' ' + word + (n === 1 ? '' : 's');
  }

  function formatDate(value) {
    if (!value) return '';
    var d = new Date(String(value).length === 10 ? value + 'T00:00:00Z' : value);
    if (isNaN(d)) return String(value);
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
  }

  function icon(path) {
    return h('svg', { viewBox: '0 0 24 24', width: 18, height: 18, fill: 'currentColor', 'aria-hidden': true }, h('path', { d: path }));
  }
  var PLAY = 'M8 5.5v13a1 1 0 0 0 1.5.86l11-6.5a1 1 0 0 0 0-1.72l-11-6.5A1 1 0 0 0 8 5.5Z';

  /** Cover art at its own shape, or the square gradient placeholder with the title's first letter. */
  function Cover(props) {
    var style = { '--c1': props.colors[0], '--c2': props.colors[1] };
    if (props.art) return h('div', { className: 'cover has-art', style: style }, props.art);
    var mark = props.title.replace(/[^\p{L}\p{N} ]/gu, '').trim().charAt(0).toUpperCase();
    return h('div', { className: 'cover', style: style }, h('span', { className: 'mark' }, mark));
  }

  function embedUrl(url) {
    var u;
    try {
      u = new URL(url);
    } catch (e) {
      return null;
    }
    var host = u.hostname.replace(/^(www\.|m\.)/, '');
    if (host === 'youtu.be') return 'https://www.youtube-nocookie.com/embed/' + u.pathname.slice(1);
    if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      var m = u.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)/);
      var id = u.searchParams.get('v') || (m && m[1]);
      if (id) return 'https://www.youtube-nocookie.com/embed/' + id;
    }
    if (host === 'vimeo.com' || host === 'player.vimeo.com') {
      var v = u.pathname.match(/(\d+)(?:\/([0-9a-f]+))?/);
      if (v) return 'https://player.vimeo.com/video/' + v[1] + (v[2] ? '?h=' + v[2] : '');
    }
    return null;
  }

  function Video(props) {
    var v = props.video;
    var src = v.url || v.file;
    var embed = v.url ? embedUrl(v.url) : null;
    var youtube = embed && embed.match(/youtube-nocookie\.com\/embed\/([^?/]+)/);
    // YouTube won't play inside the editor's preview frame (error 153), so show its thumbnail here.
    // On the site itself the video plays normally.
    var player = youtube
      ? h(
          'div',
          { className: 'yt' },
          h('img', { src: 'https://i.ytimg.com/vi/' + youtube[1] + '/hqdefault.jpg', alt: '' }),
          h('span', { className: 'yt-badge' }, icon(PLAY), 'YouTube video, plays on the site'),
        )
      : embed
      ? h('iframe', {
          src: embed,
          title: v.title || 'Video',
          allowFullScreen: true,
          // YouTube refuses to play (error 153) without knowing which site embeds it.
          referrerPolicy: 'strict-origin-when-cross-origin',
        })
      : h('video', {
          src: src,
          controls: true,
          preload: 'metadata',
          playsInline: true,
          poster: /^\/video\//.test(src) ? src.replace(/\.[a-z0-9]+$/i, '.jpg') : undefined,
        });
    return h(
      'figure',
      { className: 'video' },
      h('div', { className: 'frame' }, v.url && !embed ? h('p', { className: 'hint' }, 'Not a YouTube or Vimeo link') : player),
      v.title ? h('figcaption', null, v.title) : null,
    );
  }

  function ProjectPreview(props) {
    var get = function (key) {
      return js(props.entry.getIn(['data', key]));
    };
    var title = get('title') || 'Untitled project';
    var type = get('type') || '';
    var release = get('release');
    var summary = get('summary') || '';
    var tags = (get('tags') || []).filter(Boolean);
    var tracks = (get('tracks') || []).filter(function (t) {
      return t && (t.title || t.src);
    });
    var videos = (get('videos') || []).filter(function (v) {
      return v && (v.file || v.url);
    });
    var links = (get('links') || []).filter(function (l) {
      return l && l.label;
    });
    var credits = (get('credits') || []).filter(function (c) {
      return c && (c.role || c.name);
    });
    var colors = (get('colors') || []).filter(Boolean);
    if (colors.length < 2) colors = DEFAULT_COLORS;

    // Sveltia renders the image itself (including files not saved yet).
    var hasCover = Boolean(get('cover'));
    var art = function () {
      return hasCover ? props.widgetFor('cover') : null;
    };

    var meta = [type, release ? String(release).slice(0, 4) : '']
      .concat(tracks.length ? [plural(tracks.length, 'track')] : [])
      .concat(videos.length ? [plural(videos.length, 'video')] : [])
      .filter(Boolean)
      .join(' · ');

    var body = props.entry.getIn(['data', 'body']) ? props.widgetFor('body') : null;

    return h(
      'div',
      { className: 'site' },

      h('p', { className: 'label' }, 'Tile on the Work page'),
      h(
        'div',
        { className: 'tiles' },
        h(
          'article',
          { className: 'card' },
          h(
            'div',
            { className: 'art' },
            h(Cover, { title: title, colors: colors, art: art() }),
            tracks.length ? h('span', { className: 'play' }, icon(PLAY)) : null,
          ),
          h('h3', null, title),
          h('p', { className: 'muted' }, meta),
        ),
      ),

      h('p', { className: 'label' }, 'Project page'),
      h(
        'header',
        { className: 'head' },
        h('div', { className: 'head-art' }, h(Cover, { title: title, colors: colors, art: art() })),
        h(
          'div',
          { className: 'info' },
          h('p', { className: 'eyebrow' }, [type, formatDate(release)].filter(Boolean).join(' · ')),
          h('h1', null, title),
          summary ? h('p', { className: 'lede' }, summary) : null,
          tags.length
            ? h(
                'ul',
                { className: 'tags' },
                tags.map(function (t, i) {
                  return h('li', { key: i, className: 'chip' }, t);
                }),
              )
            : null,
          h(
            'div',
            { className: 'actions' },
            tracks.length ? h('span', { className: 'btn btn-primary' }, icon(PLAY), 'Play') : null,
            links.map(function (l, i) {
              return h('span', { key: i, className: 'btn' }, l.label);
            }),
          ),
        ),
      ),

      videos.length
        ? h(
            'section',
            { className: 'block' },
            h('h2', null, videos.length === 1 ? 'Video' : 'Videos'),
            videos.map(function (v, i) {
              return h(Video, { key: i, video: v });
            }),
          )
        : null,

      tracks.length
        ? h(
            'section',
            { className: 'block' },
            h('h2', null, 'Tracks'),
            h(
              'ol',
              { className: 'tracks' },
              tracks.map(function (t, i) {
                return h(
                  'li',
                  { key: i },
                  h('span', { className: 'num' }, i + 1),
                  h('span', { className: 'track-title' }, t.title || 'Untitled', t.note ? h('small', null, t.note) : null),
                  h('span', { className: 'num' }, t.duration || ''),
                );
              }),
            ),
          )
        : null,

      body || credits.length
        ? h(
            'section',
            { className: 'block details' },
            body ? h('div', null, h('h2', null, 'Notes'), h('div', { className: 'prose' }, body)) : null,
            credits.length
              ? h(
                  'div',
                  null,
                  h('h2', null, 'Credits'),
                  h(
                    'dl',
                    { className: 'credits' },
                    credits.map(function (c, i) {
                      return h('div', { key: i }, h('dt', null, c.role), h('dd', null, c.name));
                    }),
                  ),
                )
              : null,
          )
        : null,
    );
  }

  CMS.registerPreviewTemplate('projects', ProjectPreview);
  CMS.registerPreviewStyle(new URL('preview.css', document.baseURI).href);
})();

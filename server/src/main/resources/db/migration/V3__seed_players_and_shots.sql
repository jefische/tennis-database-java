-- V3__seed_players_and_shots.sql
-- Seeds prototype data from client/src/assets/data/players.ts (PLAYERS + PLAYER_DATA)

-- image_id is the filename only; the frontend builds /bgs/player_cards/{slug}/{image_id}
INSERT INTO players (first_name, last_name, country, slug, hand, serve, forehand, backhand, tour, image_id, career_status) VALUES
    ('Roger',  'Federer',  'SUI', 'roger-federer',   'right', 'platform', 'eastern',      'one-handed', 'ATP', 'Federer_v3.png',    'retired'),
    ('Rafael', 'Nadal',    'ESP', 'rafael-nadal',     'left',  'pinpoint', 'semi-western', 'two-handed', 'ATP', 'Nadal_v3.png',        'retired'),
    ('Stan',   'Wawrinka', 'SUI', 'stan-wawrinka',  'right', 'pinpoint', 'semi-western', 'one-handed', 'ATP', 'Wawrinka_v3.JPG',  'active'),
    ('Serena', 'Williams', 'USA', 'serena-williams', 'right', 'pinpoint', 'semi-western', 'two-handed', 'WTA', 'SWilliams_v3.JPG', 'retired');

-- subtype = first variant from players.ts; video_speed derived from the title
-- sort_order: NULL = insert order; set 1 on a clip to make it the hero for its player + type.
-- Cast to ::int because an all-NULL VALUES column is typed as text.
INSERT INTO shots (player_id, type, subtype, youtube_id, video_speed, sort_order)
SELECT p.id, v.type, v.subtype, v.youtube_id, v.video_speed, v.sort_order::int
FROM (VALUES
    -- Federer
    ('roger-federer',   'serve',    'warmup',     'QI5adGG6RA8', 'normal', 1),
    ('roger-federer',   'serve',    'platform',   '3OL6umAxQ4c', 'slow', NULL),
    ('roger-federer',   'serve',    'platform',   'mKXtVQnqhB4', 'slow', NULL),
    ('roger-federer',   'forehand', 'topspin',    'Mb_hOwxWKrk', 'normal', 1),
    ('roger-federer',   'forehand', 'topspin',    'stEhSvoou4g', 'slow', NULL),
    ('roger-federer',   'forehand', 'topspin',    'EFY460oquXw', 'slow', NULL),
    ('roger-federer',   'backhand', 'one-handed', 'zZ2zmsPIMXI', 'normal', NULL),
    ('roger-federer',   'backhand', 'one-handed', 'gFmI3pNSdFI', 'slow', NULL),
    ('roger-federer',   'backhand', 'one-handed', 'RVhJBhWxFQc', 'slow', NULL),
    -- Nadal
    ('rafael-nadal',     'serve',    'pinpoint',   'r4z1jd6inI4', 'normal', NULL),
    ('rafael-nadal',     'serve',    'pinpoint',   '4ulUCZqvvV8', 'slow', NULL),
    ('rafael-nadal',     'forehand', 'topspin',    'KB6EY7FxgUg', 'normal', NULL),
    ('rafael-nadal',     'forehand', 'topspin',    'Q7Ta9DbHKjk', 'slow', NULL),
    ('rafael-nadal',     'backhand', 'two-handed', 'ZGN-A7dfr7U', 'normal', NULL),
    ('rafael-nadal',     'backhand', 'two-handed', 'xm2zi36uZEg', 'slow', NULL),
    -- Serena Williams
    ('serena-williams', 'serve',    'pinpoint',   'LbEtdSKN9VU', 'normal', NULL),
    ('serena-williams', 'serve',    'pinpoint',   'sDynWX27zIk', 'slow', NULL),
    ('serena-williams', 'serve',    'pinpoint',   'kJUuzlk6d8M', 'slow', NULL),
    ('serena-williams', 'forehand', 'topspin',    'oOsmGn2_piE', 'slow', NULL),
    ('serena-williams', 'forehand', 'topspin',    'C1NE6VaR1kk', 'slow', NULL),
    ('serena-williams', 'forehand', 'topspin',    'H4Xj2ELnZpI', 'normal', NULL),
    ('serena-williams', 'backhand', 'two-handed', 'G4YfibQGq3I', 'slow', NULL),
    ('serena-williams', 'backhand', 'two-handed', 'Lwf7M8fTDNM', 'slow', NULL),
    -- Wawrinka
    ('stan-wawrinka',  'serve',    'pinpoint',   '_xmJO_ZUtWU', NULL, NULL),
    ('stan-wawrinka',  'serve',    'pinpoint',   'Y1uhp9W0X9w', NULL, NULL),
    ('stan-wawrinka',  'serve',    'pinpoint',   'RcLbJzb5MdQ', NULL, NULL),
    ('stan-wawrinka',  'serve',    'pinpoint',   '58YBh2sUt7A', NULL, NULL),
    ('stan-wawrinka',  'serve',    'pinpoint',   'BLSFn33Z4IE', NULL, NULL),
    ('stan-wawrinka',  'serve',    'pinpoint',   'PSNl0Hdw1wM', NULL, NULL),
    ('stan-wawrinka',  'forehand', 'topspin',    '97B2panmUvU', 'slow', NULL),
    ('stan-wawrinka',  'forehand', 'topspin',    '_cohjbquvwc', 'slow', NULL),
    ('stan-wawrinka',  'forehand', 'topspin',    'hUuj7AoOWpc', 'slow', NULL),
    ('stan-wawrinka',  'forehand', 'topspin',    'RDl2Kz0gd18', 'slow', NULL),
    ('stan-wawrinka',  'forehand', 'topspin',    'zYqtCPvGf4Y', 'slow', NULL),
    ('stan-wawrinka',  'forehand', 'topspin',    '_FBLXOaSAsU', 'slow', NULL),
    ('stan-wawrinka',  'backhand', 'one-handed', 'Re-8_POaRIw', 'normal', NULL),
    ('stan-wawrinka',  'backhand', 'one-handed', 'SlgMvQQrYhg', 'slow', NULL),
    ('stan-wawrinka',  'backhand', 'one-handed', 'wWCVFRRaFCs', 'slow', NULL),
    ('stan-wawrinka',  'backhand', 'one-handed', 'mx3eA5P-3nA', 'slow', NULL),
    ('stan-wawrinka',  'backhand', 'one-handed', 'q3J2P8on7js', 'normal', NULL),
    ('stan-wawrinka',  'backhand', 'one-handed', '_7gd-XJRiEQ', 'normal', NULL)
) AS v(slug, type, subtype, youtube_id, video_speed, sort_order)
JOIN players p ON p.slug = v.slug;

-- The "Practice" entries from PLAYER_DATA: subtype = kind, variant = surface
INSERT INTO shots (player_id, type, title, subtype, variant, youtube_id, video_speed, sort_order)
SELECT p.id, 'practice', v.title, v.subtype, v.variant, v.youtube_id, 'normal', v.sort_order::int
FROM (VALUES
    ('roger-federer',   '0PJx1QL-0KM', 'Federer vs Tomas Berdych — Indian Wells 2018',      'practice-set', 'hard', 1),
    ('roger-federer',   'jW7_FfE0c9g', 'Federer vs Diego Schwartzman — Roland Garros 2019', 'practice-set', 'clay', NULL),
    ('roger-federer',   'yP5WqP9p2UQ', 'Federer vs Joao Sousa — Wimbledon 2019',            'practice-set', 'grass', NULL),
    ('roger-federer',   'XW4zbVcwMt0', 'Federer — Cincinnati Open 2015',                    'hitting',      'hard', NULL),
    ('roger-federer',   'Y4b0LR4_95Q', 'Federer — Monte Carlo 2021',                        'hitting',      'clay', NULL),
    ('serena-williams', 'WsAleiZg5ig', 'Serena vs Ons Jabeur — US Open 2022',               'practice-set', 'hard', 1),
    ('serena-williams', '1UzskZk1MRw', 'Serena — Mouratoglou Academy 2021',                 'hitting',      'clay', NULL)
) AS v(slug, youtube_id, title, subtype, variant, sort_order)
JOIN players p ON p.slug = v.slug;

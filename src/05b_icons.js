/* the game's own icons: every emoji in text is swapped for one of these drawings */
const ICONS = (() => {
  const INK = '#2b211c',
    p = (d, f = 'none', x = '') => `<path d="${d}" fill="${f}" ${x}/>`,
    c = (x, y, r, f = 'none', e = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`,
    b = (x, y, w, h, f, rx = 1.5) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}"/>`,
    st = (col, w = 2.4) => `stroke="${col}" stroke-width="${w}"`,
    line = (d, col = INK, w = 2) => p(d, 'none', st(col, w)),
    dot = (x, y, r = 1.3, f = INK) => c(x, y, r, f, 'stroke="none"'),
    eyes = dot(8.5, 9.5) + dot(15.5, 9.5),
    face = (more, f = '#ffcf4d') => c(12, 12, 9.5, f) + more,
    person = (x, y, s, f) => c(x, y, 3 * s, '#f1b98a') + p(`M${x - 5 * s} ${y + 11 * s}q0-7 ${5 * s}-7t${5 * s} 7z`, f),
    heart = f => p('M12 20C5 15 3 11.5 3 8.5 3 5.5 5.3 4 7.5 4S11 5.2 12 7c1-1.8 2.3-3 4.5-3S21 5.5 21 8.5c0 3-2 6.5-9 11.5z', f),
    sheet = more => p('M5 2.5h10l4 4v15H5z', '#fffaf0') + p('M15 2.5v4h4', '#d9cfbd') + more,
    lines = line('M8 10h8M8 13.5h8M8 17h5', '#8a7f72', 1.4),
    book = f => p('M4 4q4-2 8 1 4-3 8-1v15q-4-2-8 1-4-3-8-1z', f) + line('M12 5v15', INK, 1.3),
    house = (w, r) => p('M4 11h16v10H4z', w) + p('M2 12L12 3l10 9z', r) + b(10, 14, 4, 7, '#8a5a3b', 0.5),
    ball = (f, more) => c(12, 12, 9, f) + more,
    bubble = (f, more = '') => p('M3 4h18v12H11l-5 5v-5H3z', f) + more,
    chart = d =>
      b(2.5, 3, 19, 18, '#fffaf0') +
      line(d, d.startsWith('M5 17') ? '#2f9e5b' : '#d64541', 2.4) +
      line('M5 5v14h14', '#8a7f72', 1.2),
    bomb =
      c(11, 14, 7.5, '#3c4048') +
      b(12.5, 4.5, 5, 4, '#6b7079', 1) +
      line('M16 5q2-3 4-1') +
      dot(20.5, 3.5, 2.2, '#ffb02e') +
      line('M7.5 13q.5-3 3-3.5', '#fff', 1.5),
    missile =
      `<g transform="rotate(45 12 12)">` +
      p('M9.7 7q.3-4 2.3-6 2 2 2.3 6z', '#d64541') +
      b(9.7, 7, 4.6, 11, '#d7dde3', 0.3) +
      p('M9.7 13l-4 5.500h4zM14.3 13l4 5.500h-4z', '#55606b') +
      b(9.7, 9.5, 4.6, 1.8, '#d64541', 0) +
      p('M10.3 18h3.4l-1.700 5z', '#ffb02e') +
      `</g>`,
    fire =
      p('M12 2c1 5 7 6.500 7 12.500A7 7 0 015 14.500C5 11 7 9.500 8 7.500q1 3 2.500 3.500C11 8 10 5 12 2z', '#f2702a') +
      p('M12 11q4 3.500 3 6.500a3 3 0 01-6 0c0-2 2-3.500 3-6.500z', '#ffd23f', 'stroke="none"'),
    star = (f = '#ffd23f') =>
      p('M12 2.500l2.900 6 6.600.900-4.800 4.600 1.200 6.500-5.900-3.200-5.900 3.200 1.200-6.500L2.500 9.400l6.600-.900z', f),
    swords =
      line('M4 3l13 13M20 3L7 16', '#aeb8c2', 3) +
      line('M14 19l5-5M10 19l-5-5M17 17l3.500 3.500M7 17l-3.500 3.500', '#8a5a3b', 2.6),
    money = (x, y) => b(x, y, 18, 10, '#5cb774') + c(x + 9, y + 5, 2.8, '#d9f2df') + dot(x + 3.5, y + 5) + dot(x + 14.5, y + 5),
    gavelScale = line('M12 3v17M6 21h12M4 7h16') + p('M1.500 13h7L5 7zM15.500 13h7L19 7z', '#d9a441') + c(12, 4, 1.8, '#d9a441');
  return {
    '⚖': gavelScale,
    '👩‍⚖': person(12, 7, 1.3, '#2b2b33') + p('M10 16l2 3 2-3z', '#fff'),
    '🏆':
      p('M7 3h10v6a5 5 0 01-10 0z', '#ffca3a') +
      line('M7 5H3.500q0 5 4.500 6M17 5h3.500q0 5-4.500 6') +
      b(10.5, 13.5, 3, 4, '#d9a441', 0) +
      b(7, 17.5, 10, 3.5, '#8a5a3b'),
    '⚔': swords,
    '🗡':
      p('M19 2.500l2.500 2.500-10 11-3.500-3.500z', '#cfd8e0') +
      line('M5 11l8 8', '#8a5a3b', 2.6) +
      line('M8 16l-4.500 4.500', '#8a5a3b', 3),
    '☢':
      c(12, 12, 10, '#ffd23f') +
      p('M12 12L8.500 5.900a7 7 0 017 0zM12 12h7a7 7 0 01-3.500 6.100zM12 12l-3.500 6.100A7 7 0 015 12z', INK) +
      c(12, 12, 2, '#ffd23f'),
    '♟': c(12, 6.5, 3.5, '#6b5b4d') + p('M9 10h6l-1.500 2 2.500 7H8l2.500-7z', '#6b5b4d') + b(5.5, 18.5, 13, 3, '#4a3b30'),
    '👥': person(16.5, 8, 0.9, '#7b8fa6') + person(9, 9.5, 1.1, '#3b7dd8'),
    '👤': person(12, 8, 1.3, '#3b7dd8'),
    '🧍': c(12, 4.5, 2.8, '#f1b98a') + p('M8.500 8.500h7l1 7h-2v6h-2v-5h-1v5h-2v-6h-2z', '#3b7dd8'),
    '👶': face(eyes + line('M9 15q3 2 6 0') + line('M12 2.500q3-1 1.500 3', '#8a5a3b'), '#f8cda8'),
    '🧒': person(12, 9, 1.2, '#f2702a') + line('M9 5q3-3 6 0', '#8a5a3b', 2.5),
    '🎯': c(12, 12, 10, '#d64541') + c(12, 12, 6.5, '#fff') + c(12, 12, 3, '#d64541'),
    '⚠': p('M12 2.500l10 18H2z', '#ffca3a') + line('M12 9v5', INK, 2.4) + dot(12, 17.3),
    '🚨':
      p('M6 17v-6a6 6 0 0112 0v6z', '#e2463f') +
      b(4, 17, 16, 4, '#55606b') +
      line('M12 1.500v2M3 5l2 1.500M21 5l-2 1.500', '#e2463f'),
    '📜':
      p('M6 3h13q-2 2-2 4v14H5V7z', '#f3e2bd') +
      p('M6 3a2.500 2.500 0 000 5h2V5a2 2 0 00-2-2z', '#d9c08c') +
      line('M8 11h6M8 14h6M8 17h4', '#8a6f45', 1.4),
    '📄': sheet(lines),
    '📝': sheet(lines) + p('M20 9l2 2-8 8-3 1 1-3z', '#ffca3a'),
    '📋': b(4, 4, 16, 18, '#b9834f') + b(6, 6, 12, 14, '#fffaf0', 0) + b(9, 2, 6, 4, '#8b949e') + lines,
    '🧾':
      p('M6 2.500h12v19l-2-1.500-2 1.500-2-1.500-2 1.500-2-1.500-2 1.500z', '#fffaf0') +
      line('M9 7h6M9 10.500h6M9 14h4', '#8a7f72', 1.4),
    '🔥': fire,
    '🌐': c(12, 12, 9.5, '#4aa3df') + line('M2.500 12h19M12 2.500c-7 5-7 14 0 19M12 2.500c7 5 7 14 0 19', '#e8f6ff', 1.3),
    '🌍': c(12, 12, 9.5, '#4aa3df') + p('M7 5l5-1 2 3-3 2 1 3-3 1-1-4-3-1zM14 13l4 1-1 4-3 2z', '#5cb774'),
    '✈': p('M10.500 3q1.500-2 3 0v6l8 5v2.500l-8-2.500v5l2.500 2v1.500L12 21l-4 1.500V21l2.500-2v-5l-8 2.500V14l8-5z', '#cfd8e0'),
    '🗞':
      b(3, 4, 18, 16, '#eee8db') +
      b(5.5, 7, 6, 5, '#8a7f72', 0) +
      line('M14 7.500h4.500M14 11h4.500M5.500 15h13M5.500 17.500h13', '#6f665c', 1.3),
    '📰': b(3, 4, 18, 16, '#eee8db') + b(5.5, 6.5, 13, 3, '#2b211c', 0) + line('M5.500 13h13M5.500 16h9', '#6f665c', 1.4),
    '🚔':
      p('M3 17v-4l3-6h12l3 6v4z', '#3b5b8c') +
      p('M7.500 8.500h9L18.500 13h-13z', '#cfe8ff') +
      b(9.5, 3.5, 5, 3, '#e2463f') +
      c(7, 18, 2.3, '#2b211c') +
      c(17, 18, 2.3, '#2b211c'),
    '🚗':
      p('M2.500 17v-4l3-1 3-4h7l3.500 4 2.500 1v4z', '#e2463f') +
      p('M9.500 9.500h5l2 2.500h-9z', '#cfe8ff') +
      c(7, 17.5, 2.5, '#2b211c') +
      c(17, 17.5, 2.5, '#2b211c'),
    '🏎':
      p('M2 16l4-1 3-4h5l2 3 6 1v2H2z', '#e2463f') + line('M2 11h4', INK, 2.5) + c(7, 17, 3, '#2b211c') + c(18, 17, 3, '#2b211c'),
    '🛵': c(6, 18, 3, '#55606b') + c(18, 18, 3, '#55606b') + p('M5 14q4-3 7 0h3l1-8h3v2h-1.500l1 7-3 3H6z', '#3bb3a2'),
    '🚒':
      b(2, 9, 14, 8, '#e2463f') +
      p('M16 11h4l2 3v3h-6z', '#e2463f') +
      line('M3 7h12M5 5v4M9 5v4M13 5v4', '#cfd8e0', 1.3) +
      c(7, 18, 2.3, '#2b211c') +
      c(17, 18, 2.3, '#2b211c'),
    '💵': money(3, 7),
    '💸': money(2, 10) + line('M6 7V3M12 7V2M18 7V3', '#5cb774', 1.8),
    '💰':
      p('M9 3h6l-2 4q8 4 8 10c0 3-3 4-9 4s-9-1-9-4q0-6 8-10z', '#c99a54') +
      line('M14.500 11.500q-5-1.500-5 1.500t5 2.500-5 2.500M12 9.500v11', '#2f6b42', 1.5),
    '🪙': c(12, 12, 9.5, '#ffca3a') + c(12, 12, 6, '#ffdd7a') + line('M12 8v8', '#a5761b'),
    '📈': chart('M5 17l4-5 3 2 6-8'),
    '📉': chart('M5 7l4 5 3-2 6 8'),
    '💬': bubble('#fffaf0', dot(8, 10) + dot(12, 10) + dot(16, 10)),
    '🗣': person(9, 9, 1.2, '#7b8fa6') + line('M17 7q2 3 0 6M20 4q4 6 0 12', INK, 1.6),
    '🤫': face(eyes + line('M10 15h4') + b(10.8, 11.5, 2.4, 9, '#f1b98a', 1.2)),
    '😤': face(
      line('M6.500 7.500l4 2M17.500 7.500l-4 2M9 17q3-2 6 0') + eyes + c(4, 18, 2.5, '#fff') + c(20, 18, 2.5, '#fff'),
      '#ffa65c',
    ),
    '😠': face(line('M6.500 7l4 2.500M17.500 7l-4 2.500M8.500 17q3.500-3 7 0') + dot(9, 11) + dot(15, 11), '#f2702a'),
    '🤬': face(
      line('M6.500 7l4 2.500M17.500 7l-4 2.500') +
        dot(9, 11) +
        dot(15, 11) +
        b(6, 13.5, 12, 4, '#2b211c') +
        line('M7.500 15.500h9', '#fff', 1.2),
      '#e2463f',
    ),
    '😐': face(eyes + line('M8 15.500h8')),
    '🙂': face(eyes + line('M8 14.500q4 4 8 0')),
    '😄': face(line('M7 10q1.500-2 3 0M14 10q1.500-2 3 0') + p('M7 13.500h10q-1 5.500-5 5.500t-5-5.500z', '#fff')),
    '😏': face(dot(9, 10) + dot(16, 10) + line('M13 7.500l5-.500M7 8h4M9 15q4 2 7-1')),
    '🤨': face(line('M6.500 6.500q2-2 4 0M13.500 9h4M9 16l6-1') + eyes),
    '🤒': face(
      line('M7 10h3M14 10h3M8.500 17q3.500-2 7 0') + line('M13 14l7 5', '#cfd8e0', 3) + dot(20, 19, 2, '#e2463f'),
      '#d6e58a',
    ),
    '🙈':
      c(4, 11, 3, '#8a5a3b') +
      c(20, 11, 3, '#8a5a3b') +
      c(12, 12, 8.5, '#a06a43') +
      c(8.5, 11, 3.5, '#f1b98a') +
      c(15.5, 11, 3.5, '#f1b98a') +
      line('M10 17q2 1.500 4 0'),
    '🕵': person(12, 9, 1.3, '#8a6f45') + p('M4 7h16l-4-1-1-4H9L8 6z', '#4a3b30') + dot(10, 9) + dot(14, 9),
    '🥂':
      p('M4 4h6l-1 7H5zM14 4h6l-1 7h-4z', '#ffe39a') +
      line('M7 11v8M17 11v8M4.500 20h5M14.500 20h5') +
      line('M11 2l1 2M13 2l-1 2', '#d9a441', 1.5),
    '🎭':
      p('M3 4h10v8a5 5 0 01-10 0z', '#ffca3a') +
      p('M12 9h9v7a4.500 4.500 0 01-9 0z', '#7b8fa6') +
      dot(6, 8) +
      dot(10, 8) +
      line('M6 12q2 2 4 0') +
      dot(14.5, 13) +
      dot(18.5, 13) +
      line('M14.500 18q2-2 4 0'),
    '🎤': b(9, 2, 6, 11, '#8b949e', 3) + line('M6 10a6 6 0 0012 0M12 16v5M8 21h8'),
    '🎙': b(8, 2, 8, 12, '#55606b', 4) + line('M9 6h6M9 9h6', '#cfd8e0', 1.2) + line('M5 11a7 7 0 0014 0M12 18v3M7.500 21.500h9'),
    '🏛':
      p('M2 8l10-6 10 6z', '#e8e0cf') +
      b(3, 19, 18, 3, '#cfc5b0') +
      b(5, 9.5, 2.6, 8, '#fffaf0', 0) +
      b(10.7, 9.5, 2.6, 8, '#fffaf0', 0) +
      b(16.4, 9.5, 2.6, 8, '#fffaf0', 0),
    '🏦': p('M2 8l10-6 10 6z', '#d9a441') + b(3, 9, 18, 13, '#e8e0cf') + line('M7 12v7M12 12v7M17 12v7', '#8a7f72', 2.4),
    '🏠': house('#fdf0d5', '#d64541'),
    '🏪':
      b(3, 9, 18, 12, '#fdf0d5') +
      p('M2 9l2-6h16l2 6q-2.500 3-5 0-2.500 3-5 0-2.500 3-5 0-2.500 3-5 0z', '#e2463f') +
      b(6, 14, 5, 7, '#8a5a3b') +
      b(13, 14, 5, 4, '#cfe8ff'),
    '🏫': house('#f3c9a0', '#8a4a3b') + c(12, 8.5, 2, '#fffaf0') + line('M12 3V1h4', INK, 1.3),
    '⚽': ball(
      '#fff',
      p('M12 7.500l4 3-1.500 4.500h-5L8 10.500z', INK) +
        line('M12 7.500V3M16 10.500l4.500-1.500M14.500 15l3 4M9.500 15l-3 4M8 10.500L3.500 9', INK, 1.3),
    ),
    '🏀': ball('#ee7d2b', line('M3 12h18M12 3v18M5.500 5.500q5 6.500 0 13M18.500 5.500q-5 6.500 0 13', INK, 1.3)),
    '🏐': ball(
      '#fdf6e3',
      line(
        'M12 12q0-6 6-7.500M12 12q5 3 4 8.500M12 12q-5 3-8.800 0M7 4.500q6 0 9 5M19 10q-1 6-7 8M5 17q-2-5 2-10',
        '#3b7dd8',
        1.3,
      ),
    ),
    '👑': p('M3 18L2 6l6 5 4-7 4 7 6-5-1 12z', '#ffca3a') + b(3, 18, 18, 3.5, '#d9a441') + dot(12, 14, 1.8, '#e2463f'),
    '🚀': missile,
    '💣': bomb,
    '🌌':
      c(12, 12, 10, '#2a0f5c') +
      c(12, 12, 4.5, '#b98aff') +
      dot(12, 12, 2, '#fff') +
      `<ellipse cx="12" cy="12" rx="11" ry="4" transform="rotate(-25 12 12)" fill="none" stroke="#c9a4ff" stroke-width="1.6"/>`,
    '🎰':
      b(3, 3, 15, 18, '#d64541', 3) +
      b(5, 7, 11, 7, '#fffaf0') +
      line('M7 9h2l-1 3M11 9h2l-1 3M15 9h.500', '#2b211c', 1.3) +
      line('M18 9h3V5', '#8b949e', 2) +
      dot(21, 4.5, 2, '#ffca3a'),
    '🎲':
      b(3, 3, 18, 18, '#fffaf0', 4) + dot(8, 8, 1.8) + dot(16, 8, 1.8) + dot(12, 12, 1.8) + dot(8, 16, 1.8) + dot(16, 16, 1.8),
    '✔': line('M4 13l5 5L20 6', '#2f9e5b', 3.5),
    '💼': line('M8 7V4h8v3', INK, 2) + b(2.5, 7, 19, 13, '#8a5a3b', 2.5) + b(10, 11.5, 4, 3, '#ffca3a', 0.5),
    '🎒': p('M5 10q0-7 7-7t7 7v11H5z', '#3b7dd8') + b(8, 13, 8, 6, '#cfe0ff'),
    '📺': line('M8 2l4 4 4-4') + b(2.5, 6, 19, 14, '#55606b', 3) + b(5, 8.5, 11, 9, '#8fd3ff') + dot(18.5, 10) + dot(18.5, 14),
    '🥊': p('M7 3h8q5 1 5 7v3l-4 4H8q-4-2-4-7V8q0-5 3-5z', '#e2463f') + p('M4.500 11q5-3 6 3', 'none') + b(8, 17, 8, 5, '#fff'),
    '🥋': p('M7 3l5 6 5-6 4 4-3 4v10H6V11L3 7z', '#fffaf0') + b(6, 14, 12, 3, '#2b211c', 0),
    '👊':
      p('M5 9h13v5q0 5-6 5H9q-4-1-4-5z', '#f1b98a') + line('M8.500 9v4M12 9v4M15.500 9v4', INK, 1.3) + b(8, 19, 8, 3, '#3b7dd8'),
    '✊': p('M6 6h12v7q0 5-6 5T6 13z', '#f1b98a') + line('M9 6v4M12 6v4M15 6v4M6 12h7', INK, 1.3) + b(8.5, 18, 7, 4, '#d64541'),
    '🧤': p('M6 21v-7L3 9l2.500-1L8 11V4h2.500v6h1V3H14v7h1V4h2.500v8l-1 9z', '#3b7dd8'),
    '📱': b(6, 1.5, 12, 21, '#2f3540', 3) + b(7.5, 4, 9, 15, '#8fd3ff', 0.5) + dot(12, 20.8, 0.9, '#fff'),
    '📟':
      b(3, 6, 18, 13, '#55606b', 3) +
      b(5.5, 8.5, 13, 5, '#b8e08a') +
      dot(8, 16.5, 1.3, '#cfd8e0') +
      dot(16, 16.5, 1.3, '#cfd8e0'),
    '❤': heart('#e2463f'),
    '♥': heart('#e2463f'),
    '💚': heart('#3fae68'),
    '💗': heart('#f58ab0') + line('M8 8q0-1.500 1.500-1.500', '#fff', 1.5),
    '💘': heart('#f5618f') + line('M2 19L21 4M17 3.500h4.500V8M2 16.500V19h3', '#8a5a3b', 1.8),
    '💔': heart('#e2463f') + line('M12 7l-2 4 4 2-2 6', '#fff', 2),
    '💌':
      b(2.5, 6, 19, 13, '#fffaf0') +
      line('M3 7l9 7 9-7', '#8a7f72', 1.4) +
      p('M12 17c-4-2.500-4-6-2-6q1.500 0 2 1.500.500-1.500 2-1.500c2 0 2 3.500-2 6z', '#e2463f'),
    '✉': b(2.5, 5.5, 19, 13, '#fffaf0') + line('M3 7l9 7 9-7', INK, 1.5),
    '🌊':
      p('M2 16q3-9 10-9 5 0 5 4-3-2-4.500 0t1.500 3.500q4 1 8-2V21H2z', '#3b9bd8') + line('M4 18q3-2 6 0t6 0', '#e8f6ff', 1.4),
    '👂': p('M7 9a5.500 5.500 0 0111 0c0 4-3 4-3.500 8S9 22 8 18', '#f1b98a') + line('M10 9.500a2.500 2.500 0 015 0q0 2-2 3'),
    '🙏': p('M11.500 3L7 12l-3 6 4 3 3.500-5zM12.500 3l4.500 9 3 6-4 3-3.500-5z', '#f1b98a'),
    '🎓':
      p('M1.500 8.500L12 4l10.500 4.500L12 13z', '#2f3540') +
      p('M6 11v5q6 4 12 0v-5l-6 2.500z', '#55606b') +
      line('M20 9.500v6', '#ffca3a', 1.8),
    '🗳': b(3, 11, 18, 11, '#3b7dd8') + p('M8 3l8 2-1.500 8-8-2z', '#fffaf0') + line('M7 13h10', INK, 2.4),
    '🤝':
      p('M2 8l5-2 6 2-3 4 2 1 3-2 5 5-3 3-3-1-3 2-7-7z', '#f1b98a') +
      b(0.5, 6, 3, 8, '#3b7dd8', 0.5) +
      b(20.5, 6, 3, 8, '#d64541', 0.5),
    '🫂': person(8, 8, 1.1, '#d64541') + person(16, 8, 1.1, '#3b7dd8') + line('M6 17q6 3 12-1', '#f1b98a', 2.6),
    '🧸':
      c(6.5, 5.5, 3, '#c08a55') +
      c(17.5, 5.5, 3, '#c08a55') +
      c(12, 12, 8.5, '#c08a55') +
      c(12, 15, 4, '#f1d3ac') +
      dot(9, 10) +
      dot(15, 10) +
      dot(12, 13.5, 1.5),
    '🛡': p('M12 2l9 3v6q0 8-9 11-9-3-9-11V5z', '#7b8fa6') + p('M12 5.500l5.500 2v4q0 5-5.500 7z', '#cfd8e0', 'stroke="none"'),
    '🕶': b(2, 9, 8.5, 6.5, '#2b211c', 3) + b(13.5, 9, 8.5, 6.5, '#2b211c', 3) + line('M10.500 10.500h3M2 10L1 7M22 10l1-3'),
    '🐾':
      c(12, 16, 5, '#8a5a3b') +
      c(5, 11, 2.3, '#8a5a3b') +
      c(9.5, 6.5, 2.3, '#8a5a3b') +
      c(14.5, 6.5, 2.3, '#8a5a3b') +
      c(19, 11, 2.3, '#8a5a3b'),
    '▶': p('M6 3.500l14 8.500-14 8.500z', '#3fae68'),
    '↩': line('M9 5l-5 5 5 5M4 10h10q6 0 6 6v3', '#3b7dd8', 2.8),
    '🏝':
      p('M2 20q10-7 20 0z', '#f0d088') +
      line('M12 18q2-6 0-10', '#8a5a3b', 2.6) +
      p('M12 8q-5-4-9 0 5-1 9 0-2-6-7-5 5 0 7 5 2-6 8-5-5 0-8 5 5-2 9 2-4-4-9-2z', '#3fae68'),
    '🏖': p('M2 21q10-5 20 0z', '#f0d088') + line('M13 8l-3 11', '#8a5a3b') + p('M4 10q2-8 10-7t7 9z', '#e2463f'),
    '📍': p('M12 2a7 7 0 017 7c0 5-7 13-7 13S5 14 5 9a7 7 0 017-7z', '#e2463f') + c(12, 9, 2.5, '#fff'),
    '📌': line('M12 14v8', '#8b949e') + p('M8 3h8l-1.500 6 3 4h-11l3-4z', '#e2463f'),
    '🕯': b(9, 10, 6, 12, '#f3e2bd') + p('M12 2q4 4 0 7-4-3 0-7z', '#ffb02e'),
    '🌀': c(12, 12, 9.5, '#7fc4f0') + line('M12 12q2-2 3 0t-2 4-6-1-1-7 7-3 6 6', '#1d5f91', 2),
    '📣': p('M3 10h4l11-6v16L7 14H3z', '#e2463f') + line('M7 14l2 7h3l-2-6') + line('M21 9v6', INK, 2),
    '📘': book('#3b7dd8'),
    '📚':
      b(3, 16, 18, 5, '#d64541') +
      b(5, 11, 15, 5, '#3fae68') +
      b(4, 6, 14, 5, '#3b7dd8') +
      line('M7 8.500h4M8 13.500h4M6 18.500h4', '#fff', 1.3),
    '🕰': c(12, 12, 9.5, '#c08a55') + c(12, 12, 7, '#fffaf0') + line('M12 7v5l4 2', INK, 1.8),
    '🩺': line('M5 3v6a5 5 0 0010 0V3M10 14v2a5 5 0 0010 0v-3', '#55606b', 2) + c(20, 10.5, 2.5, '#cfd8e0'),
    '🏃': c(15, 4.5, 2.8, '#f1b98a') + line('M13 8l-3 6 4 3-1 5M10 14l-4 5M12 9l-5 1M13 9l3 4h4', '#d64541', 2.6),
    '🍷': p('M7 3h10q1 10-5 10T7 3z', '#8e2a4a') + line('M12 13v7M8 20.500h8'),
    '👀': c(7, 12, 5, '#fff') + c(17, 12, 5, '#fff') + dot(8.5, 13, 2.2) + dot(18.5, 13, 2.2),
    '👁': p('M1.500 12q10.500-12 21 0-10.500 12-21 0z', '#fff') + c(12, 12, 4, '#3b7dd8') + dot(12, 12, 1.8),
    '🔴': c(12, 12, 8, '#e2463f'),
    '🟢': c(12, 12, 8, '#3fae68'),
    '🧱': b(2, 5, 20, 14, '#c0603f', 0.5) + line('M2 9.500h20M2 14.500h20M9 5v4.500M16 9.500v5M9 14.500V19', '#f3d9c5', 1.3),
    '🛒': line('M2 3h3l3 12h11l3-9H6', INK, 2) + c(9.5, 19.5, 2, '#55606b') + c(17.5, 19.5, 2, '#55606b'),
    '☕':
      p('M4 9h13v6q0 5-6.500 5T4 15z', '#fffaf0') +
      line('M17 11q5 0 3 4-1 2-3.500 1.500') +
      p('M5.500 10.500h10v1.500h-10z', '#8a5a3b') +
      line('M8 6q-2-2 0-4M13 6q-2-2 0-4', '#8a7f72', 1.4),
    '🏅': p('M7 2h4l2 8H9zM17 2h-4l-2 8h4z', '#3b7dd8') + c(12, 15.5, 6.5, '#ffca3a') + c(12, 15.5, 3, '#ffdd7a'),
    '🎖': p('M8 2h8v8l-4 3-4-3z', '#d64541') + c(12, 16, 5.5, '#d9a441') + dot(12, 16, 2, '#fff1c4'),
    '🔦': p('M13 3l8 8-4 2-6-6z', '#8b949e') + p('M11 7l6 6-9 9-5-5z', '#55606b') + line('M19 2l2-1M22 5l1-1', '#ffca3a', 2),
    '🦠':
      line('M12 1v5M12 18v5M1 12h5M18 12h5M4 4l4 4M16 16l4 4M20 4l-4 4M8 16l-4 4', '#4a8a3a', 2) +
      c(12, 12, 7, '#8ccf6a') +
      dot(10, 10, 1.5, '#4a8a3a') +
      dot(14.5, 14, 2, '#4a8a3a'),
    '🧪':
      p('M8 3h8v15a4 4 0 01-8 0z', '#eef6fb') +
      p('M8 12h8v6a4 4 0 01-8 0z', '#8fe07a') +
      line('M6.500 3h11') +
      dot(11, 15, 1, '#fff'),
    '🧬':
      line('M7 2q0 5 5 10t5 10M17 2q0 5-5 10T7 22', '#7b5cd6', 2.2) +
      line('M8.500 5h7M10 8h4M10 16h4M8.500 19h7', '#3bb3a2', 1.5),
    '🍳': c(10, 12, 8, '#3c4048') + c(10, 12, 5, '#fff') + dot(10, 12, 2.3, '#ffca3a') + line('M17.500 12H23', INK, 3),
    '🎸':
      c(8.5, 16, 6, '#c0603f') +
      c(13, 11.5, 4, '#c0603f') +
      dot(9, 15.5, 2) +
      line('M13 11l8-8', '#8a5a3b', 2.6) +
      line('M19 2l3 3'),
    '🔍': c(10, 10, 7, '#cfe8ff') + line('M15 15l6.500 6.500', '#8a5a3b', 3.4),
    '🔭': p('M3 13l15-9 3 5-15 9z', '#3b5b8c') + line('M10 15l-3 7M11 15l4 7', '#8a5a3b'),
    '🖼':
      b(2, 4, 20, 16, '#d9a441') +
      b(4.5, 6.5, 15, 11, '#8fd3ff', 0) +
      p('M4.500 17.500l5-7 4 5 2-2 4 4z', '#3fae68') +
      dot(16, 9.5, 1.6, '#ffca3a'),
    '🍒': line('M7 15q1-8 9-12M17 15q-1-7-1-12', '#4a8a3a', 1.8) + c(7, 17, 4.5, '#d62c45') + c(17, 17, 4.5, '#d62c45'),
    '🍋': p('M3 13q2-9 11-9 6 0 7 5v3q-3 8-10 8-7 0-8-7z', '#ffe14d') + line('M7 10q2-3 5-3', '#fff', 1.6),
    '🍇':
      [
        [9, 8],
        [15, 8],
        [6, 12.5],
        [12, 12.5],
        [18, 12.5],
        [9, 17],
        [15, 17],
        [12, 20.5],
      ]
        .map(([x, y]) => c(x, y, 2.9, '#8b4fc0'))
        .join('') + line('M12 6V2l4 1', '#4a8a3a'),
    '🔔': p('M5 17q2-2 2-7a5 5 0 0110 0q0 5 2 7z', '#ffca3a') + c(12, 20, 2, '#d9a441') + line('M12 3V2'),
    '⭐': star(),
    '✨':
      p('M10 3l2 7 7 2-7 2-2 7-2-7-6-2 6-2z', '#ffd23f') +
      p('M19 2l.800 2.700 2.700.800-2.700.800-.800 2.700-.800-2.700-2.700-.800 2.700-.800z', '#ffd23f'),
    '☠':
      c(12, 10, 8, '#f4efe4') +
      b(8, 15, 8, 6, '#f4efe4') +
      dot(9, 10, 2.2) +
      dot(15, 10, 2.2) +
      p('M12 13l-1.500 2.500h3z', INK) +
      line('M10.500 18v3M13.500 18v3', INK, 1.2),
    '💥':
      p(
        'M12 1l2.500 6 6-3-2.500 6.500 5 3-6 1.500 2 6.500-5.500-3.500L10 23l-1-6.500-7 1.500 4.500-5L2 9l6.500-.500L7 2.500l4 4.500z',
        '#ffa02e',
      ) + c(12, 12, 3.5, '#ffe14d'),
    '✏': p('M16 3l5 5L9 20l-6 1 1-6z', '#ffca3a') + p('M3 21l1-6 5 5z', '#f1d3ac') + p('M16 3l5 5 1.500-1.500-5-5z', '#f58ab0'),
    '🎈':
      c(12, 9, 7.5, '#e2463f') +
      p('M11 16h2l1 2h-4z', '#e2463f') +
      line('M12 18q-3 2 0 5', '#8a7f72', 1.3) +
      line('M9 7q1-2.500 3-2.500', '#fff', 1.6),
    '🍀':
      [
        [8.5, 8],
        [15.5, 8],
        [8.5, 15],
        [15.5, 15],
      ]
        .map(([x, y]) => c(x, y, 4.2, '#3fae68'))
        .join('') + line('M12 12q0 7 5 10', '#2c7a47'),
    '💍': c(12, 15, 7, 'none', st('#ffca3a', 3.2)) + p('M8.500 6l2-3.500h3l2 3.500-3.500 3.500z', '#8fd3ff'),
    '🎮':
      p('M6 7h12q5 0 5 8t-4 4l-3-4H8l-3 4q-4 4-4-4t5-8z', '#55606b') +
      line('M7 9.500v5M4.500 12h5', '#fff', 1.8) +
      dot(16, 10.5, 1.5, '#e2463f') +
      dot(19, 13, 1.5, '#3fae68'),
    '🌹':
      line('M12 11v11M12 17q-5 0-6-4M12 19q5 0 6-4', '#2c7a47') +
      c(12, 7.5, 6, '#d62c45') +
      line('M9 7q3-4 6 0t-3 3-2-2', '#8e1a2e', 1.4),
    '⛓': `<g fill="none" stroke="#6b7079" stroke-width="2.8"><rect x="2" y="3" width="9" height="7" rx="3.500" transform="rotate(40 6.500 6.500)"/><rect x="7.500" y="8.500" width="9" height="7" rx="3.500" transform="rotate(40 12 12)"/><rect x="13" y="14" width="9" height="7" rx="3.500" transform="rotate(40 17.500 17.500)"/></g>`,
    '🛠':
      line('M5 4l15 16', '#8a5a3b', 3) +
      p('M2 6l5-5 4 3-6 6z', '#8b949e') +
      line('M19 5L5 20', '#8b949e', 3) +
      c(19, 5, 3.2, '#8b949e') +
      dot(20.5, 3.5, 1.6, '#fffaf0'),
  };
})();
const EMOJI = /\p{Extended_Pictographic}\uFE0F?(\u200D\p{Extended_Pictographic}\uFE0F?)*/gu;
/* the chess board uses a bare ♟ as a piece, so only the emoji form of it is swapped */
const iconFor = m => (m === '♟' ? null : ICONS[m.replace(/\uFE0F/g, '')]);
/* every flat colour becomes a lit-from-above gradient, defined once and shared */
const GRADS = new Set();
let DEFS = null;
function gloss(hex) {
  const id = 'g' + hex.slice(1);
  if (!GRADS.has(id)) {
    GRADS.add(id);
    if (!DEFS) {
      DEFS = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      DEFS.setAttribute('aria-hidden', 'true');
      DEFS.style.cssText = 'position:absolute;width:0;height:0';
      document.body.appendChild(DEFS);
    }
    const full = hex.length === 4 ? '#' + [...hex.slice(1)].map(c => c + c).join('') : hex,
      mix = (to, by) =>
        '#' +
        [1, 3, 5]
          .map(i =>
            Math.round(parseInt(full.slice(i, i + 2), 16) * (1 - by) + to * by)
              .toString(16)
              .padStart(2, '0'),
          )
          .join('');
    DEFS.insertAdjacentHTML(
      'beforeend',
      `<linearGradient id="${id}" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="${mix(255, 0.45)}"/><stop offset=".5" stop-color="${full}"/><stop offset="1" stop-color="${mix(0, 0.3)}"/></linearGradient>`,
    );
  }
  return `fill="url(#${id})"`;
}
function iconNode(k) {
  k = k.replace(/fill="(#[0-9a-fA-F]{3,6})"/g, (m, hex) => gloss(hex));
  const t = document.createElement('template');
  t.innerHTML = `<svg class="emo" viewBox="0 0 24 24" aria-hidden="true" stroke="#2b211c" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round">${k}</svg>`;
  return t.content.firstChild;
}
function iconize(node) {
  const text = node.data,
    el = node.parentElement;
  if (!el || text.search(EMOJI) < 0 || el.closest('textarea,style,script,title')) return;
  /* a dropdown cannot hold a drawing */
  if (el.closest('option')) return void (node.data = text.replace(EMOJI, m => (iconFor(m) ? '' : m)).trim());
  if (el.namespaceURI.includes('svg')) {
    const g = iconFor(text.trim());
    if (!g || !el.matches('text')) return;
    const svg = iconNode(g),
      s = el.getBoundingClientRect().height ? parseFloat(getComputedStyle(el).fontSize) : 10;
    for (const [a, v] of [
      ['x', el.getAttribute('x') - s / 2],
      ['y', el.getAttribute('y') - s * 0.85],
      ['width', s],
      ['height', s],
    ])
      svg.setAttribute(a, v);
    return el.replaceWith(svg);
  }
  const out = document.createDocumentFragment();
  let at = 0;
  for (const m of text.matchAll(EMOJI)) {
    const g = iconFor(m[0]);
    if (!g) continue;
    out.append(text.slice(at, m.index), iconNode(g));
    at = m.index + m[0].length;
  }
  if (!at) return;
  out.append(text.slice(at));
  node.replaceWith(out);
}
function iconizeAll(root) {
  if (root.nodeType === 3) return iconize(root);
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT),
    found = [];
  while (w.nextNode()) found.push(w.currentNode);
  found.forEach(iconize);
}
new MutationObserver(list => {
  for (const m of list)
    if (m.type === 'characterData') iconize(m.target);
    else m.addedNodes.forEach(iconizeAll);
}).observe(document.body, { childList: true, characterData: true, subtree: true });
iconizeAll(document.body);

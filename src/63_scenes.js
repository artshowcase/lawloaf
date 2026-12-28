/* ===== scene runner: event options that promise an activity play it out in three short steps ===== */
const SK = {
  debate: {
    t: 'Debate',
    icon: '🗣️',
    win: 'The room is with you.',
    lose: 'You lose the room.',
    fx: { I: 2, C: 1 },
    steps: [
      [
        'Opening statement. How do you start?',
        [
          ['Lead with facts', 'I'],
          ['Tell a story', 'C'],
          ['Challenge their premise', 'P'],
        ],
      ],
      [
        'They rebut. Your reply?',
        [
          ['Cite evidence', 'I'],
          ['Win the room', 'C'],
          ['Hold your ground', 'S'],
        ],
      ],
      [
        'Closing. How do you finish?',
        [
          ['Summarise the logic', 'I'],
          ['Appeal to values', 'C'],
          ['Call out the weak point', 'P'],
        ],
      ],
    ],
  },
  fight: {
    t: 'Standoff',
    icon: '😤',
    win: 'They back off. Nobody is hurt.',
    lose: 'You get shoved around and walk away shaken.',
    fx: { P: 2, S: 1 },
    steps: [
      [
        'They square up to you.',
        [
          ['Stay calm and firm', 'S'],
          ['Square up back', 'P'],
          ['Talk it down', 'C'],
        ],
      ],
      [
        'They shove you first.',
        [
          ['Block and step away', 'S'],
          ['Shove back', 'P'],
          ['Call for help', 'L'],
        ],
      ],
      [
        'It is nearly over.',
        [
          ['Walk off', 'S'],
          ['Say one last thing', 'C'],
          ['Stand tall', 'P'],
        ],
      ],
    ],
  },
  exam: {
    t: 'Exam',
    icon: '📝',
    win: 'You pass well.',
    lose: 'You scrape by, barely.',
    fx: { I: 3 },
    steps: [
      [
        'The first section is hard.',
        [
          ['Work it out step by step', 'I'],
          ['Trust your gut', 'L'],
          ['Skip and return', 'S'],
        ],
      ],
      [
        'Time is running out.',
        [
          ['Speed up', 'S'],
          ['Stay careful', 'I'],
          ['Guess the rest', 'L'],
        ],
      ],
      [
        'Final question.',
        [
          ['Reason it through', 'I'],
          ['Recall your notes', 'S'],
          ['Go with instinct', 'L'],
        ],
      ],
    ],
  },
  negotiate: {
    t: 'Negotiation',
    icon: '🤝',
    win: 'You get a deal you can live with.',
    lose: 'The other side walks away with the better end.',
    fx: { C: 2, P: 1 },
    steps: [
      [
        'They open with a lowball.',
        [
          ['Counter high', 'P'],
          ['Ask what they need', 'C'],
          ['Present the numbers', 'I'],
        ],
      ],
      [
        'They hesitate.',
        [
          ['Stay silent', 'S'],
          ['Offer a sweetener', 'C'],
          ['Hint at other offers', 'P'],
        ],
      ],
      [
        'Time to close.',
        [
          ['Split the difference', 'C'],
          ['Hold your price', 'P'],
          ['Put it in writing', 'I'],
        ],
      ],
    ],
  },
  chase: {
    t: 'Chase',
    icon: '🏃',
    win: 'You get clear.',
    lose: 'You are caught and it costs you.',
    fx: { S: 2, L: 1 },
    steps: [
      [
        'Footsteps behind you.',
        [
          ['Sprint', 'S'],
          ['Take the side alley', 'L'],
          ['Hide', 'I'],
        ],
      ],
      [
        'A fork in the road.',
        [
          ['Left, toward the crowd', 'L'],
          ['Right, toward the river', 'S'],
          ['Double back', 'I'],
        ],
      ],
      [
        'A fence ahead.',
        [
          ['Climb it', 'S'],
          ['Squeeze through', 'L'],
          ['Bluff your way past', 'C'],
        ],
      ],
    ],
  },
  interview: {
    t: 'Interview',
    icon: '💼',
    win: 'They like you. You get the position.',
    lose: 'They thank you and never call.',
    fx: { C: 2, I: 1 },
    steps: [
      [
        '"Tell us about yourself."',
        [
          ['Be concise and clear', 'I'],
          ['Be warm and personal', 'C'],
          ['Show your ambition', 'P'],
        ],
      ],
      [
        '"Describe a mistake."',
        [
          ['Own it honestly', 'S'],
          ['Spin it as a lesson', 'C'],
          ['Give a technical answer', 'I'],
        ],
      ],
      [
        '"Why should we hire you?"',
        [
          ['Point to results', 'I'],
          ['Show passion', 'C'],
          ['Show confidence', 'P'],
        ],
      ],
    ],
  },
  speech: {
    t: 'Speech',
    icon: '🎤',
    win: 'Applause. People remember it.',
    lose: 'It falls flat and people check their phones.',
    fx: { C: 3, pub: 1 },
    steps: [
      [
        'You step up. The room goes quiet.',
        [
          ['Open with a joke', 'C'],
          ['Open with a story', 'C'],
          ['Open with a bold claim', 'P'],
        ],
      ],
      [
        'Someone interrupts.',
        [
          ['Handle it with humour', 'C'],
          ['Ignore it', 'S'],
          ['Answer directly', 'I'],
        ],
      ],
      [
        'Finish strong.',
        [
          ['End on emotion', 'C'],
          ['End on a call to action', 'P'],
          ['End with thanks', 'S'],
        ],
      ],
    ],
  },
  press: {
    t: 'Press questions',
    icon: '📰',
    win: 'You come across well.',
    lose: 'Your answers become the headline, and not kindly.',
    fx: { pub: 3, C: 1 },
    steps: [
      [
        () => '"' + say(null, 'Q_rumour') + '"',
        [
          ['Answer plainly', 'S'],
          ['Deflect smoothly', 'C'],
          ['Attack the premise', 'P'],
        ],
      ],
      [
        () => '"' + say(null, 'Q_danger') + '"',
        [
          ['Stay on message', 'S'],
          ['Give specifics', 'I'],
          ['Make a light joke', 'C'],
        ],
      ],
      [
        () => '"' + say(null, 'Q_youth') + '"',
        [
          ['Be gracious', 'C'],
          ['Be firm', 'P'],
          ['Give nothing away', 'S'],
        ],
      ],
    ],
  },
  date: {
    t: 'The date',
    icon: '🍷',
    win: 'It goes really well.',
    lose: 'It fizzles out politely.',
    fx: { hap: 6, C: 1 },
    steps: [
      [
        'The conversation starts slowly.',
        [
          ['Ask about them', 'C'],
          ['Tell a funny story', 'C'],
          ['Compliment them', 'L'],
        ],
      ],
      [
        'They share something personal.',
        [
          ['Listen closely', 'S'],
          ['Share something back', 'C'],
          ['Change the subject', 'P'],
        ],
      ],
      [
        'The evening ends.',
        [
          ['Ask to see them again', 'P'],
          ['Suggest a walk', 'L'],
          ['Say you had a great time', 'C'],
        ],
      ],
    ],
  },
};
function sceneAt(k, i, st) {
  const d = SK[k],
    cur = d.steps[st.q ? st.q[i] : i];
  return {
    re0: { k: 'scn', sk: k, i, st },
    icon: d.icon,
    title: d.t + ' (' + (i + 1) + '/3)',
    body: '<p>' + (typeof cur[0] === 'function' ? cur[0]() : cur[0]) + '</p>',
    choices: cur[1].map(([l, sk]) => ({
      t: l,
      do: () => {
        const ok = chance(clamp(0.35 + (S.stats[sk] - 50) / 150, 0.1, 0.85));
        if (ok) st.s++;
        const t = ok ? 'It works.' : 'It does not land.';
        if (i < 2) return { text: t, next: sceneAt(k, i + 1, st) };
        const win = st.s >= 2;
        logAdd(d.t + ': ' + (win ? 'went well' : 'went badly') + '.');
        const head = t + '<div class="mt"><b>' + (win ? d.win : d.lose) + '</b></div>';
        if (d.end) return head + d.end(win);
        return head + '<div class="mt">' + chips(fx(win ? d.fx : { hap: -2 })) + '</div>';
      },
    })),
  };
}
/* jobs with more than three situations draw three, so no two shifts read the same */
const scnChain = k => {
  const n = SK[k].steps.length;
  return sceneAt(k, 0, n > 3 ? { s: 0, q: shuffle([...Array(n).keys()]).slice(0, 3) } : { s: 0 });
};
/* [event id : option index] -> scene. Options that only describe a decision stay plain on purpose. */
const SCENEMAP = {
  'lunch:1': 'fight',
  'bully:2': 'fight',
  'debate:0': 'debate',
  'debate:1': 'debate',
  'cheat1:1': 'exam',
  'driving:0': 'chase',
  'mentor:0': 'interview',
  'summer:1': 'interview',
  'scam:0': 'negotiate',
  'donor:1': 'negotiate',
  'betray:0': 'debate',
  'family:0': 'speech',
  'protest:0': 'speech',
  'media:0': 'press',
  'love:0': 'date',
  'party:2': 'negotiate',
};

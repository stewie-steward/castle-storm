/* Sounds of Castle Storm as data for audio.js (format at the top of that file). The plain names are the medieval and samurai set, f_ = future samurai. */
window.SOUNDS = (function () {
  const n = (f, to, t, v, type, d, q) => ({ w: 'noise', f, to, t, v, type, d, q }), o = (w, f, to, t, v, d) => ({ w, f, to, t, v, d });
  const list = {
    // the castle itself: a quiet wind, and rain while a storm lasts
    wind: { bed: true, f: 320, q: .5, type: 'lowpass', v: .05, sway: .35 },
    rain: { bed: true, f: 2600, q: .3, type: 'bandpass', v: .07, sway: .1 },
    // player
    tap: { layers: [o('triangle', 620, 740, .04, .1)], prio: 1 },
    deny: { layers: [o('square', 180, 150, .07, .05), o('square', 150, 120, .09, .05, .09)], gap: .15 },
    build: [n(1500, 500, .05, .3, 'bandpass'), n(1300, 450, .05, .3, 'bandpass', .13), o('sine', 150, 60, .2, .34, .24), n(900, 160, .16, .18, 'lowpass', .24)],
    upgrade: [n(1800, 700, .04, .24, 'bandpass'), o('triangle', 523, 0, .14, .13, .08), o('triangle', 784, 0, .26, .14, .18)],
    repair: { layers: [n(1500, 600, .05, .3, 'bandpass'), n(1500, 600, .05, .3, 'bandpass', .14), n(1700, 700, .05, .3, 'bandpass', .28), o('triangle', 392, 0, .2, .1, .34)], prio: 2 },
    sell: [o('triangle', 1180, 0, .07, .1), o('triangle', 880, 0, .12, .09, .07)],
    reward: { layers: [o('triangle', 523, 0, .14, .16), o('triangle', 659, 0, .14, .16, .1), o('triangle', 784, 0, .14, .16, .2), o('triangle', 1047, 0, .4, .16, .3)], prio: 2 },
    // the fight: quiet and spread out in time, there can be a hundred fighters
    arrow: { layers: [n(1500, 4200, .09, .13, 'bandpass')], prio: 0, gap: .28 },
    earrow: { layers: [n(1100, 3000, .1, .11, 'bandpass')], prio: 0, gap: .4 },
    bolt: { layers: [n(700, 180, .1, .22), o('triangle', 210, 80, .12, .18)], gap: .3, prio: 0 },
    rock: { layers: [o('sine', 120, 55, .22, .26), n(600, 200, .16, .16)], gap: .5, prio: 0 },
    splash: { layers: [o('sine', 85, 38, .3, .32), n(900, 110, .28, .2)], gap: .5 },
    flame: { layers: [n(900, 2200, .3, .1, 'bandpass')], prio: 0, gap: .6 },
    sword: { layers: [n(3800, 5200, .05, .09, 'bandpass', 0, 3), o('triangle', 2100, 1650, .07, .03)], prio: 0, gap: .19 },
    fall: { layers: [n(700, 160, .13, .13)], prio: 0, gap: .3 },
    boom: { layers: [o('sine', 95, 34, .4, .42), n(1500, 90, .42, .26)], gap: .25 },
    lost: { layers: [n(1100, 120, .5, .3), o('sine', 110, 40, .4, .3), n(500, 90, .4, .2, 'lowpass', .25)], gap: .5, prio: 2 },             // a turret of ours falls
    // what the player must notice
    gate: { layers: [o('sine', 130, 58, .16, .32), n(700, 180, .1, .16)], gap: 1.6, prio: 2 },                                              // blows on the gate
    ram: { layers: [o('sine', 72, 30, .55, .6), n(420, 80, .35, .34), n(1900, 300, .1, .12, 'bandpass', .03)], gap: .8, prio: 2 },
    broken: { layers: [n(2200, 120, .9, .4), o('sine', 84, 28, .9, .5), n(1300, 200, .3, .26, 'bandpass', .16), n(900, 150, .5, .24, 'bandpass', .36)], gap: 1, prio: 2 },
    king: { layers: [o('triangle', 440, 430, .16, .2), o('triangle', 330, 322, .26, .2, .18)], gap: 6, prio: 2 },                          // the king is under attack
    boss: { layers: [o('sawtooth', 98, 0, .6, .12), o('sawtooth', 147, 0, .9, .1, .4), o('sine', 49, 0, 1.2, .3)], gap: 5, prio: 2 },       // a deep horn
    raid: { layers: [o('sawtooth', 220, 0, .16, .09), o('sawtooth', 220, 0, .16, .09, .24), o('sawtooth', 294, 0, .4, .09, .48)], gap: 5, prio: 2 },
    thunder: { layers: [n(240, 60, 1.6, .5), n(120, 45, 2, .5, 'lowpass', .25), n(1800, 200, .16, .1)], gap: 1.5, prio: 0 },
    won: { layers: [o('sine', 95, 34, .5, .4), n(1500, 90, .5, .24), o('triangle', 392, 0, .2, .13, .35), o('triangle', 587, 0, .45, .13, .5)], gap: 1, prio: 2 },
    end: { layers: [o('triangle', 294, 0, .5, .2), o('triangle', 262, 0, .5, .2, .4), o('triangle', 196, 0, 1.2, .22, .8), o('sine', 65, 30, 1.4, .4), n(600, 60, 1.2, .2)], prio: 2 },
    f_arrow: { layers: [o('square', 1500, 520, .07, .05), n(4600, 1800, .05, .07, 'bandpass')], prio: 0, gap: .28 },
    f_earrow: { layers: [o('square', 900, 380, .08, .045), n(3000, 1200, .05, .06, 'bandpass')], prio: 0, gap: .4 },
    f_bolt: { layers: [o('sawtooth', 2400, 160, .18, .09), n(3000, 200, .14, .16)], gap: .3, prio: 0 },
    f_rock: { layers: [o('sine', 240, 70, .24, .22), o('triangle', 800, 200, .16, .07)], gap: .5, prio: 0 },
    f_sword: { layers: [o('sawtooth', 640, 260, .07, .045), n(5200, 2600, .05, .07, 'bandpass')], prio: 0, gap: .19 },
  };
  return list;
})();

// Tidekeeper — game state: scenes, inventory, flags and the puzzle chain.
// The whole story is a tide mechanic's repair job: brass key -> workshop,
// oil + gear -> fixed clockwork, rope + hook -> bell rope from the pier,
// bell rope + bell -> the Last Bell, the lantern, dawn.

export const SCENES = ['harbor', 'tower', 'workshop'];

export const ITEMS = {
  brassKey: { id: 'brassKey', name: 'Kunci Kuningan', glyph: '\u{1F511}', desc: 'Kunci kuningan tua dari peti nelayan.' },
  rope: { id: 'rope', name: 'Tali', glyph: '\u{1FAA2}', desc: 'Tali rami pemberian Tomas, masih kuat.' },
  oilCan: { id: 'oilCan', name: 'Kaleng Minyak', glyph: '\u{1F6E2}', desc: 'Minyak pelumas untuk roda gigi yang macet.' },
  rustyGear: { id: 'rustyGear', name: 'Roda Gigi Berkarat', glyph: '\u2699\uFE0F', desc: 'Roda gigi cadangan, berkarat tapi utuh.' },
  hook: { id: 'hook', name: 'Kait Besi', glyph: '\u{1FA9D}', desc: 'Kait besi dari bengkel tua.' },
  oiledGear: { id: 'oiledGear', name: 'Roda Gigi Terlumasi', glyph: '\u2699\uFE0F', desc: 'Roda gigi yang sudah dilumasi minyak — siap dipasang.' },
  hookedRope: { id: 'hookedRope', name: 'Tali Berkait', glyph: '\u{1FA9D}', desc: 'Tali dengan kait di ujungnya — bisa memancing dari air.' },
  bellRope: { id: 'bellRope', name: 'Tali Lonceng', glyph: '\u{1F514}', desc: 'Tali lonceng yang tenggelam — akhirnya kembali ke tangan Mira.' },
};

export function freshState() {
  return {
    scene: 'harbor',
    phase: 'dusk', // dusk -> night -> dawn
    started: false,
    won: false,
    steps: 0,
    startTime: 0,
    elapsedMs: 0,
    mira: { x: 640, y: 560, targetX: 640, facing: 1, walking: false, bob: 0 },
    inventory: [],
    selected: null, // selected item id
    flags: {
      chestOpened: false,
      workshopOpen: false,
      tomasMet: false,
      ropeGiven: false,
      gearOiled: false,
      ropeHooked: false,
      bellRopeFished: false,
      mechanismFixed: false,
      bellRung: false,
      lanternLit: false,
      noteRead: false,
    },
    dialogue: null, // { speaker, text, choices: [{label, next}] } | null
    toast: '',
    toastUntil: 0,
    particles: [],
    bellSwing: 0,
    gearAngle: 0,
  };
}

// Combine two inventory items. Returns the new item id, or null when they do not combine.
export function combineItems(a, b) {
  const pair = [a, b].sort().join('+');
  if (pair === 'oilCan+rustyGear') return 'oiledGear';
  if (pair === 'hook+rope') return 'hookedRope';
  return null;
}

// Use an inventory item on a hotspot. Returns a result object the UI turns into
// dialogue, toast, sound and state changes.
export function useItemOn(state, itemId, hotspotId) {
  const f = state.flags;
  const fail = (text) => ({ ok: false, text });
  switch (hotspotId) {
    case 'workshopDoor':
      if (itemId === 'brassKey') {
        if (f.workshopOpen) return fail('Bengkel sudah terbuka.');
        f.workshopOpen = true;
        state.inventory = state.inventory.filter((i) => i !== 'brassKey');
        state.scene = 'workshop';
        state.mira.x = 640; state.mira.targetX = 640;
        return { ok: true, text: 'Kunci berputar. Pintu bengkel terbuka dengan derit panjang.', sound: 'unlock', scene: 'workshop' };
      }
      return fail('Pintu bengkel terkunci. Butuh kunci kuningan.');
    case 'clockwork':
      if (itemId === 'oiledGear') {
        if (f.mechanismFixed) return fail('Mekanisme jam sudah diperbaiki.');
        f.mechanismFixed = true;
        state.phase = 'night';
        state.inventory = state.inventory.filter((i) => i !== 'oiledGear');
        return { ok: true, text: 'Roda gigi terpasang! Jarum jam bergerak lagi — tapi lonceng masih bisu. Malam makin dalam.', sound: 'gear', phase: 'night' };
      }
      if (itemId === 'rustyGear') return fail('Roda gigi ini masih berkarat — lumasi dulu dengan minyak.');
      return fail('Mekanisme jam butuh roda gigi yang sudah dilumasi.');
    case 'bell':
      if (itemId === 'bellRope') {
        if (f.bellRung) return fail('Lonceng sudah berbunyi.');
        f.bellRung = true;
        f.lanternLit = true;
        state.phase = 'dawn';
        state.inventory = state.inventory.filter((i) => i !== 'bellRope');
        return { ok: true, text: 'Tali lonceng terpasang. Mira menariknya — DENTANG! Lentera menyala dan fajar naik.', sound: 'bell', win: true, phase: 'dawn' };
      }
      return fail('Lonceng ini butuh tali untuk dibunyikan. Talinya tenggelam di dermaga.');
    case 'pierEdge':
      if (itemId === 'hookedRope') {
        if (f.bellRopeFished) return fail('Tidak ada lagi yang bisa dipancing di sini.');
        f.bellRopeFished = true;
        state.inventory = state.inventory.filter((i) => i !== 'hookedRope');
        state.inventory.push('bellRope');
        return { ok: true, text: 'Kait menyangkut sesuatu di bawah air… Tali lonceng! Mira menariknya ke atas, basah dan berat.', sound: 'splash', give: 'bellRope' };
      }
      return fail('Air di bawah dermaga gelap. Butuh tali berkait untuk memancing sesuatu dari sana.');
    default:
      return fail('Benda itu tidak bisa dipakai di sini.');
  }
}

// Click a hotspot with no item selected. Returns the outcome for the UI.
export function activateHotspot(state, hotspotId) {
  const f = state.flags;
  const say = (speaker, text, choices) => ({ ok: true, dialogue: { speaker, text, choices: choices || null } });
  const toast = (text, extra) => ({ ok: true, toast: text, ...(extra || {}) });
  switch (hotspotId) {
    case 'chest':
      if (f.chestOpened) return toast('Peti nelayan sudah kosong — hanya tersisa bau garam dan tali pancing.');
      f.chestOpened = true;
      state.inventory.push('brassKey');
      return toast('Di dalam peti: sebuah kunci kuningan! (Kunci Kuningan masuk tas)', { sound: 'pickup', give: 'brassKey' });
    case 'tomas':
      if (!f.tomasMet) {
        f.tomasMet = true;
        return say('Tomas, Nelayan Tua',
          'Kau Mira, ya? Jam pasang sudah mati tiga hari. Loncengnya tenggelam di bawah dermaga, dan bengkel tua itu terkunci sejak badai. Kalau kau mau menolong pelabuhan ini, ambil taliku — kau akan membutuhkannya.',
          [
            { label: '"Terima kasih, Tomas. Apa yang harus kulakukan dulu?"', next: 'tomasAdvice' },
            { label: '"Aku akan membunyikan lonceng itu."', next: 'tomasVow' },
          ]);
      }
      if (!f.ropeGiven) {
        f.ropeGiven = true;
        state.inventory.push('rope');
        return toast('Tomas menyerahkan gulungan tali rami. (Tali masuk tas)', { sound: 'pickup', give: 'rope' });
      }
      return say('Tomas, Nelayan Tua',
        'Ingat, Mira: kunci bengkel ada di peti nelayan. Di bengkel ada minyak dan roda gigi. Dan tali lonceng itu… pancing dari ujung dermaga. Aku percaya padamu.',
        [{ label: '"Aku ingat. Terima kasih."', next: 'close' }]);
    case 'workshopDoor':
      if (f.workshopOpen) {
        state.scene = 'workshop';
        state.mira.x = 640; state.mira.targetX = 640;
        return { ok: true, scene: 'workshop', sound: 'step' };
      }
      return toast('Pintu bengkel terkunci rapat. Gemboknya berkarat — butuh kunci kuningan.');
    case 'towerDoor':
      state.scene = 'tower';
      state.mira.x = 640; state.mira.targetX = 640;
      return { ok: true, scene: 'tower', sound: 'step' };
    case 'harborExit':
      state.scene = 'harbor';
      state.mira.x = 640; state.mira.targetX = 640;
      return { ok: true, scene: 'harbor', sound: 'step' };
    case 'oilCan':
      if (state.inventory.includes('oilCan')) return toast('Kaleng minyak sudah ada di tasmu.');
      state.inventory.push('oilCan');
      return toast('Kaleng minyak diambil. (Kaleng Minyak masuk tas)', { sound: 'pickup', give: 'oilCan' });
    case 'rustyGear':
      if (state.inventory.includes('rustyGear')) return toast('Roda gigi itu sudah ada di tasmu.');
      state.inventory.push('rustyGear');
      return toast('Roda gigi berkarat diambil — berat, tapi utuh. (Roda Gigi masuk tas)', { sound: 'pickup', give: 'rustyGear' });
    case 'hook':
      if (state.inventory.includes('hook')) return toast('Kait besi itu sudah ada di tasmu.');
      state.inventory.push('hook');
      return toast('Kait besi diambil dari dinding bengkel. (Kait Besi masuk tas)', { sound: 'pickup', give: 'hook' });
    case 'note':
      f.noteRead = true;
      return say('Catatan di Meja Bengkel',
        '"— Untuk siapa pun yang memperbaiki jam pasang: roda gigi cadangan ada di rak, tapi jangan pasang sebelum dilumasi. Minyak di kaleng merah. Tali lonceng putus saat badai; kalau jatuh ke air, pancing dengan kait. — E."',
        [{ label: '"Terima kasih, E. Aku akan mengingatnya."', next: 'close' }]);
    case 'clockwork':
      if (f.mechanismFixed) return toast('Mekanisme jam berdetak mantap. Gear-gearnya berputar seperti baru.');
      return toast('Mekanisme jam macet — satu roda gigi hilang, sisanya berkarat. Butuh roda gigi yang sudah dilumasi.');
    case 'bell':
      if (f.bellRung) return toast('Lonceng masih bergetar pelan. Dentangnya menyelamatkan pelabuhan.');
      if (!f.mechanismFixed) return toast('Lonceng besar itu bisu — talinya putus, dan jam pasang di bawahnya mati.');
      return toast('Jam sudah diperbaiki, tapi lonceng tetap butuh talinya. Tali itu tenggelam di dermaga.');
    case 'pierEdge':
      if (f.bellRopeFished) return toast('Air di bawah dermaga kini tenang. Tidak ada lagi yang tersangkut.');
      return toast('Di bawah air yang gelap, sesuatu berkilau samar — seperti tali yang tenggelam. Butuh kait untuk memancingnya.');
    case 'lantern':
      if (f.lanternLit) return toast('Lentera menyala hangat, memandu kapal-kapal pulang.');
      return toast('Lentera padam. Ia hanya akan menyala saat lonceng berbunyi.');
    case 'window':
      return toast(state.phase === 'dawn'
        ? 'Dari jendela: fajar keemasan di atas laut yang tenang.'
        : 'Dari jendela: langit senja yang memudar, dan air pasang yang terus naik.');
    default:
      return toast('Tidak ada yang terjadi.');
  }
}

// Follow-up dialogue choices for Tomas.
export function followDialogue(state, next) {
  if (next === 'close') return null;
  if (next === 'tomasAdvice') {
    return {
      speaker: 'Tomas, Nelayan Tua',
      text: 'Pertama, buka peti nelayan di dermaga — kunci bengkel ada di sana. Di bengkel, cari minyak dan roda gigi. Lumasi giginya, pasang di jam menara. Lalu pancing tali lonceng dari ujung dermaga. Baru kau bisa membunyikannya.',
      choices: [{ label: '"Baik. Aku mulai dari peti."', next: 'close' }],
    };
  }
  if (next === 'tomasVow') {
    if (!state.flags.ropeGiven) {
      state.flags.ropeGiven = true;
      state.inventory.push('rope');
      return {
        speaker: 'Tomas, Nelayan Tua',
        text: 'Semangat yang bagus. Ambil taliku ini — tali yang baik selalu berguna di pelabuhan. Sekarang pergilah, sebelum air naik.',
        choices: [{ label: '"Terima kasih, Tomas." (Tali masuk tas)', next: 'close' }],
      };
    }
    return {
      speaker: 'Tomas, Nelayan Tua',
      text: 'Semangat yang bagus. Sekarang pergilah, sebelum air naik.',
      choices: [{ label: '"Aku pergi."', next: 'close' }],
    };
  }
  return null;
}

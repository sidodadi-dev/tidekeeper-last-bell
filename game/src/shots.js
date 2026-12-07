// Tidekeeper — screenshot presets: deterministic game states behind ?shot=,
// so the entry's screenshots are real renders of the game's own code.

export function applyShotPreset(state, shot) {
  if (shot === 'cover') {
    // Title screen over the painted harbor at dusk.
    state.scene = 'harbor';
    state.phase = 'dusk';
    state.mira.x = 640;
    state.mira.targetX = 640;
    document.getElementById('title-screen').classList.remove('hidden');
    return;
  }
  if (shot === 'harbor') {
    state.scene = 'harbor';
    state.phase = 'dusk';
    state.mira.x = 540;
    state.mira.targetX = 540;
    state.mira.facing = -1;
    state.inventory = ['brassKey', 'rope'];
    state.flags.chestOpened = true;
    state.flags.tomasMet = true;
    state.flags.ropeGiven = true;
    state.steps = 4;
    state.dialogue = {
      speaker: 'Tomas, Nelayan Tua',
      text: 'Pertama, buka peti nelayan di dermaga — kunci bengkel ada di sana. Di bengkel, cari minyak dan roda gigi. Lumasi giginya, pasang di jam menara. Lalu pancing tali lonceng dari ujung dermaga. Baru kau bisa membunyikannya.',
      choices: [{ label: '"Baik. Aku mulai dari peti."', next: 'close' }],
    };
    return;
  }
  if (shot === 'workshop') {
    state.scene = 'workshop';
    state.phase = 'dusk';
    state.mira.x = 600;
    state.mira.targetX = 600;
    state.mira.facing = 1;
    // Rope and hook already in the bag; oil and gear still wait on the bench.
    state.inventory = ['rope', 'hook'];
    state.flags.chestOpened = true;
    state.flags.workshopOpen = true;
    state.flags.tomasMet = true;
    state.flags.ropeGiven = true;
    state.steps = 7;
    state.toast = '';
    return;
  }
  if (shot === 'win') {
    state.scene = 'tower';
    state.phase = 'dawn';
    state.mira.x = 700;
    state.mira.targetX = 700;
    state.mira.facing = 1;
    state.flags.chestOpened = true;
    state.flags.workshopOpen = true;
    state.flags.mechanismFixed = true;
    state.flags.bellRung = true;
    state.flags.lanternLit = true;
    state.flags.bellRopeFished = true;
    state.won = true;
    state.steps = 14;
    state.elapsedMs = 4 * 60 * 1000 + 32 * 1000;
    document.getElementById('win-stats').textContent =
      'Diselesaikan dalam 04:32 · 14 langkah · 0 benda tersisa di tas.';
    document.getElementById('win-text').textContent =
      'Lonceng berdentang tiga kali. Lentera menyala, jarum jam berdetak, dan air pasang berbalik tepat sebelum mencapai ambang pintu. Fajar naik di atas Marrow Harbor — pelabuhan selamat, berkat Mira.';
    document.getElementById('win-screen').classList.remove('hidden');
    return;
  }
  // Unknown shot name: fall back to the harbor at dusk.
  state.scene = 'harbor';
  state.phase = 'dusk';
}

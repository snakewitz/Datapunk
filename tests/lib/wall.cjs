// Geht zur Kommandozentrale, klickt sie an und wählt einen Reiter. jobs: rechts auf das Auftragsfeld klicken
module.exports = async (p, tab, jobs) => {
  if (!await p.evaluate(() => document.getElementById('term').hidden)) { await p.keyboard.press('Tab'); await p.waitForFunction(() => document.getElementById('term').hidden); }
  await p.evaluate(x => { const d = datapunk; Object.assign(d.pl, { yaw: 0, pitch: -.06 }); d.pl.p.x = x; d.pl.p.z = 2.3; }, jobs ? 2.9 : 1.85);
  await p.waitForFunction(j => datapunk.aim.kind === 'cmd' && datapunk.aim.reach && (datapunk.aim.p.x > 2.58) === !!j, jobs, { timeout: 60000 });
  for (let i = 1; ; i++) { // Datengeist oder Kurierdrohne dürfen einen Klick abfangen, dann noch einmal
    await p.mouse.down(); await p.mouse.up(); if (await p.waitForSelector('#term.cmd .jump', { timeout: 15000 }).then(() => 1, () => 0)) break;
    const why = await p.evaluate(() => JSON.stringify({ geist: !!datapunk.ghost.on, kurier: !!datapunk.courier.on, maus: !!document.pointerLockElement, ziel: datapunk.aim.kind, nah: datapunk.aim.reach, blick: [datapunk.pl.yaw, datapunk.pl.pitch], term: document.getElementById('term').className + document.getElementById('term').hidden, titel: document.getElementById('title').hidden })); console.log('Klick auf die Wand kam nicht an', why); if (i === 3) throw Error('Kommandozentrale öffnet nicht: ' + why);
  } if (tab) { await p.click(`[data-a=ctab][data-k=${tab}]`); await p.waitForSelector(`[data-a=ctab][data-k=${tab}].on`); }
};

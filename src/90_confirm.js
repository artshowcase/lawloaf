/* ===== anything you cannot take back asks first ===== */
function askFirst(name, msg) {
  const run = ACT[name];
  if (!run) return;
  ACT[name] = (p, ...rest) => {
    const q = msg(p);
    if (!q) return run(p, ...rest);
    const amt = $('#mkAmt')?.value;
    ASK = () => {
      const e = $('#mkAmt');
      if (e && amt != null) e.value = amt;
      run(p, ...rest);
    };
    sheet(
      `<h2>Are you sure?</h2><p>${esc(q)}</p>${btn('yes', '', 'Yes, do it', '', 'pri')}${btn('closeSheet', '', 'No, go back')}`,
    );
  };
}
let ASK = null;
ACT.yes = () => {
  const f = ASK;
  ASK = null;
  closeSheet();
  if (f) f();
};
const inv = i => (X().inv || [])[+i];
askFirst('sellInv', i => inv(i) && 'Sell ' + itemName(inv(i)) + ' for ' + money(inv(i).v * 0.92) + '?');
askFirst('fence', i => inv(i) && 'Fence ' + itemName(inv(i)) + ' for ' + money(inv(i).v * 0.85) + ' in dirty cash?');
askFirst('bizDo', p => {
  const [i, k] = p.split('|'),
    b = (X().biz || [])[+i];
  if (!b) return '';
  if (k === 'sell') return 'Sell your ' + BIZ[b.t][0].toLowerCase() + ' for ' + money(bizValue(b)) + '?';
  return k === 'fire' && b.staff ? 'Let one of your staff go?' : '';
});
askFirst('bkBust', () => 'Declare bankruptcy? Your savings, shares and property go to pay the debt.');
askFirst('lvDiv', () => 'Divorce your spouse?');
askFirst('mkTrade', side => {
  const h = MK().hold[MK().sel];
  return (side === 'sell' || side === 'cover') && h
    ? (side === 'sell' ? 'Sell ' : 'Cover ') + (amtIn() ? money(amtIn()) + ' of ' : 'all your ') + MK().sel + '?'
    : '';
});
askFirst('mkAll', () => 'Sell every share and coin and move it all to your wallet? Open orders are cancelled.');
askFirst('payback', v => (/frame|beat|vanish|drain/.test(v) ? 'There is no taking this back. Go through with it?' : ''));

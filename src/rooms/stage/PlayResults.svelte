<script lang="ts" module>
  export interface Run { perfect: number; good: number; miss: number; combo: number }
</script>

<script lang="ts">
  import { i18n } from '../../lib/i18n/index.svelte';

  /* what a run came to, shown over the highway when the song ends. it takes no clicks: a tap or a key anywhere goes on.
     drawn once, in the page; nothing moves after it has come in but the line that says how to go on.
     by day a ticket: the counts on the left, the rate on a blue halftone stub past a perforation. by night a playbill:
     Finis in blackletter, the counts as a cast list with dotted leaders, the rate as the closing line, and a crimson wax
     seal for a run with no miss (the plaque's corners come from plaque.css) */
  let { run, title, who, night, compact, x, y, again, h, top }: {
    run: Run; title: string; who: string; night: boolean; compact: boolean; x: number; y: number; again: string;
    /** the page's height, and how much of its top the bar keeps */
    h: number; top: number;
  } = $props();
  // the card is measured as laid out, then scaled to the room under the bar (a phone on its side has little) and kept
  // centred near y as far as the room allows
  let tall = $state(0);
  const k = $derived(tall ? Math.min(compact ? .74 : 1, (h - top - 12) / tall) : compact ? .74 : 1);
  const cy = $derived(tall ? Math.max(top + tall * k / 2, Math.min(y, h - 6 - tall * k / 2)) : y);

  const total = $derived(run.perfect + run.good + run.miss);
  const rate = $derived(total ? Math.floor((run.perfect + run.good) / total * 100) : 0);
  const share = (n: number) => total ? n / total * 100 : 0;
  const stamp = $derived(!total || run.miss ? '' : run.good ? i18n.t('resFull') : i18n.t('resAll'));
  const counts = $derived([
    { k: 'p', label: i18n.t('judgePerfect'), n: run.perfect },
    { k: 'g', label: i18n.t('judgeGood'), n: run.good },
    { k: 'm', label: i18n.t('judgeMiss'), n: run.miss }
  ]);
</script>

<div class="res" class:night class:compact style="left:{x}px;top:{cy}px" role="status" aria-live="polite">
  <div class="wrap" bind:offsetHeight={tall} style="transform:translate(-50%, -50%) scale({k})">
    {#if !night}
      <div class="card stub">
        <div class="main">
          <span class="done">{i18n.t('playEnd')}</span>
          <div class="title">{title}</div>
          <div class="who">{who}</div>
          <div class="nums">
            {#each counts as c (c.k)}<div class="n {c.k}"><b>{c.n}</b><span>{c.label}</span></div>{/each}
            <div class="n c"><b>{run.combo}</b><span>{i18n.t('resCombo')}</span></div>
          </div>
          <div class="bar" aria-hidden="true"><i class="p" style="width:{share(run.perfect)}%"></i><i class="g" style="width:{share(run.good)}%"></i><i class="m" style="width:{share(run.miss)}%"></i></div>
        </div>
        <div class="perf" aria-hidden="true"></div>
        <div class="side">
          <b class:full={rate === 100}>{rate}<i>%</i></b><span>{i18n.t('resRate')}</span>
          {#if stamp}<span class="stamp">{stamp}</span>{/if}
        </div>
      </div>
    {:else}
      <div class="seat">
      <div class="card bill pq pq-lg">
        <div class="inner pq" aria-hidden="true"></div>
        <div class="fin">Finis</div>
        <div class="done">{i18n.t('playEnd')}</div>
        <div class="orn" aria-hidden="true"><i></i><s></s><i></i></div>
        <div class="title">{title}</div>
        <div class="who">{who}</div>
        <dl class="cast">
          {#each counts as c (c.k)}<div class="row {c.k}"><dt>{c.label}</dt><dd>{c.n}</dd></div>{/each}
          <div class="row c"><dt>{i18n.t('resCombo')}</dt><dd>{run.combo}</dd></div>
        </dl>
        <div class="orn" aria-hidden="true"><i></i><s></s><i></i></div>
        <div class="rate"><b>{rate}<i>%</i></b><span>{i18n.t('resRate')}</span></div>
      </div>
      {#if stamp}<div class="seal"><span>{stamp}</span></div>{/if}
      </div>
    {/if}
    <div class="again">{again}</div>
  </div>
</div>

<style>
  .res { position: absolute; z-index: 15; width: 0; height: 0; pointer-events: none; }
  .wrap { position: absolute; left: 0; top: 0; display: flex; flex-direction: column; align-items: center; gap: 16px; transform-origin: 50% 50%; }

  .card { position: relative; animation: res-in .5s cubic-bezier(.2, 1.3, .4, 1) .42s both; }
  @keyframes res-in { from { opacity: 0; transform: translateY(26px) scale(.94); } }
  .night .card { animation-name: res-in-night; animation-timing-function: cubic-bezier(.2, .8, .3, 1); }
  @keyframes res-in-night { from { opacity: 0; transform: translateY(18px); } }
  .stamp { animation: res-stamp .32s cubic-bezier(.3, 1.6, .5, 1) 1.15s both; }
  @keyframes res-stamp { from { opacity: 0; transform: rotate(-8deg) scale(1.7); } }
  @keyframes res-row { from { opacity: 0; transform: translateY(8px); } }
  .again { animation: res-row .5s ease 1.5s both, res-pulse 2.6s ease-in-out 2s infinite; white-space: nowrap; }
  @keyframes res-pulse { 50% { opacity: .45; } }
  @media (prefers-reduced-motion: reduce) { .card, .stamp, .again, .tag, .seal { animation: none; } }

  /* ---------- day ---------- */
  .res:not(.night) .card {
    background: #FFFFFF; border: 2px solid #1C2030; border-radius: 12px;
    box-shadow: 0 0 0 6px #FFFFFF, 7px 12px 0 6px rgba(28, 32, 48, .13);
  }
  .res:not(.night) .again { margin-top: 4px; font: 900 15px/1 var(--f-sans); letter-spacing: 3px; color: #1C2030; text-shadow: 0 0 6px #FFFFFF, 0 0 6px #FFFFFF, 0 0 2px #FFFFFF; }
  .res:not(.night) .done { font: italic 900 15px/1 var(--f-disp); font-stretch: semi-expanded; letter-spacing: 2px; color: var(--accent); text-transform: uppercase; }
  :global(:root:lang(zh)) .res:not(.night) .done { font: 900 14px/1 var(--f-sans); letter-spacing: 4px; }
  .res:not(.night) .stamp {
    padding: 5px 10px 4px; transform: rotate(3deg); border: 2px solid var(--accent); border-radius: 5px;
    font: italic 900 12px/1 var(--f-disp); font-stretch: semi-expanded; letter-spacing: 1.5px; color: var(--accent); text-transform: uppercase;
  }
  .res:not(.night) .title { margin-top: 8px; font: 900 30px/1.2 var(--f-serif); letter-spacing: .04em; color: #1C2030; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .res:not(.night) .who { margin-top: 3px; font: 600 12px/1.5 var(--f-sans); letter-spacing: 1px; color: #8B93A4; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .res:not(.night) .nums { display: flex; align-items: flex-end; gap: 16px; }
  .res:not(.night) .nums > div { display: flex; flex-direction: column; gap: 7px; }
  .res:not(.night) .nums b { font: italic 900 27px/1 var(--f-disp); font-stretch: semi-expanded; color: #1C2030; font-variant-numeric: tabular-nums; }
  .res:not(.night) .nums span { font: 800 10px/1 var(--f-sans); letter-spacing: 1.5px; color: #8B93A4; text-transform: uppercase; white-space: nowrap; }
  .res:not(.night) .n.m b { color: #8B93A4; }
  .res:not(.night) .c { padding-left: 16px; border-left: 2px solid #E4E9F0; }
  .res:not(.night) .bar { display: flex; gap: 3px; height: 8px; margin-top: 16px; }
  .res:not(.night) .bar i { display: block; min-width: 0; border-radius: 2px; }
  .res:not(.night) .bar .p { background: var(--accent); }
  .res:not(.night) .bar .g { background: #95CEF3; }
  .res:not(.night) .bar .m { background: #D5DCE6; }

  /* stub: a ticket torn along a perforation */
  .stub { display: flex; width: 540px; overflow: hidden; }
  .stub .main { flex: 1; min-width: 0; padding: 20px 22px 22px 26px; }
  .stub .title { margin-top: 10px; }
  .stub .nums { margin-top: 16px; }
  .stub .nums .c { margin-left: auto; }
  .stub .perf { flex: none; width: 0; margin: 12px 0; border-left: 2px dashed #1C2030; opacity: .55; }
  .stub .side {
    position: relative; flex: none; width: 156px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; color: #FFFFFF;
    background: radial-gradient(circle, rgba(255, 255, 255, .22) 1.6px, transparent 2px) 0 0 / 9px 9px, var(--accent);
  }
  .stub .side b { font: italic 900 60px/.9 var(--f-disp); font-stretch: semi-expanded; letter-spacing: -1px; text-shadow: 3px 4px 0 rgba(28, 32, 48, .22); }
  .stub .side b i { font-size: 24px; margin-left: 2px; }
  .stub .side b.full { font-size: 46px; }
  .stub .side b.full i { font-size: 20px; }
  .stub .side > span { font: 900 12px/1 var(--f-sans); letter-spacing: 3px; }
  .res:not(.night) .stub .side .stamp { position: absolute; bottom: 12px; color: #FFFFFF; border-color: #FFFFFF; font-size: 11px; }
  .stub .side:has(.stamp) { padding-bottom: 22px; }

  /* ---------- night: shared ---------- */
  .night .again { font: italic 600 19px/1 var(--f-gar); letter-spacing: .5px; color: rgba(237, 230, 225, .9); text-shadow: 0 0 10px rgba(0, 0, 0, .9), 0 0 4px rgba(0, 0, 0, .9); }
  :global(:root:lang(zh)) .night .again { font: 700 15px/1 var(--f-title); letter-spacing: 4px; }
  .night .done { font: italic 600 19px/1 var(--f-gar); letter-spacing: 1px; color: #D8B46A; }
  :global(:root:lang(zh)) .night .done { font: 700 15px/1 var(--f-title); letter-spacing: 5px; }
  .night .stamp { padding: 4px 10px 5px; border: 1px solid #D8B46A; font: italic 600 15px/1 var(--f-gar); letter-spacing: .5px; color: #F1DDA8; animation-name: res-row; }
  .night .title { font: 800 30px/1.2 var(--f-title); color: #EDE6E1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .night .who { font: italic 600 15px/1.4 var(--f-gar); letter-spacing: .3px; color: #D8B46A; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  :global(:root:lang(zh)) .night .who { font: 600 12px/1.6 var(--f-sans); letter-spacing: 1px; }
  .night .head { display: flex; align-items: center; justify-content: space-between; height: 26px; }
  .night .nums { display: flex; align-items: flex-end; gap: 18px; }
  .night .nums > div { display: flex; flex-direction: column; gap: 6px; }
  .night .nums b { font: 600 34px/1 var(--f-gar); color: #EDE6E1; font-variant-numeric: lining-nums tabular-nums; }
  .night .nums span { font: italic 600 14px/1 var(--f-gar); letter-spacing: .3px; color: #8E8792; white-space: nowrap; }
  :global(:root:lang(zh)) .night .nums .c span { font: 600 12px/1 var(--f-title); letter-spacing: 2px; }
  .night .n.m b { color: #8E8792; }
  .night .c { padding-left: 18px; border-left: 1px solid rgba(216, 180, 106, .3); }
  .night .bar { display: flex; gap: 4px; height: 5px; margin-top: 16px; }
  .night .bar i { display: block; min-width: 0; }
  .night .bar .p { background: #C4293E; }
  .night .bar .g { background: #D8B46A; }
  .night .bar .m { background: #2C2832; }
  /* a plaque: the element itself is the gold edge, its ::before the black, inside it (the corners come from plaque.css) */
  .night .pq { position: relative; isolation: isolate; background: #D8B46A; }
  .night .pq::before { content: ''; position: absolute; inset: 1.5px; z-index: -1; background: #0C0B0F; }
  .night .inner { position: absolute; inset: 7px; z-index: -1; background: rgba(216, 180, 106, .4); pointer-events: none; }
  .night .inner::before { inset: 1px; }

  /* bill: a playbill */
  .bill { width: 360px; padding: 26px 40px 30px; text-align: center; }
  .bill .fin { font: 400 52px/1 var(--f-goth); color: #D8B46A; }
  .bill .done { margin-top: 8px; font-size: 15px; color: #8E8792; }
  .bill .orn { display: flex; align-items: center; justify-content: center; gap: 10px; margin: 16px 0; }
  .bill .orn i { width: 64px; height: 1px; background: rgba(216, 180, 106, .55); }
  .bill .orn s { width: 7px; height: 7px; transform: rotate(45deg); background: #C4293E; outline: 1px solid #D8B46A; outline-offset: 1.5px; }
  .bill .title { font-size: 32px; }
  .bill .who { margin-top: 4px; }
  .bill .cast { margin: 18px 0 0; display: flex; flex-direction: column; gap: 10px; }
  .bill .row { display: flex; align-items: baseline; gap: 8px; }
  .bill .row.c { padding: 0; border: 0; }
  .bill dt { font: italic 600 18px/1 var(--f-gar); color: #EDE6E1; white-space: nowrap; }
  :global(:root:lang(zh)) .bill .row.c dt { font: 600 14px/1 var(--f-title); letter-spacing: 2px; }
  .bill .row::after { content: ''; order: 1; flex: 1; border-bottom: 1.5px dotted rgba(216, 180, 106, .5); transform: translateY(-3px); }
  .bill dd { order: 2; margin: 0; font: 600 22px/1 var(--f-gar); color: #F1DDA8; font-variant-numeric: lining-nums tabular-nums; }
  .bill .row.m dd { color: #8E8792; }
  .bill .rate { display: flex; flex-direction: column; align-items: center; gap: 6px; }
  .bill .rate b { font: 600 74px/.85 var(--f-gar); color: #F1DDA8; font-variant-numeric: lining-nums; }
  .bill .rate b i { font-size: 30px; margin-left: 2px; }
  .bill .rate span { font: italic 600 15px/1 var(--f-gar); color: #8E8792; }
  :global(:root:lang(zh)) .bill .rate span { font: 600 13px/1 var(--f-title); letter-spacing: 3px; }
  /* the seal: crimson wax pressed onto the corner */
  .seat { position: relative; }
  .seat .seal {
    position: absolute; right: -30px; top: 64px; width: 94px; height: 94px; display: grid; place-items: center; text-align: center;
    border-radius: 50%; transform: rotate(-12deg);
    background: radial-gradient(circle at 38% 34%, #D63A50, #A01E33 55%, #7A1426);
    box-shadow: 0 0 0 2px #7A1426, 0 0 0 3px rgba(216, 180, 106, .7), 0 6px 14px rgba(0, 0, 0, .6);
    animation: res-stamp .32s cubic-bezier(.3, 1.6, .5, 1) 1.15s both;
  }
  .seat .seal::before { content: ''; position: absolute; inset: 7px; border-radius: 50%; border: 1px dashed rgba(255, 220, 200, .55); }
  .seat .seal span { padding: 0 12px; font: italic 700 17px/1.05 var(--f-gar); color: #FFE9DE; }

</style>

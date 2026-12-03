<script lang="ts">
  import { i18n } from '../lib/i18n/index.svelte';
  import { theme } from '../lib/state/theme.svelte';

  let { dialog = $bindable(), onclose }: { dialog?: HTMLDialogElement; onclose: () => void } = $props();
  const AUTHORS = [
    '最好的门神',
    'Steve_211314',
    'Happy_511884',
    '输入偏移',
    '...............',
    '四喜猫丸',
    'ヒバナ-Reloaded',
    '萨蕾翠',
    'witcow',
    '子鸭',
    'Happy_192207',
    '丰川sakiko本人',
    'Hero:s1',
    'Happy_831638',
    'emilia',
    '灰灰发黑会挥发',
    '入土为安之策',
    'Reiman_Hyojin',
    'bin17hao',
    'Happy_320788',
    '20.3',
    '空条涤纶',
    'izaa',
    'Tampastan0v0',
    'TaylorSwift',
    '比特尔',
    '貓Кошки',
    'Kinotern',
    'シュヴィドーラ',
    '艾斯利尔不逐梦',
    'Zygarde',
    'Happy_60653',
    'versa13',
    '老兵菜鸟',
    '帕琪妮特',
    'OnlyFaris',
    'xiao_xv',
    'Happy_469388',
    'fIs_H',
  ];
</script>

<dialog bind:this={dialog} class:night={theme.night} aria-labelledby="midi-authors-title" {onclose}>
  <header>
    <h2 id="midi-authors-title">MidiShow · {i18n.t('midiAuthors')}</h2>
    <form method="dialog">
      <button>{i18n.t('close')}</button>
    </form>
  </header>
  <ul role="list">
    {#each AUTHORS as name (name)}
      <li>{name}</li>
    {/each}
  </ul>
</dialog>

<style>
  dialog {
    position: fixed; inset: 0; margin: auto; width: min(550px, calc(100% - 40px));
    max-height: calc(100dvh - 32px); padding: 0; overflow: hidden;
    color: var(--ink); background: var(--surface); border: 2px solid var(--ink); border-radius: 16px;
    box-shadow: 6px 12px 0 rgba(28, 32, 48, .14);
  }
  dialog[open] { display: flex; flex-direction: column; }
  dialog::backdrop { background: rgba(246, 248, 251, .72); backdrop-filter: blur(3px); }
  dialog.night { border: 1px solid var(--orn); border-radius: 0; }
  dialog.night::backdrop { background: rgba(11, 10, 14, .7); }
  header { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 16px 20px 12px; border-bottom: 1px solid var(--hair); }
  h2 { margin: 0; font: 900 20px/1.3 var(--f-title); }
  button { padding: 5px 10px; border: 1px solid var(--orn); border-radius: 6px; color: var(--ink); white-space: nowrap; }
  button:focus-visible { outline: 2px solid var(--orn); outline-offset: 2px; }
  ul {
    display: grid; grid-template-columns: repeat(auto-fit, minmax(min(140px, 100%), 1fr)); gap: 8px 14px;
    overflow: auto; overscroll-behavior: contain; margin: 0; padding: 14px 20px 20px; list-style: none;
    color: var(--ink2); font: 500 13px/1.5 var(--f-sans); overflow-wrap: anywhere;
  }
</style>

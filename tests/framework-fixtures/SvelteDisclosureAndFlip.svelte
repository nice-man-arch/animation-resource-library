<script>
  import { flip } from 'svelte/animate';
  import { slide } from 'svelte/transition';

  let { items = [], children } = $props();
  let open = $state(false);
</script>

<button type="button" aria-expanded={open} onclick={() => (open = !open)}>Details</button>

{#if open}
  <div transition:slide={{ duration: 220 }}>{@render children?.()}</div>
{/if}

<ul>
  {#each items as item (item.id)}
    <li animate:flip={{ duration: 260 }}>{item.label}</li>
  {/each}
</ul>

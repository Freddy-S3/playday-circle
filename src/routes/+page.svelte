<script lang="ts">
  import type { DayTrip, Match, Message } from '$lib/domain';

  const defaultTrip: DayTrip = {
    destination: 'Riverdale Farm',
    approximateArea: 'East Toronto',
    date: '2026-08-22',
    timeWindow: 'Morning',
    ageRange: '6-8'
  };

  let trip = $state<DayTrip>({ ...defaultTrip });
  let matches = $state<Match[]>([]);
  let activeMatch = $state<Match | null>(null);
  let messages = $state<Message[]>([]);
  let messageBody = $state('');
  let formError = $state('');
  let messageError = $state('');
  let searching = $state(false);

  async function searchMatches() {
    formError = '';
    searching = true;
    const response = await fetch('/api/matches', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(trip)
    });
    const data = await response.json();
    if (!response.ok) formError = data.errors?.join(' ') ?? 'Check the trip details.';
    else matches = data.matches;
    searching = false;
  }

  async function openConversation(match: Match) {
    activeMatch = match;
    messageError = '';
    const response = await fetch(`/api/messages?matchId=${match.id}`);
    messages = (await response.json()).messages;
  }

  async function sendMessage() {
    if (!activeMatch) return;
    messageError = '';
    const response = await fetch('/api/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ matchId: activeMatch.id, body: messageBody })
    });
    const data = await response.json();
    if (!response.ok) messageError = data.error;
    else {
      messages = data.messages;
      messageBody = '';
    }
  }

  function resetSearch() {
    trip = { ...defaultTrip };
    matches = [];
    activeMatch = null;
    formError = '';
  }
</script>

<svelte:head>
  <title>Playday Circle | Find your next family day trip</title>
  <meta
    name="description"
    content="A parent-to-parent way to find another family heading to the same daytime destination."
  />
</svelte:head>

<header class="topbar">
  <a class="brand" href="/" aria-label="Playday Circle home">
    <span class="brand-mark">pc</span>
    <span>playday<span>circle</span></span>
  </a>
  <nav aria-label="Primary navigation">
    <a href="#how-it-works">How it works</a>
    <a href="#safety">Safety first</a>
    <button class="nav-button" onclick={() => (document.getElementById('search')?.scrollIntoView({ behavior: 'smooth' }))}>Find a family</button>
  </nav>
</header>

<main>
  <section class="hero shell">
    <div class="hero-copy">
      <p class="eyebrow">A better kind of day out</p>
      <h1>Find your people<br /><em>at the same place.</em></h1>
      <p class="hero-lede">
        Playday Circle helps parents find another family heading to the same local destination,
        around the same time, with kids in a similar age range.
      </p>
      <div class="hero-actions">
        <button class="primary" onclick={() => document.getElementById('search')?.scrollIntoView({ behavior: 'smooth' })}>Start a day trip <span>↗</span></button>
        <a class="text-link" href="#how-it-works">See how it works <span>↓</span></a>
      </div>
      <div class="hero-note"><span class="pulse"></span> Parent-mediated. Daytime only. Always together.</div>
    </div>
    <div class="hero-art" aria-label="Illustration of two families meeting at a park" role="img">
      <div class="sun"></div>
      <div class="hill hill-back"></div>
      <div class="hill hill-front"></div>
      <div class="tree tree-one"><i></i><b></b></div>
      <div class="tree tree-two"><i></i><b></b></div>
      <div class="picnic"><span></span><span></span><span></span></div>
      <div class="person person-one"></div>
      <div class="person person-two"></div>
      <div class="child child-one"></div>
      <div class="child child-two"></div>
      <div class="art-card"><strong>2 families</strong><small>meeting at Riverdale Farm</small></div>
    </div>
  </section>

  <section class="trust-strip shell">
    <div><strong>Built for real family plans</strong><span>Not a childcare service. Not a dating app. Just a better day out.</span></div>
    <div class="trust-items"><span>01 / Parents stay present</span><span>02 / Approximate areas only</span><span>03 / Talk before details</span></div>
  </section>

  <section class="section shell" id="how-it-works">
    <div class="section-heading"><p class="eyebrow">The simple version</p><h2>Same destination.<br /><em>More fun.</em></h2></div>
    <div class="steps">
      <article><span class="step-number">01</span><h3>Share the plan</h3><p>Tell us the daytime destination, approximate area, date and age range. No precise address is needed.</p></article>
      <article><span class="step-number">02</span><h3>See nearby matches</h3><p>Browse parent profiles heading to the same place and time. Children are context, never accounts.</p></article>
      <article><span class="step-number">03</span><h3>Talk parent-to-parent</h3><p>Start with an in-app conversation. You decide together whether meeting makes sense.</p></article>
    </div>
  </section>

  <section class="search-section" id="search">
    <div class="shell search-grid">
      <div class="search-intro"><p class="eyebrow">Make a plan</p><h2>Where are you<br /><em>headed?</em></h2><p>We only match daytime plans. Keep your home address and contact details private until you choose otherwise.</p><div class="privacy-tag">✦ Private by design</div></div>
      <form class="trip-form" onsubmit={(event) => { event.preventDefault(); searchMatches(); }}>
        <label>Destination<input bind:value={trip.destination} placeholder="e.g. Riverdale Farm" /></label>
        <label>Approximate area<input bind:value={trip.approximateArea} placeholder="e.g. East Toronto" /></label>
        <div class="form-row"><label>Date<input type="date" bind:value={trip.date} /></label><label>Time window<select bind:value={trip.timeWindow}><option>Morning</option><option>Afternoon</option></select></label></div>
        <label>Children's age range<select bind:value={trip.ageRange}><option value="3-5">3-5</option><option value="6-8">6-8</option><option value="9-12">9-12</option><option value="13-15">13-15</option></select></label>
        {#if formError}<p class="error">{formError}</p>{/if}
        <div class="form-actions"><button class="primary" type="submit" disabled={searching}>{searching ? 'Looking...' : 'Find matching families'} <span>↗</span></button><button class="reset" type="button" onclick={resetSearch}>Reset</button></div>
      </form>
    </div>
  </section>

  {#if matches.length}
    <section class="matches shell" aria-live="polite">
      <div class="section-heading inline"><div><p class="eyebrow">Your circle</p><h2>{matches.length} family{matches.length === 1 ? '' : 'ies'} nearby</h2></div><span class="match-meta">{trip.destination} · {trip.timeWindow}</span></div>
      <div class="match-grid">
        {#each matches as match}
          <article class:active={activeMatch?.id === match.id} class="match-card">
            <div class="match-top"><div class="avatar">{match.parent.firstName[0]}</div><span class="match-status">Good match</span></div>
            <h3>{match.parent.firstName}'s family</h3><p class="match-area">Near {match.parent.approximateArea}</p>
            <div class="match-facts"><span>{match.childAgeRange} years</span><span>{match.timeWindow}</span></div>
            <p class="match-note">{match.note}</p>
            <button class="conversation-button" onclick={() => openConversation(match)}>Open a conversation <span>↗</span></button>
          </article>
        {/each}
      </div>
    </section>
  {/if}

  {#if activeMatch}
    <section class="conversation shell" aria-live="polite">
      <div class="conversation-head"><div><p class="eyebrow">Private conversation</p><h2>Talk with {activeMatch.parent.firstName}</h2><p>Keep it general for now. Exact meetup details stay off the first message.</p></div><button class="close" aria-label="Close conversation" onclick={() => (activeMatch = null)}>×</button></div>
      <div class="messages">{#each messages as message}<div class:mine={message.sender === 'you'} class="message"><span>{message.sender === 'you' ? 'You' : activeMatch.parent.firstName}</span><p>{message.body}</p></div>{/each}</div>
      <form class="message-form" onsubmit={(event) => { event.preventDefault(); sendMessage(); }}><textarea bind:value={messageBody} rows="2" placeholder="Say hello and compare your plans..."></textarea><button class="primary" type="submit">Send safely <span>↗</span></button></form>
      {#if messageError}<p class="error">{messageError}</p>{/if}
      <p class="conversation-foot">Never share a home address, phone number or email in an opening message.</p>
    </section>
  {/if}

  <section class="safety-section" id="safety">
    <div class="shell safety-grid"><div><p class="eyebrow">The non-negotiables</p><h2>Families meet<br /><em>as families.</em></h2></div><div class="safety-list"><div><span>✓</span><p><strong>Adults own every account.</strong> Children never log in, message or appear as independently browsable profiles.</p></div><div><span>✓</span><p><strong>Parents stay with their own children.</strong> There is no babysitting, drop-off, childminding or supervision feature.</p></div><div><span>✓</span><p><strong>Day trips only.</strong> No overnight, camping or accommodation flow exists in the product.</p></div><div><span>✓</span><p><strong>Privacy comes first.</strong> Matches show approximate areas and age ranges, not precise locations or contact details.</p></div></div></div>
  </section>
</main>

<footer class="footer shell"><div class="brand"><span class="brand-mark">pc</span><span>playday<span>circle</span></span></div><p>A calmer way to find company for the next family day out.</p><small>Prototype product. Privacy and children's data handling require review with a qualified privacy lawyer before launch.</small></footer>

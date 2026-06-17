const form = document.querySelector('#promoForm');
const outputPanel = document.querySelector('#outputPanel');
const template = document.querySelector('#resultTemplate');
const demoButton = document.querySelector('#demoButton');
const connectionGrid = document.querySelector('#connectionGrid');

const state = {
  lastKitText: '',
  providers: []
};

const fallbackProviders = [
  { id: 'tiktok', name: 'TikTok', configured: false, connected: false, requirement: 'Requires TikTok Content Posting API approval.' },
  { id: 'instagram', name: 'Instagram', configured: false, connected: false, requirement: 'Requires a Professional Instagram account connected to a Facebook Page.' },
  { id: 'facebook', name: 'Facebook', configured: false, connected: false, requirement: 'Posts to a Facebook Page, not a personal profile.' },
  { id: 'youtube', name: 'YouTube', configured: false, connected: false, requirement: 'Requires a video upload backend and YouTube upload scope.' }
];

function safeUrl(value) {
  try {
    const url = new URL(value.trim());
    if (!['http:', 'https:'].includes(url.protocol)) return null;
    return url;
  } catch {
    return null;
  }
}

function guessName(url, explicitName) {
  if (explicitName.trim()) return titleCase(explicitName.trim());

  const host = url.hostname.replace(/^www\./, '');
  const appStoreName = decodeURIComponent(url.pathname.split('/').filter(Boolean).find(part => !['us', 'app', 'apps'].includes(part)) || '');
  if (appStoreName && !/^id\d+/.test(appStoreName)) {
    return titleCase(appStoreName.replace(/-/g, ' '));
  }

  const domainName = host.split('.')[0];
  return titleCase(domainName.replace(/[-_]/g, ' '));
}

function titleCase(text) {
  return text
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .map(word => word ? word[0].toUpperCase() + word.slice(1) : '')
    .join(' ');
}

function cleanWords(text) {
  return text
    .split(',')
    .map(item => item.trim())
    .filter(Boolean);
}

function getCategory(url, notes, keywords) {
  const text = `${url.href} ${notes} ${keywords}`.toLowerCase();
  const checks = [
    ['sports', 'sports fans'],
    ['fitness', 'fitness users'],
    ['food', 'food lovers'],
    ['music', 'music creators'],
    ['photo', 'photo creators'],
    ['camera', 'photo creators'],
    ['ai', 'AI tool users'],
    ['creator', 'content creators'],
    ['social', 'social media users'],
    ['finance', 'money-focused users'],
    ['game', 'mobile gamers'],
    ['learn', 'students'],
    ['education', 'students'],
    ['shop', 'online shoppers'],
    ['store', 'online shoppers'],
    ['travel', 'travelers'],
    ['astronomy', 'stargazers'],
    ['milky way', 'night sky photographers']
  ];
  const match = checks.find(([key]) => text.includes(key));
  return match ? match[1] : 'people who want a simpler way to get results';
}

function goalPhrase(goal) {
  return {
    downloads: 'download the app',
    visits: 'visit the website',
    signups: 'sign up',
    leads: 'check it out and request more info',
    views: 'watch, click, and learn more'
  }[goal] || 'check it out';
}

function generateToneLine(tone, name, value) {
  const lines = {
    exciting: `${name} is built to make ${value} feel faster, easier, and more exciting.`,
    friendly: `${name} helps people get started without confusion, pressure, or complicated steps.`,
    professional: `${name} gives users a cleaner way to solve a real problem with less wasted time.`,
    viral: `I found ${name}, and it feels like one of those tools people wish they knew about sooner.`,
    simple: `${name} keeps things simple: open it, use it, and get to the result faster.`
  };
  return lines[tone] || lines.exciting;
}

function buildKit(data) {
  const { url, name, audience, goal, tone, notes, keywordList } = data;
  const categoryAudience = audience || getCategory(url, notes, keywordList.join(' '));
  const action = goalPhrase(goal);
  const value = notes || `helping ${categoryAudience} discover something useful from one simple link`;
  const toneLine = generateToneLine(tone, name, value);
  const baseKeywords = [...keywordList, name, categoryAudience, 'free app', 'new app', 'productivity', 'online tool']
    .map(item => item.toLowerCase())
    .filter((item, index, array) => item && array.indexOf(item) === index)
    .slice(0, 12);

  const headline = `${name}: the simple link ${categoryAudience} should try today`;
  const description = `${toneLine} Paste this link, try it for yourself, and ${action}.`;

  const hashtags = makeHashtags(baseKeywords, goal);
  const seo = baseKeywords.join(', ');
  const utm = addUtm(url.href, 'linklaunch_ai', goal, 'free_promo_kit');

  const captions = [
    `TikTok / Reels:\nPOV: you just found ${name}. ${toneLine} Try it here: ${url.href}\n${hashtags}`,
    `Instagram:\n${name} is worth checking out if you are into ${categoryAudience}. ${description}\n${hashtags}`,
    `X / Threads:\nJust found ${name}. ${description}\n${url.href}`,
    `LinkedIn:\nSharing ${name}, a useful link for ${categoryAudience}. ${description} It is a simple way to discover, test, and share the product.\n${url.href}`,
    `Reddit / community post:\nI came across ${name} and wanted to share it with anyone interested in ${categoryAudience}. ${description} Would love to hear what you think: ${url.href}`
  ].join('\n\n');

  const script = [
    `0:00–0:03 — Hook: “I found a tool called ${name}, and it actually makes this easier.”`,
    `0:03–0:08 — Problem: “Most people waste time looking for a simple solution, but this puts it in one place.”`,
    `0:08–0:18 — Demo: Show the link, open the app or website, and point out the main feature: ${value}.`,
    `0:18–0:25 — Benefit: “If you are one of ${categoryAudience}, this can save you time and help you move faster.”`,
    `0:25–0:30 — CTA: “Tap the link and ${action}.”`
  ].join('\n');

  const plan = [
    `Day 1: Post the short caption on TikTok, Instagram Reels, YouTube Shorts, and X with the link in your bio or post.`,
    `Day 2: Record the UGC script as a vertical 9:16 video and show the real app or website screen.`,
    `Day 3: Share the Reddit/community version in relevant groups without spamming. Ask for feedback.`,
    `Day 4: DM or email 10 small creators using the outreach message below.`,
    `Day 5: Turn the best feature into a simple before/after post.`,
    `Day 6: Add the QR code to stories, flyers, profile banners, or short videos.`,
    `Day 7: Check which UTM link got the most clicks, then repost the best-performing hook.`
  ];

  const outreach = `Hey, I found ${name} and thought it could be useful for ${categoryAudience}. ${description} Here is the link: ${url.href}. If it fits your audience, would you be open to checking it out or sharing honest feedback?`;

  return { name, url: url.href, domain: url.hostname.replace(/^www\./, ''), headline, description, captions, script, plan, outreach, hashtags, seo, utm };
}

function makeHashtags(words, goal) {
  const extras = {
    downloads: ['appdownload', 'newapp'],
    visits: ['website', 'onlinetool'],
    signups: ['signup', 'tryit'],
    leads: ['smallbusiness', 'growth'],
    views: ['viral', 'mustsee']
  }[goal] || ['newapp'];

  const tags = [...words, ...extras]
    .join(' ')
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(word => word.length > 2)
    .slice(0, 14)
    .map(word => `#${word.toLowerCase()}`);

  return [...new Set(tags)].join(' ');
}

function addUtm(href, source, medium, campaign) {
  const url = new URL(href);
  url.searchParams.set('utm_source', source);
  url.searchParams.set('utm_medium', medium);
  url.searchParams.set('utm_campaign', campaign);
  return url.href;
}

function renderKit(kit) {
  const clone = template.content.cloneNode(true);
  const root = clone.querySelector('.result-stack');

  root.querySelector('[data-field="title"]').textContent = kit.name;
  root.querySelector('[data-field="domain"]').textContent = kit.domain;
  root.querySelector('[data-field="headline"]').textContent = kit.headline;
  root.querySelector('[data-field="description"]').textContent = kit.description;
  root.querySelector('[data-field="captions"]').textContent = kit.captions;
  root.querySelector('[data-field="script"]').textContent = kit.script;
  root.querySelector('[data-field="outreach"]').textContent = kit.outreach;
  root.querySelector('[data-field="hashtags"]').textContent = kit.hashtags;
  root.querySelector('[data-field="seo"]').textContent = kit.seo;
  root.querySelector('[data-field="utm"]').value = kit.utm;
  root.querySelector('[data-field="publishText"]').value = `${kit.headline}\n\n${kit.description}\n\n${kit.utm}\n\n${kit.hashtags}`;

  const planEl = root.querySelector('[data-field="plan"]');
  kit.plan.forEach(item => {
    const li = document.createElement('li');
    li.textContent = item;
    planEl.appendChild(li);
  });

  const qr = root.querySelector('[data-field="qr"]');
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=420x420&data=${encodeURIComponent(kit.utm)}`;
  qr.src = qrUrl;
  root.querySelector('[data-field="qrDownload"]').href = qrUrl;

  const shareContainer = root.querySelector('[data-field="shares"]');
  buildShareLinks(kit).forEach(link => shareContainer.appendChild(link));

  renderPlatformPicker(root.querySelector('[data-field="platformPicker"]'));

  state.lastKitText = kitToText(kit);
  outputPanel.innerHTML = '';
  outputPanel.appendChild(clone);
  localStorage.setItem('linklaunch-last-kit', JSON.stringify(kit));

  outputPanel.querySelectorAll('[data-copy-target]').forEach(button => {
    button.addEventListener('click', () => {
      copyText(getCopyValue(button.dataset.copyTarget, kit));
    });
  });

  outputPanel.querySelector('[data-action="copyAll"]').addEventListener('click', () => copyText(state.lastKitText));
  outputPanel.querySelector('[data-action="publish"]').addEventListener('click', () => publishKit(kit));
}

function getCopyValue(target, kit) {
  const activeRoot = outputPanel.querySelector('.result-stack');
  const liveField = activeRoot?.querySelector(`[data-field="${target}"]`);
  if (liveField) {
    if ('value' in liveField) return liveField.value;
    return liveField.textContent || '';
  }
  const text = target === 'utm' ? kit.utm : kit[target] || '';
  return Array.isArray(text) ? text.join('\n') : text;
}

function renderPlatformPicker(container) {
  container.innerHTML = '';
  const providers = state.providers.length ? state.providers : fallbackProviders;
  providers.forEach(provider => {
    const label = document.createElement('label');
    label.className = 'platform-option';
    label.innerHTML = `
      <input type="checkbox" value="${provider.id}" ${provider.connected ? '' : 'disabled'} />
      <span>
        <strong>${provider.name}</strong>
        <small>${provider.connected ? 'Connected' : provider.configured ? 'Not connected' : 'Needs API keys'}</small>
      </span>
    `;
    container.appendChild(label);
  });
}

async function publishKit(kit) {
  const root = outputPanel.querySelector('.result-stack');
  const publishResults = root.querySelector('[data-field="publishResults"]');
  const platforms = [...root.querySelectorAll('.platform-option input:checked')].map(input => input.value);
  const text = root.querySelector('[data-field="publishText"]').value.trim();
  const mediaUrl = root.querySelector('[data-field="mediaUrl"]').value.trim();
  const mediaType = root.querySelector('[data-field="mediaType"]').value;
  const privacy = root.querySelector('[data-field="privacy"]')?.value || 'public';

  if (!platforms.length) {
    showToast('Choose at least one connected platform');
    return;
  }

  publishResults.innerHTML = '<p class="muted-small">Sending request...</p>';

  try {
    const response = await fetch('/.netlify/functions/publish', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ platforms, text, mediaUrl, mediaType, privacy, link: kit.utm, title: kit.headline, description: kit.description, tags: kit.hashtags })
    });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.error || 'Publish failed');
    publishResults.innerHTML = payload.results.map(item => `
      <div class="publish-result ${item.ok ? 'ok' : 'needs-work'}">
        <strong>${item.provider}</strong>
        <span>${item.message}</span>
      </div>
    `).join('');
  } catch (error) {
    publishResults.innerHTML = `<div class="publish-result needs-work"><strong>Could not publish</strong><span>${escapeHtml(error.message)}</span></div>`;
  }
}

function buildShareLinks(kit) {
  const message = `${kit.headline}\n${kit.description}\n${kit.utm}`;
  const encodedUrl = encodeURIComponent(kit.utm);
  const encodedText = encodeURIComponent(message);

  const links = [
    ['X', `https://twitter.com/intent/tweet?text=${encodedText}`],
    ['Facebook share', `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`],
    ['LinkedIn', `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`],
    ['Reddit', `https://www.reddit.com/submit?url=${encodedUrl}&title=${encodeURIComponent(kit.headline)}`],
    ['WhatsApp', `https://api.whatsapp.com/send?text=${encodedText}`],
    ['Email', `mailto:?subject=${encodeURIComponent(kit.headline)}&body=${encodedText}`]
  ];

  const elements = links.map(([label, href]) => {
    const a = document.createElement('a');
    a.href = href;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.textContent = label;
    return a;
  });

  if (navigator.share) {
    const button = document.createElement('button');
    button.className = 'native-share';
    button.type = 'button';
    button.textContent = 'Device share';
    button.addEventListener('click', async () => {
      try {
        await navigator.share({ title: kit.headline, text: kit.description, url: kit.utm });
      } catch {
        showToast('Share canceled');
      }
    });
    elements.unshift(button);
  }

  return elements;
}

function kitToText(kit) {
  return [
    `PROMO KIT FOR ${kit.name}`,
    `Link: ${kit.url}`,
    `Trackable link: ${kit.utm}`,
    '',
    `Headline: ${kit.headline}`,
    `Description: ${kit.description}`,
    '',
    `Social captions:\n${kit.captions}`,
    '',
    `UGC script:\n${kit.script}`,
    '',
    `Launch plan:\n${kit.plan.map((item, index) => `${index + 1}. ${item}`).join('\n')}`,
    '',
    `Outreach:\n${kit.outreach}`,
    '',
    `Hashtags: ${kit.hashtags}`,
    `SEO keywords: ${kit.seo}`
  ].join('\n');
}

async function initConnections() {
  const params = new URLSearchParams(window.location.search);
  const connectMessage = params.get('connect');
  const provider = params.get('provider');
  const reason = params.get('reason');
  if (connectMessage) {
    const decodedReason = reason ? `: ${reason}` : '';
    showToast(`${provider || 'Account'} ${connectMessage}${decodedReason}`);
    window.history.replaceState({}, '', window.location.pathname + window.location.hash);
  }

  try {
    const response = await fetch('/.netlify/functions/social-status', { credentials: 'include' });
    if (!response.ok) throw new Error('Status endpoint unavailable');
    const payload = await response.json();
    state.providers = payload.providers || [];
  } catch {
    state.providers = fallbackProviders;
  }
  renderConnections();
}

function renderConnections() {
  connectionGrid.innerHTML = '';
  const providers = state.providers.length ? state.providers : fallbackProviders;
  providers.forEach(provider => {
    const card = document.createElement('article');
    card.className = 'connection-card';
    const status = provider.connected ? 'Connected' : provider.configured ? 'Ready to connect' : 'Needs API keys';
    const statusClass = provider.connected ? 'connected' : provider.configured ? 'ready' : 'missing';
    card.innerHTML = `
      <div class="provider-topline">
        <h3>${provider.name}</h3>
        <span class="status-pill ${statusClass}">${status}</span>
      </div>
      <p>${provider.requirement || ''}</p>
      <div class="provider-actions">
        ${provider.configured ? `<a class="button primary small" href="/.netlify/functions/oauth-start?provider=${provider.id}">${provider.connected ? 'Reconnect' : 'Connect'}</a>` : '<button class="button ghost small" disabled>Add API keys first</button>'}
        ${provider.connected ? `<button class="button ghost small" data-disconnect="${provider.id}">Disconnect</button>` : ''}
      </div>
    `;
    connectionGrid.appendChild(card);
  });

  connectionGrid.querySelectorAll('[data-disconnect]').forEach(button => {
    button.addEventListener('click', async () => {
      await fetch('/.netlify/functions/disconnect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ provider: button.dataset.disconnect })
      });
      await initConnections();
    });
  });
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    showToast('Copied');
  } catch {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    textarea.remove();
    showToast('Copied');
  }
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function showToast(message) {
  const oldToast = document.querySelector('.toast');
  if (oldToast) oldToast.remove();
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 2600);
}

form.addEventListener('submit', event => {
  event.preventDefault();
  const url = safeUrl(document.querySelector('#linkInput').value);
  if (!url) {
    showToast('Please enter a valid link');
    return;
  }

  const explicitName = document.querySelector('#nameInput').value;
  const notes = document.querySelector('#notesInput').value.trim();
  const keywords = document.querySelector('#keywordsInput').value.trim();
  const kit = buildKit({
    url,
    name: guessName(url, explicitName),
    audience: document.querySelector('#audienceInput').value.trim(),
    goal: document.querySelector('#goalInput').value,
    tone: document.querySelector('#toneInput').value,
    notes,
    keywordList: cleanWords(keywords)
  });
  renderKit(kit);
});

demoButton.addEventListener('click', () => {
  document.querySelector('#linkInput').value = 'https://apps.apple.com/us/app/astrascope/id6762247217';
  document.querySelector('#nameInput').value = 'AstraScope';
  document.querySelector('#audienceInput').value = 'people who want to find and photograph the Milky Way';
  document.querySelector('#goalInput').value = 'downloads';
  document.querySelector('#toneInput').value = 'exciting';
  document.querySelector('#notesInput').value = 'An astronomy app that helps users see where the Milky Way will appear on a map and plan better night sky photos.';
  document.querySelector('#keywordsInput').value = 'astronomy, Milky Way, night photography, stargazing';
  form.requestSubmit();
});

initConnections().then(() => {
  try {
    const saved = JSON.parse(localStorage.getItem('linklaunch-last-kit') || 'null');
    if (saved) renderKit(saved);
  } catch {
    localStorage.removeItem('linklaunch-last-kit');
  }
});

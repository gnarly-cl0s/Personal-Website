// Searches the post index that Hugo writes to index.json.
(async () => {
  const indexURL = document.currentScript.dataset.index;
  const query = (new URLSearchParams(location.search).get('keyword') || '').trim();
  const status = document.getElementById('search-status');
  const list = document.getElementById('search-results');
  document.querySelector('.search-form input').value = query;
  if (!query) return;

  // Ignore case and accents, so "configuracion" finds "configuración".
  const fold = (text) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const words = fold(query).split(/\s+/);

  let posts;
  try {
    const response = await fetch(indexURL);
    if (!response.ok) throw new Error(response.status);
    posts = await response.json();
  } catch {
    status.textContent = status.dataset.error;
    return;
  }

  const inTitle = (post) => words.every((word) => fold(post.title).includes(word));
  const matches = posts
    .filter((post) => {
      const text = fold([post.title, ...(post.tags || []), post.contents].join(' '));
      return words.every((word) => text.includes(word));
    })
    .sort((a, b) => inTitle(b) - inTitle(a));

  if (!matches.length) {
    status.textContent = status.dataset.none;
    return;
  }

  // textContent, never innerHTML: nothing from the index or the URL runs as code.
  matches.forEach((post) => {
    const text = post.contents.replace(/\s+/g, ' ');
    const at = Math.max(0, fold(text).indexOf(words[0]) - 80);
    const item = document.createElement('li');
    const heading = document.createElement('h2');
    const link = document.createElement('a');
    const excerpt = document.createElement('p');
    link.href = post.permalink;
    link.textContent = post.title;
    excerpt.className = 'excerpt';
    excerpt.textContent = `${at ? '…' : ''}${text.slice(at, at + 220).trim()}…`;
    heading.append(link);
    item.append(heading, excerpt);
    list.append(item);
  });
  list.hidden = false;
})();

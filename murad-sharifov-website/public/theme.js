// Runs before first paint so a saved dark theme does not flash white.
try {
  if (localStorage.getItem('theme') === 'dark') document.documentElement.classList.add('dark')
} catch {}

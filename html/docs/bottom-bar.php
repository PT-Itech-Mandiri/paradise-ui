<div style="width: 100%; max-width: 24rem; overflow: hidden; border: 1px solid var(--border); border-radius: var(--r-box); background: var(--background)">
  <p style="margin: 0; padding: 1rem; color: var(--muted-foreground)">On a page it stays at the foot of the phone.</p>
  <?= pd\bottom_bar([
      pd\bottom_bar_item('Home', 'home', active: true, href: '#home'),
      pd\bottom_bar_item('Tasks', 'list', href: '#tasks'),
      pd\bottom_bar_item('Inbox', 'inbox', badge: 3, href: '#inbox'),
      pd\bottom_bar_item('Settings', 'settings', href: '#settings'),
  ], 'Demo places', fixed: false) ?>
</div>

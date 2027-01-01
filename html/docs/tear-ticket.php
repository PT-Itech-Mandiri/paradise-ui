<div style="display: flex; justify-content: center">
  <?= pd\tear_ticket(pd\html(<<<'HTML'
  <p style="margin: 0; font-size: 0.875rem; font-weight: 800">Pick list PL-0318</p>
  <dl style="display: grid; grid-template-columns: 1fr auto; row-gap: 0.375rem; margin: 0.75rem 0 0; padding-bottom: 1.75rem; font-size: 0.875rem; font-variant-numeric: tabular-nums">
    <dt>Hex bolt M12</dt>
    <dd style="margin: 0">240</dd>
    <dt>Gasket DN 50</dt>
    <dd style="margin: 0">16</dd>
    <dt>Flange DN 50</dt>
    <dd style="margin: 0">8</dd>
  </dl>
  HTML), 'Send for picking', hint: 'Pull down, or click', reset_after: 2600) ?>
</div>

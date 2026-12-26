/* reference-inquiry.js handles selection and keeps manually edited drafts intact. */
(() => {
  const root = document.querySelector('main[data-reference-inquiry]');
  const form = root?.querySelector('#product_inquiry_form');
  const status = form?.querySelector('[data-reference-inquiry-status]');
  if (!status) return;
  root.addEventListener('click', event => {
    const ref = event.target.closest('.parts-match a[href^="#pn-"]');
    if (!ref || event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || status.hidden) return;
    event.preventDefault();
    history.replaceState(history.state, '', ref.hash);
    status.tabIndex = -1;
    status.focus({preventScroll:true});
    form.scrollIntoView({block:'start',behavior:'instant'});
  });
})();

(function () {
  function openModal(modal) {
    if (!modal) return;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
  }

  document.addEventListener('click', function (event) {
    var closeButton = event.target.closest('[data-modal-close]');
    if (closeButton) closeModal(closeButton.closest('.modal'));

    var openButton = event.target.closest('[data-modal-open]');
    if (openButton) openModal(document.querySelector(openButton.dataset.modalOpen));
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      document.querySelectorAll('.modal.is-open').forEach(closeModal);
    }
  });

  document.querySelectorAll('.modal').forEach(function (modal) {
    modal.addEventListener('click', function (event) {
      if (event.target === modal) closeModal(modal);
    });
  });

  var messageModal = document.querySelector('[data-admin-message]');
  if (messageModal) {
    var message = messageModal.dataset.adminMessage;
    var body = messageModal.querySelector('[data-modal-message]');
    if (body) body.textContent = message;
    openModal(messageModal);
  }

  var confirmModal = document.getElementById('confirmModal');
  var confirmAction = document.querySelector('[data-confirm-action]');
  var pendingForm = null;
  document.querySelectorAll('[data-confirm]').forEach(function (button) {
    button.addEventListener('click', function (event) {
      pendingForm = button.closest('form');
      if (!pendingForm || !confirmModal || !confirmAction) return;
      event.preventDefault();
      var actionName = button.dataset.confirm;
      confirmAction.textContent = actionName;
      confirmAction.dataset.action = button.value;
      confirmModal.querySelector('[data-modal-message]').textContent =
        actionName === 'Reject'
          ? 'Reject this question? It will be removed from the pending queue.'
          : 'Approve this question for use in exams?';
      openModal(confirmModal);
    });
  });

  if (confirmAction) {
    confirmAction.addEventListener('click', function () {
      if (!pendingForm) return;
      var actionInput = pendingForm.querySelector('input[name="action"]');
      if (!actionInput) {
        actionInput = document.createElement('input');
        actionInput.type = 'hidden';
        actionInput.name = 'action';
        pendingForm.appendChild(actionInput);
      }
      actionInput.value = confirmAction.dataset.action;
      pendingForm.submit();
    });
  }
})();

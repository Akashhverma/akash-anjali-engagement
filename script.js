(() => {
  const envelopeStage = document.getElementById('envelope-stage');
  const openEnvelopeButton = document.getElementById('open-envelope');
  const envelopeHint = document.getElementById('envelope-hint');
  const welcomeScreen = document.getElementById('welcome-screen');
  const continueButton = document.getElementById('continue-button');
  const invitation = document.getElementById('invitation');
  const slides = [...document.querySelectorAll('.slide')];
  const backButton = document.getElementById('back-button');
  const nextButton = document.getElementById('next-button');
  const progressLabel = document.getElementById('progress-label');
  const progressCount = document.getElementById('progress-count');
  const chapterItems = [...document.querySelectorAll('.chapter-track li')];
  const toast = document.getElementById('toast');
  const labels = ['THE HAPPY COUPLE', 'THE ENGAGEMENT DAY', 'THE GATHERING', 'A LITTLE NOTE'];
  const nextLabels = ['Reveal the date', 'See the venue', 'One last thing'];
  const invitationUrl = 'https://is.gd/AkashAnjali';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let step = 0;
  let toastTimer;
  let openingTimer;
  let hintResetTimer;
  let threadPointerId = null;
  let threadStartY = 0;
  let threadMaxDistance = 0;
  const threadPullThreshold = 68;
  const threadPullLimit = 96;

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'instant' : 'smooth' });
  }

  function showWelcome() {
    window.clearTimeout(openingTimer);
    envelopeStage.hidden = true;
    welcomeScreen.hidden = false;
    welcomeScreen.classList.remove('is-entering');
    requestAnimationFrame(() => welcomeScreen.classList.add('is-entering'));
    scrollToTop();
    continueButton.focus({ preventScroll: true });
  }

  function openEnvelope() {
    if (openEnvelopeButton.disabled) return;
    window.clearTimeout(hintResetTimer);
    openEnvelopeButton.disabled = true;
    envelopeStage.classList.add('is-opening');
    envelopeHint.innerHTML = '<span>✦</span> Unfolding a little joy <span>✦</span>';
    openingTimer = window.setTimeout(showWelcome, prefersReducedMotion ? 80 : 1950);
  }

  function resetThreadPull() {
    threadPointerId = null;
    threadMaxDistance = 0;
    openEnvelopeButton.classList.remove('is-pulling');
    openEnvelopeButton.classList.remove('is-ready');
    openEnvelopeButton.style.setProperty('--pull-distance', '0px');
  }

  openEnvelopeButton.addEventListener('pointerdown', event => {
    if (openEnvelopeButton.disabled || !event.isPrimary) return;
    window.clearTimeout(hintResetTimer);
    threadPointerId = event.pointerId;
    threadStartY = event.clientY;
    threadMaxDistance = 0;
    openEnvelopeButton.classList.add('is-pulling');
    openEnvelopeButton.classList.remove('is-ready');
    openEnvelopeButton.setPointerCapture(event.pointerId);
    envelopeHint.innerHTML = '<span>✧</span> Pull down, then release <span>✧</span>';
  });

  openEnvelopeButton.addEventListener('pointermove', event => {
    if (event.pointerId !== threadPointerId) return;
    const distance = Math.max(0, Math.min(threadPullLimit, event.clientY - threadStartY));
    threadMaxDistance = Math.max(threadMaxDistance, distance);
    openEnvelopeButton.style.setProperty('--pull-distance', distance + 'px');
    if (threadMaxDistance >= threadPullThreshold && !openEnvelopeButton.classList.contains('is-ready')) {
      openEnvelopeButton.classList.add('is-ready');
      envelopeHint.innerHTML = '<span>✦</span> Lovely! Release to open <span>✦</span>';
    }
  });

  function finishThreadPull(event) {
    if (event.pointerId !== threadPointerId) return;
    const shouldOpen = threadMaxDistance >= threadPullThreshold;
    try { openEnvelopeButton.releasePointerCapture(event.pointerId); } catch { /* The pointer may already be released. */ }
    if (shouldOpen) {
      openEnvelopeButton.style.setProperty('--pull-distance', threadPullLimit + 'px');
      threadPointerId = null;
      window.setTimeout(openEnvelope, 90);
    } else {
      resetThreadPull();
      envelopeHint.innerHTML = '<span>✧</span> Pull a little further to open <span>✧</span>';
      hintResetTimer = window.setTimeout(() => {
        if (!openEnvelopeButton.disabled) envelopeHint.innerHTML = '<span>✧</span> Hold the golden thread and pull down <span>✧</span>';
      }, 1100);
    }
  }

  openEnvelopeButton.addEventListener('pointerup', finishThreadPull);
  openEnvelopeButton.addEventListener('pointercancel', event => {
    if (event.pointerId !== threadPointerId) return;
    resetThreadPull();
    envelopeHint.innerHTML = '<span>✧</span> Hold the golden thread and pull down <span>✧</span>';
  });
  openEnvelopeButton.addEventListener('click', event => {
    event.preventDefault();
    if (event.detail === 0) openEnvelope();
  });

  function render() {
    slides.forEach((slide, index) => {
      const active = index === step;
      slide.hidden = !active;
      slide.classList.toggle('is-active', active);
    });

    progressLabel.textContent = labels[step];
    progressCount.textContent = (step + 1) + ' / ' + slides.length;
    chapterItems.forEach((item, index) => {
      item.classList.toggle('is-current', index === step);
      item.classList.toggle('is-complete', index < step);
      if (index === step) item.setAttribute('aria-current', 'step');
      else item.removeAttribute('aria-current');
    });
    backButton.innerHTML = step === 0
      ? '← <span>Back to note</span>'
      : '← <span>Back</span>';
    nextButton.innerHTML = step === slides.length - 1
      ? 'Relive the moment <span class="next-arrow" aria-hidden="true">↻</span>'
      : nextLabels[step] + ' <span class="next-arrow" aria-hidden="true">→</span>';
    nextButton.setAttribute('aria-label', step === slides.length - 1 ? 'Relive the invitation from the beginning' : nextLabels[step]);
    if (!prefersReducedMotion && typeof nextButton.animate === 'function') {
      nextButton.animate(
        [
          { opacity: 0, transform: 'translateY(10px) scale(.98)' },
          { opacity: 1, transform: 'translateY(0) scale(1)' }
        ],
        { duration: 720, easing: 'cubic-bezier(.16,1,.3,1)' }
      );
    }
    if (step === 1) updateCountdown();
  }

  function enterInvitation() {
    step = 0;
    welcomeScreen.hidden = true;
    invitation.hidden = false;
    invitation.classList.remove('is-entering');
    render();
    requestAnimationFrame(() => invitation.classList.add('is-entering'));
    scrollToTop();
    nextButton.focus({ preventScroll: true });
  }

  function returnToEnvelope() {
    invitation.hidden = true;
    welcomeScreen.hidden = true;
    envelopeStage.hidden = false;
    envelopeStage.classList.remove('is-opening');
    openEnvelopeButton.disabled = false;
    window.clearTimeout(hintResetTimer);
    openEnvelopeButton.classList.remove('is-pulling');
    openEnvelopeButton.classList.remove('is-ready');
    openEnvelopeButton.style.setProperty('--pull-distance', '0px');
    envelopeHint.innerHTML = '<span>✧</span> Hold the golden thread and pull down <span>✧</span>';
    scrollToTop();
    openEnvelopeButton.focus({ preventScroll: true });
  }

  function moveTo(nextStep) {
    step = Math.max(0, Math.min(nextStep, slides.length - 1));
    render();
  }

  continueButton.addEventListener('click', enterInvitation);

  nextButton.addEventListener('click', () => {
    if (step === slides.length - 1) returnToEnvelope();
    else moveTo(step + 1);
  });

  backButton.addEventListener('click', () => {
    if (step === 0) {
      invitation.hidden = true;
      welcomeScreen.hidden = false;
      welcomeScreen.classList.remove('is-entering');
      requestAnimationFrame(() => welcomeScreen.classList.add('is-entering'));
      scrollToTop();
      continueButton.focus({ preventScroll: true });
    } else {
      moveTo(step - 1);
    }
  });

  function updateCountdown() {
    const now = new Date();
    const eventDate = new Date(2027, 2, 14, 0, 0, 0);
    const remaining = eventDate.getTime() - now.getTime();
    if (remaining <= 0) {
      document.getElementById('countdown').innerHTML = '<p class="lede countdown-today">The day we have been waiting for is here ✦</p>';
      return;
    }
    const totalSeconds = Math.floor(remaining / 1000);
    const values = [
      ['days', Math.floor(totalSeconds / 86400).toString()],
      ['hours', Math.floor((totalSeconds % 86400) / 3600).toString().padStart(2, '0')],
      ['minutes', Math.floor((totalSeconds % 3600) / 60).toString().padStart(2, '0')],
      ['seconds', (totalSeconds % 60).toString().padStart(2, '0')]
    ];
    values.forEach(([id, value]) => {
      const counter = document.getElementById(id);
      let digits = [...counter.querySelectorAll('.countdown-digit')];
      const changedDigits = [];
      if (digits.length !== value.length) {
        digits = [...value].map(character => {
          const digit = document.createElement('span');
          digit.className = 'countdown-digit';
          digit.textContent = character;
          changedDigits.push(digit);
          return digit;
        });
        counter.replaceChildren(...digits);
      } else {
        [...value].forEach((character, index) => {
          if (digits[index].textContent === character) return;
          digits[index].textContent = character;
          changedDigits.push(digits[index]);
        });
      }
      if (!changedDigits.length) return;
      if (!prefersReducedMotion) {
        changedDigits.forEach(digit => digit.animate([
          { opacity: .25, transform: 'translateY(-8px) rotateX(38deg)' },
          { opacity: 1, transform: 'translateY(0) rotateX(0)' }
        ], { duration: 360, easing: 'cubic-bezier(.16,1,.3,1)' }));
      }
    });
  }
  window.setInterval(() => { if (!invitation.hidden && step === 1) updateCountdown(); }, 1000);

  function showToast(message) {
    window.clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add('is-visible');
    toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2800);
  }

  document.getElementById('calendar-button').addEventListener('click', () => {
    const event = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Akash and Anjali//Engagement Invitation//EN',
      'CALSCALE:GREGORIAN',
      'BEGIN:VEVENT',
      'UID:akash-anjali-engagement-20270314@invitation',
      'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''),
      'DTSTART;VALUE=DATE:20270314',
      'DTEND;VALUE=DATE:20270315',
      'SUMMARY:Akash weds Anjali — Engagement Ceremony',
      'LOCATION:Regal Palace, Awas Vikas, Barabanki',
      'DESCRIPTION:Join us to celebrate the engagement of Akash and Anjali.',
      'END:VEVENT',
      'END:VCALENDAR',
      ''
    ].join('\r\n');
    const blob = new Blob([event], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Akash-and-Anjali-Engagement.ics';
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('Your calendar file is ready ✦');
  });

  const whatsappMessage = [
    'You are warmly invited to Akash & Anjali\'s engagement ceremony! ✨',
    '',
    'Sunday, 14 March 2027',
    'Regal Palace, Awas Vikas, Barabanki',
    '',
    'Open our invitation: ' + invitationUrl
  ].join('\n');
  document.getElementById('whatsapp-button').href = 'https://wa.me/?text=' + encodeURIComponent(whatsappMessage);

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const field = document.createElement('textarea');
      field.value = text;
      field.setAttribute('readonly', '');
      field.style.position = 'fixed';
      field.style.opacity = '0';
      document.body.append(field);
      field.select();
      const copied = document.execCommand('copy');
      field.remove();
      return copied;
    }
  }

  document.getElementById('copy-link-button').addEventListener('click', async () => {
    if (await copyText(invitationUrl)) showToast('Short invitation link copied ✦');
    else showToast('Tap and hold the link to copy it: ' + invitationUrl);
  });

})();

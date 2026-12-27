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
    openEnvelopeButton.disabled = true;
    envelopeStage.classList.add('is-opening');
    envelopeHint.innerHTML = '<span>✦</span> Unfolding a little joy <span>✦</span>';
    openingTimer = window.setTimeout(showWelcome, prefersReducedMotion ? 80 : 1950);
  }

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
    envelopeHint.innerHTML = '<span>✧</span> Tap the bow to open <span>✧</span>';
    scrollToTop();
    openEnvelopeButton.focus({ preventScroll: true });
  }

  function moveTo(nextStep) {
    step = Math.max(0, Math.min(nextStep, slides.length - 1));
    render();
  }

  openEnvelopeButton.addEventListener('click', openEnvelope);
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
    const totalMinutes = Math.floor(remaining / 60000);
    document.getElementById('days').textContent = Math.floor(totalMinutes / 1440).toString();
    document.getElementById('hours').textContent = Math.floor((totalMinutes % 1440) / 60).toString().padStart(2, '0');
    document.getElementById('minutes').textContent = (totalMinutes % 60).toString().padStart(2, '0');
  }
  window.setInterval(() => { if (!invitation.hidden && step === 1) updateCountdown(); }, 60_000);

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

  let touchStartX = 0;
  const story = document.getElementById('story');
  story.addEventListener('touchstart', event => { touchStartX = event.changedTouches[0].clientX; }, { passive: true });
  story.addEventListener('touchend', event => {
    const delta = event.changedTouches[0].clientX - touchStartX;
    if (Math.abs(delta) > 60) moveTo(step + (delta < 0 ? 1 : -1));
  }, { passive: true });
})();

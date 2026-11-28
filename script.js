(() => {
  const slides = [...document.querySelectorAll('.slide')];
  const backButton = document.getElementById('back-button');
  const nextButton = document.getElementById('next-button');
  const progressFill = document.getElementById('progress-fill');
  const progressLabel = document.getElementById('progress-label');
  const progressCount = document.getElementById('progress-count');
  const toast = document.getElementById('toast');
  const labels = ['THE BEGINNING', 'THE HAPPY COUPLE', 'THE BIG DAY', 'THE GATHERING', 'A LITTLE NOTE'];
  const nextLabels = ['Begin', 'Reveal the date', 'See the venue', 'One last thing', 'Start again'];
  let step = 0;
  let toastTimer;

  function render() {
    slides.forEach((slide, index) => {
      const active = index === step;
      slide.hidden = !active;
      slide.classList.toggle('is-active', active);
    });
    backButton.hidden = step === 0;
    nextButton.innerHTML = step === 0
      ? 'Begin <span aria-hidden="true">→</span>'
      : step === slides.length - 1
        ? 'Start again <span aria-hidden="true">↻</span>'
        : `${nextLabels[step]} <span aria-hidden="true">→</span>`;
    nextButton.setAttribute('aria-label', step === slides.length - 1 ? 'Start the invitation again' : nextLabels[step]);
    progressLabel.textContent = labels[step];
    progressCount.textContent = step === 0 ? '✦' : `${step} / ${slides.length - 1}`;
    progressFill.style.width = `${(step / (slides.length - 1)) * 100}%`;
    if (step === 2) updateCountdown();
  }

  function moveTo(nextStep) {
    step = (nextStep + slides.length) % slides.length;
    render();
  }

  nextButton.addEventListener('click', () => {
    if (step === slides.length - 1) moveTo(0);
    else moveTo(step + 1);
  });
  backButton.addEventListener('click', () => moveTo(step - 1));
  document.querySelector('[data-action="next"]').addEventListener('click', () => moveTo(1));

  function updateCountdown() {
    const now = new Date();
    const eventDate = new Date(2027, 2, 14, 0, 0, 0);
    const remaining = eventDate.getTime() - now.getTime();
    if (remaining <= 0) {
      document.getElementById('countdown').innerHTML = '<p class="lede" style="margin:0">The day we have been waiting for is here ✦</p>';
      return;
    }
    const totalMinutes = Math.floor(remaining / 60000);
    document.getElementById('days').textContent = Math.floor(totalMinutes / 1440).toString();
    document.getElementById('hours').textContent = Math.floor((totalMinutes % 1440) / 60).toString().padStart(2, '0');
    document.getElementById('minutes').textContent = (totalMinutes % 60).toString().padStart(2, '0');
  }
  window.setInterval(() => { if (step === 2) updateCountdown(); }, 60_000);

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
      `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')}`,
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
    URL.revokeObjectURL(url);
    showToast('Your calendar file is ready ✦');
  });

  document.getElementById('share-button').addEventListener('click', async () => {
    const shareData = {
      title: 'Akash weds Anjali · Engagement Invitation',
      text: 'Join us to celebrate Akash and Anjali on 14 March 2027 at Regal Palace, Barabanki.',
      url: window.location.href
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch (error) {
        if (error.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast('Invitation link copied. Send it to someone you love ✦');
    } catch {
      showToast('Use your browser address bar to copy the invitation link.');
    }
  });

  let touchStartX = 0;
  const story = document.getElementById('story');
  story.addEventListener('touchstart', event => { touchStartX = event.changedTouches[0].clientX; }, { passive: true });
  story.addEventListener('touchend', event => {
    const delta = event.changedTouches[0].clientX - touchStartX;
    if (Math.abs(delta) > 60) moveTo(step + (delta < 0 ? 1 : -1));
  }, { passive: true });

  render();
})();

(() => {
  'use strict';

  const views = document.querySelectorAll('[data-view]');
  for (const button of views) {
    button.addEventListener('click', () => {
      for (const other of views) {
        const active = other === button;
        other.setAttribute('aria-pressed', String(active));
        document.getElementById(other.getAttribute('aria-controls')).hidden = !active;
      }
    });
  }

  const swap = document.getElementById('demo-submit');
  const status = document.getElementById('demo-status');
  const normal = status.textContent;
  const frames = document.getElementById('demo-frames');
  let reversed = false;
  swap.addEventListener('click', () => {
    const [first, last] = frames.querySelectorAll('img');
    const firstParent = first.parentNode;
    const lastParent = last.parentNode;
    firstParent.prepend(last);
    lastParent.prepend(first);
    reversed = !reversed;
    swap.textContent = reversed ? '恢复首尾帧' : '交换首尾帧';
    status.textContent = reversed ? '从远到近。先看到整片海床，再把视线收回楼和寄居蟹。' : normal;
  });

  const players = document.querySelectorAll('video, audio');
  for (const player of players) {
    player.addEventListener('play', () => {
      for (const other of players) {
        if (
          other !== player &&
          (player.classList.contains('feature-film') || other.classList.contains('feature-film'))
        )
          other.pause();
      }
    });
  }
})();

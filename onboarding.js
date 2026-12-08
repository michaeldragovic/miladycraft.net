(() => {
  const guide = document.getElementById('installation');
  const summary = guide.querySelector('summary');
  const download = document.getElementById('launcher-download');
  const installLink = document.getElementById('install-link');

  function openGuide() {
    guide.open = true;
    summary.focus({ preventScroll: true });
  }

  installLink.addEventListener('click', openGuide);
  window.addEventListener('hashchange', () => {
    if (location.hash === '#installation') openGuide();
  });

  if (location.hash === '#installation') guide.open = true;

  async function detectBuild() {
    const hints = navigator.userAgentData;
    const platform = hints?.platform || navigator.platform;
    const agent = navigator.userAgent;

    if (hints?.mobile || /Android|CrOS|iPhone|iPad|iPod/i.test(agent)) return;
    if (/^mac/i.test(platform) && navigator.maxTouchPoints < 2) return 'mac';

    const isWindows = /^win/i.test(platform);
    const isLinux = /^linux/i.test(platform);
    if (!isWindows && !isLinux) return;

    if (!hints?.getHighEntropyValues) {
      if (isWindows && /\b(?:WOW64|x64|x86_64)\b/i.test(agent) && !/ARM64|aarch64/i.test(agent)) {
        return 'windows-x64';
      }
      return;
    }

    const { architecture, bitness } = await hints.getHighEntropyValues(['architecture', 'bitness']);
    if (bitness !== '64') return;
    if (architecture === 'x86') return isWindows ? 'windows-x64' : 'linux-x64';
    if (isLinux && architecture === 'arm') return 'linux-arm64';
  }

  detectBuild().then(build => {
    const match = guide.querySelector(`a[data-build="${build}"]`);
    if (!match) return;

    const tip = document.getElementById('download-tip');
    download.href = match.href;
    download.textContent = match.dataset.label;
    download.setAttribute('aria-describedby', tip.id);
    tip.textContent = document.getElementById(match.dataset.tip).textContent;
    download.hidden = false;
    tip.hidden = false;
    document.getElementById('launcher-platforms').hidden = true;
    installLink.textContent = 'All downloads and install steps';
  }).catch(() => {
    // The download options are already visible when browser hints are restricted.
  });
})();

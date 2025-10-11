const emailsEl = document.getElementById('emails');
const proxiesEl = document.getElementById('proxies');
const outputEl = document.getElementById('output');
const passwordEl = document.getElementById('password');
const btnGenerate = document.getElementById('btn-generate');
const btnCopy = document.getElementById('btn-copy');
const statsEl = document.getElementById('stats');

function parseLines(text) {
  return text
    .split(/\r?\n/) // split by newline
    .map(s => s.trim())
    .filter(Boolean);
}

function parseProxy(line) {
  // Expected: ip:port:user:pass
  const [ip, portStr, username, password] = line.split(':');
  const port = Number(portStr);
  if (!ip || !port || !username || !password) return null;
  return { ip, port, username, password };
}

function buildItem(email, proxy, fixedPassword) {
  if (proxy) {
    return {
      email,
      password: fixedPassword,
      proxy: {
        proxyAxios: true,
        url: proxy.ip,
        port: proxy.port,
        username: proxy.username,
        password: proxy.password
      }
    };
  } else {
    return {
      email,
      password: fixedPassword,
      proxy: {
        proxyAxios: false,
        url: "",
        port: 0,
        username: "",
        password: ""
      }
    };
  }
}

function formatJson(items) {
  // Pretty print like sample (no surrounding [ ] so it can be pasted into arrays)
  return items
    .map(obj => JSON.stringify(obj, null, 4))
    .join(',\n');
}

function generate() {
  const emails = parseLines(emailsEl.value);
  const proxyLines = parseLines(proxiesEl.value);
  const fixedPassword = passwordEl.value.trim() || 't24279321';

  const proxies = proxyLines.map(parseProxy).filter(Boolean);
  
  // Validation: if there are proxies, count must match emails
  if (proxies.length > 0 && emails.length !== proxies.length) {
    outputEl.value = '';
    btnCopy.disabled = true;
    statsEl.textContent = `Lỗi: số lượng Email (${emails.length}) không khớp số lượng Proxy (${proxies.length}).`;
    statsEl.classList.add('error');
    return;
  }

  // Validation: invalid proxy lines (only if there are proxy lines)
  if (proxyLines.length > 0 && proxies.length !== proxyLines.length) {
    outputEl.value = '';
    btnCopy.disabled = true;
    statsEl.textContent = `Lỗi: có ${proxyLines.length - proxies.length} dòng proxy không đúng định dạng ip:port:user:pass.`;
    statsEl.classList.add('error');
    return;
  }

  statsEl.classList.remove('error');
  const count = emails.length;
  const items = [];
  for (let i = 0; i < count; i++) {
    // If no proxies provided, use null for all items
    const proxy = proxies.length > 0 ? proxies[i] : null;
    items.push(buildItem(emails[i], proxy, fixedPassword));
  }

  const result = formatJson(items);
  outputEl.value = result;
  btnCopy.disabled = result.length === 0;
  statsEl.textContent = `Ghép được ${count} mục · Emails: ${emails.length} · Proxies: ${proxies.length}`;
}

btnGenerate.addEventListener('click', generate);

btnCopy.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(outputEl.value);
    const prev = btnCopy.textContent;
    btnCopy.textContent = 'Đã sao chép!';
    setTimeout(() => (btnCopy.textContent = prev), 1200);
  } catch (e) {
    // Fallback
    outputEl.select();
    document.execCommand('copy');
  }
});

// Live stats
['input', 'change'].forEach(evt => {
  emailsEl.addEventListener(evt, () => statsEl.textContent = '');
  proxiesEl.addEventListener(evt, () => statsEl.textContent = '');
});



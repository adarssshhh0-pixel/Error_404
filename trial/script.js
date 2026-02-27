const examples = {
  bank: "Dear Customer, your SBI account has been blocked. Click here to verify: http://sbi-secure-login.xyz/verify",
  safe: "Hi! Your OTP for login is 847291. Valid for 10 minutes. Do not share with anyone. – HDFC Bank",
  jio: "Congratulations! You've won a FREE Jio recharge of ₹999. Click to claim now: http://jio-free-offer.tk/claim?id=8872"
};

const scanData = {
  bank: {
    score: 100, level: "CRITICAL", color: "#ff4d4d",
    badges: [{label:"CRITICAL",cls:"critical"},{label:"⚠️ Phishing Detected",cls:"critical"}],
    findings: [
      "Suspicious URL with unsafe domain detected",
      "URL contains suspicious login/verify keywords",
      "Threatens account restriction or closure",
      "Impersonates major Indian bank (SBI)",
      "Uses urgency to force immediate action"
    ]
  },
  safe: {
    score: 8, level: "SAFE", color: "#00ffb3",
    badges: [{label:"✓ SAFE",cls:"safe"},{label:"Legitimate Message",cls:"safe"}],
    findings: [
      "OTP format matches legitimate bank pattern",
      "No suspicious URLs detected",
      "Sender identity appears consistent",
      "No urgency manipulation detected"
    ]
  },
  jio: {
    score: 94, level: "HIGH RISK", color: "#ff9500",
    badges: [{label:"HIGH RISK",cls:"high"},{label:"⚠️ Scam Detected",cls:"high"}],
    findings: [
      "Suspicious free prize claim — classic social engineering",
      "Fake domain (.tk) mimicking official Jio domain",
      "Unrealistic reward offer to lure clicks",
      "Contains tracking parameters for victim profiling"
    ]
  }
};

let currentType = 'sms';
let currentExample = null;

function loadExample(key) {
  document.getElementById('scanInput').value = examples[key];
  currentExample = key;
  document.getElementById('scanResult').classList.remove('show');
}

function setType(el, type) {
  document.querySelectorAll('.type-tab').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
  currentType = type;
}

async function runScan() {
  const input = document.getElementById('scanInput').value.trim();
  if (!input) return;

  const btn = document.getElementById('scanBtn');
  btn.disabled = true;
  btn.textContent = '⏳ Analyzing...';

  await new Promise(r => setTimeout(r, 1400));

  let data;
  if (currentExample && scanData[currentExample]) {
    data = scanData[currentExample];
  } else {
    // heuristic scoring
    const lower = input.toLowerCase();
    let score = 10;
    if (/click|verify|block|urgent|congratulation|won|prize|free|claim/i.test(input)) score += 35;
    if (/http:\/\/|\.xyz|\.tk|\.ml|\.ga|bit\.ly|tinyurl/i.test(input)) score += 40;
    if (/sbi|hdfc|paytm|jio|airtel|uco|axis|icicici/i.test(lower) && score > 20) score += 15;
    if (/otp|password|pin|cvv|account number/i.test(lower)) score += 10;
    score = Math.min(score, 100);
    const level = score >= 75 ? "CRITICAL" : score >= 45 ? "HIGH RISK" : score >= 20 ? "MODERATE" : "SAFE";
    const color = score >= 75 ? "#ff4d4d" : score >= 45 ? "#ff9500" : score >= 20 ? "#ffd700" : "#00ffb3";
    const cls = score >= 75 ? "critical" : score >= 45 ? "high" : "safe";
    data = {
      score, level, color,
      badges: [{label: level, cls}],
      findings: score >= 45 ? [
        "Suspicious patterns detected in message",
        "Possible urgency/pressure tactics",
        "Verify sender before taking action"
      ] : [
        "No critical threats detected",
        "Message appears legitimate",
        "Always stay cautious with unknown senders"
      ]
    };
  }

  renderResult(data);
  btn.disabled = false;
  btn.innerHTML = '🛡️ Scan Now';
  currentExample = null;
}

function renderResult(data) {
  const result = document.getElementById('scanResult');
  document.getElementById('gaugeLevel').textContent = data.level;
  document.getElementById('gaugeLevel').style.color = data.color;
  document.getElementById('gaugeScore').style.color = data.color;

  // animate score
  let current = 0;
  const target = data.score;
  const step = target / 40;
  const ticker = setInterval(() => {
    current = Math.min(current + step, target);
    document.getElementById('gaugeScore').textContent = Math.round(current);
    const arc = document.getElementById('gaugeArc');
    const pct = current / 100;
    arc.setAttribute('stroke', data.color);
    arc.style.strokeDashoffset = 220 - (220 * pct);
    if (current >= target) clearInterval(ticker);
  }, 20);

  // badges
  const badgeHtml = data.badges.map(b => `<span class="rbadge ${b.cls}">${b.label}</span>`).join('');
  document.getElementById('resultBadges').innerHTML = badgeHtml;

  // findings
  const findHtml = data.findings.map(f => `<li>${f}</li>`).join('');
  document.getElementById('findingsList').innerHTML = findHtml;

  result.classList.add('show');

  if (data.score >= 60) showToast();
}

function showToast() {
  const t = document.getElementById('toast');
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3500);
}

// nav active on scroll
const sections = document.querySelectorAll('section[id]');
window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(s => {
    if (window.scrollY >= s.offsetTop - 100) current = s.getAttribute('id');
  });
  document.querySelectorAll('.nav-links a').forEach(a => {
    a.classList.toggle('active', a.getAttribute('href') === '#' + current);
  });
});
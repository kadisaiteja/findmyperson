/* ══════════════════════════════════════════════════════════════
   FindMyPerson – OSINT Google Dorks Engine
   ══════════════════════════════════════════════════════════════ */

// ── Helpers ──────────────────────────────────────────────────────
const q  = id => document.getElementById(id);
const qs = s  => document.querySelector(s);
const qa = s  => [...document.querySelectorAll(s)];

function googleUrl(dork) {
  return `https://www.google.com/search?q=${encodeURIComponent(dork)}`;
}

function showToast(msg) {
  const t = q('toast');
  t.textContent = msg;
  t.classList.remove('hidden');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.add('hidden'), 2800);
}

function escHtml(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
function escAttr(s) {
  return String(s).replace(/"/g, '&quot;');
}

// ══════════════════════════════════════════════════════════════════
//  MODE SWITCHER
// ══════════════════════════════════════════════════════════════════
let currentMode = 'person'; // 'person' | 'domain' | 'sherlock'

qa('.mode-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    qa('.mode-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    currentMode = tab.dataset.mode;

    q('personPanel').classList.toggle('hidden',   currentMode !== 'person');
    q('domainPanel').classList.toggle('hidden',   currentMode !== 'domain');
    q('sherlockPanel').classList.toggle('hidden', currentMode !== 'sherlock');

    // Hide results when switching modes
    q('resultsSection').classList.add('hidden');
    q('resultsContainer').innerHTML = '';
    q('extToolsPanel').classList.add('hidden');
    q('shStatsBar').classList.add('hidden');
    shStatusMap = {};
  });
});


// ══════════════════════════════════════════════════════════════════
//  PERSON OSINT — DORK BUILDER
// ══════════════════════════════════════════════════════════════════
function buildDorks(cat, info) {
  const { name, username, email, phone, location, company } = info;
  const n  = name      ? `"${name}"`      : '';
  const u  = username  ? `"${username}"`  : '';
  const e  = email     ? `"${email}"`     : '';
  const p  = phone     ? `"${phone}"`     : '';
  const l  = location  ? `"${location}"`  : '';
  const c  = company   ? `"${company}"`   : '';

  const nameAndLoc = [n, l].filter(Boolean).join(' ');
  const nameAndCo  = [n, c].filter(Boolean).join(' ');

  const CATS = {

    /* ── SOCIAL MEDIA ────────────────────────────────────────── */
    social: [
      { platform: 'Facebook',             dork: `site:facebook.com ${n}` },
      { platform: 'Facebook (about)',      dork: `site:facebook.com/profile ${n}` },
      { platform: 'Instagram',            dork: `site:instagram.com ${n || u}` },
      { platform: 'Instagram (username)', dork: u ? `site:instagram.com ${u}` : null },
      { platform: 'Twitter / X',          dork: `site:x.com ${n || u}` },
      { platform: 'Twitter (old)',         dork: `site:twitter.com ${n || u}` },
      { platform: 'TikTok',               dork: `site:tiktok.com ${n || u}` },
      { platform: 'Snapchat',             dork: `site:snapchat.com/add ${u || n}` },
      { platform: 'Pinterest',            dork: `site:pinterest.com ${n || u}` },
      { platform: 'Tumblr',               dork: `site:tumblr.com ${n}` },
      { platform: 'Reddit',               dork: `site:reddit.com ${n || u}` },
      { platform: 'Reddit (user)',         dork: u ? `site:reddit.com/u/${username}` : `site:reddit.com "u/${name}"` },
      { platform: 'Quora',                dork: `site:quora.com ${n}` },
      { platform: 'YouTube',              dork: `site:youtube.com ${n || u}` },
      { platform: 'Vk.com',              dork: `site:vk.com ${n}` },
      { platform: 'Mastodon',             dork: `site:mastodon.social ${u || n}` },
      { platform: 'Discord',              dork: `"${username || name}" site:discord.com OR site:discordapp.com` },
      { platform: 'Telegram',             dork: `site:t.me ${u || n}` },
      { platform: 'Twitch',               dork: `site:twitch.tv ${u || n}` },
      { platform: 'Steam',                dork: `site:steamcommunity.com ${n || u}` },
      { platform: 'Flickr',               dork: `site:flickr.com ${n}` },
      { platform: 'Weibo',                dork: `site:weibo.com ${n}` },
      { platform: 'Mix',                  dork: `site:mix.com ${n}` },
    ].filter(r => r && r.dork && !r.dork.includes('""')),

    /* ── PROFESSIONAL ────────────────────────────────────────── */
    professional: [
      { platform: 'LinkedIn',           dork: `site:linkedin.com/in ${n}` },
      { platform: 'LinkedIn (posts)',   dork: `site:linkedin.com/posts ${n}` },
      { platform: 'LinkedIn + Company', dork: nameAndCo ? `site:linkedin.com ${nameAndCo}` : null },
      { platform: 'GitHub',             dork: `site:github.com ${n || u}` },
      { platform: 'GitHub (username)',  dork: u ? `site:github.com/${username}` : null },
      { platform: 'GitLab',             dork: `site:gitlab.com ${n || u}` },
      { platform: 'Stack Overflow',     dork: `site:stackoverflow.com ${n}` },
      { platform: 'Stack Exchange',     dork: `site:stackexchange.com ${n}` },
      { platform: 'AngelList',          dork: `site:angel.co ${n}` },
      { platform: 'Crunchbase',         dork: `site:crunchbase.com/person ${n}` },
      { platform: 'Behance',            dork: `site:behance.net ${n}` },
      { platform: 'Dribbble',           dork: `site:dribbble.com ${n}` },
      { platform: 'Upwork',             dork: `site:upwork.com ${n}` },
      { platform: 'Freelancer',         dork: `site:freelancer.com ${n}` },
      { platform: 'Medium',             dork: `site:medium.com ${n || u}` },
      { platform: 'Substack',           dork: `site:substack.com ${n}` },
      { platform: 'About.me',           dork: `site:about.me ${n}` },
      { platform: 'Xing',               dork: `site:xing.com ${n}` },
      { platform: 'ResearchGate',       dork: `site:researchgate.net ${n}` },
      { platform: 'Academia.edu',       dork: `site:academia.edu ${n}` },
      { platform: 'ORCID',              dork: `site:orcid.org ${n}` },
      { platform: 'Keybase',            dork: `site:keybase.io ${u || n}` },
      { platform: 'Patreon',            dork: `site:patreon.com ${u || n}` },
      { platform: 'ProductHunt',        dork: `site:producthunt.com ${n}` },
    ].filter(r => r && r.dork && !r.dork.includes('""')),

    /* ── CONTACT INFO ────────────────────────────────────────── */
    contact: [
      { platform: 'Any Email',      dork: e || `${n} email OR "contact"` },
      { platform: 'Gmail clue',     dork: `${n} "@gmail.com"` },
      { platform: 'Yahoo clue',     dork: `${n} "@yahoo.com"` },
      { platform: 'Outlook clue',   dork: `${n} "@outlook.com" OR "@hotmail.com"` },
      { platform: 'Email (intext)', dork: `${n} intext:email intext:"@"` },
      { platform: 'Phone direct',   dork: p || `${n} "phone" OR "mobile" OR "tel:"` },
      { platform: 'Phone (intext)', dork: `${n} intext:"phone" OR intext:"mobile"` },
      { platform: 'WhatsApp link',  dork: `${n} site:wa.me OR site:api.whatsapp.com` },
      { platform: 'Contact page',   dork: `${n} inurl:contact` },
      { platform: 'Linktree',       dork: `site:linktr.ee ${u || n}` },
    ].filter(r => r && r.dork && !r.dork.includes('""')),

    /* ── PUBLIC RECORDS ──────────────────────────────────────── */
    records: [
      { platform: 'Whitepages',       dork: `site:whitepages.com ${nameAndLoc || n}` },
      { platform: 'Spokeo',           dork: `site:spokeo.com ${n}` },
      { platform: 'Intelius',         dork: `site:intelius.com ${n}` },
      { platform: 'PeopleFinder',     dork: `site:peoplefinder.com ${n}` },
      { platform: 'Pipl',             dork: `site:pipl.com ${n}` },
      { platform: 'ZabaSearch',       dork: `site:zabasearch.com ${n}` },
      { platform: 'FastPeopleSearch', dork: `site:fastpeoplesearch.com ${n}` },
      { platform: 'TruePeopleSearch', dork: `site:truepeoplesearch.com ${n}` },
      { platform: 'USAPhonebook',     dork: `site:usaphonebook.com ${n}` },
      { platform: 'FamilyTreeNow',    dork: `site:familytreenow.com ${n}` },
      { platform: 'Ancestry',         dork: `site:ancestry.com ${n}` },
      { platform: 'Voter Records',    dork: `${nameAndLoc || n} "voter registration" OR "registered voter"` },
      { platform: 'Court Records',    dork: `${n} "court records" OR "case filed" OR "defendant"` },
      { platform: 'Property',         dork: `${nameAndLoc || n} "property owner" OR "real estate"` },
      { platform: 'Business Reg.',    dork: `${nameAndCo || n} "registered agent" OR "LLC" OR "Inc."` },
      { platform: 'Date of Birth',    dork: `${n} intext:"date of birth" OR intext:"born on" OR intext:"DOB"` },
      { platform: 'Address',          dork: `${n} intext:"address" intext:"street" OR intext:"avenue"` },
    ].filter(r => r && r.dork && !r.dork.includes('""')),

    /* ── IMAGES & MEDIA ──────────────────────────────────────── */
    media: [
      { platform: 'Google Images',  dork: `${n} filetype:jpg OR filetype:jpeg OR filetype:png` },
      { platform: 'Flickr Photos',  dork: `site:flickr.com/photos ${n}` },
      { platform: 'Imgur',          dork: `site:imgur.com ${n}` },
      { platform: '500px',          dork: `site:500px.com ${n}` },
      { platform: 'Getty Images',   dork: `site:gettyimages.com ${n}` },
      { platform: 'Shutterstock',   dork: `site:shutterstock.com ${n}` },
      { platform: 'YouTube Videos', dork: `site:youtube.com/watch ${n}` },
      { platform: 'Vimeo',          dork: `site:vimeo.com ${n}` },
      { platform: 'Dailymotion',    dork: `site:dailymotion.com ${n}` },
      { platform: 'Podcasts',       dork: `${n} site:podcasts.apple.com OR site:open.spotify.com` },
      { platform: 'SoundCloud',     dork: `site:soundcloud.com ${u || n}` },
    ].filter(r => r && r.dork && !r.dork.includes('""')),

    /* ── NEWS & FORUMS ───────────────────────────────────────── */
    news: [
      { platform: 'Google News',   dork: `${n} site:news.google.com` },
      { platform: 'Reuters',       dork: `site:reuters.com ${n}` },
      { platform: 'BBC',           dork: `site:bbc.com OR site:bbc.co.uk ${n}` },
      { platform: 'CNN',           dork: `site:cnn.com ${n}` },
      { platform: 'Any News',      dork: `${n} inurl:news OR intitle:news` },
      { platform: 'Reddit Thread', dork: `site:reddit.com ${n} inurl:comments` },
      { platform: 'HackerNews',    dork: `site:news.ycombinator.com ${n}` },
      { platform: 'Forums',        dork: `${n} inurl:forum OR inurl:thread OR inurl:viewtopic` },
      { platform: 'Blog Mentions', dork: `${n} inurl:blog OR inurl:post` },
      { platform: 'Wikipedia',     dork: `site:wikipedia.org ${n}` },
      { platform: 'Interviews',    dork: `${n} intitle:interview` },
      { platform: 'Mentions',      dork: `"${name}" -site:facebook.com -site:linkedin.com -site:twitter.com` },
    ].filter(r => r && r.dork && !r.dork.includes('""')),

    /* ── DOCUMENTS ───────────────────────────────────────────── */
    documents: [
      { platform: 'PDF files',          dork: `${n} filetype:pdf` },
      { platform: 'Word documents',     dork: `${n} filetype:doc OR filetype:docx` },
      { platform: 'Spreadsheets',       dork: `${n} filetype:xls OR filetype:xlsx OR filetype:csv` },
      { platform: 'Presentations',      dork: `${n} filetype:ppt OR filetype:pptx` },
      { platform: 'CV / Resume',        dork: `${n} filetype:pdf intitle:resume OR intitle:cv OR intitle:"curriculum vitae"` },
      { platform: 'SlideShare',         dork: `site:slideshare.net ${n}` },
      { platform: 'Scribd',             dork: `site:scribd.com ${n}` },
      { platform: 'Issuu',              dork: `site:issuu.com ${n}` },
      { platform: 'Google Docs (public)', dork: `site:docs.google.com ${n}` },
      { platform: 'Pastebin',           dork: `site:pastebin.com ${n || u}` },
      { platform: 'Cache',              dork: `cache:${name ? name.replace(/\s+/g, '+') : ''}` },
    ].filter(r => r && r.dork && !r.dork.includes('""')),
  };

  return cat === 'all'
    ? Object.entries(CATS).flatMap(([, rows]) => rows)
    : (CATS[cat] || []);
}


// ══════════════════════════════════════════════════════════════════
//  THEHARVESTER — DOMAIN DORK BUILDER
// ══════════════════════════════════════════════════════════════════
function buildHarvesterDorks(hcat, hinfo) {
  const { domain, company, keyword } = hinfo;
  if (!domain) return [];

  const d   = domain;                              // raw domain
  const dq  = `"${d}"`;                            // quoted domain
  const co  = company  ? `"${company}"` : dq;      // company or domain
  const kw  = keyword  ? `"${keyword}"` : '';      // extra keyword

  const HCATS = {

    /* ── GROUP 1 : EMAIL HARVESTING ─────────────────────────── */
    emails: [
      { platform: 'Email pattern',          dork: `"@${d}"` },
      { platform: 'Emails off-domain',      dork: `"@${d}" -site:${d}` },
      { platform: 'Gmail accounts',         dork: `"@${d}" "@gmail.com"` },
      { platform: 'Any email + keyword',    dork: `"@${d}" ${kw || 'contact'}` },
      { platform: 'PDF email leaks',        dork: `site:${d} filetype:pdf "@${d}"` },
      { platform: 'XLS/CSV email leaks',    dork: `"@${d}" filetype:xls OR filetype:xlsx OR filetype:csv` },
      { platform: 'TXT email leaks',        dork: `"@${d}" filetype:txt` },
      { platform: 'Email intext (site)',    dork: `site:${d} intext:"@${d}"` },
      { platform: 'Pastebin leaks',         dork: `site:pastebin.com "@${d}"` },
      { platform: 'GitHub leaks',           dork: `site:github.com "@${d}"` },
      { platform: 'Hunter.io search',       dork: `site:hunter.io ${d}` },
      { platform: 'Skymem email search',    dork: `site:skymem.info ${d}` },
      { platform: 'Rocketreach search',     dork: `site:rocketreach.co ${co}` },
      { platform: 'Snov.io search',         dork: `site:snov.io ${d}` },
      { platform: 'Email contacts page',    dork: `site:${d} inurl:contact OR inurl:team OR inurl:staff` },
    ],

    /* ── GROUP 2 : SUBDOMAIN ENUMERATION ────────────────────── */
    subdomains: [
      { platform: 'Wildcard subdomains',    dork: `site:*.${d} -www` },
      { platform: 'All subdomains',         dork: `site:${d} -www.${d}` },
      { platform: 'Dev / staging subs',     dork: `site:*.${d} inurl:dev OR inurl:staging OR inurl:test OR inurl:beta` },
      { platform: 'API subdomains',         dork: `site:*.${d} inurl:api` },
      { platform: 'Admin subdomains',       dork: `site:*.${d} inurl:admin OR inurl:cpanel OR inurl:dashboard` },
      { platform: 'Mail subdomains',        dork: `site:*.${d} inurl:mail OR inurl:webmail OR inurl:smtp` },
      { platform: 'VPN / remote access',   dork: `site:*.${d} inurl:vpn OR inurl:remote OR inurl:citrix` },
      { platform: 'FTP subdomain',          dork: `site:ftp.${d}` },
      { platform: 'Cert transparency',      dork: `site:crt.sh ${d}` },
      { platform: 'dnsdumpster ref',        dork: `site:dnsdumpster.com ${d}` },
      { platform: 'ViewDNS.info',           dork: `site:viewdns.info ${d}` },
      { platform: 'Netcraft report',        dork: `site:toolbar.netcraft.com ${d}` },
      { platform: 'IP reverse lookup',      dork: `site:${d} intext:"ip address" OR intext:"server ip"` },
      { platform: 'Multi-level wildcard',   dork: `site:*.*.${d}` },
    ],

    /* ── GROUP 3 : EMPLOYEE / LINKEDIN ──────────────────────── */
    employees: [
      { platform: 'LinkedIn employees',     dork: `site:linkedin.com/in ${co}` },
      { platform: 'LinkedIn + email',       dork: `site:linkedin.com/in ${co} "@${d}"` },
      { platform: 'LinkedIn company page',  dork: `site:linkedin.com/company ${co}` },
      { platform: 'LinkedIn posts',         dork: `site:linkedin.com/posts ${co}` },
      { platform: 'Twitter employees',      dork: `site:x.com ${co} "works at" OR "employee"` },
      { platform: 'Employee names (Google)',dork: `${co} "works at" OR "employee" OR "team member" intext:"@${d}"` },
      { platform: 'Staff page',             dork: `site:${d} inurl:team OR inurl:staff OR inurl:people OR inurl:about` },
      { platform: 'CEO / founder',          dork: `${co} "CEO" OR "founder" OR "director" OR "CTO"` },
      { platform: 'Employee bio pages',     dork: `site:${d} intitle:"about" intext:"@${d}"` },
      { platform: 'Crunchbase people',      dork: `site:crunchbase.com/organization ${co}` },
      { platform: 'ZoomInfo',               dork: `site:zoominfo.com/c ${co}` },
      { platform: 'Signal Hire',            dork: `site:signalhire.com ${co}` },
      { platform: 'GitHub org members',     dork: `site:github.com ${d} "organization"` },
      { platform: 'Xing employees',         dork: `site:xing.com/companies ${co}` },
    ],

    /* ── GROUP 4 : SENSITIVE FILES ───────────────────────────── */
    sensitive: [
      { platform: 'Config files',           dork: `site:${d} filetype:conf OR filetype:cfg OR filetype:ini` },
      { platform: 'Log files',              dork: `site:${d} filetype:log` },
      { platform: 'SQL dumps',              dork: `site:${d} filetype:sql` },
      { platform: 'Env files',              dork: `site:${d} filetype:env OR inurl:.env` },
      { platform: 'Backup files',           dork: `site:${d} filetype:bak OR filetype:backup OR filetype:old` },
      { platform: 'XML / JSON data',        dork: `site:${d} filetype:xml OR filetype:json` },
      { platform: 'PHP source leaks',       dork: `site:${d} filetype:php intext:"mysql_connect"` },
      { platform: 'Password files',         dork: `site:${d} inurl:passwd OR inurl:password OR inurl:credentials` },
      { platform: 'Private keys',           dork: `site:${d} "BEGIN RSA PRIVATE KEY" OR "BEGIN OPENSSH PRIVATE KEY"` },
      { platform: 'API keys exposed',       dork: `site:${d} "api_key" OR "api-key" OR "apikey" OR "secret_key"` },
      { platform: 'AWS keys',               dork: `site:${d} "AKIA" "aws_access_key"` },
      { platform: 'Spreadsheets',           dork: `site:${d} filetype:xls OR filetype:xlsx OR filetype:csv` },
      { platform: 'Word docs',              dork: `site:${d} filetype:doc OR filetype:docx` },
      { platform: 'PDF docs',               dork: `site:${d} filetype:pdf` },
      { platform: 'GitHub secrets',         dork: `site:github.com ${d} "api_key" OR "password" OR "secret"` },
      { platform: 'Pastebin data',          dork: `site:pastebin.com ${dq}` },
    ],

    /* ── GROUP 5 : ADMIN & LOGIN PAGES ──────────────────────── */
    admin: [
      { platform: 'Admin panels',           dork: `site:${d} inurl:admin OR inurl:administrator OR inurl:adm` },
      { platform: 'Login pages',            dork: `site:${d} inurl:login OR inurl:signin OR inurl:sign-in` },
      { platform: 'Dashboard portals',      dork: `site:${d} inurl:dashboard OR inurl:portal OR inurl:console` },
      { platform: 'cPanel / WHM',           dork: `site:${d} inurl:cpanel OR inurl:whm OR inurl:webmin` },
      { platform: 'phpMyAdmin',             dork: `site:${d} inurl:phpmyadmin OR intitle:"phpMyAdmin"` },
      { platform: 'WordPress admin',        dork: `site:${d} inurl:wp-admin OR inurl:wp-login.php` },
      { platform: 'WordPress config',       dork: `site:${d} inurl:wp-config.php` },
      { platform: 'Joomla admin',           dork: `site:${d} inurl:/administrator` },
      { platform: 'Drupal admin',           dork: `site:${d} inurl:/user/login` },
      { platform: 'Git exposed',            dork: `site:${d} inurl:"/.git" OR intitle:"Index of /.git"` },
      { platform: 'Directory listing',      dork: `site:${d} intitle:"Index of /" intext:"Parent Directory"` },
      { platform: 'Error pages (debug)',    dork: `site:${d} intext:"Fatal error" OR intext:"SQL syntax" OR intext:"Warning:"` },
      { platform: 'Upload folders',         dork: `site:${d} inurl:upload OR inurl:uploads OR intitle:"Index of /upload"` },
      { platform: 'Swagger / API docs',     dork: `site:${d} inurl:swagger OR inurl:api-docs OR intitle:"Swagger UI"` },
      { platform: 'Jenkins',                dork: `site:${d} inurl:jenkins OR intitle:"Dashboard [Jenkins]"` },
    ],

    /* ── GROUP 6 : TECHNOLOGY RECON ─────────────────────────── */
    recon: [
      { platform: 'Shodan query',           dork: `site:shodan.io hostname:${d}` },
      { platform: 'Shodan (direct link)',    dork: `${d} site:shodan.io` },
      { platform: 'BuiltWith tech',         dork: `site:builtwith.com ${d}` },
      { platform: 'WHOIS info',             dork: `site:whois.domaintools.com ${d}` },
      { platform: 'VirusTotal report',      dork: `site:virustotal.com/gui/domain ${d}` },
      { platform: 'SSL cert info',          dork: `site:crt.sh "*.${d}"` },
      { platform: 'SecurityTrails',         dork: `site:securitytrails.com ${d}` },
      { platform: 'Censys exposure',        dork: `site:search.censys.io ${d}` },
      { platform: 'Gray Noise',             dork: `site:viz.greynoise.io ${d}` },
      { platform: 'IPinfo',                 dork: `site:ipinfo.io ${d}` },
      { platform: 'MXToolBox',              dork: `site:mxtoolbox.com/SuperTool.aspx ${d}` },
      { platform: 'Wayback Machine',        dork: `site:web.archive.org ${d}` },
      { platform: 'Google cache',           dork: `cache:${d}` },
      { platform: 'Related domains',        dork: `related:${d}` },
      { platform: 'Inbound links',          dork: `link:${d}` },
      { platform: 'Job postings tech stack',dork: `${co} "we use" OR "tech stack" OR "powered by" inurl:jobs OR inurl:careers` },
    ],

    /* ── GROUP 7 : BRAND / SOCIAL MENTIONS ──────────────────── */
    social: [
      { platform: 'Twitter / X',            dork: `site:x.com ${co}` },
      { platform: 'Facebook page',          dork: `site:facebook.com ${co}` },
      { platform: 'Instagram brand',        dork: `site:instagram.com ${co}` },
      { platform: 'YouTube channel',        dork: `site:youtube.com ${co}` },
      { platform: 'Reddit mentions',        dork: `site:reddit.com ${dq}` },
      { platform: 'LinkedIn company',       dork: `site:linkedin.com/company ${co}` },
      { platform: 'HackerNews mentions',    dork: `site:news.ycombinator.com ${dq}` },
      { platform: 'GitHub org',             dork: `site:github.com ${d}` },
      { platform: 'Medium articles',        dork: `site:medium.com ${dq}` },
      { platform: 'Press releases',         dork: `${co} site:prnewswire.com OR site:businesswire.com OR site:globenewswire.com` },
      { platform: 'News coverage',          dork: `${dq} inurl:news OR intitle:news` },
      { platform: 'Reviews (Trustpilot)',   dork: `site:trustpilot.com ${co}` },
      { platform: 'Glassdoor reviews',      dork: `site:glassdoor.com ${co}` },
      { platform: 'Crunchbase org',         dork: `site:crunchbase.com/organization ${co}` },
    ],
  };

  return hcat === 'all'
    ? Object.entries(HCATS).flatMap(([, rows]) => rows)
    : (HCATS[hcat] || []);
}

// ── External Tools Panel ──────────────────────────────────────────
function buildExternalTools(domain, company) {
  const d  = encodeURIComponent(domain);
  const co = encodeURIComponent(company || domain);

  return [
    {
      icon: '🔍', name: 'Shodan',
      desc: 'Find exposed ports, services, banners for this domain',
      tag: 'Hosts / Ports',
      url: `https://www.shodan.io/search?query=${d}`
    },
    {
      icon: '📜', name: 'crt.sh',
      desc: 'Certificate transparency log — reveals all subdomains via SSL certs',
      tag: 'Subdomains',
      url: `https://crt.sh/?q=%.${domain}`
    },
    {
      icon: '🗺️', name: 'DNSdumpster',
      desc: 'DNS recon & research, host discovery, subdomains',
      tag: 'DNS / Subs',
      url: `https://dnsdumpster.com/`
    },
    {
      icon: '📧', name: 'Hunter.io',
      desc: 'Find and verify email addresses for a domain',
      tag: 'Emails',
      url: `https://hunter.io/search/${domain}`
    },
    {
      icon: '🛡️', name: 'HaveIBeenPwned',
      desc: 'Check if this domain appeared in any data breaches',
      tag: 'Breaches',
      url: `https://haveibeenpwned.com/DomainSearch`
    },
    {
      icon: '🦠', name: 'VirusTotal',
      desc: 'Domain reputation, IP resolution, passive DNS, subdomains',
      tag: 'Reputation',
      url: `https://www.virustotal.com/gui/domain/${domain}`
    },
    {
      icon: '🗃️', name: 'Wayback Machine',
      desc: 'Browse historical snapshots of the site',
      tag: 'Archive',
      url: `https://web.archive.org/web/*/${domain}/*`
    },
    {
      icon: '🔐', name: 'SecurityTrails',
      desc: 'Historical DNS, subdomains, WHOIS, IP neighbours',
      tag: 'DNS History',
      url: `https://securitytrails.com/domain/${domain}/dns`
    },
    {
      icon: '🌐', name: 'BuiltWith',
      desc: 'Technology stack — CMS, frameworks, analytics, CDN, etc.',
      tag: 'Tech Stack',
      url: `https://builtwith.com/${domain}`
    },
    {
      icon: '📡', name: 'Censys',
      desc: 'Internet-wide scan data — certificates, hosts, open services',
      tag: 'Hosts',
      url: `https://search.censys.io/search?resource=hosts&q=${d}`
    },
    {
      icon: '🔎', name: 'WHOIS Lookup',
      desc: 'Domain registration details — registrar, dates, contacts',
      tag: 'WHOIS',
      url: `https://whois.domaintools.com/${domain}`
    },
    {
      icon: '📊', name: 'MXToolBox',
      desc: 'MX records, blacklists, DNS health, SPF, DKIM, DMARC',
      tag: 'Email / DNS',
      url: `https://mxtoolbox.com/SuperTool.aspx?action=mx:${d}&run=toolpage`
    },
    {
      icon: '📦', name: 'Crunchbase',
      desc: 'Company funding, employees, investors, acquisitions',
      tag: 'Company Intel',
      url: `https://www.crunchbase.com/search/organizations/field/organizations/facet_ids/company?q=${co}`
    },
    {
      icon: '💼', name: 'LinkedIn Company',
      desc: 'Official company page — employees, posts, jobs',
      tag: 'Employees',
      url: `https://www.linkedin.com/search/results/companies/?keywords=${co}`
    },
  ];
}

function renderExternalTools(domain, company) {
  const tools = buildExternalTools(domain, company);
  const grid  = q('extToolsGrid');
  const label = q('extDomainLabel');

  label.textContent = domain;
  grid.innerHTML = tools.map(t => `
    <a class="ext-tool-card" href="${t.url}" target="_blank" rel="noopener noreferrer">
      <span class="ext-tool-name">${t.icon} ${escHtml(t.name)}</span>
      <span class="ext-tool-desc">${escHtml(t.desc)}</span>
      <span class="ext-tool-tag">${escHtml(t.tag)}</span>
    </a>
  `).join('');

  q('extToolsPanel').classList.remove('hidden');
}


// ══════════════════════════════════════════════════════════════════
//  SHARED RENDER
// ══════════════════════════════════════════════════════════════════
const PERSON_CAT_META = {
  social:       { label: 'Social Media',    icon: '📱' },
  professional: { label: 'Professional',    icon: '💼' },
  contact:      { label: 'Contact Info',    icon: '📞' },
  records:      { label: 'Public Records',  icon: '📄' },
  media:        { label: 'Images & Media',  icon: '🎬' },
  news:         { label: 'News & Forums',   icon: '📰' },
  documents:    { label: 'Documents',       icon: '📑' },
};

const HARVESTER_CAT_META = {
  emails:    { label: 'Email Harvesting',       icon: '✉️'  },
  subdomains:{ label: 'Subdomain Enumeration',  icon: '🌐' },
  employees: { label: 'Employee / LinkedIn',    icon: '👥' },
  sensitive: { label: 'Sensitive Files',        icon: '🔒' },
  admin:     { label: 'Admin & Login Pages',    icon: '💻' },
  recon:     { label: 'Technology Recon',       icon: '📡' },
  social:    { label: 'Brand Social Mentions',  icon: '📢' },
};

function renderDorkBlock(rows, meta, isHarvester) {
  const block = document.createElement('div');
  block.className = 'cat-block' + (isHarvester ? ' cat-block--harvester' : '');

  block.innerHTML = `
    <div class="cat-header">
      <div class="cat-header-left">
        <span class="cat-icon">${meta.icon}</span>
        <span class="cat-title">${meta.label}</span>
        <span class="cat-badge">${rows.length}</span>
      </div>
      <span class="cat-toggle">▼</span>
    </div>
    <ul class="dork-list">${rows.map(r => dorkItemHTML(r)).join('')}</ul>
  `;

  block.querySelector('.cat-header').addEventListener('click', () => {
    block.classList.toggle('collapsed');
  });

  return block;
}

function renderResults(info, activeCat) {
  const container = q('resultsContainer');
  container.innerHTML = '';
  q('extToolsPanel').classList.add('hidden');

  const catKeys = activeCat === 'all'
    ? Object.keys(PERSON_CAT_META)
    : [activeCat];

  let totalCount = 0;
  const allDorks = [];

  catKeys.forEach(cat => {
    const rows = buildDorks(cat, info);
    if (!rows.length) return;
    totalCount += rows.length;
    rows.forEach(r => allDorks.push(r.dork));
    container.appendChild(renderDorkBlock(rows, PERSON_CAT_META[cat], false));
  });

  q('queryCount').textContent = `${totalCount} dork queries generated`;
  q('activeTarget').textContent = `Target: ${info.name || 'Unknown'}${info.location ? ' · ' + info.location : ''}${info.company ? ' · ' + info.company : ''}`;
  container.dataset.allDorks = JSON.stringify(allDorks);
}

function renderHarvesterResults(hinfo, activeHcat) {
  const container = q('resultsContainer');
  container.innerHTML = '';

  const catKeys = activeHcat === 'all'
    ? Object.keys(HARVESTER_CAT_META)
    : [activeHcat];

  let totalCount = 0;
  const allDorks = [];

  catKeys.forEach(cat => {
    const rows = buildHarvesterDorks(cat, hinfo);
    if (!rows.length) return;
    totalCount += rows.length;
    rows.forEach(r => allDorks.push(r.dork));
    container.appendChild(renderDorkBlock(rows, HARVESTER_CAT_META[cat], true));
  });

  q('queryCount').textContent = `${totalCount} theHarvester dork queries generated`;
  q('activeTarget').textContent = `Domain: ${hinfo.domain}${hinfo.company ? ' · ' + hinfo.company : ''}`;
  container.dataset.allDorks = JSON.stringify(allDorks);

  // Render external tools panel
  renderExternalTools(hinfo.domain, hinfo.company);
}

function dorkItemHTML({ platform, dork }) {
  const url = googleUrl(dork);
  return `
    <li class="dork-item">
      <span class="dork-platform">${escHtml(platform)}</span>
      <span class="dork-query">${escHtml(dork)}</span>
      <div class="dork-actions">
        <button class="dork-btn copy-btn" data-dork="${escAttr(dork)}" title="Copy dork">📋 Copy</button>
        <a class="dork-btn open" href="${url}" target="_blank" rel="noopener noreferrer" title="Open in Google">🔗 Search</a>
      </div>
    </li>`;
}


// ══════════════════════════════════════════════════════════════════
//  PERSON OSINT — EVENTS
// ══════════════════════════════════════════════════════════════════
let activeCat = 'all';

// Person category filter buttons
qa('#personPanel .filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    qa('#personPanel .filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeCat = btn.dataset.cat;
    if (!q('resultsSection').classList.contains('hidden') && currentMode === 'person') {
      const info = getPersonInfo();
      if (info.name || info.username || info.email) renderResults(info, activeCat);
    }
  });
});

function getPersonInfo() {
  return {
    name:     q('fullName').value.trim(),
    username: q('username').value.trim(),
    email:    q('email').value.trim(),
    phone:    q('phone').value.trim(),
    location: q('location').value.trim(),
    company:  q('company').value.trim(),
  };
}

q('searchBtn').addEventListener('click', () => {
  const info = getPersonInfo();
  if (!info.name && !info.username && !info.email) {
    showToast('Enter at least a name or username');
    return;
  }
  renderResults(info, activeCat);
  q('resultsSection').classList.remove('hidden');
  q('resultsSection').scrollIntoView({ behavior: 'smooth', block: 'start' });
});

q('clearBtn').addEventListener('click', () => {
  qa('#personPanel .form-group input').forEach(i => i.value = '');
  q('resultsSection').classList.add('hidden');
  q('resultsContainer').innerHTML = '';
});

qa('#personPanel .form-group input').forEach(inp => {
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') q('searchBtn').click(); });
});


// ══════════════════════════════════════════════════════════════════
//  THEHARVESTER — EVENTS
// ══════════════════════════════════════════════════════════════════
let activeHcat = 'all';

// Harvester category filter buttons
qa('#harvesterFilter .filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    qa('#harvesterFilter .filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeHcat = btn.dataset.hcat;
    if (!q('resultsSection').classList.contains('hidden') && currentMode === 'domain') {
      const hinfo = getHarvesterInfo();
      if (hinfo.domain) renderHarvesterResults(hinfo, activeHcat);
    }
  });
});

function getHarvesterInfo() {
  return {
    domain:  q('hDomain').value.trim().replace(/^https?:\/\//, '').replace(/\/$/, ''),
    company: q('hCompany').value.trim(),
    keyword: q('hKeyword').value.trim(),
  };
}

q('hSearchBtn').addEventListener('click', () => {
  const hinfo = getHarvesterInfo();
  if (!hinfo.domain) {
    showToast('Enter a target domain first');
    return;
  }
  renderHarvesterResults(hinfo, activeHcat);
  q('resultsSection').classList.remove('hidden');
  q('resultsSection').scrollIntoView({ behavior: 'smooth', block: 'start' });
});

q('hClearBtn').addEventListener('click', () => {
  qa('#domainPanel .form-group input').forEach(i => i.value = '');
  q('resultsSection').classList.add('hidden');
  q('resultsContainer').innerHTML = '';
  q('extToolsPanel').classList.add('hidden');
});

qa('#domainPanel .form-group input').forEach(inp => {
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') q('hSearchBtn').click(); });
});


// ══════════════════════════════════════════════════════════════════
//  SHARED BULK ACTIONS
// ══════════════════════════════════════════════════════════════════
q('resultsContainer').addEventListener('click', e => {
  const btn = e.target.closest('.copy-btn');
  if (!btn) return;
  navigator.clipboard.writeText(btn.dataset.dork)
    .then(() => showToast('Dork copied to clipboard'))
    .catch(() => showToast('Copy failed'));
});

q('copyAllBtn').addEventListener('click', () => {
  const dorks = JSON.parse(q('resultsContainer').dataset.allDorks || '[]');
  if (!dorks.length) return;
  navigator.clipboard.writeText(dorks.map(d => googleUrl(d)).join('\n'))
    .then(() => showToast(`${dorks.length} links copied!`))
    .catch(() => showToast('Copy failed'));
});

q('openAllBtn').addEventListener('click', () => {
  const dorks = JSON.parse(q('resultsContainer').dataset.allDorks || '[]');
  if (!dorks.length) return;
  if (dorks.length > 20) {
    if (!confirm(`This will open ${dorks.length} tabs. Allow popups for this page first. Continue?`)) return;
  }
  dorks.forEach((d, i) => setTimeout(() => window.open(googleUrl(d), '_blank'), i * 120));
});

q('expandAllBtn').addEventListener('click', () => {
  const blocks = qa('.cat-block');
  const anyCollapsed = blocks.some(b => b.classList.contains('collapsed'));
  blocks.forEach(b => b.classList.toggle('collapsed', !anyCollapsed));
  q('expandAllBtn').innerHTML = anyCollapsed ? '▲ Collapse All' : '▼ Expand All';
});


// ══════════════════════════════════════════════════════════════════
//  SHERLOCK — USERNAME HUNT ENGINE
// ══════════════════════════════════════════════════════════════════

// ── 150+ Platform Database ───────────────────────────────────────
// Each entry: { name, icon, cat, url }  — {u} = username placeholder
const SH_PLATFORMS = [

  // ── SOCIAL MEDIA ────────────────────────────────────────────────
  { name:'Instagram',       icon:'📸', cat:'social',   url:'https://www.instagram.com/{u}/' },
  { name:'Twitter / X',     icon:'🐦', cat:'social',   url:'https://x.com/{u}' },
  { name:'TikTok',          icon:'🎵', cat:'social',   url:'https://www.tiktok.com/@{u}' },
  { name:'Facebook',        icon:'👥', cat:'social',   url:'https://www.facebook.com/{u}' },
  { name:'YouTube',         icon:'▶️', cat:'social',   url:'https://www.youtube.com/@{u}' },
  { name:'Snapchat',        icon:'👻', cat:'social',   url:'https://www.snapchat.com/add/{u}' },
  { name:'Pinterest',       icon:'📌', cat:'social',   url:'https://www.pinterest.com/{u}/' },
  { name:'Tumblr',          icon:'📝', cat:'social',   url:'https://{u}.tumblr.com' },
  { name:'Reddit',          icon:'🤖', cat:'social',   url:'https://www.reddit.com/user/{u}' },
  { name:'LinkedIn',        icon:'💼', cat:'social',   url:'https://www.linkedin.com/in/{u}' },
  { name:'VK',              icon:'🌐', cat:'social',   url:'https://vk.com/{u}' },
  { name:'Mastodon',        icon:'🐘', cat:'social',   url:'https://mastodon.social/@{u}' },
  { name:'Threads',         icon:'🧵', cat:'social',   url:'https://www.threads.net/@{u}' },
  { name:'Bluesky',         icon:'🦋', cat:'social',   url:'https://bsky.app/profile/{u}.bsky.social' },
  { name:'Telegram',        icon:'✈️', cat:'social',   url:'https://t.me/{u}' },
  { name:'Quora',           icon:'❓', cat:'social',   url:'https://www.quora.com/profile/{u}' },
  { name:'Weibo',           icon:'🇨🇳', cat:'social',  url:'https://weibo.com/{u}' },
  { name:'OK.ru',           icon:'🌍', cat:'social',   url:'https://ok.ru/{u}' },
  { name:'Diaspora',        icon:'🌱', cat:'social',   url:'https://diaspora.social/u/{u}' },
  { name:'MeWe',            icon:'👋', cat:'social',   url:'https://mewe.com/i/{u}' },
  { name:'Mix',             icon:'🔀', cat:'social',   url:'https://mix.com/{u}' },
  { name:'Clubhouse',       icon:'🎙️', cat:'social',   url:'https://www.clubhouse.com/@{u}' },

  // ── DEV & TECH ──────────────────────────────────────────────────
  { name:'GitHub',          icon:'🐙', cat:'dev',      url:'https://github.com/{u}' },
  { name:'GitLab',          icon:'🦊', cat:'dev',      url:'https://gitlab.com/{u}' },
  { name:'Bitbucket',       icon:'🪣', cat:'dev',      url:'https://bitbucket.org/{u}/' },
  { name:'Codepen',         icon:'🖊️', cat:'dev',      url:'https://codepen.io/{u}' },
  { name:'Replit',          icon:'🔁', cat:'dev',      url:'https://replit.com/@{u}' },
  { name:'Dev.to',          icon:'👩‍💻', cat:'dev',     url:'https://dev.to/{u}' },
  { name:'Hashnode',        icon:'#️⃣', cat:'dev',      url:'https://hashnode.com/@{u}' },
  { name:'HackerNews',      icon:'🟠', cat:'dev',      url:'https://news.ycombinator.com/user?id={u}' },
  { name:'Stack Overflow',  icon:'📚', cat:'dev',      url:'https://stackoverflow.com/users/{u}' },
  { name:'Kaggle',          icon:'📊', cat:'dev',      url:'https://www.kaggle.com/{u}' },
  { name:'HackerRank',      icon:'🏆', cat:'dev',      url:'https://www.hackerrank.com/profile/{u}' },
  { name:'LeetCode',        icon:'💡', cat:'dev',      url:'https://leetcode.com/{u}/' },
  { name:'Codeforces',      icon:'⚙️', cat:'dev',      url:'https://codeforces.com/profile/{u}' },
  { name:'AtCoder',         icon:'🎌', cat:'dev',      url:'https://atcoder.jp/users/{u}' },
  { name:'npm',             icon:'📦', cat:'dev',      url:'https://www.npmjs.com/~{u}' },
  { name:'PyPI',            icon:'🐍', cat:'dev',      url:'https://pypi.org/user/{u}/' },
  { name:'Docker Hub',      icon:'🐳', cat:'dev',      url:'https://hub.docker.com/u/{u}' },
  { name:'Keybase',         icon:'🔑', cat:'dev',      url:'https://keybase.io/{u}' },
  { name:'Pastebin',        icon:'📋', cat:'dev',      url:'https://pastebin.com/u/{u}' },
  { name:'SourceForge',     icon:'🛠️', cat:'dev',      url:'https://sourceforge.net/u/{u}/profile/' },
  { name:'RubyGems',        icon:'💎', cat:'dev',      url:'https://rubygems.org/profiles/{u}' },
  { name:'Gitea',           icon:'🍵', cat:'dev',      url:'https://gitea.com/{u}' },
  { name:'Codecademy',      icon:'🎓', cat:'dev',      url:'https://www.codecademy.com/profiles/{u}' },

  // ── GAMING ──────────────────────────────────────────────────────
  { name:'Steam',           icon:'🎮', cat:'gaming',   url:'https://steamcommunity.com/id/{u}' },
  { name:'Twitch',          icon:'💜', cat:'gaming',   url:'https://www.twitch.tv/{u}' },
  { name:'Xbox',            icon:'🟢', cat:'gaming',   url:'https://www.xbox.com/en-US/play/user/{u}' },
  { name:'PlayStation',     icon:'🔵', cat:'gaming',   url:'https://my.playstation.com/profile/{u}' },
  { name:'Roblox',          icon:'🟥', cat:'gaming',   url:'https://www.roblox.com/user.aspx?username={u}' },
  { name:'NameMC (Minecraft)', icon:'⛏️', cat:'gaming', url:'https://namemc.com/profile/{u}' },
  { name:'Chess.com',       icon:'♟️', cat:'gaming',   url:'https://www.chess.com/member/{u}' },
  { name:'Lichess',         icon:'👑', cat:'gaming',   url:'https://lichess.org/@/{u}' },
  { name:'Speedrun.com',    icon:'⚡', cat:'gaming',   url:'https://www.speedrun.com/user/{u}' },
  { name:'Itch.io',         icon:'🕹️', cat:'gaming',   url:'https://{u}.itch.io' },
  { name:'GameJolt',        icon:'🎲', cat:'gaming',   url:'https://gamejolt.com/@{u}' },
  { name:'Newgrounds',      icon:'🔶', cat:'gaming',   url:'https://{u}.newgrounds.com' },
  { name:'Kongregate',      icon:'🎯', cat:'gaming',   url:'https://www.kongregate.com/accounts/{u}' },
  { name:'Faceit',          icon:'⚔️', cat:'gaming',   url:'https://www.faceit.com/en/players/{u}' },
  { name:'ESEA',            icon:'🎖️', cat:'gaming',   url:'https://play.esea.net/users/{u}' },
  { name:'Battlelog',       icon:'💣', cat:'gaming',   url:'https://battlelog.battlefield.com/bf4/user/{u}/' },
  { name:'Ubisoft (Uplay)', icon:'🔷', cat:'gaming',   url:'https://ubisoftconnect.com/en-US/user/{u}' },
  { name:'Diablo4 (Bnet)',  icon:'🔴', cat:'gaming',   url:'https://diablo4.blizzard.com/en-us/{u}' },

  // ── CREATIVE (Music, Art, Photo, Video) ─────────────────────────
  { name:'SoundCloud',      icon:'🎵', cat:'creative', url:'https://soundcloud.com/{u}' },
  { name:'Spotify',         icon:'🟢', cat:'creative', url:'https://open.spotify.com/user/{u}' },
  { name:'Bandcamp',        icon:'🎸', cat:'creative', url:'https://{u}.bandcamp.com' },
  { name:'Last.fm',         icon:'🎼', cat:'creative', url:'https://www.last.fm/user/{u}' },
  { name:'Mixcloud',        icon:'🎛️', cat:'creative', url:'https://www.mixcloud.com/{u}/' },
  { name:'ReverbNation',    icon:'🎤', cat:'creative', url:'https://www.reverbnation.com/{u}' },
  { name:'Audiomack',       icon:'🎧', cat:'creative', url:'https://audiomack.com/{u}' },
  { name:'Flickr',          icon:'🟦', cat:'creative', url:'https://www.flickr.com/people/{u}/' },
  { name:'500px',           icon:'📷', cat:'creative', url:'https://500px.com/p/{u}' },
  { name:'Vimeo',           icon:'🎬', cat:'creative', url:'https://vimeo.com/{u}' },
  { name:'Dailymotion',     icon:'📹', cat:'creative', url:'https://www.dailymotion.com/{u}' },
  { name:'Unsplash',        icon:'🖼️', cat:'creative', url:'https://unsplash.com/@{u}' },
  { name:'Imgur',           icon:'🗃️', cat:'creative', url:'https://imgur.com/user/{u}' },
  { name:'DeviantArt',      icon:'🎨', cat:'creative', url:'https://www.deviantart.com/{u}' },
  { name:'Behance',         icon:'🅱️', cat:'creative', url:'https://www.behance.net/{u}' },
  { name:'Dribbble',        icon:'🏀', cat:'creative', url:'https://dribbble.com/{u}' },
  { name:'ArtStation',      icon:'🖌️', cat:'creative', url:'https://www.artstation.com/{u}' },

  // ── FORUMS & COMMUNITIES ────────────────────────────────────────
  { name:'Disqus',          icon:'💬', cat:'forums',   url:'https://disqus.com/by/{u}/' },
  { name:'Gravatar',        icon:'👤', cat:'forums',   url:'https://en.gravatar.com/{u}' },
  { name:'ProductHunt',     icon:'🚀', cat:'forums',   url:'https://www.producthunt.com/@{u}' },
  { name:'AngelList',       icon:'😇', cat:'forums',   url:'https://angel.co/u/{u}' },
  { name:'Crunchbase',      icon:'💹', cat:'forums',   url:'https://www.crunchbase.com/person/{u}' },
  { name:'Wattpad',         icon:'📖', cat:'forums',   url:'https://www.wattpad.com/user/{u}' },
  { name:'FanFiction.net',  icon:'✍️', cat:'forums',   url:'https://www.fanfiction.net/u/{u}/' },
  { name:'Amino',           icon:'🌊', cat:'forums',   url:'https://aminoapps.com/u/{u}' },
  { name:'Instructables',   icon:'🔧', cat:'forums',   url:'https://www.instructables.com/member/{u}' },
  { name:'Fiverr',          icon:'💚', cat:'forums',   url:'https://www.fiverr.com/{u}' },
  { name:'Freelancer',      icon:'🤝', cat:'forums',   url:'https://www.freelancer.com/u/{u}' },
  { name:'Upwork',          icon:'🔆', cat:'forums',   url:'https://www.upwork.com/freelancers/{u}' },
  { name:'ResearchGate',    icon:'🔬', cat:'forums',   url:'https://www.researchgate.net/profile/{u}' },
  { name:'Academia.edu',    icon:'🎓', cat:'forums',   url:'https://independent.academia.edu/{u}' },
  { name:'Letterboxd',      icon:'🎞️', cat:'forums',   url:'https://letterboxd.com/{u}/' },
  { name:'Goodreads',       icon:'📚', cat:'forums',   url:'https://www.goodreads.com/{u}' },

  // ── BLOGGING & WRITING ──────────────────────────────────────────
  { name:'Medium',          icon:'✒️', cat:'blogs',    url:'https://medium.com/@{u}' },
  { name:'Substack',        icon:'📨', cat:'blogs',    url:'https://{u}.substack.com' },
  { name:'WordPress',       icon:'🔷', cat:'blogs',    url:'https://{u}.wordpress.com' },
  { name:'Ghost',           icon:'👻', cat:'blogs',    url:'https://{u}.ghost.io' },
  { name:'Blogspot',        icon:'📰', cat:'blogs',    url:'https://{u}.blogspot.com' },
  { name:'About.me',        icon:'🪪', cat:'blogs',    url:'https://about.me/{u}' },
  { name:'Hashnode (Blog)', icon:'📝', cat:'blogs',    url:'https://{u}.hashnode.dev' },
  { name:'LiveJournal',     icon:'📓', cat:'blogs',    url:'https://{u}.livejournal.com' },
  { name:'Steemit',         icon:'🌀', cat:'blogs',    url:'https://steemit.com/@{u}' },
  { name:'Write.as',        icon:'🖊️', cat:'blogs',    url:'https://write.as/{u}' },

  // ── COMMERCE & FREELANCE ────────────────────────────────────────
  { name:'Etsy',            icon:'🛍️', cat:'shopping', url:'https://www.etsy.com/shop/{u}' },
  { name:'eBay',            icon:'🔵', cat:'shopping', url:'https://www.ebay.com/usr/{u}' },
  { name:'Amazon (seller)', icon:'📦', cat:'shopping', url:'https://www.amazon.com/s?me={u}' },
  { name:'Redbubble',       icon:'🔴', cat:'shopping', url:'https://www.redbubble.com/people/{u}' },
  { name:'Society6',        icon:'🎭', cat:'shopping', url:'https://society6.com/{u}' },
  { name:'Threadless',      icon:'👕', cat:'shopping', url:'https://{u}.threadless.com' },
  { name:'Ko-fi',           icon:'☕', cat:'shopping', url:'https://ko-fi.com/{u}' },
  { name:'Patreon',         icon:'🎁', cat:'shopping', url:'https://www.patreon.com/{u}' },
  { name:'Buy Me a Coffee', icon:'☕', cat:'shopping', url:'https://www.buymeacoffee.com/{u}' },
  { name:'OnlyFans',        icon:'🔞', cat:'shopping', url:'https://onlyfans.com/{u}' },

  // ── LINK & IDENTITY ─────────────────────────────────────────────
  { name:'Linktree',        icon:'🌲', cat:'identity', url:'https://linktr.ee/{u}' },
  { name:'Bento',           icon:'🍱', cat:'identity', url:'https://bento.me/{u}' },
  { name:'Bio.link',        icon:'🔗', cat:'identity', url:'https://bio.link/{u}' },
  { name:'Carrd',           icon:'🃏', cat:'identity', url:'https://{u}.carrd.co' },
  { name:'Beacons.ai',      icon:'💡', cat:'identity', url:'https://beacons.ai/{u}' },
  { name:'Campsite.bio',    icon:'⛺', cat:'identity', url:'https://campsite.bio/{u}' },
  { name:'Gravatar (hash)', icon:'🧩', cat:'identity', url:'https://en.gravatar.com/{u}' },
  { name:'Telegram (t.me)', icon:'✈️', cat:'identity', url:'https://t.me/{u}' },
  { name:'Signal (link)',   icon:'🔒', cat:'identity', url:'https://signal.me/#p/{u}' },
  { name:'Keybase',         icon:'🗝️', cat:'identity', url:'https://keybase.io/{u}' },
];

// ── Sherlock Category Meta ───────────────────────────────────────
const SH_CAT_META = {
  social:   { label: 'Social Media',        icon: '📱' },
  dev:      { label: 'Dev & Tech',          icon: '💻' },
  gaming:   { label: 'Gaming',              icon: '🎮' },
  creative: { label: 'Creative & Music',    icon: '🎨' },
  forums:   { label: 'Forums & Community',  icon: '💬' },
  blogs:    { label: 'Blogging & Writing',  icon: '📝' },
  shopping: { label: 'Commerce & Support',  icon: '🛒' },
  identity: { label: 'Link & Identity',     icon: '🔗' },
};

// ── State ────────────────────────────────────────────────────────
let activeShcat = 'all';
let shStatusMap = {};       // platformName → 'found' | 'notfound'
let shActiveUsername = '';

// ── Username Variations ──────────────────────────────────────────
function getVariations(base) {
  if (!base || base.length < 2) return [base];
  const parts = base.match(/^([a-zA-Z]+)(\d*)$/) || [];
  const word = parts[1] || base;
  const nums = parts[2] || '';

  const vars = new Set([base]);
  if (word.length >= 3) {
    if (q('shVarDot').checked)         vars.add(word.replace(/([a-z])([A-Z])/g,'$1.$2').toLowerCase());
    if (q('shVarUnderscore').checked)   vars.add(word.replace(/([a-z])([A-Z])/g,'$1_$2').toLowerCase());
    if (q('shVarNumbers').checked) {
      ['99','123','1','2','0','_','__'].forEach(s => vars.add(base + s));
      if (nums) vars.add(word); // strip numbers variant
    }
  }
  return [...vars].filter(v => v && v !== base).slice(0, 8);
}

function updateVariationChips() {
  const base = q('shUsername').value.trim();
  const vars = getVariations(base);
  const strip = q('shVarChips');

  if (!vars.length || !base) { strip.classList.add('hidden'); return; }

  strip.classList.remove('hidden');
  strip.innerHTML = '<span style="font-size:.72rem;color:var(--text-dim);font-weight:700;text-transform:uppercase;letter-spacing:.5px;margin-right:4px;">Also try:</span>' +
    vars.map(v => `<span class="sh-chip" title="Click to search this variation" data-var="${v}">${v}</span>`).join('');

  strip.querySelectorAll('.sh-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      q('shUsername').value = chip.dataset.var;
      q('shSearchBtn').click();
    });
  });
}

[q('shUsername'), q('shVarDot'), q('shVarUnderscore'), q('shVarNumbers')].forEach(el => {
  el.addEventListener('input', updateVariationChips);
  el.addEventListener('change', updateVariationChips);
});

// ── Build platform list for a given category ─────────────────────
function getShPlatforms(shcat) {
  return shcat === 'all'
    ? SH_PLATFORMS
    : SH_PLATFORMS.filter(p => p.cat === shcat);
}

// ── Render Sherlock Results ───────────────────────────────────────
function renderSherlockResults(username, shcat) {
  shActiveUsername = username;
  const container = q('resultsContainer');
  container.innerHTML = '';
  q('extToolsPanel').classList.add('hidden');
  q('shStatsBar').classList.remove('hidden');

  const catKeys = shcat === 'all'
    ? Object.keys(SH_CAT_META)
    : [shcat];

  let totalCount = 0;

  catKeys.forEach(cat => {
    const platforms = SH_PLATFORMS.filter(p => p.cat === cat);
    if (!platforms.length) return;
    totalCount += platforms.length;

    const meta  = SH_CAT_META[cat];
    const block = document.createElement('div');
    block.className = 'cat-block cat-block--sherlock';

    block.innerHTML = `
      <div class="cat-header">
        <div class="cat-header-left">
          <span class="cat-icon">${meta.icon}</span>
          <span class="cat-title">${meta.label}</span>
          <span class="cat-badge">${platforms.length}</span>
        </div>
        <span class="cat-toggle">▼</span>
      </div>
      <ul class="dork-list" id="sh-list-${cat}">
        ${platforms.map(p => shItemHTML(p, username)).join('')}
      </ul>`;

    block.querySelector('.cat-header').addEventListener('click', () =>
      block.classList.toggle('collapsed'));

    container.appendChild(block);
  });

  // Meta
  q('queryCount').textContent  = `${totalCount} platforms checked for @${username}`;
  q('activeTarget').textContent = `Sherlock Hunt — Username: ${username}`;

  // Store all profile URLs for bulk open
  const allUrls = getShPlatforms(shcat).map(p => p.url.replace('{u}', username));
  container.dataset.allDorks = JSON.stringify(allUrls);

  updateShStats();
}

// ── Platform item HTML ───────────────────────────────────────────
function shItemHTML(platform, username) {
  const profileUrl = platform.url.replace('{u}', encodeURIComponent(username));
  const displayUrl = platform.url.replace('{u}',
    `<span class="sh-url-user">${escHtml(username)}</span>`);
  const dorkUrl = googleUrl(`site:${new URL(platform.url.replace('{u}','x')).hostname} "${username}"`);
  const status  = shStatusMap[platform.name] || '';

  return `<li class="sh-item${status === 'found' ? ' sh-found' : status === 'notfound' ? ' sh-notfound' : ''}"
              data-platform="${escAttr(platform.name)}">
    <span class="sh-platform-icon">${platform.icon}</span>
    <span class="sh-platform-name">${escHtml(platform.name)}</span>
    <a class="sh-url" href="${escAttr(profileUrl)}" target="_blank" rel="noopener noreferrer">${displayUrl}</a>
    <div class="sh-actions">
      <a  class="sh-btn sh-btn-visit" href="${escAttr(profileUrl)}" target="_blank" rel="noopener noreferrer">🔗 Visit</a>
      <a  class="sh-btn sh-btn-dork"  href="${escAttr(dorkUrl)}"    target="_blank" rel="noopener noreferrer">🔍 Google</a>
      <button class="sh-status${status === 'found' ? ' found' : status === 'notfound' ? ' notfound' : ''}"
              data-platform="${escAttr(platform.name)}"
              data-url="${escAttr(profileUrl)}">
        ${status === 'found' ? '✅ Found' : status === 'notfound' ? '❌ Not Found' : '◯ Check'}
      </button>
    </div>
  </li>`;
}

// ── Status toggle (delegated) ─────────────────────────────────────
q('resultsContainer').addEventListener('click', e => {
  const btn = e.target.closest('.sh-status');
  if (!btn) return;

  const name    = btn.dataset.platform;
  const current = shStatusMap[name] || '';
  const next    = current === '' ? 'found' : current === 'found' ? 'notfound' : '';

  if (next === '') delete shStatusMap[name];
  else shStatusMap[name] = next;

  // Update this item's row
  const item = btn.closest('.sh-item');
  item.classList.toggle('sh-found',    next === 'found');
  item.classList.toggle('sh-notfound', next === 'notfound');
  btn.className = 'sh-status' + (next === 'found' ? ' found' : next === 'notfound' ? ' notfound' : '');
  btn.textContent = next === 'found' ? '✅ Found' : next === 'notfound' ? '❌ Not Found' : '◯ Check';

  updateShStats();
});

// ── Stats updater ─────────────────────────────────────────────────
function updateShStats() {
  const platforms  = getShPlatforms(activeShcat);
  const total      = platforms.length;
  const found      = Object.values(shStatusMap).filter(v => v === 'found').length;
  const notFound   = Object.values(shStatusMap).filter(v => v === 'notfound').length;
  const unchecked  = total - found - notFound;

  q('shTotalCount').textContent = total;
  q('shFoundCount').textContent = found;
  q('shNotCount').textContent   = notFound;
  q('shUnkCount').textContent   = unchecked;

  const openFoundBtn = q('shOpenFoundBtn');
  openFoundBtn.classList.toggle('hidden', found === 0);
  if (found) openFoundBtn.textContent = `🔗 Open All Found (${found})`;
}

// ── Open all found profiles ───────────────────────────────────────
q('shOpenFoundBtn').addEventListener('click', () => {
  const foundNames = Object.entries(shStatusMap)
    .filter(([,v]) => v === 'found')
    .map(([k]) => k);

  if (!foundNames.length) return;
  if (foundNames.length > 10 &&
      !confirm(`Open ${foundNames.length} tabs for all found profiles?`)) return;

  SH_PLATFORMS
    .filter(p => foundNames.includes(p.name))
    .forEach((p, i) => setTimeout(() =>
      window.open(p.url.replace('{u}', encodeURIComponent(shActiveUsername)), '_blank'), i * 150));
});

// ── Category filter ───────────────────────────────────────────────
qa('#sherlockFilter .filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    qa('#sherlockFilter .filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeShcat = btn.dataset.shcat;
    if (!q('resultsSection').classList.contains('hidden') && currentMode === 'sherlock') {
      const u = q('shUsername').value.trim();
      if (u) renderSherlockResults(u, activeShcat);
    }
  });
});

// ── Search button ─────────────────────────────────────────────────
q('shSearchBtn').addEventListener('click', () => {
  const u = q('shUsername').value.trim();
  if (!u) { showToast('Enter a username to hunt'); return; }
  shStatusMap = {};
  renderSherlockResults(u, activeShcat);
  q('resultsSection').classList.remove('hidden');
  q('resultsSection').scrollIntoView({ behavior: 'smooth', block: 'start' });
});

q('shClearBtn').addEventListener('click', () => {
  q('shUsername').value = '';
  q('shVarChips').classList.add('hidden');
  q('resultsSection').classList.add('hidden');
  q('resultsContainer').innerHTML = '';
  q('shStatsBar').classList.add('hidden');
  shStatusMap = {};
});

q('shUsername').addEventListener('keydown', e => {
  if (e.key === 'Enter') q('shSearchBtn').click();
});

/**
 * Bob's Farm at Granville, Farm Skills Challenge: results relay.
 * Receives each finished game from the website and adds it as one row to
 * data/results.csv in your GitHub repository. Your GitHub token stays here,
 * hidden in Script Properties, never in the public website.
 */

// STEP 5a: settings come from Project Settings > Script Properties (Apps Script's
// version of environment variables). Copy the names and values from your local .env
// file (see .env.example). Nothing sensitive lives in this file.
function env_(name, fallback) {
  const v = PropertiesService.getScriptProperties().getProperty(name);
  if (v) return v;
  if (fallback !== undefined) return fallback;
  throw new Error('Add ' + name + ' under Project Settings > Script Properties.');
}

// Spreadsheet columns: [header shown in the CSV, field sent by the game].
// Hiring-relevant columns first; the long full report goes last.
const COLUMNS = [
  ['Candidate #',                   'candidateId'],
  ['Name',                          'name'],
  ['Finished (Eastern)',            'finishedAt'],
  ['Minutes',                       'minutes'],
  ['Overall %',                     'overall'],
  ['Rating',                        'rating'],
  ['Math (of 5)',                   'mathScore'],
  ['Feeding (of 12)',               'feedScore'],
  ['Forbidden foods given',         'forbiddenFoods'],
  ['Personality match %',           'valuesScore'],
  ['Conscientiousness minimum (4)', 'cutoffText'],
  ['Conscientiousness (target 5)',  'traitC'],
  ['Neuroticism (target 1-2)',      'traitN'],
  ['Agreeableness (target 3-4)',    'traitA'],
  ['Extraversion (target 3)',       'traitE'],
  ['Openness (target 2-4)',         'traitO'],
  ['Consistency check',             'consistency'],
  ['Rigidity check',                'rigidity'],
  ['Full report',                   'summary']
];
const TIME_ZONE = 'America/New_York'; // Chapel Hill

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000); // one write at a time, so two candidates finishing together don't collide
  try {
    const d = JSON.parse(e.postData.contents);
    if (!d.candidateId) return ContentService.createTextOutput('ignored');
    appendRow_(d);
    return ContentService.createTextOutput('ok');
  } finally {
    lock.releaseLock();
  }
}

function appendRow_(d) {
  const token     = env_('GITHUB_TOKEN');
  const GH_OWNER  = env_('GH_OWNER');
  const GH_REPO   = env_('GH_REPO');
  const GH_BRANCH = env_('GH_BRANCH', 'main');
  const GH_PATH   = env_('GH_PATH', 'data/results.csv');
  const url = 'https://api.github.com/repos/' + GH_OWNER + '/' + GH_REPO + '/contents/' + GH_PATH;
  const headers = {
    Authorization: 'Bearer ' + token,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28'
  };

  // Read the current file (if it exists).
  let sha = null, csv = '';
  const got = UrlFetchApp.fetch(url + '?ref=' + GH_BRANCH, { headers: headers, muteHttpExceptions: true });
  if (got.getResponseCode() === 200) {
    const j = JSON.parse(got.getContentText());
    sha = j.sha;
    csv = Utilities.newBlob(Utilities.base64Decode(j.content.replace(/\n/g, ''))).getDataAsString('UTF-8');
  } else if (got.getResponseCode() !== 404) {
    throw new Error('GitHub read failed: ' + got.getContentText());
  }
  if (!csv.trim()) csv = COLUMNS.map(c => cell_(c[0])).join(',') + '\n';
  if (!csv.endsWith('\n')) csv += '\n';
  const row = Object.assign({}, d, { finishedAt: when_(d.finishedAt) });
  csv += COLUMNS.map(c => cell_(row[c[1]])).join(',') + '\n';

  // Write it back as a new commit.
  const body = {
    message: 'Add result for candidate #' + String(d.candidateId).slice(0, 12),
    content: Utilities.base64Encode(csv, Utilities.Charset.UTF_8),
    branch: GH_BRANCH
  };
  if (sha) body.sha = sha;
  const put = UrlFetchApp.fetch(url, {
    method: 'put', headers: headers, contentType: 'application/json',
    payload: JSON.stringify(body), muteHttpExceptions: true
  });
  if (put.getResponseCode() >= 300) throw new Error('GitHub write failed: ' + put.getContentText());
}

// Quote every value for CSV, cap its length, and stop spreadsheet apps from running it as a formula.
function cell_(v) {
  let s = v === undefined || v === null ? '' : String(v).slice(0, 8000);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return '"' + s.replace(/"/g, '""') + '"';
}

// Turn an ISO timestamp into something readable, like "Nov 30, 2026 4:41 PM".
function when_(iso) {
  const t = new Date(iso);
  return isNaN(t) ? '' : Utilities.formatDate(t, TIME_ZONE, 'MMM d, yyyy h:mm a');
}

// STEP 5c: run this once from the editor. It asks for permission, then adds a test row.
function testAppend() {
  appendRow_({ candidateId: '000000', name: 'TEST ROW (delete me)', finishedAt: new Date().toISOString(), overall: 0,
    rating: 'test', traitC: '5.0 (on target)', consistency: 'test', rigidity: 'test' });
  Logger.log('Test row added. Check data/results.csv on GitHub.');
}


const app = document.getElementById('app');
const nav = document.getElementById('nav');
const ROUTES = { home: renderHome, roadmap: renderRoadmap, quizzes: renderQuizzes, projects: renderProjects, resume: renderResume, resources: renderResources };
nav.addEventListener('click', (e)=>{ if(e.target.dataset && e.target.dataset.route){ routeTo(e.target.dataset.route); } });
function routeTo(r){ window.location.hash = r; ROUTES[r](); }
window.addEventListener('load', ()=>{ const r = location.hash.replace('#','') || 'home'; routeTo(r); });
window.addEventListener('hashchange', ()=>{ const r = location.hash.replace('#','')||'home'; routeTo(r); });

function renderHome(){
  app.innerHTML = `
    <h2>Welcome</h2>
    <p>This dashboard helps you follow the 12-month DevOps roadmap. It's optimized for career switchers with Angular experience.</p>
    <div class="card"><h3>Quick Start</h3><ol><li>Open Roadmap → follow weekly tasks</li><li>Do Quizzes after each module</li><li>Complete Projects and push to GitHub</li></ol></div>
    <div class="card"><h3>Progress</h3><div id="progressSummary"></div><button class="btn" onclick="exportProgress()">Export progress JSON</button> <button class="btn" onclick="importProgressPrompt()">Import progress</button></div>
  `;
  renderProgressSummary();
}

function getProgress(){ return JSON.parse(localStorage.getItem('devops_progress')||'{}'); }
function saveProgress(p){ localStorage.setItem('devops_progress', JSON.stringify(p)); renderProgressSummary(); }
function toggleWeek(n){
  const p = getProgress(); p['w'+n] = !p['w'+n]; saveProgress(p);
}

function renderProgressSummary(){
  const p = getProgress(); const done = Object.values(p).filter(Boolean).length; const percent = Math.round((done/52)*100);
  document.getElementById('progressSummary').innerHTML = `<p>Completed weeks: ${done}/52 (${percent}%)</p>`;
}

function exportProgress(){
  const data = localStorage.getItem('devops_progress')||'{}';
  const blob = new Blob([data],{type:'application/json'}); const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href=url; a.download='devops_progress.json'; a.click(); URL.revokeObjectURL(url);
}
function importProgressPrompt(){ const input = document.createElement('input'); input.type='file'; input.onchange = (e)=>{ const f = e.target.files[0]; const r = new FileReader(); r.onload = ()=>{ try{ JSON.parse(r.result); localStorage.setItem('devops_progress', r.result); alert('Imported progress'); }catch(err){ alert('Invalid JSON'); } } ; r.readAsText(f); }; input.click(); }

function renderRoadmap(){
  const weeks = 52; let html = '<h2>12-Month Roadmap (52 weeks)</h2>';
  for(let i=1;i<=weeks;i++){ const p = getProgress(); const done = p['w'+i]||false; html += `<div class="week ${done? 'done':''}"><div>Week ${i}: ${weekSummary(i)}</div><div><input type="checkbox" data-week="${i}" ${done? 'checked':''} onchange="toggleWeek(${i})"></div></div>`; }
  app.innerHTML = html + `<p style="margin-top:8px"><small>Tip: Complete quizzes after finishing a module.</small></p>`;
}

function weekSummary(i){
  if(i<=4) return 'Linux & Bash basics';
  if(i<=8) return 'Git & Version Control';
  if(i<=12) return 'CI/CD basics (GitHub Actions)';
  if(i<=20) return 'Docker & Containerization';
  if(i<=28) return 'Kubernetes fundamentals';
  if(i<=32) return 'Helm & advanced k8s';
  if(i<=36) return 'Terraform & IaC';
  if(i<=40) return 'Cloud: AWS + GCP core services';
  if(i<=44) return 'Monitoring & Observability';
  if(i<=48) return 'DevSecOps & Security';
  return 'Projects, resume & interview prep';
}

function renderQuizzes(){
  app.innerHTML = '<h2>Quizzes</h2><div id="quizList"></div><div id="quizArea"></div>';
  fetch('quizzes.json').then(r=>r.json()).then(data=>{
    const list = document.getElementById('quizList');
    list.innerHTML = Object.keys(data).map(k=>`<div class="card"><strong>${k}</strong><p>${data[k].description}</p><button class="btn" onclick="startQuiz('${k}')">Start Quiz</button></div>`).join('');
    window.QUIZ_DATA = data;
  }).catch(err=>{ document.getElementById('quizList').innerHTML = '<p>Quizzes not found. Please ensure quizzes.json is present.</p>'; });
}

function startQuiz(k){
  const data = window.QUIZ_DATA[k]; if(!data) return alert('Quiz not loaded');
  const qa = data.questions; let html = `<h3>${k}</h3><form id="qform">`;
  qa.forEach((q,idx)=>{ html += `<div class="card"><p><strong>${idx+1}.</strong> ${q.q}</p><input name="a${idx}" placeholder="Your answer" style="width:100%"></div>`; });
  html += `<button class="btn" type="button" onclick="submitQuiz('${k}')">Submit</button> <button class="btn" type="button" onclick="showAnswers('${k}')">Show Answers</button></form>`;
  document.getElementById('quizArea').innerHTML = html;
}

function submitQuiz(k){
  const data = window.QUIZ_DATA[k]; const form = document.getElementById('qform'); const inputs = new FormData(form);
  let score = 0; data.questions.forEach((q,idx)=>{ const ans = (q.a||'').toLowerCase(); const val = (inputs.get('a'+idx)||'').toLowerCase(); if(ans && val && val.includes(ans.split(' ')[0])) score++; });
  alert(`You scored ${score} out of ${data.questions.length}.`);
}

function showAnswers(k){
  const data = window.QUIZ_DATA[k]; let html = `<h3>Answers: ${k}</h3>`; data.questions.forEach((q,idx)=>{ html += `<div class="card"><p><strong>${idx+1}.</strong> ${q.q}</p><p><em>Answer:</em> ${q.a||'(sample answer)'}</p></div>`; }); document.getElementById('quizArea').innerHTML = html;
}

function renderProjects(){
  fetch('projects.json').then(r=>r.json()).then(data=>{
    let html = '<h2>Projects</h2>'; html += '<div id="projectsList">';
    Object.keys(data).forEach(level=>{ html += `<h3>${level}</h3>`; data[level].forEach(p=>{ html += `<div class="card"><strong>${p.title}</strong><p>${p.desc}</p><a class="link" href="${p.link||'#'}" target="_blank">Open Guide</a></div>`; }); });
    html += '</div>'; app.innerHTML = html;
  }).catch(err=>{ app.innerHTML = '<p>Projects data not found (projects.json missing)</p>'; });
}

function renderResume(){ app.innerHTML = '<h2>Resume & Portfolio</h2><p><a class="link" href="resume.pdf" target="_blank">Download Resume (PDF)</a></p><p><a class="link" href="GitHub_Portfolio_Template/README.md" target="_blank">Open Portfolio Template</a></p>'; }

function renderResources(){ app.innerHTML = `<h2>Resources</h2><ul><li><a class="link" href="https://linuxjourney.com" target="_blank">Linux Journey</a></li><li><a class="link" href="https://git-scm.com/book/en/v2" target="_blank">Pro Git Book</a></li><li><a class="link" href="https://developer.hashicorp.com/terraform/tutorials" target="_blank">Terraform Tutorials</a></li></ul>`; }

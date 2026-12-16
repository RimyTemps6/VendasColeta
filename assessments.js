const SNAP_SOURCE = 'https://www.scielo.br/j/rprs/a/SQPJkswbm5FWM6kSzm6SQkG/?format=pdf&lang=pt#page=8';
const SNAP_DOMAINS = [['Desatenção',0,9],['Hiperatividade e impulsividade',9,18],['Comportamento opositivo',18,26]];
const ASSESSMENT_CATALOG = [
  {id:'portage',title:'Portage',source:'https://www.jurua.com.br/shop_item.asp?id=27011',
    domains:['Estimulação infantil','Socialização','Linguagem','Cognição','Autocuidados','Desenvolvimento motor']},
  {id:'afls',title:'AFLS',source:'https://partingtonbehavioranalysts.com/collections/ablls-r',
    domains:['Habilidades básicas','Habilidades domésticas','Participação comunitária','Habilidades escolares','Habilidades vocacionais','Vida independente']},
  {id:'ablls-r',title:'ABLLS-R',source:'https://partingtonbehavioranalysts.com/collections/ablls-r',
    domains:['Linguagem e aprendizagem','Habilidades acadêmicas','Autocuidado','Habilidades motoras']},
  {id:'vb-mapp',title:'VB-MAPP',source:'https://vbmappapp.com/pt/home',
    domains:['Marcos','Barreiras','Transição']},
  {id:'idadi',title:'IDADI',source:'https://www.vetoreditora.com.br/produto/idadi-aplicacao-informatizada-70828/',
    domains:['Cognitivo','Socioemocional','Linguagem receptiva','Linguagem expressiva','Motricidade ampla','Motricidade fina','Comportamento adaptativo']},
  {id:'socially-savvy',title:'Socially Savvy',source:'https://store.stageslearning.com/products/socially-savvy-1',
    domains:['Atenção conjunta','Brincadeira social','Habilidades socioemocionais','Linguagem social','Comportamento em grupo','Comunicação não verbal','Autorregulação']},
  {id:'snap-iv',title:'SNAP-IV',source:SNAP_SOURCE}
];
const assessmentScales = {
  points:'Pontos brutos', developmental:'Escore desenvolvimental', standardized:'Escore padronizado',
  percentile:'Percentil', mean:'Média por item', percent:'Percentual', custom:'Pontos do teste'
};
const snapInformants = {family:'Pais ou responsáveis',school:'Professores'};
const scoreFormat = new Intl.NumberFormat('pt-BR', {maximumFractionDigits:3});
const axisFormat = new Intl.NumberFormat('pt-BR', {notation:'compact',maximumFractionDigits:2});
const assessmentDate = date => date.split('-').reverse().join('/');
const patientKey = (owner,id) => owner + '/' + id;
const cleanAssessmentText = value => value.trim().replace(/\s+/g,' ');
const assessmentChoice = (value,label,current) => `<option value="${esc(value)}" ${value===current?'selected':''}>${esc(label)}</option>`;
const assessmentScores = scores => scores.filter(score => score !== null);
const assessmentGroup = run => JSON.stringify([run.test,run.version.toLocaleLowerCase('pt-BR'),run.scale,run.context.toLocaleLowerCase('pt-BR')]);
let evaluation = {};
function resetAssessments() {
  evaluation = {mode:'catalog',templates:[],runs:[],draft:{},notice:'',working:false,started:false};
}
resetAssessments();

function loadAssessments() {
  if (evaluation.started) return;
  evaluation.started = true;
  const state = evaluation;
  const listenTo = (collection,key,order) => {
    UNS.push(fs.collection(collection).orderBy(order,'desc').onSnapshot(snapshot => {
      if (evaluation !== state) return;
      state[key] = snapshot.docs.map(doc => ({...doc.data(),id:doc.id}));
      if (view === 'assessments') after();
    }, error => {
      if (evaluation !== state) return;
      state.notice = 'Não foi possível carregar as avaliações. Confira as regras do Firestore.';
      erro(error);
      if (view === 'assessments') after();
    }));
  };
  listenTo('assessmentTemplates','templates','createdAt');
  listenTo('assessmentRuns','runs','date');
}

function listAssessmentPatients() {
  return staff().flatMap(person => load(person.k).patients.map(patient => ({
    key:patientKey(person.k,patient.id), id:patient.id, owner:person.k, name:patient.name,
    label:patient.name + ' · ' + person.name
  }))).sort((first,second) => first.label.localeCompare(second.label,'pt-BR'));
}
function assessmentTest(id) {
  return ASSESSMENT_CATALOG.find(test => test.id === id)
    || evaluation.templates.find(template => 'custom-' + template.id === id);
}
const assessmentState = () => `<p class="am assessment-status" id="assessment-status" role="status">${esc(evaluation.notice)}</p>`;

function assessmentCatalog() {
  const cards = ASSESSMENT_CATALOG.map(test => `<article class="card assessment-test">
    <h3>${test.title}</h3><p class="mu">${test.id === 'snap-iv' ? 'Registro dos 26 itens e médias por domínio' : 'Registro dos escores obtidos no instrumento'}</p>
    <div class="assessment-actions"><button type="button" class="btn pr" data-eval="choose" data-id="${test.id}">${test.id === 'snap-iv' ? 'Fazer teste' : 'Registrar aplicação'}</button>
    <a class="lnk" href="${test.source}" target="_blank" rel="noopener noreferrer">${test.id==='snap-iv'?'Formulário oficial':'Material oficial'}</a></div>
  </article>`);
  const custom = evaluation.templates.map(test => `<article class="card assessment-test">
    <h3>${esc(test.title)}</h3><p class="mu">${test.items.split('\n').length} itens · até ${test.max} pontos por item</p>
    <button type="button" class="btn pr" data-eval="choose" data-id="custom-${esc(test.id)}">Fazer teste</button>
  </article>`);
  return `<div class="assessment-grid">${cards.join('')}</div><h3>Testes da clínica</h3>
    ${custom.length ? `<div class="assessment-grid">${custom.join('')}</div>` : '<p class="mu">A clínica ainda não criou um teste.</p>'}`;
}

function assessmentBuilder() {
  const draft = evaluation.draft;
  return `<form class="card" data-eval-form="create"><h3>Criar teste</h3>
    <label for="evaluation-title">Nome do teste</label><input id="evaluation-title" name="title" required minlength="2" maxlength="100" value="${esc(draft.title||'')}">
    <label for="evaluation-items">Itens do teste</label><textarea id="evaluation-items" name="items" rows="7" required maxlength="12000" placeholder="Escreva um item por linha">${esc(draft.items||'')}</textarea>
    <p class="mu">Adicione de 1 a 60 itens. Use perguntas próprias ou material que a clínica tenha autorização para reproduzir.</p>
    <label for="evaluation-max">Pontuação máxima por item</label><input id="evaluation-max" name="max" type="number" step="1" min="1" max="10" required value="${esc(draft.max||'1')}">
    ${assessmentState()}<button type="submit" class="btn pr" ${evaluation.working?'disabled':''}>Salvar teste</button>
  </form>`;
}

function assessmentFields(test,draft) {
  if (!test) return '';
  if (test.domains) {
    const scoreFields = test.domains.map((label,index) => `<div><label for="eval-score-${index}">${label}</label>
      <input type="number" step="any" min="-1000000" max="1000000" id="eval-score-${index}" name="score-${index}" value="${esc(draft['score-'+index]||'')}"></div>`);
    return `<p>Use o <a href="${test.source}" target="_blank" rel="noopener noreferrer">material oficial</a> para aplicar e calcular os escores. Preencha apenas os domínios avaliados.</p>
      <div class="assessment-grid">
        <div><label for="eval-version">Edição ou versão usada</label><input id="eval-version" required name="version" maxlength="80" value="${esc(draft.version||'')}"></div>
        <div><label for="eval-scale">Tipo de escore</label><select id="eval-scale" name="scale" required>
          <option value="">Escolha a escala usada</option>${Object.entries(assessmentScales).filter(([key])=>key!=='custom').map(([key,label])=>assessmentChoice(key,label,draft.scale)).join('')}</select></div>
      </div>
      <label for="eval-context">Forma, faixa ou condição de aplicação (se aplicável)</label><input id="eval-context" name="context" maxlength="100" value="${esc(draft.context||'')}">
      <div class="assessment-grid">${scoreFields.join('')}</div>`;
  }
  if (test.id === 'snap-iv') {
    const opts = ['Nem um pouco','Só um pouco','Bastante','Demais'];
    return `<p>Abra o <a href="${SNAP_SOURCE}" target="_blank" rel="noopener noreferrer">Anexo 1 de Mattos et al. (2006)</a> e transfira as respostas pelos números dos itens. O resultado mostra médias descritivas de 0 a 3 por domínio.</p>
      <label for="eval-informant">Quem respondeu</label><select id="eval-informant" name="context" required><option value="">Selecione</option>
        ${Object.entries(snapInformants).map(([key,label])=>assessmentChoice(key,label,draft.context)).join('')}</select>
      ${SNAP_DOMAINS.map(([label,start,end])=>`<fieldset><legend>${label}</legend><div class="assessment-grid">
        ${Array.from({length:end-start},(_,index)=>{
          const id=start+index, field='answer-'+id;
          return `<div><label for="eval-answer-${id}">Item ${id+1}</label><select id="eval-answer-${id}" name="${field}" required><option value="">Escolha a resposta</option>
            ${opts.map((option,i)=>assessmentChoice(String(i),option,draft[field])).join('')}</select></div>`;
        }).join('')}</div></fieldset>`).join('')}`;
  }
  return `<p class="mu">Marque de 0 a ${test.max} pontos em cada item.</p>
    <ol class="assessment-items">${test.items.split('\n').map((item,index)=>`<li><label for="eval-answer-${index}">${esc(item)}</label>
      <input id="eval-answer-${index}" name="answer-${index}" type="number" required step="1" min="0" max="${test.max}" value="${esc(draft['answer-'+index]||'')}"></li>`).join('')}</ol>`;
}

function assessmentApplication() {
  const draft = evaluation.draft, test = assessmentTest(draft.test), patients = listAssessmentPatients();
  const catalog = [...ASSESSMENT_CATALOG, ...evaluation.templates.map(item=>({...item,id:'custom-'+item.id}))];
  return `<form class="card" data-eval-form="apply"><h3>Fazer teste</h3>
    <label for="evaluation-test">Teste</label><select id="evaluation-test" name="test" required>
      <option value="">Selecione o teste</option>${catalog.map(item=>assessmentChoice(item.id,item.title,draft.test)).join('')}</select>
    <div class="assessment-grid"><div><label for="evaluation-patient">Paciente</label><select id="evaluation-patient" name="patient" required>
      <option value="">Selecione o paciente</option>${patients.map(p=>assessmentChoice(p.key,p.label,draft.patient)).join('')}</select></div>
    <div><label for="evaluation-evaluator">Quem está aplicando</label><select id="evaluation-evaluator" name="evaluator" required>
      <option value="">Selecione o profissional</option>${staff().map(person=>assessmentChoice(person.id,person.name,draft.evaluator)).join('')}</select></div></div>
    ${!patients.length?'<p class="mu">Cadastre um paciente na clínica para registrar a aplicação.</p>':''}
    <label for="evaluation-date">Data da aplicação</label><input id="evaluation-date" name="date" type="date" min="1900-01-01" max="${dkey(new Date())}" required value="${esc(draft.date||dkey(new Date()))}">
    ${assessmentFields(test,draft)}
    <label for="evaluation-notes">Observações (opcional)</label><textarea id="evaluation-notes" name="notes" rows="3" maxlength="2000">${esc(draft.notes||'')}</textarea>
    ${assessmentState()}<button type="submit" class="btn pr" ${!test||!patients.length||evaluation.working?'disabled':''}>Finalizar e ver resultado</button>
  </form>`;
}

function scoreEntry(key,label,value,max=null) {
  return {key,label,value,max};
}
function collectAssessmentScores(test,draft) {
  if (test.domains) {
    const values = test.domains.map((label,index) => {
      const raw = draft['score-'+index]?.trim();
      if (!raw) return null;
      const value = Number(raw);
      const max = ['percent','percentile'].includes(draft.scale) ? 100 : null;
      if (!Number.isFinite(value) || Math.abs(value)>1000000 || (max!==null && (value<0 || value>max))) {
        throw new Error('Confira o escore informado em '+label+'.');
      }
      return scoreEntry('domain-'+index,label,value,max);
    }).filter(Boolean);
    if (!values.length) throw new Error('Preencha o escore de pelo menos um domínio.');
    if (!cleanAssessmentText(draft.version||'') || !Object.hasOwn(assessmentScales,draft.scale) || draft.scale==='custom') {
      throw new Error('Informe a versão e o tipo de escore do protocolo.');
    }
    return {scores:values,answers:[],scale:draft.scale,version:cleanAssessmentText(draft.version),context:cleanAssessmentText(draft.context||'')};
  }

  const snap = test.id === 'snap-iv', count = snap ? 26 : test.items.split('\n').length;
  const cap = snap ? 3 : test.max;
  const answers = Array.from({length:count},(_,index)=>{
    const raw = draft['answer-'+index], value = Number(raw);
    if (!raw || !Number.isInteger(value) || value<0 || value>cap) throw new Error('Confira a resposta do item '+(index+1)+'.');
    return value;
  });
  const sum = values => values.reduce((total,value)=>total+value,0);
  if (!snap) {
    return {scores:[scoreEntry('total','Total',sum(answers),count*cap)],answers,scale:'custom',version:'1',context:''};
  }
  if (!Object.hasOwn(snapInformants,draft.context)) throw new Error('Selecione quem respondeu ao questionário.');
  const scores = SNAP_DOMAINS.map(([label,start,end],index)=>scoreEntry('domain-'+index,label,sum(answers.slice(start,end))/(end-start),3));
  return {scores,answers,scale:'mean',version:'MTA-SNAP-IV · Mattos et al. (2006)',context:snapInformants[draft.context]};
}

const assessmentValue = score => scoreFormat.format(score.value)+(score.max!==null ? ' / '+scoreFormat.format(score.max) : '');
function assessmentBars(scores) {
  return `<div class="assessment-scores">${scores.map(score=>`<div>
    <div class="row2"><span>${esc(score.label)}</span><b>${assessmentValue(score)}</b></div>
    ${score.max > 0 ? `<meter min="0" max="${score.max}" value="${score.value}" aria-label="${esc(score.label)}"></meter>` : ''}
  </div>`).join('')}</div>`;
}
function assessmentTimeline(series,label) {
  const values = series.map(point=>point.score.value), last = series[series.length-1];
  const low = Math.min(0,...values), high = Math.max(low+1,last.score.max||0,...values);
  const width = 650, height = 185, left=66, right=21, top=15, bottom=24;
  const x = i => series.length===1 ? (width+left-right)/2 : left+i*(width-left-right)/(series.length-1);
  const y = n => top+(high-n)*(height-top-bottom)/(high-low);
  const tick = [high,(high+low)/2,low];
  const dates = [...new Set([0,Math.floor((series.length-1)/2),series.length-1])];
  return `<svg class="assessment-chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc('Evolução de '+label)}">
    ${tick.map(value=>`<line x1="${left}" y1="${y(value)}" x2="${width-right}" y2="${y(value)}" stroke="var(--bd)"/>
      <text x="${left-8}" y="${y(value)+4}" text-anchor="end">${axisFormat.format(value)}</text>`).join('')}
    <polyline points="${series.map((point,i)=>x(i)+','+y(point.score.value)).join(' ')}" fill="none" stroke="var(--pr)" stroke-width="3"/>
    ${series.map((point,i)=>`<circle cx="${x(i)}" cy="${y(point.score.value)}" r="4" fill="var(--pr)">
      <title>${assessmentDate(point.run.date)} · ${assessmentValue(point.score)}</title></circle>`).join('')}
    ${dates.map(i=>`<text x="${x(i)}" y="${height-5}" text-anchor="${series.length===1?'middle':i===0?'start':i===series.length-1?'end':'middle'}">${assessmentDate(series[i].run.date)}</text>`).join('')}
  </svg>`;
}

function assessmentComparison(runs) {
  const series = new Map();
  const recordedAt = run => run.createdAt?.toMillis?.() ?? run.savedAt ?? Number.MAX_SAFE_INTEGER;
  [...runs].sort((a,b)=>a.date.localeCompare(b.date)||recordedAt(a)-recordedAt(b)).forEach(run=>{
    assessmentScores(run.scores).forEach(score=>{
      const key=JSON.stringify([score.key,score.max]);
      if (!series.has(key)) series.set(key,[]);
      series.get(key).push({run,score});
    });
  });
  const scale = assessmentScales[runs[0]?.scale] || '';
  return [...series.values()].map(points=>{
    const score = points[points.length-1].score, count = points.length;
    return `<section class="card assessment-series"><div class="row2"><div><h3>${esc(score.label)}</h3><p class="mu">${esc(scale)} · ${count} ${count===1?'aplicação':'aplicações'}</p></div><b>${assessmentValue(score)}</b></div>
    ${assessmentTimeline(points,score.label)}
    <details><summary>Ver pontuações por data</summary><table class="assessment-table">
      <thead><tr><th scope="col">Data</th><th scope="col">Aplicador</th><th scope="col">Escore</th></tr></thead><tbody>
      ${points.map(({run,score})=>`<tr><td>${assessmentDate(run.date)}</td><td>${esc(run.evaluatorName)}</td><td>${assessmentValue(score)}</td></tr>`).join('')}</tbody></table></details></section>`;
  }).join('');
}
function assessmentSameRunGroup(group, run) {
  return run.patientOwner===group.patientOwner && run.patientId===group.patientId && assessmentGroup(run)===assessmentGroup(group);
}

function assessmentAnswers(run) {
  if (!run.answers.length) return '';
  const template = run.templateId && assessmentTest(run.test);
  const items = template ? template.items.split('\n') : [];
  const ratings = run.test==='snap-iv' ? ['Nem um pouco','Só um pouco','Bastante','Demais'] : null;
  return `<details class="assessment-answer-list"><summary>Ver respostas registradas</summary>
    <ol>${run.answers.map((score,index)=>`<li><span>${esc(items[index]||'Item '+(index+1))}</span>
      <b>${ratings ? ratings[score] : scoreFormat.format(score)}</b></li>`).join('')}</ol></details>`;
}

function assessmentResult() {
  const result = evaluation.result;
  if (!result) return assessmentHistory();
  const runs = evaluation.runs.filter(run=>assessmentSameRunGroup(result,run) && run.id!==result.id);
  runs.push(result);
  const scores = assessmentScores(result.scores);
  return `<section class="card"><h3>Resultado · ${esc(result.title)}</h3>
    <dl class="assessment-meta"><div><dt>Paciente</dt><dd>${esc(result.patientName)}</dd></div><div><dt>Aplicador</dt><dd>${esc(result.evaluatorName)}</dd></div>
    <div><dt>Data</dt><dd>${assessmentDate(result.date)}</dd></div><div><dt>Escala</dt><dd>${esc(assessmentScales[result.scale])}</dd></div></dl>
    ${result.context ? `<p class="mu">${esc(result.version+' · '+result.context)}</p>` : ''}
    ${assessmentBars(scores)}${assessmentAnswers(result)}
    ${result.notes ? `<p class="assessment-notes">${esc(result.notes)}</p>` : ''}
    <div class="assessment-actions"><button class="btn pr" data-eval="repeat">Reaplicar teste</button>
    <button class="btn" data-eval="compare-result">Abrir histórico deste paciente</button></div></section>
    <h3>Comparativo das aplicações</h3>${assessmentComparison(runs)}`;
}

function assessmentHistory() {
  const runs = evaluation.runs;
  if (!runs.length) return '<p class="mu">Nenhuma avaliação concluída.</p>';
  const patients = new Map([...runs].reverse().map(run=>[patientKey(run.patientOwner,run.patientId),run.patientName]));
  const options = [...patients.entries()].sort((a,b)=>a[1].localeCompare(b[1],'pt-BR'));
  const patient = patients.has(evaluation.patient) ? evaluation.patient : options[0][0];
  const patientRuns = runs.filter(run=>patientKey(run.patientOwner,run.patientId)===patient);
  const instruments = new Map(patientRuns.map(run=>[run.test,run.title]));
  const test = instruments.has(evaluation.test) ? evaluation.test : '';
  const selected = test ? patientRuns.filter(run=>run.test===test) : patientRuns;
  const groups = new Map();
  selected.forEach(run=>{
    const key = assessmentGroup(run);
    if (!groups.has(key)) groups.set(key,[]);
    groups.get(key).push(run);
  });
  return `<div class="card assessment-grid">
    <div><label for="assessment-history-patient">Paciente</label><select id="assessment-history-patient" data-eval-filter="patient">
      ${options.map(([key,label])=>assessmentChoice(key,label,patient)).join('')}</select></div>
    <div><label for="assessment-history-test">Instrumento</label><select id="assessment-history-test" data-eval-filter="test">
      ${assessmentChoice('','Todos os instrumentos',test)}${[...instruments].map(([key,title])=>assessmentChoice(key,title,test)).join('')}</select></div>
    </div><h3>Comparativos</h3>
    ${[...groups.values()].map(group=>`<section class="assessment-group"><h3>${esc(group[0].title)}</h3>
      <p class="mu">${esc(group[0].version+(group[0].context?' · '+group[0].context:''))}</p>${assessmentComparison(group)}</section>`).join('')}
    <h3>Aplicações concluídas</h3><div class="card assessment-applied">
      ${selected.map(run=>`<div><span><b>${esc(run.title)}</b><small>${assessmentDate(run.date)} · ${esc(run.evaluatorName)}</small></span>
        <button class="btn" data-eval="result" data-id="${esc(run.id)}">Ver resultado</button></div>`).join('')}</div>`;
}

function vAssessments() {
  loadAssessments();
  const modes = [['catalog','Catálogo'],['create','Criar teste'],['apply','Fazer teste'],['history','Histórico e gráficos']];
  const screens = {catalog:assessmentCatalog,create:assessmentBuilder,apply:assessmentApplication,history:assessmentHistory,result:assessmentResult};
  return `<h2>Avaliações</h2><div class="assessment-tabs" role="group" aria-label="Áreas de avaliações">
    ${modes.map(([mode,label])=>`<button class="btn ${evaluation.mode===mode?'pr':''}" data-eval="mode" data-mode="${mode}"
      aria-pressed="${evaluation.mode===mode}">${label}</button>`).join('')}</div>
    ${!['create','apply'].includes(evaluation.mode) ? assessmentState() : ''}${screens[evaluation.mode]()}`;
}
function newAssessment(test='') {
  return {test,evaluator:user.id,date:dkey(new Date())};
}
function assessmentMode(mode,draft={}) {
  Object.assign(evaluation,{mode,draft,notice:''});
  render();
  $('#main h2')?.scrollIntoView({block:'start'});
}

document.addEventListener('click',event=>{
  const button = event.target.closest('[data-eval]');
  if (!button || !user?.admin || view!=='assessments' || evaluation.working) return;
  if (button.dataset.eval==='mode') {
    const mode=button.dataset.mode;
    assessmentMode(mode,mode==='apply'?newAssessment():{});
  } else if (button.dataset.eval==='choose') assessmentMode('apply',newAssessment(button.dataset.id));
  else if (button.dataset.eval==='result') {
    evaluation.result=evaluation.runs.find(run=>run.id===button.dataset.id);
    assessmentMode('result');
  } else if (button.dataset.eval==='repeat') {
    const result=evaluation.result;
    const context=result.test==='snap-iv' ? Object.keys(snapInformants).find(key=>snapInformants[key]===result.context) : result.context;
    assessmentMode('apply',{...newAssessment(result.test),patient:patientKey(result.patientOwner,result.patientId),
      evaluator:result.evaluatorId,version:result.version,scale:result.scale,context});
  } else if (button.dataset.eval==='compare-result') {
    const result=evaluation.result;
    evaluation.patient=patientKey(result.patientOwner,result.patientId);
    evaluation.test=result.test;
    assessmentMode('history');
  }
});

function captureAssessmentForm(form) {
  return Object.fromEntries(new FormData(form));
}
document.addEventListener('input',event=>{
  const form=event.target.form;
  if (user?.admin && view==='assessments' && form?.dataset.evalForm && event.target.name!=='test') {
    evaluation.draft=captureAssessmentForm(form);
  }
});
document.addEventListener('change',event=>{
  if (!user?.admin || view!=='assessments') return;
  const field=event.target;
  if (field.dataset.evalFilter) {
    evaluation[field.dataset.evalFilter]=field.value;
    if (field.dataset.evalFilter==='patient') evaluation.test='';
    render();
  } else if (field.id==='evaluation-test') {
    const {test,evaluator,patient,date,notes}=captureAssessmentForm(field.form);
    evaluation.draft={test,evaluator,patient,date,notes};
    render();
  }
});

document.addEventListener('submit',async event=>{
  const kind=event.target.dataset.evalForm;
  if (!kind) return;
  event.preventDefault();
  if (!user?.admin || view!=='assessments' || evaluation.working) return;
  const state=evaluation, draft=state.draft=captureAssessmentForm(event.target);
  state.working=true;
  if (event.submitter) event.submitter.disabled=true;
  const createdAt=firebase.firestore.FieldValue.serverTimestamp();
  try {
    if (kind==='create') {
      const title=cleanAssessmentText(draft.title), items=draft.items.split(/\r?\n/).map(cleanAssessmentText).filter(Boolean), max=Number(draft.max);
      if (title.length<2 || !items.length || items.length>60 || items.some(item=>item.length>200)) {
        throw new Error('Informe um nome e de 1 a 60 itens, com até 200 caracteres por item.');
      }
      if (!Number.isInteger(max)||max<1||max>10) throw new Error('Escolha um máximo de 1 a 10 pontos por item.');
      const ref=fs.collection('assessmentTemplates').doc();
      await ref.set({title,items:items.join('\n'),max,createdAt});
      if (evaluation!==state) return;
      if (!state.templates.some(template=>template.id===ref.id)) state.templates.push({id:ref.id,title,items:items.join('\n'),max});
      if(view==='assessments') assessmentMode('apply',newAssessment('custom-'+ref.id));
    } else {
      const test=assessmentTest(draft.test), patient=listAssessmentPatients().find(entry=>entry.key===draft.patient);
      const evaluator=staff().find(person=>person.id===draft.evaluator);
      if (!test||!patient||!evaluator) throw new Error('Selecione o teste, o paciente e o aplicador.');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(draft.date)||draft.date>dkey(new Date())) throw new Error('Informe a data da aplicação.');
      const result=collectAssessmentScores(test,draft), ref=fs.collection('assessmentRuns').doc();
      const data={...result,test:draft.test,title:test.title,date:draft.date,notes:draft.notes.trim(),createdAt,
        templateId:result.scale==='custom'?test.id:'',
        patientId:patient.id,patientOwner:patient.owner,patientName:patient.name,evaluatorId:evaluator.id,evaluatorName:evaluator.name};
      await ref.set(data);
      if (evaluation!==state) return;
      evaluation.result=evaluation.runs.find(run=>run.id===ref.id)||{...data,id:ref.id,savedAt:Date.now()};
      if (view==='assessments') assessmentMode('result');
    }
  } catch (error) {
    if (evaluation!==state) return;
    state.notice=error.code?'Não foi possível salvar a avaliação. Confira a conexão e as regras do Firestore.':error.message;
    if (error.code) erro(error);
    if (view==='assessments') render();
  } finally {
    state.working=false;
    if (evaluation===state && view==='assessments') render();
  }
});


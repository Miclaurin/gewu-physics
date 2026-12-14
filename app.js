const $ = selector => document.querySelector(selector);
const { main, extras, email, competitions, mentors } = settings;
const builder = $('#builder');
const dialog = $('#dialog');
const form = $('#inquiry');
const checks = $('#checks');
const feedback = $('#feedback');
const nav = $('#nav');
// Hash routes also work when the standalone HTML is opened directly from disk.
const links = [...nav.querySelectorAll('a')];
const pages = [...document.querySelectorAll('[data-page]')];
const homeTitle = document.title;
function showPage() {
  const active = links.find(link => link.hash === location.hash) || links[0];
  for (const page of pages) page.hidden = '#' + page.id !== active.hash;
  for (const link of links) {
    if (link === active) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  }
  if (dialog.open) dialog.close();
  document.querySelector('#policy[open]')?.close?.();
  document.title = active === links[0] ? homeTitle : active.textContent + ' · 格物毕设';
  document.querySelector('footer').hidden = active.hash.endsWith('-examples');
  window.scrollTo({top:0,behavior:'instant'});
}
window.addEventListener('hashchange',showPage);
showPage();

for (const button of document.querySelectorAll('[data-jump]')) {
  button.onclick = () => {
    const section = document.getElementById(button.dataset.jump);
    section.focus({preventScroll:true});
    section.scrollIntoView({block:'start'});
  };
}

$('#mainName').textContent = main.name;
$('#mainLegend').textContent = main.name + ' · 课题方向';
$('#price').textContent = main.price;

function addOption(item, primary) {
  const input = document.createElement('input');
  input.type = primary ? 'radio' : 'checkbox';
  input.name = primary ? 'track' : 'extra';
  input.value = item.id;
  input.defaultChecked = item === main.tracks[0];
  input.required = primary;

  const compact = document.createElement('label');
  compact.append(input.cloneNode(), item.name);
  (primary ? $('#directions') : checks).append(compact);

  const card = document.createElement('label');
  const title = document.createElement('strong');
  if (!primary) title.innerHTML = `<svg aria-hidden="true"><use href="#${item.icon}"/></svg>`;
  title.append(item.name);
  const description = document.createElement('span');
  description.textContent = item.intro;
  card.append(input, title, description);
  if (primary) {
    const need = document.createElement('span');
    need.textContent = item.need;
    card.append(need);
  }
  $(primary ? '#tracks' : '#extras').append(card);
}
main.tracks.forEach(track => addOption(track,true));
extras.forEach(extra => addOption(extra,false));

function element(tag,text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

// Use separate radio groups on the page and in the dialog, with matching values.
function labChoices(course,compact) {
  const group = document.createElement('fieldset');
  group.className = 'lab-choices';
  group.append(element('legend','命题赛道（单选）'));
  const tracks = document.createElement('div');
  tracks.className = 'choices lab-tracks';
  const services = document.createElement('div');
  services.className = 'lab-services';
  function choice(item,type,name) {
    const label = document.createElement('label');
    const input = document.createElement('input');
    input.type = type;
    input.value = item.id;
    input.name = name;
    input.onchange = () => {
      const other = compact ? $('#courses') : $('#labOptions');
      for (const peer of other.querySelectorAll('input')) {
        if (peer.name === name && peer.value === item.id) peer.checked = input.checked;
      }
    };
    label.append(input,element('span',item.name));
    return label;
  }
  for (const item of course.tracks) {
    const option = choice(item,'radio','labTrack');
    if(item.subject) option.append(element('small',item.subject));
    tracks.append(option);
  }
  group.append(tracks);
  if (!compact) {
    const featured = course.tracks.find(t=>t.experience);
    const note = document.createElement('aside');
    note.className = 'lab-highlight';
    note.append(element('strong',featured.name+' · '+featured.subject),element('span',featured.experience));
    group.append(note);
  }
  for (const item of course.topics) {
    const option = choice(item,'checkbox','labService');
    if (!compact) option.append(element('small',item.detail));
    services.append(option);
  }
  group.append(element('strong','辅导内容（可多选）'),services);
  return group;
}

function renderCompetition(course,index) {
  const card = document.createElement('article');
  const heading = element('h4',course.name);
  const icon = document.createElement('span');
  icon.className = 'icon';
  icon.innerHTML = `<svg aria-hidden="true"><use href="#${course.icon}"/></svg>`;
  heading.prepend(icon);
  card.append(heading,element('p',course.intro));
  if (course.id === 'lab') {
    card.className = 'lab-card';
    card.append(labChoices(course,false));
    const fields = labChoices(course,true);
    fields.disabled = true;
    $('#labOptions').append(fields);
  } else {
    const list = document.createElement('ul');
    for (const topic of course.topics) list.append(element('li',topic));
    card.append(list);
  }
  const action = element('button','咨询'+(course.shortName || course.name));
  action.className = 'btn';
  action.onclick = () => consult(course.id);
  card.append(action);
  $('#courses').append(card);

  const label = document.createElement('label');
  const input = document.createElement('input');
  input.type = 'radio';
  input.name = 'competition';
  input.value = course.id;
  input.required = true;
  input.defaultChecked = index === 0;
  label.append(input,course.shortName || course.name);
  $('#contestOptions').append(label);
}
competitions.forEach(renderCompetition);

function renderMentor(mentor) {
  const card = document.createElement('article');
  const heading = element('h2',mentor.label);
  card.append(heading);
  for(const [title,items] of [['科研成果',mentor.research],['国家级竞赛荣誉',mentor.awards]]) {
    const subtitle = element('h3',title);
    const icon = document.createElementNS('http://www.w3.org/2000/svg','svg');
    icon.setAttribute('aria-hidden','true');
    icon.innerHTML = items===mentor.awards ? '<use href="#cup"/>' : '<use href="#book"/>';
    subtitle.prepend(icon);
    card.append(subtitle);
    const list = document.createElement('ul');
    for(const [name,detail] of items) {
      const entry = element('li',name);
      entry.append(element('span',detail));
      list.append(entry);
    }
    card.append(list);
  }
  $('#profiles').append(card);
}
mentors.forEach(renderMentor);

function selection(data) {
  const track = main.tracks.find(t => t.id === data.get('track'));
  const addons = extras.filter(e => data.getAll('extra').includes(e.id));
  return { track, addons };
}
// Keep drafts separate so a change of service cannot add thesis details to a contest inquiry.
const drafts = new Map();
let draftKey = 'thesis';
function updateService() {
  const contest = form.elements.service.value === 'contest';
  const course = competitions.find(c => c.id === form.elements.competition.value);
  const next = contest ? course.id : 'thesis';
  if (next !== draftKey) {
    const fields = ['topic','date','notes'];
    drafts.set(draftKey,fields.map(name=>form.elements[name].value));
    fields.forEach((name,i) => form.elements[name].value = drafts.get(next)?.[i] || '');
    draftKey = next;
  }
  for(const group of [$('#thesisFields'),$('#addFields')]) group.hidden = group.disabled = contest;
  $('#contestFields').hidden = $('#contestFields').disabled = !contest;
  const isLab = contest && course.id === 'lab';
  $('#labOptions').hidden = $('#labOptions').firstElementChild.disabled = !isLab;
  const labTrack = isLab && course.tracks.find(t => t.id === form.elements.labTrack.value);
  $('#title').textContent = contest ? '竞赛辅导咨询' : '毕设咨询';
  $('#topicLabel').textContent = contest ? '赛事或训练主题' : '课题或研究方向';
  form.elements.topic.placeholder = contest ? course.prompt : '如 单摆实验中的误差分析';
  form.elements.notes.placeholder = contest ? course.notes : '请说明参数、已有数据或答辩时长等要求';
  if (contest) $('#need').textContent = labTrack?.guidance || course.need;
  else sync(form);
  feedback.textContent = '';
}
function sync(from) {
  const {track,addons} = selection(new FormData(from));
  if (!track) return;
  const other = from === builder ? form : builder;
  other.elements.track.value = track.id;
  for (const input of other.querySelectorAll('[name="extra"]')) {
    input.checked = addons.some(e => e.id === input.value);
  }
  $('#summary').textContent = [main.name+' · '+track.name,...addons.map(e=>e.name)].join(' ＋ ');
  $('#need').textContent = track.need;
  feedback.textContent = '';
}
builder.onchange = () => sync(builder);
form.onchange = updateService;
sync(builder);

$('#closeDialog').onclick = () => dialog.close();
dialog.onclick = event => {
  const box = dialog.getBoundingClientRect();
  if(event.target===dialog && (event.clientX<box.left || event.clientX>box.right ||
    event.clientY<box.top || event.clientY>box.bottom)) dialog.close();
};

const mail = $('#email');
mail.hidden = !email;
const contactForm = $('#contactForm');
const contactStatus = $('#contactStatus');
if (email) {
  $('#contactMail').hidden = false;
  $('#contactHint').textContent = '咨询邮箱为 ' + email + '。选择用邮件咨询后，请在邮件客户端确认发送。';
}
function contactText(data) {
  const labels = {visitor:'姓名',phone:'手机号',reply:'邮箱',messenger:'QQ / 微信',
    school:'学校',major:'专业',serviceType:'服务类型',urgency:'紧急程度',subject:'课题方向 / 题目',message:'需求描述'};
  const lines = ['格物毕设 · 免费咨询单'];
  for (const [key,label] of Object.entries(labels)) {
    const value = data.get(key)?.trim();
    if (value) lines.push(label + '  ' + value);
  }
  return lines.join('\n');
}
const policy = $('#policy');
for (const button of document.querySelectorAll('[data-policy]')) {
  button.onclick = () => {
    $('#policyTitle').textContent = button.textContent;
    $('#terms').hidden = button.dataset.policy !== 'terms';
    $('#privacy').hidden = button.dataset.policy !== 'privacy';
    policy.showModal();
    policy.querySelector('.policy-body').scrollTop = 0;
  };
}
contactForm.oninput = () => {
  contactStatus.textContent = '';
  contactForm.elements.message.setCustomValidity('');
};
contactForm.onsubmit = event => {
  event.preventDefault();
  const message = contactForm.elements.message;
  if (!message.value.trim()) {
    message.setCustomValidity('请填写需求描述。');
    return message.reportValidity();
  }
  const text = contactText(new FormData(contactForm));
  const action = event.submitter?.value;
  contactStatus.textContent = '';
  if (action === 'download') {
    downloadText(text);
    contactStatus.textContent = '已生成咨询单，请将文件发送给学长。';
  } else if (action === 'mail' && email) {
    location.href = mailLink(text);
  } else {
    copyText(text,contactStatus);
  }
};
$('#hint').textContent = email ? '可复制咨询单，或在邮箱中确认并发送给 '+email+'。' :
  '此页仅生成咨询单，未连接收件邮箱。请复制或下载后自行转发，不会自动发送。';
function consult(courseId) {
  form.elements.service.value = courseId ? 'contest' : 'thesis';
  if (courseId) form.elements.competition.value = courseId;
  sync(builder);
  form.elements.date.min = new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);
  updateService();
  dialog.showModal();
  dialog.scrollTop = 0;
  $('#closeDialog').focus();
}
document.querySelectorAll('[data-contact]').forEach(btn => {
  btn.onclick = () => {
    const contest = $('#competitions').getBoundingClientRect();
    const inContest = !$('#home').hidden && contest.top < window.innerHeight / 2 && contest.bottom > 0;
    consult(inContest ? form.elements.competition.value : undefined);
  };
});
builder.onsubmit = event => {
  event.preventDefault();
  consult();
};

function inquiryText() {
  const data = new FormData(form);
  if (data.get('service') === 'contest') {
    const course = competitions.find(c => c.id === data.get('competition'));
    if (!course || !form.reportValidity()) return '';
    const details = [];
    if (course.id === 'lab') {
      const track = course.tracks.find(t => t.id === data.get('labTrack'));
      const chosen = course.topics.filter(t=>data.getAll('labService').includes(t.id));
      details.push('命题赛道 '+(track ? [track.name,track.subject].filter(Boolean).join(' · ') : '暂未确定'));
      details.push('辅导内容 '+(chosen.map(item=>item.name).join('、') || '待商量'));
    }
    return ['格物毕设 · 竞赛辅导咨询单','竞赛方向 '+course.name,...details,
      '赛事或训练主题 '+(data.get('topic').trim() || '待商量'),
      '期望日期 '+(data.get('date') || '待商量'),
      '具体需求 '+(data.get('notes').trim() || '希望了解训练安排和费用')].join('\n');
  }
  const {track,addons} = selection(data);
  if (!track || !form.reportValidity()) return '';
  return ['格物毕设咨询单','主套餐 '+main.name+' · '+track.name,
    '附加套餐 '+(addons.map(e=>e.name).join('、') || '无'),
    '材料要求 '+track.need,
    '课题名称 '+(data.get('topic').trim() || '尚未确定'),
    '希望完成日期 '+(data.get('date') || '待商量'),
    '具体问题 '+(data.get('notes').trim() || '希望先了解交付安排和费用')].join('\n');
}
form.oninput = () => feedback.textContent = '';
form.onsubmit = event => {
  event.preventDefault();
  const text = inquiryText();
  if (text) copyText(text,feedback);
};
async function copyText(text,output) {
  try {
    await navigator.clipboard.writeText(text);
    output.textContent = '已复制，可粘贴到聊天或邮件中发送。';
  } catch {
    output.textContent = '无法自动复制，请手动复制下方内容或下载文本。';
    const manual = document.createElement('textarea');
    manual.value = text;
    manual.readOnly = true;
    manual.style.width = '100%';
    manual.setAttribute('aria-label','咨询单内容');
    output.append(manual);
    manual.select();
  }
}
$('#download').onclick = () => {
  const text = inquiryText();
  if (text) downloadText(text);
};
function downloadText(text) {
  const a = document.createElement('a');
  a.download = '格物毕设咨询单.txt';
  a.href = URL.createObjectURL(new Blob(['\ufeff',text],{type:'text/plain;charset=utf-8'}));
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),10000);
}
function mailLink(text) {
  return 'mailto:'+email+'?subject='+encodeURIComponent(text.split('\n')[0])+'&body='+encodeURIComponent(text);
}
mail.onclick = event => {
  const text = inquiryText();
  if (!email || !text) return event.preventDefault();
  mail.href = mailLink(text);
};

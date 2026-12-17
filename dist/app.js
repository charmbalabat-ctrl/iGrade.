const demoUsers = [
    { name: 'Rafael De Gracia',
        email: 'teacher1@msun.ids',
        role: 'Teacher',
        status: 'Active' },
    { name: 'Mary S. Mendoza',
        email: 'teacher2@msun.ids',
        role: 'Teacher',
        status: 'Active' },
    { name: 'Charm Balabat',
        email: 'teacher3@msun.ids',
        role: 'Teacher',
        status: 'Active' },
    { name: 'Teacher 4',
        email: 'teacher4@msun.ids',
        role: 'Teacher',
        status: 'Active' },
    { name: 'Teacher 5',
        email: 'teacher5@msun.ids',
        role: 'Teacher',
        status: 'Active' },
    { name: 'Academic Head 1',
        email: 'head1@msun.ids',
        role: 'Academic Head',
        status: 'Active' },
    { name: 'Academic Head 2',
        email: 'head2@msun.ids',
        role: 'Academic Head',
        status: 'Active' },
    { name: 'Administrator',
        email: 'admin1@msun.ids',
        role: 'Administrator',
        status: 'Active' }
];
const demoSubjects = ['English',
    'Filipino',
    'Mathematics',
    'Science',
    'Araling Panlipunan',
    'MAPEH',
    'TLE'];
const firstNames = ['Andrea',
    'Gabriel',
    'Bianca',
    'Nathan',
    'Camille',
    'Lucas',
    'Mika',
    'Ethan',
    'Jasmine',
    'Liam',
    'Kyla',
    'Adrian',
    'Hannah',
    'Joshua',
    'Ella',
    'Marco',
    'Nicole',
    'Paolo',
    'Lea',
    'Anton',
    'Maya',
    'Ivan',
    'Julia',
    'Leo',
    'Trisha',
    'Caleb',
    'Samantha',
    'Enzo',
    'Faith',
    'Daniel'];
const lastNames = ['Villanueva',
    'Ramos',
    'Torres',
    'Aquino',
    'Rivera',
    'Bautista',
    'Fernandez',
    'Castillo'];
const sampleNames = firstNames.flatMap(first => lastNames.map(last => first + ' ' + last));
const seed = { students: [],
    classes: [],
    assessments: [],
    scores: {},
    reviews: {},
    gradingConfig: { writtenWork: 20,
        performanceTask: 60,
        quarterlyAssessment: 20 },
    users: demoUsers.map(u => ({ ...u })),
    audit: [],
    reports: [] };
let sampleIndex = 0;
for (let grade = 7; grade <= 10; grade++) {
    for (const section of ['A',
        'B']) {
        const sectionStudents = [];
        for (let n = 1; n <= 30; n++) {
            const avg = [68,
                76,
                84,
                89,
                94][(grade + n + section.charCodeAt(0)) % 5];
            const name = sampleNames[sampleIndex++];
            const student = { id: `STU-${grade}${section}-${String(n).padStart(3,
 '0')}`,
                name,
                grade: `Grade ${grade}`,
                section,
                email: `${name.toLowerCase().replaceAll(' ',
 '.')}@student.msun.ids`,
                status: 'Active',
                avg,
                risk: avg < 75 ? 'High' : avg < 83 ? 'Moderate' : 'Low',
                factor: avg < 75 ? 'Below-threshold academic average' : avg < 83 ? 'Monitor academic performance' : 'No current performance flag',
                notes: '' };
            seed.students.push(student);
            sectionStudents.push(student);
        }
        demoSubjects.forEach((subject,
 si) => {
            const id = `CLS-${grade}${section}-${String(si + 1).padStart(2,
 '0')}`;
            const teacher = demoUsers[si % 5].name;
            const teacherUser = demoUsers[si % 5];
            const c = { id,
                grade: `Grade ${grade}`,
                section,
                subject,
                teacher,
                teacherEmail: teacherUser.email,
                studentIds: sectionStudents.map(st => st.id),
                room: `${100 + grade * 10 + si}`,
                status: 'Active' };
            seed.classes.push(c);
            const aid = `ASM-${grade}${section}-${String(si + 1).padStart(2,
 '0')}`;
            seed.assessments.push({ id: aid,
                classId: id,
                name: 'Baseline Assessment',
                category: 'Written Work',
                quarter: 'Q1',
                max: 100,
                date: '2026-12-01',
                gradeLevel: c.grade });
            sectionStudents.forEach(st => seed.scores[st.id + '|' + aid] = Math.round(st.avg));
        });
    }
}
const levels = Array.from({ length: 4 },
 (_,
 i) => 'Grade ' + (i + 7));
const category = () => 'JHS';
function academic(o) {
    const g = o.gradeLevel || o.grade;
    if (!levels.includes(g))
        throw Error('Only Grades 7–10 are supported.');
    o.grade = o.gradeLevel = g;
    o.academicCategory = 'JHS';
    delete o.curriculum;
    delete o.curriculumVersion;
    delete o.track;
    delete o.strand;
    return o;
}
function migrate(d) {
    d.gradingConfig = { writtenWork: 20,
        performanceTask: 60,
        quarterlyAssessment: 20,
        ...(d.gradingConfig || {}) };
    d.students = (d.students || []).filter(x => levels.includes(x.gradeLevel || x.grade));
    d.classes = (d.classes || []).filter(x => levels.includes(x.gradeLevel || x.grade));
    const validClassIds = new Set(d.classes.map(x => x.id));
    d.assessments = (d.assessments || []).filter(a => validClassIds.has(a.classId));
    for (const o of [...d.students,
        ...d.classes])
        academic(o);
    for (const c of d.classes) {
        c.status = c.status || 'Active';
        if (!c.teacherEmail)
            c.teacherEmail = (d.users || []).find(u => u.name === c.teacher)?.email || demoUsers.find(u => u.name === c.teacher)?.email || '';
        if (!Array.isArray(c.studentIds))
            c.studentIds = d.students.filter(s => s.grade === c.grade && s.section === c.section && s.status === 'Active').map(s => s.id);
        c.studentIds = [...new Set(c.studentIds)].filter(id => d.students.some(s => s.id === id && s.grade === c.grade && s.section === c.section));
    }
    for (const a of d.assessments) {
        const c = d.classes.find(x => x.id === a.classId);
        if (c)
            a.gradeLevel = c.grade;
        if (!a.quarter)
            a.quarter = 'Q1';
        if (['Quiz',
            'Exam'].includes(a.category))
            a.category = 'Written Work';
        else if (['Project'].includes(a.category))
            a.category = 'Performance Task';
        else if (!['Written Work',
            'Performance Task',
            'Quarterly Assessment'].includes(a.category))
            a.category = 'Written Work';
    }
    for (const k of Object.keys(d.scores || {})) {
        const [sid,
 aid] = k.split('|');
        if (!d.students.some(x => x.id === sid) || !d.assessments.some(x => x.id === aid))
            delete d.scores[k];
    }
    return d;
}
function ensureSampleRoster(d) {
    const existing = new Set(d.students.map(s => s.id));
    for (const student of seed.students) {
        if (!existing.has(student.id)) {
            d.students.push(structuredClone(student));
            existing.add(student.id);
        }
    }
    for (const [key,
 value] of Object.entries(seed.scores)) {
        if (d.scores[key] === undefined && d.assessments.some(a => a.id === key.split('|')[1]))
            d.scores[key] = value;
    }
    return d;
}
let sessionUser = null;
let db = loadDB(),
 currentStudent = null,
 currentClass = null,
 currentRisk = null,
 currentRiskClassId = null,
 currentInsightStudentId = null,
 riskReviewFilter = '';
db.users = db.users.map(({ password,
 ...user }) => user);
function renderUsers() {
    const rows = db.users || [];
    $('userRows').innerHTML = rows.map(u => `<tr>
<td>
<b>${u.name}</b>
</td>
<td>${u.email}</td>
<td>${u.role}</td>
<td>${u.status || 'Active'}</td>
</tr>`).join('') || '<tr><td colspan="4" class="empty">No user accounts available.</td></tr>';
}
function renderAudit() {
    const q = ($('auditSearch')?.value || '').trim().toLowerCase();
    const rows = (db.audit || []).filter(a => ([a.user,
        a.action,
        a.record,
        a.detail].join(' ')).toLowerCase().includes(q));
    const body = $('auditRows');
    if (body)
        body.innerHTML = rows.map(a => `<tr>
<td>${a.time}</td>
<td>${a.user}</td>
<td>${a.action}</td>
<td>${a.record}</td>
<td>${a.detail}</td>
</tr>`).join('') || '<tr><td colspan="5" class="empty">No activity matches this search.</td></tr>';
}
function loadDB() {
    try {
        let raw = localStorage.getItem('igrade_roles_v5');
        if (raw && !localStorage.getItem('igrade_roles_backup_v5'))
            localStorage.setItem('igrade_roles_backup_v5',
 raw);
        return ensureSampleRoster(migrate(raw ? JSON.parse(raw) : structuredClone(seed)));
    }
    catch (e) {
        return ensureSampleRoster(migrate(structuredClone(seed)));
    }
}
function saveDB() {
    localStorage.setItem('igrade_roles_v5',
 JSON.stringify(db));
}
function log(action,
 record,
 detail) {
    db.audit.unshift({ time: new Date().toLocaleString(),
        user: sessionUser?.name || 'System',
        action,
        record,
        detail });
    db.audit = db.audit.slice(0,
 100);
    saveDB();
    renderAudit();
}
const $ = id => document.getElementById(id);
function toast(m) {
    let t = $('toast');
    t.textContent = m;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'),
 2300);
}
const titleMap = { dashboard: 'Overview',
    classes: 'Classes & Subjects',
    classDetail: 'Class details',
    studentInsights: 'Student Details',
    gradebook: 'Gradebook',
    analytics: 'Academic Indicators',
    risk: 'Risk Monitoring',
    riskDetail: 'Risk review',
    reports: 'Reports',
    users: 'User Management',
    audit: 'Audit Trail',
    settings: 'Settings' };
function go(id) {
    if (!sessionUser || (['users',
        'audit'].includes(id) && sessionUser.role !== 'Administrator'))
        return;
    document.querySelectorAll('.screen').forEach(x => x.classList.toggle('active',
 x.id === id));
    document.querySelectorAll('.nav').forEach(x => x.classList.toggle('active',
 x.dataset.go === id || (id === 'classDetail' && x.dataset.go === 'classes') || (id === 'riskDetail' && x.dataset.go === 'risk')));
    $('crumb').textContent = titleMap[id] || id;
    window.scrollTo(0,
 0);
    if (id === 'dashboard')
        renderDashboard();
    if (id === 'classes')
        renderClasses();
    if (id === 'studentInsights')
        renderStudentInsights();
    if (id === 'gradebook')
        renderGradebook();
    if (id === 'analytics')
        renderAnalytics();
    if (id === 'risk') {
        updateRiskSections();
        updateRiskSubjects();
    }
    if (id === 'users')
        renderUsers();
    if (id === 'audit')
        renderAudit();
    if (id === 'reports')
        renderReports();
    if (id === 'settings')
        configUI();
}
document.querySelectorAll('.nav').forEach(n => n.addEventListener('click',
 () => go(n.dataset.go)));
function switchRole() {
    if (!sessionUser)
        return;
    toast('Sign in with the corresponding account to change roles.');
}
function initials(n) {
    return n.split(' ').map(x => x[0]).slice(0,
 2).join('').toUpperCase();
}
function badge(v) {
    let c = v === 'High' ? 'red' : v === 'Moderate' ? 'amber' : v === 'Low' ? '' : 'blue';
    return `<span class="badge ${c}">${v}</span>`;
}
function scoped(o) {
    return !!o && levels.includes(o.gradeLevel || o.grade) && recordAllowed(o);
}
function scopeLabel() {
    return 'Junior High School';
}
function scopeChangeGrade() { }
function scopeChange() { }
function getClass(id) {
    return db.classes.find(c => c.id === id);
}
function classStudents(c) {
    if (!c)
        return [];
    const ids = Array.isArray(c.studentIds) ? new Set(c.studentIds) : null;
    return db.students.filter(s => s.status === 'Active' && s.grade === c.grade && s.section === c.section && (!ids || ids.has(s.id)));
}
function renderDashboard() {
    const activeStudents = db.students.filter(student => scoped(student) && student.status === 'Active');
    const snapshots = activeStudents.map(student => ({
        student,
        average: studentAcademicAverage(student,
 insightQuarter()),
    }));
    const evaluated = snapshots.filter(item => item.average !== null);
    const overallAverage = evaluated.length
        ? evaluated.reduce((sum,
 item) => sum + item.average,
 0) / evaluated.length
        : null;
    $('statStudents').textContent = activeStudents.length;
    $('categoryTotals').textContent = 'Grades 7–10';
    $('statAverage').textContent = overallAverage === null
        ? '—'
        : overallAverage.toFixed(1) + '%';
    $('statRisk').textContent = snapshots.filter(item => ['High',
        'Moderate'].includes(riskForAverage(item.average))).length;
    $('statPending').textContent = db.assessments.filter(assessment => {
        const classRecord = getClass(assessment.classId);
        return classRecord &&
            scoped(classRecord) &&
            classRecord.status !== 'Archived' &&
            classStudents(classRecord).some(student => db.scores[student.id + '|' + assessment.id] == null);
    }).length;
    $('dashBars').innerHTML = db.classes
        .filter(classRecord => scoped(classRecord) && classRecord.status !== 'Archived')
        .map(classRecord => {
        const average = classAcademicAverage(classRecord,
 insightQuarter()) || 0;
        return `<div class="barcol">
                <div class="bar" style="height:${average}%">
</div>
                <small>${classRecord.grade.replace('Grade ',
 'G')}-${classRecord.section}</small>
            </div>`;
    })
        .join('');
    $('attentionList').innerHTML = snapshots
        .filter(item => ['High',
        'Moderate'].includes(riskForAverage(item.average)))
        .slice(0,
 4)
        .map(({ student,
 average }) => {
        const risk = riskForAverage(average);
        const factor = average < 75
            ? 'Below-threshold academic average'
            : 'Monitor academic performance';
        return `<div class="listitem">
                <div>
                    <b>${student.name}</b>
                    <small>${student.grade} · ${student.section} · ${factor}</small>
                </div>
                ${badge(risk)}
            </div>`;
    })
        .join('') || '<div class="empty">No students currently flagged.</div>';
    $('myClasses').innerHTML = db.classes
        .filter(classRecord => scoped(classRecord) && classRecord.status !== 'Archived')
        .map(classRecord => `<div class="listitem">
            <div>
                <b>${classRecord.grade}-${classRecord.section} · ${classRecord.subject}</b>
                <small>${classStudents(classRecord).length} students · ${classRecord.room}</small>
            </div>
            <button class="btn soft small" onclick="viewClass('${classRecord.id}')">Open</button>
        </div>`)
        .join('') || '<div class="empty">No assigned classes.</div>';
    $('recentActivity').innerHTML = db.audit
        .filter(item => item.user === sessionUser?.name)
        .slice(0,
 4)
        .map(item => `<div class="listitem">
            <div>
                <b>${item.action}</b>
                <small>${item.record} · ${item.time}</small>
            </div>
        </div>`)
        .join('') || '<div class="empty">Activity will appear here.</div>';
}
function renderStudents() {
    let q = ($('studentSearch')?.value || '').toLowerCase(),
 g = $('studentGradeFilter')?.value || '',
 st = $('studentStatusFilter')?.value || '';
    let rows = db.students.filter(s => scoped(s) && (s.name + ' ' + s.id).toLowerCase().includes(q) && (!g || s.grade === g) && (!st || s.status === st));
    $('studentRows').innerHTML = rows.map(s => `<tr>
<td>
<div class="student">
<div class="avatar">${initials(s.name)}</div>
<div>
<b>${s.name}</b>
<small>${s.email}</small>
</div>
</div>
</td>
<td>${s.id}</td>
<td>${s.grade} · ${s.section}</td>
<td>${s.status === 'Active' ? '<span class="badge">Active</span>' : '<span class="badge gray">Archived</span>'}</td>
<td>
<div class="actions">
<button class="btn soft small" onclick="viewStudent('${s.id}')">View</button>
<button class="btn secondary small" onclick="openStudent('${s.id}')">Edit</button>
<button class="btn danger small" onclick="removeStudent('${s.id}')">Remove</button>
</div>
</td>
</tr>`).join('') || '<tr><td colspan="5" class="empty">No matching student records.</td></tr>';
}
function openStudent(id) {
    let s = db.students.find(x => x.id === id);
    showModal(id ? 'Edit student' : 'Add student',
 `<form onsubmit="saveStudent(event,'${id || ''}')">
<div class="formgrid">
<div class="field">
<label>Student ID</label>
<input name="sid" required value="${s?.id || ''}" ${id ? 'readonly' : ''}>
</div>
<div class="field">
<label>Full name</label>
<input name="name" required value="${s?.name || ''}">
</div>
<div class="field">
<label>Grade level</label>
<select name="grade">${levels.map(x => `<option ${s?.grade === x ? 'selected' : ''}>${x}</option>`).join('')}</select>
</div>
<div class="field">
<label>Section</label>
<input name="section" required value="${s?.section || 'A'}">
</div>
<div class="field full">
<label>Email address</label>
<input name="email" type="email" value="${s?.email || ''}">
</div>
<div class="field">
<label>Status</label>
<select name="status">
<option ${s?.status !== 'Archived' ? 'selected' : ''}>Active</option>
<option ${s?.status === 'Archived' ? 'selected' : ''}>Archived</option>
</select>
</div>
</div>
<div style="display:flex;justify-content:flex-end;gap:8px;margin-top:18px">
<button type="button" class="btn secondary" onclick="closeModal()">Cancel</button>
<button class="btn">Save student</button>
</div>
</form>`);
}
function saveStudent(event,
 id) {
    event.preventDefault();
    const form = new FormData(event.target);
    const existing = db.students.find(student => student.id === id);
    const student = {
        id: String(form.get('sid') || '').trim(),
        name: String(form.get('name') || '').trim(),
        grade: String(form.get('grade') || ''),
        section: String(form.get('section') || '').trim(),
        email: String(form.get('email') || '').trim(),
        avg: existing?.avg ?? null,
        status: String(form.get('status') || 'Active'),
        risk: existing?.risk || 'Not evaluated',
        factor: existing?.factor || 'Awaiting assessment data',
        notes: existing?.notes || '',
    };
    if (!validateAcademic(event.target,
 student) || !recordAllowed(student)) {
        return;
    }
    if (id) {
        const index = db.students.findIndex(record => record.id === id);
        const previous = db.students[index];
        const moved = previous.grade !== student.grade ||
            previous.section !== student.section;
        const hasScores = Object.keys(db.scores).some(key => key.startsWith(id + '|'));
        if (moved && hasScores) {
            toast('Cannot move a student with existing scores.');
            return;
        }
        db.students[index] = { ...previous,
            ...student };
    }
    else {
        if (db.students.some(record => record.id === student.id)) {
            toast('Student ID already exists.');
            return;
        }
        db.students.push(student);
    }
    saveDB();
    log(id ? 'Student updated' : 'Student added',
 student.id,
 student.name);
    closeModal();
    renderStudents();
    renderDashboard();
    renderAnalytics();
    renderRisk();
    toast('Student record saved.');
}
function removeStudent(id) {
    const st = db.students.find(x => x.id === id);
    if (!st)
        return;
    showModal('Remove student?',
 `<p class="modal-copy">Remove <b>${st.name}</b> (${st.id}) from this local workspace? Their saved scores and review notes will also be removed. This cannot be undone.</p>
<div class="modal-actions">
<button type="button" class="btn secondary" onclick="closeModal()">Cancel</button>
<button type="button" class="btn danger" onclick="confirmRemoveStudent('${id}')">Remove student</button>
</div>`);
}
function confirmRemoveStudent(id) {
    const st = db.students.find(x => x.id === id);
    if (!st)
        return;
    db.students = db.students.filter(x => x.id !== id);
    for (const key of Object.keys(db.scores))
        if (key.startsWith(id + '|'))
            delete db.scores[key];
    delete db.reviews[id];
    saveDB();
    log('Student removed',
 id,
 st.name + ' and associated local scores/review');
    closeModal();
    renderStudents();
    renderDashboard();
    renderRisk();
    toast('Student and associated local records removed.');
}
function viewStudent(id) {
    currentStudent = id;
    let s = db.students.find(x => x.id === id);
    if (!s)
        return;
    $('profileName').textContent = s.name;
    $('profileMeta').textContent = s.id + ' · ' + s.grade + '-' + s.section;
    $('profileKV').innerHTML = [['Student ID',
            s.id],
        ['Grade & section',
            s.grade + ' · ' + s.section],
        ['Email',
            s.email || 'Not provided'],
        ['Status',
            s.status]].map(x => `<div>
<small>${x[0]}</small>
<b>${x[1]}</b>
</div>`).join('');
    $('profileTabContent').textContent = s.notes || 'No teacher notes recorded.';
    go('studentDetail');
}
function editCurrentStudent() {
    openStudent(currentStudent);
}
function profileTab(element,
 tab) {
    if (!element)
        return;
    element.parentElement.querySelectorAll('.tab').forEach(item => item.classList.remove('active'));
    element.classList.add('active');
    const student = db.students.find(record => record.id === currentStudent);
    if (!student)
        return;
    if (tab === 'grades') {
        const average = studentAcademicAverage(student,
 insightQuarter());
        $('profileTabContent').innerHTML = `
            <div class="listitem">
                <div>
                    <b>Overall average</b>
                    <small>${insightQuarter()} academic summary</small>
                </div>
                <b>${average === null ? 'Not evaluated' : average.toFixed(1) + '%'}</b>
            </div>`;
        return;
    }
    $('profileTabContent').innerHTML = `
        <p class="muted" style="font-size:11px;line-height:1.6">
            ${student.notes || 'No teacher notes recorded.'}
        </p>`;
}
function academicClassesForStudent(student,
 sourceClasses = db.classes) {
    return sourceClasses.filter(classRecord => classRecord.grade === student.grade &&
        classRecord.section === student.section &&
        classStudents(classRecord).some(member => member.id === student.id));
}
function studentSubjectResults(student,
 quarter = insightQuarter(),
 classes = null) {
    const enrolledClasses = (classes || academicClassesForStudent(student))
        .filter(classRecord => classStudents(classRecord).some(member => member.id === student.id));
    return enrolledClasses.map(classRecord => {
        const average = cumulativeGrade(student.id,
 classRecord.id,
 quarter);
        const assessments = db.assessments.filter(assessment => assessment.classId === classRecord.id &&
            (assessment.quarter || 'Q1') === quarter &&
            db.scores[student.id + '|' + assessment.id] !== undefined);
        return {
            classRecord,
            average,
            risk: insightRisk(average),
            assessmentCount: assessments.length,
        };
    });
}
function studentAcademicAverage(student,
 quarter = insightQuarter(),
 classes = null) {
    const results = studentSubjectResults(student,
 quarter,
 classes);
    const evaluated = results
        .map(result => result.average)
        .filter(value => value !== null && Number.isFinite(value));
    if (!evaluated.length)
        return null;
    const total = evaluated.reduce((sum,
 value) => sum + value,
 0);
    return Number((total / evaluated.length).toFixed(2));
}
function classAcademicAverage(classRecord,
 quarter = insightQuarter()) {
    const evaluated = classStudents(classRecord)
        .map(student => cumulativeGrade(student.id,
 classRecord.id,
 quarter))
        .filter(value => value !== null && Number.isFinite(value));
    if (!evaluated.length)
        return null;
    const total = evaluated.reduce((sum,
 value) => sum + value,
 0);
    return Number((total / evaluated.length).toFixed(2));
}
function riskForAverage(average) {
    if (average === null || average === undefined || !Number.isFinite(Number(average))) {
        return 'Not evaluated';
    }
    if (average < 75)
        return 'High';
    if (average < 83)
        return 'Moderate';
    return 'Low';
}
function insightQuarter() {
    return 'Q' + ((Number($('period')?.selectedIndex) || 0) + 1);
}
function insightClasses() {
    return db.classes.filter(classRecord => scoped(classRecord));
}
function insightRisk(average) {
    return riskForAverage(average);
}
function insightStudentClasses(student) {
    if (!recordAllowed(student))
        return [];
    return academicClassesForStudent(student);
}
function insightSubjectRows(student) {
    const results = studentSubjectResults(student,
 insightQuarter(),
 insightStudentClasses(student));
    const selectedSubject = $('insightSubject')?.value || '';
    return results.filter(result => !selectedSubject || result.classRecord.subject === selectedSubject);
}
function insightOverall(student) {
    return studentAcademicAverage(student,
 insightQuarter(),
 insightStudentClasses(student));
}
function setInsightStudent(id) {
    currentInsightStudentId = id;
    renderStudentInsights();

    const detailPanel = $('insightDetail');
    if (detailPanel) {
        detailPanel.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }
}
function renderStudentInsights() {
    const grade = $('insightGrade')?.value || '';
    const section = $('insightSection')?.value || '';
    const search = ($('insightSearch')?.value || '').trim().toLowerCase();
    const classes = insightClasses().filter(classRecord => (!grade || classRecord.grade === grade) &&
        (!section || classRecord.section === section));
    const eligibleIds = new Set(classes.flatMap(classRecord => classStudents(classRecord).map(student => student.id)));
    const eligibleStudents = db.students.filter(student => eligibleIds.has(student.id) &&
        student.status === 'Active' &&
        (!grade || student.grade === grade) &&
        (!section || student.section === section));
    const subjects = [...new Set(eligibleStudents.flatMap(student => insightStudentClasses(student).map(classRecord => classRecord.subject)))].sort();
    const subjectSelect = $('insightSubject');
    const previousSubject = subjectSelect.value;
    subjectSelect.innerHTML = '<option value="">All subjects</option>' +
        subjects.map(subject => `<option value="${subject}">${subject}</option>`).join('');
    if (subjects.includes(previousSubject)) {
        subjectSelect.value = previousSubject;
    }
    const selectedSubject = subjectSelect.value;
    const students = eligibleStudents
        .filter(student => !selectedSubject ||
        insightStudentClasses(student).some(classRecord => classRecord.subject === selectedSubject))
        .sort((a,
 b) => a.name.localeCompare(b.name));
    const visibleStudents = students.filter(student =>
        (student.name + ' ' + student.id).toLowerCase().includes(search)
    );

    if (!visibleStudents.some(student => student.id === currentInsightStudentId)) {
        currentInsightStudentId = null;
    }
    $('insightStudentCount').textContent =
        visibleStudents.length + ' student' + (visibleStudents.length === 1 ? '' : 's');
    $('insightStudentRows').innerHTML = visibleStudents.map(student => {
        const average = insightOverall(student);
        const risk = insightRisk(average);
        const review = db.reviews[student.id]?.status || 'For teacher review';
        return `<tr>
            <td>
                <b>${student.name}</b>
                <small style="display:block;color:#94a1b1;margin-top:3px">${student.id}</small>
            </td>
            <td>${student.grade} · ${student.section}</td>
            <td>${average === null ? '—' : average.toFixed(1) + '%'}</td>
            <td>${badge(risk)}</td>
            <td>${review}</td>
            <td>
                <button class="btn soft small" onclick="setInsightStudent('${student.id}')">
                    View details
                </button>
            </td>
        </tr>`;
    }).join('') || '<tr><td colspan="6" class="empty">No students match these filters in your accessible classes.</td></tr>';
    const selectedStudent = visibleStudents.find(
        student => student.id === currentInsightStudentId
    );

    if (!selectedStudent) {
        $('insightDetail').innerHTML = `
            <div class="card empty">
                Select “View details” beside a student to see their overall average,
                subject grades, and academic risk indicators.
            </div>`;
        return;
    }
    const allSubjectRows = insightSubjectRows(selectedStudent);
    const completeSubjectRows = studentSubjectResults(selectedStudent,
 insightQuarter(),
 insightStudentClasses(selectedStudent));
    const overallAverage = insightOverall(selectedStudent);
    const overallRisk = insightRisk(overallAverage);
    const evaluatedSubjects = completeSubjectRows.filter(row => row.average !== null);
    const subjectsNeedingAttention = evaluatedSubjects.filter(row => row.risk === 'High' || row.risk === 'Moderate').length;
    const review = db.reviews[selectedStudent.id] || {};
    const subjectRowsHtml = allSubjectRows.map(row => `
        <tr>
            <td>
<b>${row.classRecord.subject}</b>
</td>
            <td>${row.classRecord.grade}-${row.classRecord.section}</td>
            <td>${row.assessmentCount}</td>
            <td>${row.average === null ? 'Not evaluated' : row.average.toFixed(1) + '%'}</td>
            <td>${badge(row.risk)}</td>
        </tr>
    `).join('');
    $('insightDetail').innerHTML = `
        <div class="card">
            <div class="row">
                <div>
                    <h2 style="font-size:19px;margin:0 0 5px">${selectedStudent.name}</h2>
                    <p class="muted" style="font-size:11px;margin:0">
                        ${selectedStudent.id} · ${selectedStudent.grade}-${selectedStudent.section} · ${insightQuarter()} summary
                    </p>
                </div>
                <span class="badge blue">Student overview</span>
            </div>

            <div class="grid stats" style="margin:18px 0 10px">
                <div class="card">
                    <div class="stathead">Overall average</div>
                    <div class="statnum">${overallAverage === null ? '—' : overallAverage.toFixed(1) + '%'}</div>
                    <div class="trend">Mean of available subject averages</div>
                </div>
                <div class="card">
                    <div class="stathead">Overall risk</div>
                    <div class="statnum" style="font-size:21px">${badge(overallRisk)}</div>
                    <div class="trend">Based on overall average</div>
                </div>
                <div class="card">
                    <div class="stathead">Subjects with grades</div>
                    <div class="statnum">${evaluatedSubjects.length}</div>
                    <div class="trend">Out of ${completeSubjectRows.length} enrolled subjects</div>
                </div>
                <div class="card">
                    <div class="stathead">Subjects needing attention</div>
                    <div class="statnum">${subjectsNeedingAttention}</div>
                    <div class="trend">High or moderate subject indicator</div>
                </div>
            </div>

            <div class="row" style="margin:16px 0 10px">
                <h3 class="title" style="margin:0">Grades and risk by subject</h3>
                <span class="muted" style="font-size:10px">
                    ${selectedSubject ? 'Filtered: ' + selectedSubject : 'All enrolled subjects'}
                </span>
            </div>
            <div class="tablewrap">
                <table>
                    <thead>
                        <tr>
                            <th>Subject</th>
                            <th>Class</th>
                            <th>Assessments recorded</th>
                            <th>Quarter average</th>
                            <th>Subject risk</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${subjectRowsHtml || '<tr><td colspan="5" class="empty">No subject records match the selected subject filter.</td></tr>'}
                    </tbody>
                </table>
            </div>

            <div class="kv">
                <div>
                    <small>Teacher support status</small>
                    <b>${review.status || 'For teacher review'}</b>
                </div>
                <div>
                    <small>Follow-up date</small>
                    <b>${review.date || 'Not scheduled'}</b>
                </div>
            </div>
            ${review.notes ? `
                <div class="notice" style="margin-top:14px">
                    <b>Teacher notes</b><br>${review.notes}
                </div>` : ''}
            <div style="display:flex;justify-content:flex-end;margin-top:15px">
                <button class="btn secondary small" onclick="openRisk('${selectedStudent.id}')">
                    Open risk review
                </button>
            </div>
        </div>`;
}
function renderClasses() {
    let q = ($('classSearch')?.value || '').toLowerCase(),
 g = $('classGrade')?.value || '',
 state = $('classStatus')?.value || 'Active';
    let arr = db.classes.filter(c => scoped(c) && (state === 'All' || (c.status || 'Active') === state) && (c.grade + ' ' + c.section + ' ' + c.subject + ' ' + c.teacher).toLowerCase().includes(q) && (!g || c.grade === g));
    $('classCards').innerHTML = arr.map(c => `<div class="card">
<div class="row">
<span class="badge blue">${c.id}</span>
<button class="btn secondary small" onclick="viewClass('${c.id}')">Details →</button>
</div>
<h3 style="font-size:17px;margin:17px 0 5px">${c.grade}-${c.section}</h3>
<div class="muted" style="font-size:11px">${c.subject} ${c.status === 'Archived' ? '<span class=\"badge gray\">Archived</span>' : ''}</div>
<div class="list" style="margin-top:15px">
<div class="listitem">
<span class="muted">Students</span>
<b>${classStudents(c).length}</b>
</div>
<div class="listitem">
<span class="muted">Teacher</span>
<b>${c.teacher}</b>
</div>
<div class="listitem">
<span class="muted">Room</span>
<b>${c.room}</b>
</div>
</div>
<div class="actions" style="margin-top:14px">
<button class="btn ${c.status === 'Archived' ? '' : 'secondary'} small" onclick="toggleClassArchive('${c.id}')">${c.status === 'Archived' ? 'Restore class' : 'Archive class'}</button>
</div>
</div>`).join('') || '<div class="card empty">No classes found.</div>';
}
function toggleClassArchive(id) {
    const c = getClass(id);
    if (!c)
        return;
    const next = c.status === 'Archived' ? 'Active' : 'Archived';
    showModal(next === 'Archived' ? 'Archive class?' : 'Restore class?',
 `<p class=\"modal-copy\">${next === 'Archived' ? 'Archive' : 'Restore'} <b>${c.grade}-${c.section} · ${c.subject}</b>? ${next === 'Archived' ? 'It will be hidden from active class and gradebook selectors. Existing assessments and scores will be retained.' : 'It will return to active class and gradebook selectors.'}</p>
<div class=\"modal-actions\">
<button type=\"button\" class=\"btn secondary\" onclick=\"closeModal()\">Cancel</button>
<button type=\"button\" class=\"btn\" onclick=\"confirmClassArchive('${id}','${next}')\">${next === 'Archived' ? 'Archive' : 'Restore'}</button>
</div>`);
}
function confirmClassArchive(id,
 status) {
    const c = getClass(id);
    if (!c)
        return;
    c.status = status;
    saveDB();
    log(status === 'Archived' ? 'Class archived' : 'Class restored',
 id,
 c.grade + '-' + c.section + ' · ' + c.subject);
    closeModal();
    renderClasses();
    fillClassSelects();
    renderDashboard();
    renderGradebook();
    toast(status === 'Archived' ? 'Class archived. Existing records were retained.' : 'Class restored.');
}
function nextClassId() {
    let n = 1,
 id;
    do {
        id = 'CLS-NEW-' + String(n++).padStart(3,
 '0');
    } while (db.classes.some(c => String(c.id).toLowerCase() === id.toLowerCase()));
    return id;
}
function openClass() {
    const teachers = db.users.filter(u => u.role === 'Teacher' && u.status !== 'Inactive');
    showModal('Create class',
 `<form id="classForm" onsubmit="saveClass(event)">
<div class="formgrid">
<div class="field">
<label for="newClassId">Class ID</label>
<input id="newClassId" name="id" required readonly value="${nextClassId()}">
</div>
<div class="field">
<label for="newClassGrade">Grade level</label>
<select id="newClassGrade" name="grade">${levels.map(x => `<option>${x}</option>`).join('')}</select>
</div>
<div class="field">
<label for="newClassSection">Section</label>
<input id="newClassSection" name="section" required value="A" maxlength="20">
</div>
<div class="field">
<label for="newClassSubject">Subject</label>
<input id="newClassSubject" name="subject" required list="jhsSubjects" placeholder="e.g. Mathematics">
<datalist id="jhsSubjects">${demoSubjects.map(x => `<option value="${x}">`).join('')}</datalist>
</div>
<div class="field">
<label for="newClassTeacher">Assigned teacher</label>
<select id="newClassTeacher" name="teacher" required>${teachers.map(t => `<option value="${t.name}" ${sessionUser?.role === 'Teacher' && t.name === sessionUser.name ? 'selected' : ''}>${t.name}</option>`).join('')}</select>
</div>
<div class="field">
<label for="newClassRoom">Room</label>
<input id="newClassRoom" name="room" value="TBA">
</div>
</div>
<div class="modal-actions">
<button type="button" class="btn secondary" onclick="closeModal()">Cancel</button>
<button class="btn" type="submit">Create class</button>
</div>
</form>`);
}
function saveClass(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const c = { id: String(f.get('id') || '').trim(),
        grade: String(f.get('grade') || ''),
        section: String(f.get('section') || '').trim(),
        subject: String(f.get('subject') || '').trim(),
        teacher: String(f.get('teacher') || '').trim(),
        teacherEmail: db.users.find(u => u.name === String(f.get('teacher') || '').trim())?.email || '',
        studentIds: [],
        status: 'Active',
        room: String(f.get('room') || 'TBA').trim() || 'TBA' };
    if (!validateAcademic(e.currentTarget,
 c))
        return;
    if (!c.section || !c.subject || !c.teacher) {
        toast('Complete all required class details.');
        return;
    }
    if (db.classes.some(x => String(x.id).trim().toLowerCase() === c.id.toLowerCase())) {
        c.id = nextClassId();
    }
    const duplicate = db.classes.some(x => x.grade === c.grade && String(x.section).trim().toLowerCase() === c.section.toLowerCase() && String(x.subject).trim().toLowerCase() === c.subject.toLowerCase());
    if (duplicate) {
        toast(`A ${c.subject} class already exists for ${c.grade}-${c.section}.`);
        return;
    }
    db.classes.push(c);
    saveDB();
    log('Class created',
 c.id,
 `${c.grade}-${c.section} · ${c.subject}`);
    closeModal();
    renderClasses();
    fillClassSelects();
    renderDashboard();
    toast('Class created and added to the workspace.');
}
function viewClass(id) {
    currentClass = id;
    let c = getClass(id);
    if (!c)
        return;
    $('classTitle').textContent = c.grade + '-' + c.section;
    $('classMeta').textContent = c.subject + ' · ' + c.id + ' · ' + c.room;
    const roster = classStudents(c);
    $('classRoster').innerHTML = `<div class="row" style="margin-bottom:12px">
<span class="muted">${roster.length} enrolled students</span>
<button class="btn small" onclick="openClassRosterAdd('${c.id}')">＋ Add student</button>
</div>` + (roster.length ? roster.map(s => `<div class="listitem">
<div class="student">
<div class="avatar">${initials(s.name)}</div>
<div>
<b>${s.name}</b>
<small>${s.id}</small>
</div>
</div>
<button class="btn danger small" onclick="removeStudentFromClass('${c.id}','${s.id}')">Remove</button>
</div>`).join('') : '<div class="empty">No students assigned to this class yet. Use Add student to build this class roster.</div>');
    $('classSummary').innerHTML = `<div class="kv">
<div>
<small>Subject</small>
<b>${c.subject}</b>
</div>
<div>
<small>Teacher</small>
<b>${c.teacher}</b>
</div>
<div>
<small>Enrolled</small>
<b>${classStudents(c).length}</b>
</div>
<div>
<small>Room</small>
<b>${c.room}</b>
</div>
</div>`;
    go('classDetail');
}
function openClassRosterAdd(classId) {
    const c = getClass(classId);
    if (!c)
        return;
    const enrolled = new Set(c.studentIds || []),
 available = db.students.filter(s => s.status === 'Active' && s.grade === c.grade && s.section === c.section && !enrolled.has(s.id));
    showModal('Add student to class',
 `<form onsubmit="addStudentToClass(event,'${classId}')">
<div class="field full">
<label for="rosterExistingStudent">Existing student in ${c.grade}-${c.section}</label>
<select id="rosterExistingStudent" name="studentId">
<option value="">Create a new student instead…</option>${available.map(s => `<option value="${s.id}">${s.name} · ${s.id}</option>`).join('')}</select>
<small>Existing students already enrolled in this class are not listed.</small>
</div>
<div class="field full">
<label for="rosterNewName">New student full name (if creating)</label>
<input id="rosterNewName" name="newName" placeholder="Full name">
</div>
<div class="field full">
<label for="rosterNewEmail">Email (optional)</label>
<input id="rosterNewEmail" name="newEmail" type="email" placeholder="student@example.com">
</div>
<div class="modal-actions">
<button type="button" class="btn secondary" onclick="closeModal()">Cancel</button>
<button class="btn">Add to class</button>
</div>
</form>`);
}
function addStudentToClass(e,
 classId) {
    e.preventDefault();
    const c = getClass(classId);
    if (!c)
        return;
    const f = new FormData(e.currentTarget),
 selected = String(f.get('studentId') || '').trim(),
 name = String(f.get('newName') || '').trim(),
 email = String(f.get('newEmail') || '').trim();
    if (!Array.isArray(c.studentIds))
        c.studentIds = classStudents(c).map(s => s.id);
    let student;
    if (selected) {
        student = db.students.find(s => s.id === selected);
        if (!student || student.grade !== c.grade || student.section !== c.section) {
            toast('Select a valid student from this class section.');
            return;
        }
    }
    else {
        if (!name) {
            $('rosterNewName').classList.add('validation-error');
            $('rosterNewName').setAttribute('aria-invalid',
 'true');
            $('rosterNewName').focus();
            toast('Choose an existing student or enter a name for a new student.');
            return;
        }
        let base = `STU-${c.grade.replace('Grade ',
 '')}${c.section}-`,
 n = 1,
 id;
        do {
            id = base + String(n++).padStart(3,
 '0');
        } while (db.students.some(s => s.id === id));
        student = { id,
            name,
            grade: c.grade,
            gradeLevel: c.grade,
            section: c.section,
            email,
            status: 'Active',
            avg: null,
            risk: 'Not evaluated',
            factor: 'Awaiting assessment data',
            notes: '' };
        db.students.push(student);
    }
    if (c.studentIds.includes(student.id)) {
        toast('This student is already enrolled in this class.');
        return;
    }
    c.studentIds.push(student.id);
    saveDB();
    log('Student enrolled in class',
 c.id,
 student.name + ' · ' + student.id);
    closeModal();
    viewClass(c.id);
    renderDashboard();
    renderGradebook();
    renderRisk();
    toast('Student added to this class and is now available in its gradebook.');
}
function removeStudentFromClass(classId,
 studentId) {
    const c = getClass(classId),
 st = db.students.find(s => s.id === studentId);
    if (!c || !st)
        return;
    showModal('Remove student from class?',
 `<p class="modal-copy">Remove <b>${st.name}</b> from <b>${c.grade}-${c.section} · ${c.subject}</b>? Their enrollment in other classes will remain. Scores for this class will be removed from this local workspace.</p>
<div class="modal-actions">
<button type="button" class="btn secondary" onclick="closeModal()">Cancel</button>
<button type="button" class="btn danger" onclick="confirmRemoveStudentFromClass('${classId}','${studentId}')">Remove from class</button>
</div>`);
}
function confirmRemoveStudentFromClass(classId,
 studentId) {
    const c = getClass(classId);
    if (!c)
        return;
    c.studentIds = (c.studentIds || []).filter(id => id !== studentId);
    const assessmentIds = new Set(db.assessments.filter(a => a.classId === classId).map(a => a.id));
    for (const key of Object.keys(db.scores)) {
        const [sid,
 aid] = key.split('|');
        if (sid === studentId && assessmentIds.has(aid))
            delete db.scores[key];
    }
    const stillEnrolled = db.classes.some(cl => (cl.studentIds || []).includes(studentId));
    if (!stillEnrolled) {
        const st = db.students.find(s => s.id === studentId);
        db.students = db.students.filter(s => s.id !== studentId);
        delete db.reviews[studentId];
        log('Student removed from workspace',
 studentId,
 st?.name || '');
    }
    saveDB();
    log('Student removed from class',
 classId,
 studentId + ' · ' + c.subject);
    closeModal();
    viewClass(classId);
    renderDashboard();
    renderGradebook();
    renderRisk();
    toast('Student removed from this class.');
}
function fillClassSelects() {
    ['gradeClass',
        'analyticsClass'].forEach(id => {
        let el = $(id),
 old = el.value;
        el.innerHTML = (id === 'analyticsClass' ? '<option value="">All classes</option>' : '') + db.classes.filter(c => scoped(c) && c.status !== 'Archived').map(c => `<option value="${c.id}">${c.grade}-${c.section} · ${c.subject}</option>`).join('');
        if ([...el.options].some(o => o.value === old))
            el.value = old;
    });
}
function currentQuarter() {
    const p = $('gradeQuarter')?.value || $('period')?.selectedIndex || 0;
    return String(p).startsWith('Q') ? p : 'Q' + (Number(p) + 1);
}
function categoryKey(category) {
    return category === 'Performance Task' ? 'performanceTask' : category === 'Quarterly Assessment' ? 'quarterlyAssessment' : 'writtenWork';
}
function cumulativeGrade(studentId,
 classId,
 quarter) {
    const cfg = db.gradingConfig || { writtenWork: 20,
        performanceTask: 60,
        quarterlyAssessment: 20 };
    const records = db.assessments.filter(a => a.classId === classId && (a.quarter || 'Q1') === quarter && db.scores[studentId + '|' + a.id] !== undefined);
    let weighted = 0,
 weightUsed = 0;
    for (const category of ['Written Work',
        'Performance Task',
        'Quarterly Assessment']) {
        const list = records.filter(a => a.category === category);
        if (!list.length)
            continue;
        const earned = list.reduce((n,
 a) => n + Number(db.scores[studentId + '|' + a.id] || 0),
 0),
 possible = list.reduce((n,
 a) => n + Number(a.max || 0),
 0);
        if (possible <= 0)
            continue;
        const weight = Number(cfg[categoryKey(category)] || 0);
        weighted += (earned / possible * 100) * weight;
        weightUsed += weight;
    }
    return weightUsed ? weighted / weightUsed : null;
}
function refreshStudentAverage(studentId,
 quarter = insightQuarter()) {
    const student = db.students.find(record => record.id === studentId);
    if (!student)
        return;
    const classes = academicClassesForStudent(student);
    const average = studentAcademicAverage(student,
 quarter,
 classes);
    student.avg = average;
    student.risk = riskForAverage(average);
    student.factor = average === null
        ? 'Awaiting assessment data'
        : average < 75
            ? 'Below-threshold academic average'
            : average < 83
                ? 'Monitor academic performance'
                : 'No current performance flag';
}
function renderGradebook() {
    fillClassSelects();
    let cid = $('gradeClass').value || db.classes.filter(scoped)[0]?.id;
    let quarter = $('gradeQuarter')?.value || 'Q1';
    let as = db.assessments.filter(a => a.classId === cid && (a.quarter || 'Q1') === quarter),
 af = $('gradeAssessment');
    let old = af.value;
    af.innerHTML = '<option value="">All assessments · Running average</option>' + as.map(a => `<option value="${a.id}">${a.name} · ${a.category}</option>`).join('');
    if ([...af.options].some(o => o.value === old))
        af.value = old;
    let selected = as.filter(a => !af.value || a.id === af.value),
 students = classStudents(getClass(cid) || {});
    const cumulative = !af.value;
    $('gradeRows').innerHTML = students.map(st => {
        if (cumulative) {
            const avg = cumulativeGrade(st.id,
 cid,
 quarter);
            return `<tr>
<td>
<b>${st.name}</b>
<small style="display:block;color:#94a1b1;margin-top:3px">${st.id}</small>
</td>
<td>Quarter running average</td>
<td>${avg === null ? '—' : avg.toFixed(2) + '%'}</td>
<td>—</td>
<td>${avg === null ? '—' : avg.toFixed(2) + '%'}</td>
<td>${studentAcademicAverage(st,
 quarter) === null ? '—' : studentAcademicAverage(st,
 quarter).toFixed(2) + '%'}</td>
<td>
<span class="badge blue">Cumulative</span>
</td>
</tr>`;
        }
        return selected.map(a => {
            let key = st.id + '|' + a.id,
 val = db.scores[key] ?? '';
            return `<tr>
<td>
<b>${st.name}</b>
<small style="display:block;color:#94a1b1;margin-top:3px">${st.id}</small>
</td>
<td>${a.name}</td>
<td>
<input aria-label="Score for ${st.name}" type="number" min="0" max="${a.max}" value="${val}" id="score-${key}" style="width:70px;padding:7px;border:1px solid var(--line);border-radius:7px">
</td>
<td>${a.max}</td>
<td>${val === '' ? '—' : (Number(val) / a.max * 100).toFixed(1) + '%'}</td>
<td>${studentAcademicAverage(st,
 quarter) === null ? '—' : studentAcademicAverage(st,
 quarter).toFixed(2) + '%'}</td>
<td>
<button class="btn soft small" onclick="saveScore('${key}',${a.max})">Save</button>
</td>
</tr>`;
        }).join('');
    }).join('') || '<tr><td colspan="7" class="empty">No students or assessments found for this class and quarter.</td></tr>';
    const head = $('gradeRows').closest('table').querySelector('thead');
    if (head)
        head.innerHTML = cumulative ? '<tr><th>Student</th><th>View</th><th>Running average</th><th>Max score</th><th>Quarter result</th><th>Overall summary</th><th>Mode</th></tr>' : '<tr><th>Student</th><th>Assessment</th><th>Score</th><th>Max score</th><th>Percentage</th><th>Computed average</th><th>Save</th></tr>';
}
function openAssessment() {
    fillClassSelects();
    const activeQuarter = $('gradeQuarter')?.value || 'Q1';
    showModal('Create assessment',
 `<form onsubmit="saveAssessment(event)">
<div class="formgrid">
<div class="field full">
<label for="assessmentName">Assessment title</label>
<input id="assessmentName" name="name" required placeholder="e.g. Chapter 2 Quiz">
</div>
<div class="field">
<label for="assessmentClass">Class</label>
<select id="assessmentClass" name="classId" required>${db.classes.filter(scoped).map(c => `<option value="${c.id}">${c.grade}-${c.section} · ${c.subject}</option>`).join('')}</select>
</div>
<div class="field">
<label for="assessmentCategory">Grading component</label>
<select id="assessmentCategory" name="category" required>
<option>Written Work</option>
<option>Performance Task</option>
<option>Quarterly Assessment</option>
</select>
</div>
<div class="field">
<label for="assessmentQuarter">Quarter</label>
<select id="assessmentQuarter" name="quarter" required>
<option value="Q1" ${activeQuarter === 'Q1' ? 'selected' : ''}>1st Quarter</option>
<option value="Q2" ${activeQuarter === 'Q2' ? 'selected' : ''}>2nd Quarter</option>
<option value="Q3" ${activeQuarter === 'Q3' ? 'selected' : ''}>3rd Quarter</option>
<option value="Q4" ${activeQuarter === 'Q4' ? 'selected' : ''}>4th Quarter</option>
</select>
</div>
<div class="field">
<label for="assessmentMax">Maximum score</label>
<input id="assessmentMax" type="number" name="max" min="1" required value="50">
</div>
<div class="field">
<label for="assessmentDate">Date</label>
<input id="assessmentDate" type="date" name="date" required value="2026-12-17">
</div>
</div>
<div class="modal-actions">
<button type="button" class="btn secondary" onclick="closeModal()">Cancel</button>
<button class="btn">Create assessment</button>
</div>
</form>`);
}
function saveAssessment(e) {
    e.preventDefault();
    let f = new FormData(e.target),
 a = { id: 'ASM-' + Date.now(),
        ...Object.fromEntries(f),
        max: Number(f.get('max')) };
    let c = getClass(a.classId);
    if (!c || !scoped(c)) {
        toast('Select a class assigned to your account.');
        return;
    }
    if (!a.name.trim() || !Number.isFinite(a.max) || a.max <= 0) {
        toast('Enter an assessment title and a valid maximum score.');
        return;
    }
    a.gradeLevel = c.grade;
    db.assessments.push(a);
    saveDB();
    log('Assessment created',
 a.id,
 a.name + ' · ' + a.quarter);
    closeModal();
    renderGradebook();
    toast('Assessment created.');
}
function saveScore(key,
 max) {
    let [sid0,
 aid] = key.split('|'),
 a = db.assessments.find(a => a.id === aid),
 c = getClass(a?.classId);
    if (!c || !scoped(c) || !classStudents(c).some(s => s.id === sid0))
        return;
    max = a.max;
    let input = $('score-' + key),
 v = input.value;
    if (v === '' || Number(v) < 0 || Number(v) > max) {
        input.classList.add('validation-error');
        input.setAttribute('aria-invalid',
 'true');
        input.focus();
        toast('Enter a valid score from 0 to ' + max + '.');
        return;
    }
    input.classList.remove('validation-error');
    input.removeAttribute('aria-invalid');
    db.scores[key] = Number(v);
    let sid = key.split('|')[0];
    refreshStudentAverage(sid,
 a.quarter || 'Q1');
    saveDB();
    log('Grade updated',
 key,
 `Score saved: ${v}/${max}`);
    renderGradebook();
    renderRisk();
    renderDashboard();
    renderAnalytics();
    if ($('studentInsights')?.classList.contains('active'))
        renderStudentInsights();
    toast('Score saved; cumulative averages and risk indicators refreshed.');
}
function renderAnalytics() {
    fillClassSelects();
    const selectedClassId = $('analyticsClass').value;
    const quarter = insightQuarter();
    const classes = db.classes.filter(classRecord => scoped(classRecord) &&
        classRecord.status !== 'Archived' &&
        (!selectedClassId || classRecord.id === selectedClassId));
    const studentMap = new Map();
    classes.forEach(classRecord => {
        classStudents(classRecord).forEach(student => {
            studentMap.set(student.id,
 student);
        });
    });
    const students = [...studentMap.values()];
    const snapshots = students.map(student => ({
        student,
        average: studentAcademicAverage(student,
 quarter,
 classes),
    }));
    const evaluated = snapshots.filter(item => item.average !== null);
    const schoolAverage = evaluated.length
        ? evaluated.reduce((sum,
 item) => sum + item.average,
 0) / evaluated.length
        : null;
    $('anaAvg').textContent = schoolAverage === null
        ? '—'
        : schoolAverage.toFixed(1) + '%';
    const classRankings = classes
        .map(classRecord => ({
        name: classRecord.grade + '-' + classRecord.section + ' · ' + classRecord.subject,
        average: classAcademicAverage(classRecord,
 quarter),
    }))
        .filter(item => item.average !== null)
        .sort((a,
 b) => b.average - a.average);
    $('anaHigh').textContent = classRankings[0]?.name || '—';
    const groups = [
        ['90–100',
            evaluated.filter(item => item.average >= 90).length],
        ['80–89',
            evaluated.filter(item => item.average >= 80 && item.average < 90).length],
        ['70–79',
            evaluated.filter(item => item.average >= 70 && item.average < 80).length],
        ['Below 70',
            evaluated.filter(item => item.average < 70).length],
    ];
    const maxCount = Math.max(1,
 ...groups.map(([,
 count]) => count));
    $('distribution').innerHTML = groups.map(([label,
 count]) => `
        <div class="barcol">
            <div class="bar" style="height:${count / maxCount * 85 + 5}%">
</div>
            <small>${label}</small>
            <small>${count}</small>
        </div>
    `).join('');
    const indicators = [
        ['Students analyzed',
            students.length],
        ['Students with recorded grades',
            evaluated.length],
        ['Average in selected classes',
            schoolAverage === null ? '—' : schoolAverage.toFixed(1) + '%'],
        ['Below 75',
            evaluated.filter(item => item.average < 75).length],
        ['High-risk indicators',
            evaluated.filter(item => riskForAverage(item.average) === 'High').length],
        ['Moderate indicators',
            evaluated.filter(item => riskForAverage(item.average) === 'Moderate').length],
    ];
    $('indicatorList').innerHTML = indicators.map(([label,
 value]) => `
        <div class="listitem">
            <b>${label}</b>
            <b>${value}</b>
        </div>
    `).join('');
}
function getRiskSnapshot(student,
 classId = null) {
    const quarter = insightQuarter();
    const average = classId
        ? cumulativeGrade(student.id,
 classId,
 quarter)
        : studentAcademicAverage(student,
 quarter);
    const risk = riskForAverage(average);
    const factor = average === null
        ? 'No recorded assessment scores for this period'
        : average < 75
            ? 'Below-threshold academic average'
            : average < 83
                ? 'Monitor academic performance'
                : 'No current performance flag';
    return { average,
        risk,
        factor };
}
function renderRisk() {
    const query = ($('riskSearch')?.value || '').toLowerCase();
    const selectedRisk = $('riskLevel')?.value || '';
    const grade = $('riskGrade')?.value || '';
    const section = $('riskSection')?.value || '';
    const subject = $('riskSubject')?.value || '';
    const matchingClasses = db.classes.filter(classRecord => scoped(classRecord) &&
        classRecord.status !== 'Archived' &&
        (!grade || classRecord.grade === grade) &&
        (!section || classRecord.section === section) &&
        (!subject || classRecord.subject === subject));
    const baseRows = db.students
        .filter(student => scoped(student) &&
        student.status === 'Active' &&
        (student.name + ' ' + student.id).toLowerCase().includes(query) &&
        (!grade || student.grade === grade) &&
        (!section || student.section === section))
        .map(student => {
        const enrolledClasses = matchingClasses.filter(classRecord => classStudents(classRecord).some(member => member.id === student.id));
        const selectedClass = subject
            ? enrolledClasses.find(classRecord => classRecord.subject === subject)
            : null;
        const snapshot = getRiskSnapshot(student,
 selectedClass?.id || null);
        return {
            student,
            classRecord: selectedClass,
            snapshot,
            enrolled: enrolledClasses.length > 0,
        };
    })
        .filter(row => row.enrolled &&
        (!subject || !!row.classRecord) &&
        (!subject || row.snapshot.average !== null));
    const visibleRows = baseRows.filter(row => (!selectedRisk || row.snapshot.risk === selectedRisk) &&
        (!riskReviewFilter ||
            (db.reviews[row.student.id]?.status || 'For teacher review') === 'For teacher review'));
    $('riskRows').innerHTML = visibleRows.map(({ student,
 classRecord,
 snapshot }) => `
        <tr>
            <td>
                <b>${student.name}</b>
                <small style="display:block;color:#94a1b1;margin-top:3px">${student.id}</small>
            </td>
            <td>${student.grade}-${student.section}</td>
            <td>${badge(snapshot.risk)}</td>
            <td>${snapshot.factor}</td>
            <td>${db.reviews[student.id]?.status || 'For teacher review'}</td>
            <td>
                <button class="btn soft small" onclick="openRisk('${student.id}','${classRecord?.id || ''}')">
                    Review
                </button>
            </td>
        </tr>
    `).join('') || '<tr><td colspan="6" class="empty">No matching students with recorded results for these filters.</td></tr>';
    const countRisk = risk => baseRows.filter(row => row.snapshot.risk === risk).length;
    $('riskHigh').textContent = countRisk('High');
    $('riskModerate').textContent = countRisk('Moderate');
    $('riskLow').textContent = countRisk('Low');
    $('riskReview').textContent = baseRows.filter(row => (db.reviews[row.student.id]?.status || 'For teacher review') === 'For teacher review').length;
}
function setRiskFilter(kind) {
    if (kind === 'review') {
        riskReviewFilter = !riskReviewFilter;
        if (riskReviewFilter)
            $('riskLevel').value = '';
    }
    else {
        riskReviewFilter = false;
        $('riskLevel').value = $('riskLevel').value === kind ? '' : kind;
    }
    renderRisk();
}
function updateRiskSections() {
    const grade = $('riskGrade')?.value || '';
    const sections = [...new Set(db.classes.filter(c => scoped(c) && c.status !== 'Archived' && (!grade || c.grade === grade)).map(c => c.section))].sort();
    const el = $('riskSection');
    if (!el)
        return;
    const old = el.value;
    el.innerHTML = '<option value="">All blocks</option>' + sections.map(v => `<option value="${v}">Block ${v}</option>`).join('');
    if (sections.includes(old))
        el.value = old;
    updateRiskSubjects();
}
function updateRiskSubjects() {
    const grade = $('riskGrade')?.value || '',
 section = $('riskSection')?.value || '';
    const subjects = [...new Set(db.classes.filter(c => scoped(c) && c.status !== 'Archived' && (!grade || c.grade === grade) && (!section || c.section === section)).map(c => c.subject))].sort();
    const el = $('riskSubject');
    if (!el)
        return;
    const old = el.value;
    el.innerHTML = '<option value="">All subjects</option>' + subjects.map(v => `<option>${v}</option>`).join('');
    if (subjects.includes(old))
        el.value = old;
    renderRisk();
}
function recalculateRisk() {
    const quarter = insightQuarter();
    db.students.filter(scoped).forEach(student => {
        refreshStudentAverage(student.id,
 quarter);
    });
    saveDB();
    log('Risk indicators recalculated',
 scopeLabel(),
 'Rule-based academic indicator review');
    renderRisk();
    renderDashboard();
    renderAnalytics();
    if ($('studentInsights')?.classList.contains('active')) {
        renderStudentInsights();
    }
    toast('Academic risk indicators updated for ' + quarter + '.');
}
function openRisk(id,
 classId = '') {
    currentRisk = id;
    currentRiskClassId = classId || null;
    let s = db.students.find(x => x.id === id);
    if (!s)
        return;
    let r = db.reviews[id] || {},
 snap = getRiskSnapshot(s,
 currentRiskClassId);
    $('riskStudentName').textContent = s.name;
    $('riskStudentMeta').textContent = s.id + ' · ' + s.grade + '-' + s.section + (currentRiskClassId ? ' · ' + getClass(currentRiskClassId)?.subject : '');
    $('riskStudentBadge').textContent = snap.risk + ' risk';
    $('riskStudentBadge').className = 'badge ' + (snap.risk === 'High' ? 'red' : snap.risk === 'Moderate' ? 'amber' : '');
    $('riskFactors').innerHTML = `<div class="listitem">
<div>
<b>${snap.factor}</b>
<small>${currentRiskClassId ? 'Subject-specific academic indicator' : 'Overall academic performance indicator'}</small>
</div>${badge(snap.risk)}</div>
<div class="listitem">
<div>
<b>${currentRiskClassId ? 'Subject average' : 'Overall average'}</b>
<small>${currentRiskClassId ? 'Recorded assessment results for this subject' : 'Grade summary'}</small>
</div>
<b>${snap.average === null ? 'Not evaluated' : snap.average.toFixed(1) + '%'}</b>
</div>`;
    $('reviewStatus').value = r.status || 'For teacher review';
    $('reviewNotes').value = r.notes || '';
    $('followDate').value = r.date || '';
    go('riskDetail');
}
function saveRiskReview() {
    db.reviews[currentRisk] = { status: $('reviewStatus').value,
        notes: $('reviewNotes').value,
        date: $('followDate').value,
        updatedAt: new Date().toISOString(),
        updatedBy: sessionUser?.name || 'Teacher' };
    saveDB();
    log('Risk review updated',
 currentRisk,
 db.reviews[currentRisk].status);
    toast('Teacher review saved.');
    go('risk');
}
function generateReport() {
    const visibleClasses = db.classes.filter(c => scoped(c) && c.status !== 'Archived'),
 grades = levels.map(g => `<option>${g}</option>`).join(''),
 subjects = [...new Set(visibleClasses.map(c => c.subject))].sort().map(x => `<option>${x}</option>`).join('');
    showModal('Generate report',
 `<p class="modal-copy">${role() === 'Teacher' ? 'This report will include only your assigned classes and students.' : 'This report will include records available to your role.'}</p>
<form onsubmit="submitReport(event)">
<div class="formgrid">
<div class="field full">
<label for="reportType">Report type</label>
<select id="reportType" name="type" required>
<option value="students">Student performance</option>
<option value="classes">Class performance</option>
<option value="risk">Risk monitoring</option>
<option value="grades">Gradebook / assessment results</option>
</select>
</div>
<div class="field">
<label for="reportGrade">Grade level</label>
<select id="reportGrade" name="grade" onchange="updateReportSections()">
<option value="">All year levels</option>${grades}</select>
</div>
<div class="field">
<label for="reportSection">Section / block</label>
<select id="reportSection" name="section">
<option value="">All sections</option>
<option>A</option>
<option>B</option>
</select>
</div>
<div class="field">
<label for="reportSubject">Subject</label>
<select id="reportSubject" name="subject">
<option value="">All subjects</option>${subjects}</select>
</div>
<div class="field">
<label for="reportQuarter">Grading period</label>
<select id="reportQuarter" name="quarter">
<option value="all">All quarters</option>
<option value="Q1">1st Quarter</option>
<option value="Q2">2nd Quarter</option>
<option value="Q3">3rd Quarter</option>
<option value="Q4">4th Quarter</option>
</select>
</div>
<div class="field">
<label for="reportFormat">Format</label>
<select id="reportFormat" name="format">
<option value="csv">CSV spreadsheet</option>
</select>
</div>
<div class="field full">
<label class="checkline">
<input type="checkbox" name="deidentified" checked> De-identify student information</label>
<small>Removes direct student names and IDs from supported report types.</small>
</div>
</div>
<div class="modal-actions">
<button type="button" class="btn secondary" onclick="closeModal()">Cancel</button>
<button class="btn">Generate report</button>
</div>
</form>`);
}
function updateReportSections() {
    const grade = $('reportGrade')?.value || '';
    const sections = [...new Set(db.classes.filter(c => scoped(c) && c.status !== 'Archived' && (!grade || c.grade === grade)).map(c => c.section))].sort();
    const el = $('reportSection');
    if (!el)
        return;
    el.innerHTML = '<option value="">All sections</option>' + sections.map(x => `<option value="${x}">Block ${x}</option>`).join('');
}
function submitReport(e) {
    e.preventDefault();
    const f = new FormData(e.target),
 filters = { type: f.get('type'),
        grade: f.get('grade') || '',
        section: f.get('section') || '',
        subject: f.get('subject') || '',
        teacher: role() === 'Teacher' ? sessionUser.name : '',
        quarter: f.get('quarter') || 'all',
        deidentified: f.get('deidentified') === 'on' };
    const rows = exportCSV(filters.type,
 { ...filters });
    if (!rows) {
        toast('No records are available for this report type and selected filters. Try another quarter or a broader grade, section, or subject.');
        return;
    }
    const scope = [filters.grade || 'All grades',
        filters.section ? 'Block ' + filters.section : 'All blocks',
        filters.subject || 'All subjects',
        role() === 'Teacher' ? 'My assigned classes' : 'All teachers',
        filters.quarter === 'all' ? 'All quarters' : filters.quarter].join(' · ');
    db.reports.unshift({ owner: sessionUser.email,
        name: filters.type + ' report · ' + scope + (filters.deidentified ? ' · De-identified' : ''),
        date: new Date().toLocaleString() });
    saveDB();
    log('Report generated',
 filters.type,
 scope);
    closeModal();
    renderReports();
    toast('Report generated and downloaded.');
}
function renderReports() {
    $('reportHistory').innerHTML = db.reports.filter(r => r.owner === sessionUser?.email).slice(0,
 8).map(r => `<div class="listitem">
<div>
<b>${r.name}</b>
<small>${r.date}</small>
</div>
<span class="badge blue">CSV</span>
</div>`).join('') || '<div class="empty">No reports generated yet.</div>';
}
function csvDownload(name,
 rows) {
    let csv = '\ufeff' + rows.map(r => r.map(v => '"' + String(v ?? '').replaceAll('"',
 '""') + '"').join(',')).join('\r\n'),
 blob = new Blob([csv],
 { type: 'text/csv;charset=utf-8;' }),
 url = URL.createObjectURL(blob),
 a = document.createElement('a');
    a.href = url;
    a.download = name + '.csv';
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url),
 1500);
    toast('CSV export downloaded.');
}
function exportCSV(type,
 options = {}) {
    const deidentified = !!options.deidentified;
    const grade = options.grade || '';
    const section = options.section || '';
    const subject = options.subject || '';
    const quarter = options.quarter || 'all';
    const classes = db.classes.filter(classRecord => (role() !== 'Teacher' ||
        classRecord.teacherEmail === sessionUser?.email ||
        classRecord.teacher === sessionUser?.name) &&
        (!grade || classRecord.grade === grade) &&
        (!section || classRecord.section === section) &&
        (!subject || classRecord.subject === subject));
    const enrolledIds = new Set(classes.flatMap(classRecord => classStudents(classRecord).map(student => student.id)));
    const students = db.students.filter(student => enrolledIds.has(student.id) &&
        student.status === 'Active' &&
        (!grade || student.grade === grade) &&
        (!section || student.section === section));
    const studentLabels = new Map(students.map((student,
 index) => [
        student.id,
        'Student ' + String(index + 1).padStart(3,
 '0'),
    ]));
    const studentName = student => deidentified ? studentLabels.get(student.id) || 'Student' : student.name;
    const studentId = student => deidentified ? '' : student.id;
    function reportAverage(student) {
        const relevantClasses = classes.filter(classRecord => classRecord.grade === student.grade &&
            classRecord.section === student.section &&
            classStudents(classRecord).some(member => member.id === student.id));
        const quarters = quarter === 'all'
            ? ['Q1',
                'Q2',
                'Q3',
                'Q4']
            : [quarter];
        const quarterAverages = quarters
            .map(period => studentAcademicAverage(student,
 period,
 relevantClasses))
            .filter(value => value !== null);
        if (!quarterAverages.length)
            return null;
        return quarterAverages.reduce((sum,
 value) => sum + value,
 0) /
            quarterAverages.length;
    }
    function reportRisk(student) {
        return riskForAverage(reportAverage(student));
    }
    const reportPeriod = quarter === 'all' ? 'All quarters' : quarter;
    let rows = [];
    let filename = 'igrade-' + type;
    if (type === 'students') {
        rows = [
            ['Student ID',
                'Student',
                'Grade',
                'Section',
                'Average',
                'Risk',
                'Status',
                'Report period'],
            ...students.map(student => {
                const average = reportAverage(student);
                return [
                    studentId(student),
                    studentName(student),
                    student.grade,
                    student.section,
                    average === null ? '' : average.toFixed(2),
                    reportRisk(student),
                    student.status,
                    reportPeriod,
                ];
            }),
        ];
    }
    else if (type === 'classes') {
        rows = [
            ['Class ID',
                'Grade',
                'Section',
                'Subject',
                'Teacher',
                'Room'],
            ...classes.map(classRecord => [
                deidentified ? '' : classRecord.id,
                classRecord.grade,
                classRecord.section,
                classRecord.subject,
                deidentified ? '' : classRecord.teacher,
                classRecord.room,
            ]),
        ];
    }
    else if (type === 'risk') {
        rows = [
            ['Student ID',
                'Student',
                'Grade',
                'Section',
                'Average',
                'Risk',
                'Indicator',
                'Review Status',
                'Report period'],
            ...students.map(student => {
                const average = reportAverage(student);
                const factor = average === null
                    ? 'No recorded assessment scores'
                    : average < 75
                        ? 'Below-threshold academic average'
                        : average < 83
                            ? 'Monitor academic performance'
                            : 'No current performance flag';
                return [
                    studentId(student),
                    studentName(student),
                    student.grade,
                    student.section,
                    average === null ? '' : average.toFixed(2),
                    reportRisk(student),
                    factor,
                    db.reviews[student.id]?.status || 'For teacher review',
                    reportPeriod,
                ];
            }),
        ];
    }
    else if (type === 'grades') {
        const selectedAssessments = db.assessments.filter(assessment => classes.some(classRecord => classRecord.id === assessment.classId) &&
            (quarter === 'all' || (assessment.quarter || 'Q1') === quarter));
        rows = [
            ['Student ID',
                'Student',
                'Grade',
                'Section',
                'Subject',
                'Quarter',
                'Assessment',
                'Component',
                'Score',
                'Maximum'],
            ...Object.entries(db.scores)
                .filter(([key]) => selectedAssessments.some(assessment => assessment.id === key.split('|')[1]) && students.some(student => student.id === key.split('|')[0]))
                .map(([key,
 score]) => {
                const student = db.students.find(item => item.id === key.split('|')[0]);
                const assessment = db.assessments.find(item => item.id === key.split('|')[1]);
                const classRecord = getClass(assessment.classId);
                return [
                    studentId(student),
                    studentName(student),
                    student.grade,
                    student.section,
                    classRecord?.subject || '',
                    assessment.quarter || 'Q1',
                    assessment.name,
                    assessment.category,
                    score,
                    assessment.max,
                ];
            }),
        ];
    }
    else {
        return null;
    }
    if (rows.length <= 1)
        return null;
    csvDownload(filename,
 rows);
    return rows;
}
function saveSettings() {
    const name = $('settingName').value.trim(),
 email = $('settingEmail').value.trim();
    const ww = Number($('weightWW')?.value),
 pt = Number($('weightPT')?.value),
 qa = Number($('weightQA')?.value);
    if (!name || !email || !$('settingEmail').checkValidity()) {
        for (const el of [$('settingName'),
            $('settingEmail')]) {
            const bad = !el.value.trim() || (el.id === 'settingEmail' && !el.checkValidity());
            el.classList.toggle('validation-error',
 bad);
            el.toggleAttribute('aria-invalid',
 bad);
        }
        toast('Enter a valid name and email address.');
        return;
    }
    const weightFields = [$('weightWW'),
        $('weightPT'),
        $('weightQA')];
    if ([ww,
        pt,
        qa].some(x => !Number.isFinite(x) || x < 0 || x > 100) || ww + pt + qa !== 100) {
        weightFields.forEach(el => {
            el.classList.add('validation-error');
            el.setAttribute('aria-invalid',
 'true');
        });
        toast('Grading component weights must be valid numbers totaling exactly 100%.');
        return;
    }
    weightFields.forEach(el => { el.classList.remove('validation-error'); el.removeAttribute('aria-invalid'); });
    const oldEmail = sessionUser.email;
    sessionUser.name = name;
    sessionUser.email = email;
    const account = db.users.find(u => u.email === oldEmail);
    if (account) {
        account.name = name;
        account.email = email;
    }
    db.classes.forEach(c => {
        if (c.teacherEmail === oldEmail || c.teacher === sessionUser.name) {
            c.teacher = name;
            c.teacherEmail = email;
        }
    });
    const demoRecord = demoUsers.find(u => u.email === oldEmail);
    if (demoRecord) {
        demoRecord.name = name;
        demoRecord.email = email;
    }
    db.gradingConfig = { writtenWork: ww,
        performanceTask: pt,
        quarterlyAssessment: qa };
    document.querySelector('#sideName').textContent = name;
    document.querySelector('.userbox .avatar').textContent = initials(name);
    document.querySelector('#dashboard h1').textContent = 'Good day, ' + name.split(' ')[0] + '.';
    saveDB();
    log('Profile and grading settings updated',
 'Settings',
 email + ' · weights ' + ww + '/' + pt + '/' + qa);
    toast('Settings saved.');
}
function resetDemo() {
    if (!confirm('Restore the original workspace records? This will discard changes made in this browser.'))
        return;
    db = migrate(structuredClone(seed));
    saveDB();
    log('Workspace records restored',
 'Workspace',
 'Restored default workspace records');
    toast('Workspace records restored.');
    go('dashboard');
}
function validateAcademic(form,
 o) {
    if (!levels.includes(o.grade)) {
        toast('Select a grade from 7 to 10.');
        return false;
    }
    o.gradeLevel = o.grade;
    o.academicCategory = 'JHS';
    delete o.curriculum;
    delete o.track;
    delete o.strand;
    return true;
}
function academicForm() { }
let modalReturnFocus = null;
function showModal(title,
 html) {
    modalReturnFocus = document.activeElement;
    $('modalTitle').textContent = title;
    $('modalBody').innerHTML = html;
    $('modalBack').classList.add('open');
    $('modalBack').setAttribute('aria-hidden',
 'false');
    $('modalBack').removeAttribute('inert');
    academicForm();
    setTimeout(() => { const first = $('modalBody').querySelector('input:not([readonly]),select,textarea,button'); (first || $('modalBack').querySelector('.close'))?.focus(); },
 0);
}
function closeModal() {
    if (!$('modalBack').classList.contains('open'))
        return;
    $('modalBack').classList.remove('open');
    $('modalBack').setAttribute('aria-hidden',
 'true');
    $('modalBack').setAttribute('inert',
 '');
    modalReturnFocus?.focus?.();
}
document.addEventListener('invalid',
 e => {
    const el = e.target;
    if (el.matches('input,select,textarea')) {
        el.classList.add('validation-error');
        el.setAttribute('aria-invalid',
 'true');
    }
},
 true);
document.addEventListener('submit',
 e => {
    const form = e.target;
    if (!(form instanceof HTMLFormElement))
        return;
    let first = null;
    form.querySelectorAll('input,select,textarea').forEach(el => {
        if (el.disabled)
            return;
        const invalid = (el.required && !String(el.value || '').trim()) || (el.type === 'email' && el.value && !el.checkValidity()) || (el.type === 'number' && el.value !== '' && !el.checkValidity());
        el.classList.toggle('validation-error',
 invalid);
        if (invalid) {
            el.setAttribute('aria-invalid',
 'true');
            first = first || el;
        }
        else {
            el.removeAttribute('aria-invalid');
        }
    });
    if (first) {
        e.preventDefault();
        first.focus();
        toast('Please complete the highlighted required fields.');
    }
},
 true);
document.addEventListener('input',
 e => {
    const el = e.target;
    if (el.matches('input,select,textarea')) {
        if ((!el.required || String(el.value || '').trim()) && el.checkValidity()) {
            el.classList.remove('validation-error');
            el.removeAttribute('aria-invalid');
        }
    }
});
document.addEventListener('change',
 e => {
    const el = e.target;
    if (el.matches('input,select,textarea') && el.checkValidity()) {
        el.classList.remove('validation-error');
        el.removeAttribute('aria-invalid');
    }
});
document.addEventListener('keydown',
 e => {
    if (!$('modalBack').classList.contains('open'))
        return;
    if (e.key === 'Escape') {
        e.preventDefault();
        closeModal();
        return;
    }
    if (e.key === 'Tab') {
        const items = [...$('modalBack').querySelectorAll('button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[href],[tabindex]:not([tabindex="-1"])')].filter(x => x.offsetParent !== null);
        if (!items.length)
            return;
        const first = items[0],
 last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
        }
        else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
        }
    }
});
function changeGradeQuarter() {
    const quarter = $('gradeQuarter')?.value || 'Q1';
    $('period').selectedIndex = Math.max(0,
 Number(quarter.slice(1)) - 1);
    refreshAll();
}
function refreshAll() {
    const q = 'Q' + (($('period')?.selectedIndex || 0) + 1);
    if ($('gradeQuarter'))
        $('gradeQuarter').value = q;
    renderDashboard();
    renderGradebook();
    renderAnalytics();
    renderRisk();
    if ($('studentInsights')?.classList.contains('active'))
        renderStudentInsights();
    toast('Grading period view updated.');
}
function demoAccount(email) {
    return (db.users || []).find(a => a.email.toLowerCase() === String(email || '').toLowerCase()) || null;
}
function enterPortal(u) {
    sessionUser = u;
    $('loginError').textContent = '';
    $('portal').hidden = true;
    document.querySelector('.app').hidden = false;
    if ($('roleSelect'))
        $('roleSelect').value = u.role;
    $('sideName').textContent = u.name;
    $('sideRole').textContent = u.role + ' account';
    document.querySelector('.userbox .avatar').textContent = initials(u.name);
    $('settingName').value = u.name;
    $('settingEmail').value = u.email;
    $('settingRole').value = u.role;
    document.querySelector('#dashboard h1').textContent = 'Good day, ' + u.name.split(' ')[0] + '.';
    document.querySelectorAll('.adminnav').forEach(n => n.classList.toggle('hide',
 u.role !== 'Administrator'));
    go('dashboard');
}
async function signIn(e) {
    e.preventDefault();
    const button = e.submitter;
    button.disabled = true;
    button.textContent = 'Signing in…';
    $('loginError').textContent = '';
    try {
        const email = $('loginEmail').value.trim();
        const account = demoAccount(email);
        if (!account || $('loginPassword').value !== 'iGrade26')
            throw new Error('Invalid email or password. Use the demo accounts listed in the README.');
        enterPortal(account);
        applyRoleUI();
        log('Signed in',
 'Account',
 account.role);
    }
    catch (error) {
        $('loginError').textContent = error.message || 'Unable to sign in.';
    }
    finally {
        button.disabled = false;
        button.textContent = 'Sign in →';
    }
}
function signOut() {
    showModal('Sign out?',
 `<p class="modal-copy">Are you sure you want to sign out of iGrade?</p>
<div class="modal-actions">
<button class="btn secondary" type="button" onclick="closeModal()">Cancel</button>
<button class="btn danger" type="button" onclick="confirmSignOut()">Sign out</button>
</div>`);
}
function confirmSignOut() {
    sessionUser = null;
    closeModal();
    document.querySelector('.app').hidden = true;
    $('portal').hidden = false;
    $('loginPassword').value = '';
    $('loginEmail').focus();
}
async function restoreSession() { }
function configUI() {
    if (!sessionUser)
        return;
    $('settingName').value = sessionUser.name;
    $('settingEmail').value = sessionUser.email;
    $('settingRole').value = sessionUser.role;
    $('weightWW').value = db.gradingConfig?.writtenWork ?? 20;
    $('weightPT').value = db.gradingConfig?.performanceTask ?? 60;
    $('weightQA').value = db.gradingConfig?.quarterlyAssessment ?? 20;
}
function role() {
    return sessionUser?.role || '';
}
function recordAllowed(o) {
    if (!o || !sessionUser)
        return false;
    if (role() !== 'Teacher')
        return true;
    return db.classes.some(c => (c.teacherEmail === sessionUser.email || c.teacher === sessionUser.name) && c.grade === o.grade && c.section === o.section && (!o.subject || c.id === o.id));
}
const pages = { Teacher: ['dashboard',
        'classes',
        'classDetail',
        'studentInsights',
        'gradebook',
        'analytics',
        'risk',
        'riskDetail',
        'reports',
        'settings'],
    'Academic Head': ['dashboard',
        'classes',
        'classDetail',
        'studentInsights',
        'gradebook',
        'analytics',
        'risk',
        'riskDetail',
        'reports',
        'settings'],
    Administrator: ['dashboard',
        'classes',
        'classDetail',
        'users',
        'audit',
        'settings'] };
function permit(roles) {
    if (roles.includes(role()))
        return true;
    toast('This action is not available for your role.');
    return false;
}
const originalGo = go;
go = function (id) {
    if (!pages[role()]?.includes(id))
        return;
    originalGo(id);
    applyRoleUI();
};
function applyRoleUI() {
    let r = role();
    document.querySelectorAll('.nav[data-go]').forEach(n => n.style.display = pages[r]?.includes(n.dataset.go) ? '' : 'none');
    document.querySelectorAll('.navlabel').forEach(n => {
        if (n.textContent.trim() === 'INTELLIGENCE')
            n.style.display = r === 'Administrator' ? 'none' : '';
    });
    let rules = { openStudent: ['Teacher',
            'Administrator'],
        editCurrentStudent: ['Teacher',
            'Administrator'],
        openClass: ['Teacher',
            'Administrator'],
        openAssessment: ['Teacher'],
        saveScore: ['Teacher'],
        recalculateRisk: ['Teacher'],
        saveRiskReview: ['Teacher'],
        resetDemo: ['Administrator'],
        openUser: ['Administrator'],
        toggleUser: ['Administrator'] };
    document.querySelectorAll('[onclick]').forEach(el => {
        let fn = el.getAttribute('onclick').split('(')[0];
        if (rules[fn])
            el.style.display = rules[fn].includes(r) ? '' : 'none';
        if (el.getAttribute('onclick') === "go('gradebook')")
            el.style.display = r === 'Teacher' ? '' : 'none';
    });
    document.querySelectorAll('#gradeRows input,#reviewStatus,#reviewNotes,#followDate').forEach(el => el.disabled = r !== 'Teacher');
}
function guard(name,
 roles,
 check) {
    let original = window[name];
    window[name] = function (...args) {
        if (!permit(roles) || check && !check(...args))
            return;
        let result = original.apply(this,
 args);
        applyRoleUI();
        return result;
    };
}
const academicRoles = ['Teacher',
    'Academic Head'],
 allRoles = [...academicRoles,
    'Administrator'];
const studentOK = id => recordAllowed(db.students.find(s => s.id === id));
guard('viewStudent',
 allRoles,
 studentOK);
guard('viewClass',
 allRoles,
 id => recordAllowed(getClass(id)));
guard('openStudent',
 ['Teacher',
    'Administrator'],
 id => !id || studentOK(id));
guard('saveStudent',
 ['Teacher',
    'Administrator'],
 (e,
 id) => {
    if (id && !studentOK(id)) {
        e.preventDefault();
        return false;
    }
    return true;
});
guard('openRisk',
 academicRoles,
 studentOK);
guard('saveRiskReview',
 ['Teacher'],
 () => studentOK(currentRisk));
for (let n of ['openAssessment',
    'saveAssessment',
    'saveScore',
    'recalculateRisk'])
    guard(n,
 ['Teacher']);
for (let n of ['openClass',
    'saveClass',
    'toggleClassArchive',
    'confirmClassArchive',
    'removeStudent',
    'confirmRemoveStudent',
    'openClassRosterAdd',
    'addStudentToClass',
    'removeStudentFromClass',
    'confirmRemoveStudentFromClass'])
    guard(n,
 ['Teacher',
        'Administrator']);
guard('resetDemo',
 ['Administrator']);
guard('generateReport',
 academicRoles);
guard('exportCSV',
 allRoles,
 type => type === 'audit' ? role() === 'Administrator' : academicRoles.includes(role()));
for (let n of ['renderStudents',
    'renderClasses',
    'renderGradebook',
    'renderRisk']) {
    let old = window[n];
    window[n] = function (...a) {
        old(...a);
        applyRoleUI();
    };
}
const academicDashboard = renderDashboard;
const dashboardOriginal = document.getElementById('dashboard').innerHTML;
renderDashboard = function () {
    let d = $('dashboard');
    if (role() === 'Administrator') {
        d.innerHTML = `<h1>System Overview</h1>
<p class="sub">Account administration and academic configuration</p>
<div class="grid stats">${[['User accounts',
                db.users.length],
            ['Active accounts',
                db.users.filter(u => u.status === 'Active').length],
            ['Student records',
                db.students.length],
            ['Class records',
                db.classes.length]].map(([k,
 v]) => `<div class="card"><div class="stathead">${k}</div><div class="statnum">${v}</div></div>`).join('')}</div>
<div class="card" style="margin-top:20px">
<h3>Administration</h3>
<p class="sub">Manage accounts, class assignments and system activity.</p>
<button class="btn" onclick="go('users')">User Management</button> <button class="btn secondary" onclick="go('audit')">Audit Trail</button>
</div>`;
        return;
    }
    if (!$('statStudents'))
        d.innerHTML = dashboardOriginal;
    academicDashboard();
    d.querySelector('h1').textContent = role() === 'Academic Head' ? 'Academic Overview' : 'Good day, ' + (sessionUser?.name.split(' ')[0] || 'Teacher') + '.';
    d.querySelector('.stathead').firstChild.textContent = role() === 'Academic Head' ? 'School-wide students ' : 'Assigned students ';
};
const oldSignIn = signIn;
signIn = async function (e) {
    if (!$('statStudents'))
        $('dashboard').innerHTML = dashboardOriginal;
    await oldSignIn(e);
};
saveDB();
if (!db.audit.length) {
    db.audit.unshift({ time: new Date().toLocaleString(),
        user: 'System',
        action: 'Workspace initialized',
        record: 'Workspace',
        detail: 'Initial workspace records loaded' });
    saveDB();
}
restoreSession();


/* =========================================================
   ABC Lead Generation — TO-BE design: all content in one place
   ========================================================= */
window.TOBE = {
  title: 'ABC Lead Generation',
  subtitle: 'The new way of working',
  tagline: 'One shared lead register replaces emailed spreadsheets. Rules check fit before anyone researches, people review only the exceptions, and no follow-up depends on memory.',

  chapters: [
    { id: 'part1', href: 'part1.html', num: '01', title: 'Company → Qualified lead', sub: 'TO-BE map, steps 1–8', icon: 'map', color: '#007aff' },
    { id: 'part2', href: 'part2.html', num: '02', title: 'Approval → Proposal', sub: 'TO-BE map, steps 9–15', icon: 'rocket', color: '#5856d6' },
    { id: 'exceptions', href: 'exceptions.html', num: '03', title: 'The Rule Deck', sub: '11 exceptions, 11 rules', icon: 'layers', color: '#ff9500' },
    { id: 'tested', href: 'tested.html', num: '04', title: 'Test Bench', sub: 'Real case records, re-run', icon: 'flask', color: '#34c759' },
    { id: 'changes', href: 'changes.html', num: '05', title: 'Six Changes', sub: 'Problem → change → why', icon: 'cube', color: '#af52de' },
    { id: 'roles', href: 'roles.html', num: '06', title: 'Roles & Lead Life', sub: 'Who does what, stages', icon: 'orbit', color: '#ff2d55' },
    { id: 'onepager', href: 'onepager.html', num: '07', title: 'One-Pager', sub: 'Whole TO-BE on the AS-IS flow', icon: 'flag', color: '#30b0c7' }
  ],

  principles: [
    { icon: 'register', t: 'One record, one truth', d: 'Every lead lives in one register with an owner, a status and a change log.' },
    { icon: 'rules', t: 'Check fit first', d: 'ABC’s 5 selection rules run before research, so no work is wasted.' },
    { icon: 'quality', t: 'Review exceptions', d: 'People handle only Amber, Red and borderline cases, not full sheets.' },
    { icon: 'bell', t: 'Follow-ups run themselves', d: 'Next dates, reminders and alerts are set the moment an outcome is logged.' }
  ],

  /* ---------------- PART 1 ---------------- */
  part1: {
    title: 'From company to qualified lead',
    kicker: 'Part 1, steps 1 to 8',
    lanes: [
      { name: 'Marketing Analyst', icon: 'analyst', kind: 'human' },
      { name: 'Lead Register', icon: 'register', kind: 'auto', tag: 'Automatic' },
      { name: 'Data Quality Specialist', icon: 'quality', kind: 'human' },
      { name: 'Marketing Manager', icon: 'manager', kind: 'human' }
    ],
    nodes: {
      n1: { lane: 0, col: 0, num: 1, kind: 'human', icon: 'plus', title: 'Add company', text: 'Company name + website from a directory' },
      n2: { lane: 1, col: 0, num: 2, kind: 'auto decision', icon: 'rules', title: 'Duplicates + 5 fit rules', text: 'Checked instantly by the register' },
      n3: { lane: 3, col: 0, num: 3, kind: 'human decision', icon: 'manager', title: 'Borderline? Manager decides', text: 'Only borderline companies, before research' },
      n4: { lane: 0, col: 1, num: 4, kind: 'human', icon: 'ai', title: 'Research decision-maker', text: 'AI drafts the profile, 20-min limit' },
      n5: { lane: 1, col: 2, num: 5, kind: 'auto decision', icon: 'target', title: 'Validate + score', text: 'Green → step 7, Amber/Red → step 6' },
      n6: { lane: 2, col: 2, num: 6, kind: 'human', icon: 'quality', title: 'Fix Amber / Red', text: 'Edited in the same record' },
      n7: { lane: 1, col: 3, num: 7, kind: 'auto decision', icon: 'gate', title: 'The gate', text: 'All required fields verified?' },
      n8: { lane: 1, col: 4, num: 8, kind: 'auto', icon: 'rank', title: 'Segment, rank, queue', text: 'Ready for Manager review' },
      tNext: { lane: 1, col: 5, portal: true, icon: 'next', title: 'Continue to Part 2', text: 'Manager review →', href: 'part2.html' },
      tMerged: { exit: true, fx: 400, fy: 520, z: 120, tone: 'neutral', icon: 'merge', title: 'Merged', text: 'Same domain → existing record', tag: 'Side exit' },
      tClosed: { exit: true, fx: 400, fy: 680, z: 120, tone: 'bad', icon: 'x', title: 'Closed (not fit)', text: 'Closed with a reason, no research', tag: 'Side exit' },
      tReject: { exit: true, fx: 130, fy: 1010, z: 120, tone: 'bad', icon: 'x', title: 'Closed', text: 'Manager rules it out', tag: 'Side exit' },
      tPending: { exit: true, fx: 300, fy: -120, z: 120, tone: 'warn', icon: 'pause', title: 'Contact pending', text: 'Retried in 2 weeks', tag: 'Parked' }
    },
    edges: {
      e12: { from: 'n1', to: 'n2', a: 'b', b: 't' },
      e23: { from: 'n2', to: 'n3', a: 'b', b: 't', label: 'Borderline', tone: 'amber', lp: [130, 580] },
      e24: { from: 'n2', to: 'n4', a: 'r', b: 'b', db: -50, label: 'Fit', tone: 'green', lp: [380, 340] },
      e34: { from: 'n3', to: 'n4', a: 'r', b: 'b', db: 50, label: 'Approved', tone: 'green', lp: [430, 820] },
      e45: { from: 'n4', to: 'n5', a: 'r', b: 't' },
      e56: { from: 'n5', to: 'n6', a: 'b', b: 't', label: 'Amber / Red', tone: 'amber' },
      e57: { from: 'n5', to: 'n7', a: 'r', b: 'l', label: 'Green', tone: 'green' },
      e67: { from: 'n6', to: 'n7', a: 'r', b: 'b' },
      e74: { from: 'n7', to: 'n4', a: 't', b: 't', via: [[1390, -40], [550, -40]], label: 'No → back to step 4', tone: 'red', dashed: true, lp: [970, -40] },
      e78: { from: 'n7', to: 'n8', a: 'r', b: 'l', label: 'Yes', tone: 'green' },
      e8n: { from: 'n8', to: 'tNext', a: 'r', b: 'l', tone: 'portal' },
      e2m: { from: 'n2', to: 'tMerged', a: 'b', da: 80, b: 'l', via: [[210, 520]], label: 'Duplicate', tone: 'muted', dashed: true, lp: [260, 470] },
      e2c: { from: 'n2', to: 'tClosed', a: 'b', da: 80, b: 'l', via: [[210, 680]], label: 'Fails', tone: 'red', dashed: true, lp: [260, 680] },
      e3r: { from: 'n3', to: 'tReject', a: 'b', b: 't', label: 'Rejected', tone: 'red', dashed: true },
      e4p: { from: 'n4', to: 'tPending', a: 't', da: -70, b: 'r', label: 'No contact', tone: 'amber', dashed: true }
    },
    steps: [
      { show: ['n1'], focus: 'n1', role: 'Marketing Analyst', title: 'Add the company — nothing more',
        body: 'The Analyst only enters a company name and website from a directory. No spreadsheet, no research yet. The lead is born as one record in the shared Lead Register.',
        chips: ['1 record per lead', 'Owner + status + change log'],
        before: 'Analyst built a full spreadsheet row, then emailed the file around.' },
      { show: ['n2', 'e12'], focus: 'n2', role: 'Lead Register, automatic', title: 'Duplicates and the 5 fit rules run instantly',
        body: 'The register matches the website domain against existing leads, then applies ABC’s five selection rules. Explore each path below — only “Fit” goes straight on to research.',
        rules: ['Target sector', 'Operations in India', 'More than 200 employees', 'Has a website', 'Currently operating'],
        choices: [
          { label: 'Fit', tone: 'green', reveal: [], note: 'Passes all 5 rules → moves to research (step 4).' },
          { label: 'Duplicate', tone: 'muted', reveal: ['tMerged', 'e2m'], note: 'Same website domain → merged into the existing record.' },
          { label: 'Fails a rule', tone: 'red', reveal: ['tClosed', 'e2c'], note: 'Closed with a reason, before anyone spends time on research.' }
        ],
        before: 'Rules were checked after research — non-fit leads even reached Sales.' },
      { show: ['n3', 'e23'], focus: 'n3', role: 'Marketing Manager', title: 'Only borderline cases reach the Manager',
        body: 'If a company is borderline on the rules, the Manager gets a one-line decision request — before any research is done, so research is never wasted.',
        choices: [
          { label: 'Approved', tone: 'green', reveal: [], note: 'Joins the research queue at step 4.' },
          { label: 'Rejected', tone: 'red', reveal: ['tReject', 'e3r'], note: 'Closed with a reason that feeds monthly rule reviews.' }
        ],
        before: 'Manager reviewed full spreadsheets, after the research work was done.' },
      { show: ['n4', 'e24', 'e34'], focus: 'n4', role: 'Marketing Analyst + AI', title: 'Research the decision-maker, with a time box',
        body: 'AI drafts the company profile, likely decision-makers and a “why fit” note from public sources. The Analyst confirms it, adds a source, and works to a 20-minute limit.',
        chips: ['AI drafts, person confirms', '20-minute limit', 'Source required'],
        choices: [
          { label: 'Contact found', tone: 'green', reveal: [], note: 'The record moves to validation.' },
          { label: 'Not found in 20 min', tone: 'amber', reveal: ['tPending', 'e4p'], note: 'Parked as “Contact pending” and retried in 2 weeks.' }
        ],
        before: '15–20 minutes per company, with vague or missing sources.' },
      { show: ['n5', 'e45'], focus: 'n5', role: 'Lead Register, automatic', title: 'Validate and score every field',
        body: 'Required fields, email format and domain are checked by the register, which scores the record. Green records skip straight to the gate; Amber and Red go to Data Quality.',
        chips: ['Green → step 7', 'Amber / Red → step 6'],
        before: 'Days of manual checking; the same details checked again and again.' },
      { show: ['n6', 'e56'], focus: 'n6', role: 'Data Quality Specialist', title: 'Fix only what is flagged — in the same record',
        body: 'The Data Quality Specialist only touches Amber and Red records, and edits them in place. Nobody compares two versions of a file any more.',
        chips: ['Exceptions only', 'No file comparison'],
        before: 'Checked full sheets, then compared them against the Analyst’s copy.' },
      { show: ['n7', 'e57', 'e67'], focus: 'n7', role: 'Lead Register, automatic', title: 'A hard gate before Sales',
        body: 'Step 7 is a hard gate: a lead with missing or unverified information can never reach Sales. If something is missing, it goes back to research.',
        choices: [
          { label: 'Yes — all verified', tone: 'green', reveal: [], note: 'Continues to segmentation and ranking.' },
          { label: 'No — something missing', tone: 'red', reveal: ['e74'], note: 'Loops back to step 4 for more research.' }
        ],
        before: 'Leads with missing emails were contacted anyway.' },
      { show: ['n8', 'e78', 'tNext', 'e8n'], focus: 'n8', role: 'Lead Register, automatic', title: 'Segmented, ranked, queued',
        body: 'Qualified leads are segmented, ranked and added to the Manager’s review queue with a one-line “why fit” note. Part 2 takes it from here.',
        chips: ['Ranked queue', '“Why fit” note attached'],
        before: 'A full list emailed to the Manager — and left waiting during travel.' }
    ]
  },

  /* ---------------- PART 2 ---------------- */
  part2: {
    title: 'From approval to proposal',
    kicker: 'Part 2, steps 9 to 15',
    lanes: [
      { name: 'Marketing Manager', icon: 'manager', kind: 'human' },
      { name: 'Lead Register', icon: 'register', kind: 'auto', tag: 'Automatic' },
      { name: 'Sales Representative', icon: 'sales', kind: 'human' },
      { name: 'Data Quality Specialist', icon: 'quality', kind: 'human' }
    ],
    nodes: {
      tPrev: { lane: 1, col: -1, portal: true, icon: 'prev', title: 'From Part 1', text: '← the gate (step 8)', href: 'part1.html' },
      n9: { lane: 1, col: 0, num: 9, kind: 'auto', icon: 'queue', title: 'Review queue', text: 'Ready leads + “why fit” note' },
      n10: { lane: 0, col: 0, num: 10, kind: 'human decision', icon: 'manager', title: 'Approve the batch', text: 'Green in bulk, Amber one by one' },
      n11: { lane: 1, col: 1, num: 11, kind: 'auto', icon: 'owner', title: 'Assign owner', text: 'First contact due in 2 days' },
      n12: { lane: 2, col: 1, num: 12, kind: 'human', icon: 'mail', title: 'Contact the lead', text: 'AI-drafted message, edited + sent' },
      n13: { lane: 2, col: 2, num: 13, kind: 'human decision', icon: 'branch', title: 'Log outcome', text: 'One click: which result?' },
      n14a: { lane: 0, col: 3, num: 14, kind: 'human', icon: 'star', title: 'Interested', text: 'Manager alerted, proposal ≤ 3 days' },
      n14b: { lane: 1, col: 3, kind: 'auto', icon: 'bell', title: 'No reply / not now', text: 'Reminders, up to 3 touches' },
      n14c: { lane: 3, col: 3, kind: 'human', icon: 'refresh', title: 'Bounced / moved', text: 'Re-verify the contact' },
      n15: { lane: 1, col: 4, num: 15, kind: 'auto', icon: 'chart', title: 'Won / Lost + reason', text: 'Feeds the live dashboard' },
      tDeputy: { exit: true, fx: 130, fy: -120, z: 120, tone: 'warn', icon: 'deputy', title: 'Deputy approver', text: 'Queue waits > 2 working days', tag: 'Escalation' },
      tReturn: { exit: true, fx: -300, fy: 100, z: 120, tone: 'bad', icon: 'back', title: 'Returned', text: 'Back to step 4 in Part 1', tag: 'Loops back' },
      tNurture: { exit: true, fx: 1760, fy: 620, z: 120, tone: 'neutral', icon: 'clock', title: 'Nurture list', text: 'Revisited in 6 months', tag: 'Side exit' }
    },
    edges: {
      ep9: { from: 'tPrev', to: 'n9', a: 'r', b: 'l', tone: 'portal' },
      e910: { from: 'n9', to: 'n10', a: 't', b: 'b' },
      e10d: { from: 'n10', to: 'tDeputy', a: 't', b: 'b', label: '> 2 days', tone: 'amber', dashed: true },
      e10r: { from: 'n10', to: 'tReturn', a: 'l', b: 'r', label: 'Returned', tone: 'red', dashed: true },
      e1011: { from: 'n10', to: 'n11', a: 'r', b: 't', label: 'Approved', tone: 'green' },
      e1112: { from: 'n11', to: 'n12', a: 'b', b: 't' },
      e1213: { from: 'n12', to: 'n13', a: 'r', b: 'l' },
      e13a: { from: 'n13', to: 'n14a', a: 'r', b: 'l', mx: 1180, label: 'Interested', tone: 'green', lp: [1180, 220] },
      e13b: { from: 'n13', to: 'n14b', a: 'r', b: 'l', mx: 1180, label: 'No reply', tone: 'amber', lp: [1180, 440] },
      e13c: { from: 'n13', to: 'n14c', a: 'r', b: 'l', mx: 1180, label: 'Bounced', tone: 'red', lp: [1180, 720] },
      e14c12: { from: 'n14c', to: 'n12', a: 'b', b: 'b', via: [[1390, 980], [550, 980]], label: 'Re-verified → same Sales owner', tone: 'amber', dashed: true, lp: [970, 980] },
      e14b: { from: 'n14b', to: 'tNurture', a: 'b', b: 'l', label: 'After 3 touches', tone: 'muted', dashed: true },
      e14a15: { from: 'n14a', to: 'n15', a: 'r', b: 't' }
    },
    steps: [
      { show: ['tPrev', 'ep9', 'n9'], focus: 'n9', role: 'Lead Register, automatic', title: 'A short queue, not a spreadsheet',
        body: 'Part 2 starts when a lead passes the gate. The Manager gets a short review queue of ready leads only — each with a one-line note on why it fits.',
        chips: ['Only ready leads', '“Why fit” note'],
        before: 'The Manager received full sheets to review line by line.' },
      { show: ['n10', 'e910'], focus: 'n10', role: 'Marketing Manager', title: 'Batch-approve Green, check Amber',
        body: 'Green leads can be approved together; Amber leads are checked one by one. If the queue waits more than 2 working days, it moves to a named deputy — travel no longer stops the process.',
        chips: ['2-day limit', 'Named deputy'],
        choices: [
          { label: 'Approved', tone: 'green', reveal: [], note: 'Goes to the register for owner assignment.' },
          { label: 'Waits > 2 days', tone: 'amber', reveal: ['tDeputy', 'e10d'], note: 'Queue moves automatically to the deputy approver.' },
          { label: 'Returned', tone: 'red', reveal: ['tReturn', 'e10r'], note: 'Back to step 4 in Part 1 for more research.' }
        ],
        before: 'Lists waited for days while the Manager travelled.' },
      { show: ['n11', 'e1011'], focus: 'n11', role: 'Lead Register, automatic', title: 'An owner and a due date, instantly',
        body: 'The register assigns a Sales owner and sets the first-contact date: 2 days. Nobody has to remember to hand anything over.',
        chips: ['Owner assigned', 'First contact ≤ 2 days'],
        before: 'Handover by email; unclear who owned which lead.' },
      { show: ['n12', 'e1112'], focus: 'n12', role: 'Sales Representative + AI', title: 'Contact with an AI-drafted message',
        body: 'The rep opens the lead, edits the AI-drafted first message, sends it, and logs the outcome. Contacts older than 90 days are re-checked first.',
        chips: ['AI drafts, rep edits + sends', '90-day freshness check'],
        before: 'Messages written from scratch; stale contacts used.' },
      { show: ['n13', 'e1213'], focus: 'n13', role: 'Sales Representative', title: 'One click decides what happens next',
        body: 'The logged outcome decides the next step automatically. Open each result to see its path.',
        choices: [
          { label: 'Interested', tone: 'green', reveal: ['n14a', 'e13a'], note: 'Manager alerted right away — proposal within 3 days.' },
          { label: 'No reply / not now', tone: 'amber', reveal: ['n14b', 'e13b', 'tNurture', 'e14b'], note: 'Scheduled reminders, up to 3 touches, then the nurture list.' },
          { label: 'Bounced / moved', tone: 'red', reveal: ['n14c', 'e13c', 'e14c12'], note: 'Back to Data Quality to re-verify, then to the same Sales owner.' }
        ],
        before: '7 of 15 follow-ups overdue — 3 of them were Interested leads.' },
      { show: ['n14a', 'e13a', 'n14b', 'e13b', 'n14c', 'e13c', 'tNurture', 'e14b', 'e14c12'], focus: 'n14a', role: 'Every outcome has a path', title: 'Nothing relies on memory',
        body: 'Interested leads alert the Manager for a proposal within 3 days. No reply gets reminders for up to 3 touches before nurture. Bounced contacts are re-verified and returned to the same rep.',
        chips: ['Proposal ≤ 3 days', '3 touches', 'Overdue 2 days → Manager alert'],
        before: 'Follow-ups depended on each rep’s memory.' },
      { show: ['n15', 'e14a15'], focus: 'n15', role: 'Lead Register, automatic', title: 'Won / lost, with a reason, on a live dashboard',
        body: 'Won and lost results and their reasons feed a live dashboard that replaces the weekly email update. Not-interested reasons are reviewed monthly to refine the targeting rules.',
        chips: ['Live dashboard', 'Monthly rule review'],
        before: 'A weekly email update, already out of date when sent.' }
    ]
  },

  exceptions: [
    { k: 'Company is already in the register', r: 'Matched on website domain, merged into the existing record', o: 'Register', icon: 'merge' },
    { k: 'Fails a fit rule (e.g. under 200 staff)', r: 'Closed with a reason before any research starts', o: 'Register', icon: 'x' },
    { k: 'Borderline fit', r: 'One-line decision request sent to the Manager', o: 'Manager', icon: 'manager' },
    { k: 'No decision-maker found in 20 min', r: 'Parked as ‘Contact pending’, retried in 2 weeks', o: 'Analyst', icon: 'pause' },
    { k: 'Contact’s role is not on the target list', r: 'Amber: find a head-level contact, or Manager accepts', o: 'DQ / Manager', icon: 'warn' },
    { k: 'Manager away over 2 working days', r: 'Review queue moves to the named deputy', o: 'Register', icon: 'deputy' },
    { k: 'Contact data older than 90 days', r: 'Re-checked before the first message goes out', o: 'DQ', icon: 'clock' },
    { k: 'Email bounces or person has moved', r: 'Back to DQ to re-verify, then to the same Sales owner', o: 'Sales → DQ', icon: 'refresh' },
    { k: 'Follow-up overdue by 2 days', r: 'Reminder to the rep, then an alert to the Manager', o: 'Register', icon: 'bell' },
    { k: 'No reply after 3 touches', r: 'Moved to a nurture list, revisited in 6 months', o: 'Register', icon: 'clock' },
    { k: 'Not interested', r: 'Closed with reason; reasons reviewed monthly to refine rules', o: 'Sales / Manager', icon: 'chart' }
  ],

  tested: [
    { rec: 'Local Print House', meta: 'Printing, 75 staff', today: 'Marked ‘Approved, ready for Sales’', tobe: 'Fails sector and size rules: closed at step 2', stamp: 'CLOSED', tone: 'red', step: 2 },
    { rec: 'Style Homes', meta: '140 staff', today: 'Research already completed', tobe: 'Fails the over-200 rule: closed before research', stamp: 'CLOSED', tone: 'red', step: 2 },
    { rec: 'Alpha Motors / Alpha Motors Ltd.', meta: 'L002 + L009, alphamotors.in', today: 'Two records, two contact versions', tobe: 'Same domain: merged into L002, website version kept', stamp: 'MERGED', tone: 'blue', step: 2 },
    { rec: 'GreenBuild, Nova Manufacturing', meta: 'Email missing', today: 'Email missing; Nova contacted anyway', tobe: 'Amber: DQ fills the email; held at the gate', stamp: 'AMBER', tone: 'amber', step: 7 },
    { rec: 'Bright Retail', meta: 'Contact: HR Manager', today: 'Contacted', tobe: 'Role not on target list: Amber, Head HR sought', stamp: 'AMBER', tone: 'amber', step: 5 },
    { rec: 'AutoParts India', meta: '‘Contact not found’', today: '‘Contact not found’ with no next step', tobe: '‘Contact pending’ with a retry date', stamp: 'PENDING', tone: 'violet', step: 4 },
    { rec: '7 of 15 follow-ups overdue', meta: '3 of them Interested', today: 'Alpha Motors, HealthPlus and BuildRight left waiting', tobe: 'Daily reminders; overdue Interested leads alert the Manager', stamp: 'ALERT', tone: 'green', step: 14 }
  ],

  changes: [
    { c: 'One shared Lead Register', p: 'Spreadsheet versions, emailed files, comparing checked sheets', w: 'One record per lead with owner, status and change log', icon: 'register' },
    { c: 'Fit rules run before research', p: 'Rejections after research; non-fit leads reaching Sales', w: 'Guidelines applied to every company in seconds', icon: 'rules' },
    { c: 'AI-drafted research, 20-min limit, source required', p: '15–20 minutes per company; vague sources', w: 'AI drafts, the Analyst confirms; sources make checks quick', icon: 'ai' },
    { c: 'Checks at entry; DQ handles only Amber/Red', p: 'Days of checking; same details checked again; duplicates', w: 'Machines repeat checks, people handle exceptions', icon: 'quality' },
    { c: 'Short review queue, 2-day limit, deputy', p: 'Lists wait while Manager travels; full sheets to review', w: 'Manager sees only ready leads and why each fits', icon: 'queue' },
    { c: 'Set stages, auto dates, reminders, alerts', p: 'Missed follow-ups, outdated status, weekly delays', w: 'Nothing relies on memory; proposals start in days', icon: 'bell' }
  ],

  roles: [
    { id: 'ai', name: 'AI drafts', icon: 'ai', color: '#af52de', items: ['Company profiles', 'Likely decision-makers', 'The ‘why fit’ note', 'First emails', 'Public sources only'] },
    { id: 'rules', name: 'Rules check', icon: 'rules', color: '#34c759', items: ['Duplicates', 'The 5 fit rules', 'Required fields', 'Email format + domain', 'Follow-up dates', 'Overdue alerts'] },
    { id: 'people', name: 'People decide', icon: 'people', color: '#ff9500', items: ['Borderline fit', 'Amber records', 'Final approval', 'What is sent to prospects', 'Every proposal'] }
  ],

  assumptions: [
    'The register is a shared sheet or simple web app; no CRM or paid database.',
    'Nothing AI drafts is used until a person confirms it.',
    '20-minute research limit, from the Analyst’s 15–20 minute note.',
    'Time limits: review 2 working days, first contact 2 days, proposal 3 days.',
    'Up to 3 follow-up touches, a few working days apart.',
    'Contacts re-checked if older than 90 days; phone stays optional.',
    'The Manager names a deputy approver.'
  ],

  stages: ['New', 'Screened', 'Researching', 'Ready for review', 'Approved', 'Contacted', 'Interested', 'Proposal', 'Won / Lost'],
  stageInfo: {
    'New': 'Company name + website entered by the Analyst (step 1).',
    'Screened': 'Passed duplicate check and the 5 fit rules (step 2–3).',
    'Researching': 'Decision-maker research with AI draft, 20-min limit (step 4).',
    'Ready for review': 'Validated, through the gate, ranked in the queue (steps 5–9).',
    'Approved': 'Manager or deputy approved; owner assigned (steps 10–11).',
    'Contacted': 'First message sent and outcome logged (steps 12–13).',
    'Interested': 'Manager alerted; proposal clock starts (step 14).',
    'Proposal': 'Proposal sent within 3 days.',
    'Won / Lost': 'Result + reason logged; feeds the live dashboard (step 15).'
  },
  sideExits: [
    { name: 'Closed (not fit)', from: 1, tone: 'red' },
    { name: 'Contact pending', from: 2, tone: 'amber' },
    { name: 'Nurture', from: 5, tone: 'muted' }
  ],

  /* ---------------- ONE-PAGER (onepager.html) ----------------
     The flowchart keeps the AS-IS shapes exactly: Start, 7 process boxes, 2 decisions,
     Drop / Reject, End, 4 lanes. All TO-BE detail lives inside those shapes. */
  onepager: {
    title: 'ABC Lead Generation — TO-BE process on the unchanged AS-IS flow',
    subtitle: 'Every TO-BE enhancement operates inside existing steps, decision gates, hand-offs and shared templates/trackers. AI drafts, screens, clusters, diffs, flags and summarises; people make every commitment.',
    fidelity: '1 Start, 7 process steps, 2 decisions, 1 Drop / Reject, 1 End, 4 swimlanes — identical to “ABC Lead generation process AS-IS”',
    // lane order on the page (top → bottom)
    lanes: [
      { id: 'analyst', name: 'Marketing Analyst', icon: 'analyst', color: '#007aff' },
      { id: 'dq', name: 'Data Quality Specialist', icon: 'quality', color: '#30b0c7' },
      { id: 'manager', name: 'Marketing Manager', icon: 'manager', color: '#ff9500' },
      { id: 'sales', name: 'Sales Representative', icon: 'sales', color: '#ff2d55' }
    ],
    principles: [
      { icon: 'map', t: 'Strict flowchart fidelity', d: 'No extra boxes, diamonds or swimlanes are added to the AS-IS flowchart. Every TO-BE enhancement operates inside existing steps, decision gates, hand-offs and shared templates/trackers.' },
      { icon: 'manager', t: 'Dual Marketing Manager responsibilities', d: 'List & Segment Approval (screening and final lead sign-off, with async/exception handling during travel) is separated from Commercial Proposal Preparation, triggered as soon as prospects show interest instead of at sluggish end-of-week catch-ups.' },
      { icon: 'rules', t: 'Guideline & data hygiene enforcement', d: '5 sectors (Manufacturing, Automotive, Pharmaceuticals, Real Estate, Retail), operations in India, headcount > 200, active website, target roles (Head of HR, Head of Operations, Head of IT, CIO/CTO, Business Unit Head, Head of L&D). Out-of-scope entries, name variations and inconsistent number formats are caught before outreach.' },
      { icon: 'lock', t: 'Zero autonomous AI commits', d: 'AI drafts, screens, clusters duplicates, diffs files, flags overdue dates and prepares summaries. Approving companies/leads, accepting data changes, publishing lists, sending outreach, updating tracker statuses and issuing proposals all need explicit human review and action.' },
      { icon: 'bell', t: 'Timely follow-up & tracker discipline', d: 'Structured next-follow-up dates, overdue alerts relative to today, and logging prompts right after each interaction replace ad-hoc spreadsheet updates, so records stay accurate between weekly reviews.' }
    ],
    // col = position along the flow (0 = Start column); kind: start | process | decision | end | drop
    shapes: [
      { id: 'start', kind: 'start', lane: 'analyst', col: 0, title: 'Start' },
      { id: 's1', kind: 'process', lane: 'analyst', col: 1, num: 1, title: 'Identify target sectors & preliminary company list',
        friction: 'Manual directory browsing takes 15–20 min per company; research is wasted if companies are later rejected or out-of-scope businesses slip in.',
        ai: 'Drafting & filtering — scans public directory inputs against the 5 target sectors, India operations, > 200 employees and an active website; outputs a candidate list with a short “fit rationale” and policy-check flags on borderline or non-conforming records.',
        human: 'Analyst reviews the AI candidate list, checks edge cases and compiles the preliminary company list for approval.',
        guard: 'AI only ranks and flags candidates; the Marketing Analyst owns the preliminary list submitted for review.' },
      { id: 's2', kind: 'decision', lane: 'manager', col: 2, num: 2, title: 'Approve companies?', yes: 's3', no: 'drop', note: 'n2',
        friction: 'Travel or unavailability stalls approvals; full spreadsheets overload review; rejecting after research wastes effort.',
        ai: 'Review brief — compact approval view: company, sector, India location, employee count, website, one-line fit rationale, plus a warning tag on any record failing the selection guidelines.',
        human: 'Marketing Manager marks each company Yes (approve for deep research) or No (Drop / Reject) asynchronously — even while travelling — before costly contact research begins.',
        guard: 'AI never approves or rejects companies; No routes cleanly to Drop / Reject without triggering contact lookup.' },
      { id: 'drop', kind: 'drop', lane: 'manager', col: 2, title: 'Drop / Reject' },
      { id: 's3', kind: 'process', lane: 'analyst', col: 3, num: 3, title: 'Research details & contacts; email sheet',
        friction: 'Manual multi-source lookup and spreadsheet entry are slow and prone to typos, missing emails/phones and inconsistent formatting.',
        ai: 'Structured lookup & field validation — for Yes-approved companies, gathers company name, sector, India location, website, approx. employees, decision-maker name, job title, business email, phone (if available) and source; flags blank mandatory fields and format anomalies.',
        human: 'Analyst verifies source credibility, confirms decision-maker relevance, resolves or explicitly marks missing fields, and emails the standardised sheet to Data Quality.',
        guard: 'AI populates draft fields and completeness flags only; the Analyst verifies and sends the sheet.' },
      { id: 's4', kind: 'process', lane: 'dq', col: 4, num: 4, title: 'Verify info, fix errors, fill gaps & return sheet',
        friction: 'Checking takes several days; missing info and role changes; duplicate names with slight variations; re-checking basics across websites is tedious.',
        ai: 'Dedup, change flags & gap proposals — clusters likely duplicate names (legal suffix / spelling variants), flags possible role changes or email mismatches against public sources, proposes fills for missing attributes with source pointers.',
        human: 'Data Quality Specialist reviews clusters and fixes, merges true duplicates vs. distinct entities, confirms current roles and contacts, marks unresolved gaps, returns the sheet with structured change notes.',
        guard: 'AI never overwrites records or merges duplicates; the Specialist validates and commits every correction.' },
      { id: 's5', kind: 'process', lane: 'analyst', col: 5, num: 5, title: 'Reconcile sheet & segment prospects',
        friction: 'Manually comparing the returned sheet with the original is slow and error-prone; segments and completeness gaps get overlooked.',
        ai: 'Automated diff & segment draft — compares the pre-check sheet with the returned sheet, highlights every added, modified or unresolved field, proposes segment groupings and a readiness label (outreach-ready vs. missing contact / exception).',
        human: 'Analyst reviews highlighted differences (no line-by-line diffing), confirms each edit, finalises prospect segments and prepares the final list for approval.',
        guard: 'AI generates diff highlights and draft segments only; the Analyst controls final segmentation.' },
      { id: 's6', kind: 'decision', lane: 'manager', col: 6, num: 6, title: 'Approve final leads?', yes: 's7', note: 'n6',
        friction: 'Reviewing whole spreadsheets is slow, travel delays it, and leads with missing contacts or guideline mismatches slip through to Sales.',
        ai: 'Exception & readiness digest — totals segmented leads, surfaces only records with missing required contact info, guideline exceptions or major data changes, and flags items to hold back from Sales.',
        human: 'Marketing Manager reviews the digest and approves final leads for outreach, holding back incomplete or non-conforming records unless explicitly overridden.',
        guard: 'AI only surfaces exceptions and readiness flags; the Marketing Manager grants final lead approval.' },
      { id: 's7', kind: 'process', lane: 'analyst', col: 7, num: 7, title: 'Place final list in shared drive',
        friction: 'Multiple spreadsheet versions and ad-hoc sharing confuse which list Sales should work from.',
        ai: 'Release packaging check — confirms one clear batch label/date, no duplicate rows, and standard status / follow-up columns ready for Sales tracking.',
        human: 'Analyst publishes the single canonical final lead list to the designated shared-drive location for the Sales Representative.',
        guard: 'AI runs pre-publish checks only; the Analyst publishes the official file.' },
      { id: 's8', kind: 'process', lane: 'sales', col: 8, num: 8, title: 'Contact leads & update shared tracker',
        friction: 'Invalid emails and role changes; leads hard to manage across stages; follow-ups go overdue; forgotten sheet updates leave Marketing blind.',
        ai: 'Follow-up queue, reminders & draft notes — sorts active leads by next follow-up date, highlights overdue follow-ups and new Interested leads, drafts outreach / follow-up templates, prompts the rep after each touchpoint to log outcome, status and next date.',
        human: 'Sales Rep does outreach by email, message or phone, handles bounces and role moves, and updates status, notes and next follow-up dates in the shared tracker.',
        guard: 'AI never sends outreach or changes tracker statuses; the Rep executes outreach and commits every update.' },
      { id: 's9', kind: 'process', lane: 'sales', span: 'manager', col: 9, num: 9, title: 'Weekly updates & prepare proposals for interested leads',
        friction: 'Waiting on manual weekly updates and stale tracker data delays visibility and slows proposals for interested prospects.',
        ai: 'Weekly pipeline roll-up & proposal draft — aggregates statuses, overdue follow-ups and Interested prospects (company, contact, role, recent notes) into a weekly brief; drafts tailored proposal outlines.',
        human: 'Sales confirms pipeline highlights and hand-off notes; the Marketing Manager reviews interested prospects, refines and approves proposals, and closes the cycle.',
        guard: 'AI prepares briefs and proposal drafts only; people check pipeline accuracy and approve every client proposal.' },
      { id: 'end', kind: 'end', lane: 'manager', col: 10, title: 'End' }
    ],
    // order of the flow arrows (labels on decision exits)
    flow: [
      ['start', 's1'], ['s1', 's2'], ['s2', 's3', 'Yes'], ['s2', 'drop', 'No'], ['s3', 's4'], ['s4', 's5'],
      ['s5', 's6'], ['s6', 's7', 'Yes'], ['s7', 's8'], ['s8', 's9'], ['s9', 'end']
    ],
    // annotation brackets for the decision diamonds: [shape id, column to sit in]
    notes: [['s2', 3], ['s6', 7]],
    roleSummary: [
      { lane: 'analyst', t: 'Screening, research, diffing, segmentation & publishing', ai: 'AI pre-filters directories against ABC guidelines, validates required fields, highlights sheet differences and drafts segments.', human: 'Full ownership of verification, segmentation and publishing one versioned list to the shared drive.' },
      { lane: 'manager', t: 'Approval gates & proposal preparation', ai: 'Exception digests, async-friendly review summaries and proposal outlines cut travel / review friction and speed proposals for interested leads.', human: '100% authority over company and lead approvals and proposal sign-off.' },
      { lane: 'dq', t: 'Deduplication, error correction & gap filling', ai: 'Duplicate clustering, role / email anomaly flags and gap-fill suggestions cut multi-day checking and repetitive lookups.', human: 'Judgement to validate corrections and resolve ambiguous cases.' },
      { lane: 'sales', t: 'Outreach, tracker discipline & weekly reporting', ai: 'Follow-up reminders, overdue flags, call / email note drafts and weekly pipeline roll-ups prevent missed follow-ups and stale sheets.', human: 'Executes all prospect outreach and confirms every tracker update personally.' }
    ]
  }
};

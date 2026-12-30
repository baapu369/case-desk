// Chapter 1: The complaint, the FIR and the arrest.
// A chapter is plain data: papers, clues, and steps. The engine reads it.
// In papers, [[id|text]] is a passage the player can flag; id "~" is an ordinary passage.

export const CHAPTER = {
  id: 'ch1',
  no: 1,
  title: 'The warehouse that wasn\'t',
  stage: 'Complaint, FIR and arrest',
  rc: 'RC 0072026E0003',
  caseName: 'Vyom Agro Exports Pvt Ltd',
  start: [2026, 0, 12, 10, 40],
  cast: {
    you: 'You',
    mehra: 'DIG Anand Mehra',
    sood: 'Raghav Sood, Advocate',
    judge: 'The Magistrate',
    bajaj: 'Kunal Bajaj',
    imm: 'Immigration, T2',
    ps: 'Inspector Farah Khan',
    narrator: 'Narrator',
  },
  roles: {
    mehra: 'Deputy Inspector General, your supervisor',
    sood: 'Senior counsel for Kunal Bajaj',
    bajaj: 'Managing Director, Vyom Agro Exports',
    judge: 'Judicial Magistrate First Class',
    ps: 'Your team, CBI',
    imm: 'Bureau of Immigration',
    you: 'Investigating officer, CBI',
  },
};

export const CLUES = {
  dates: { label: 'Loans drawn from March 2022 to November 2023; NPA on 31 March 2024. Every act is before 1 July 2024.', doc: 'complaint' },
  hearing: { label: 'Show-cause notice 14 July 2025, reply through counsel 4 August 2025, considered before the fraud declaration of 19 November 2025.', doc: 'complaint' },
  capacity: { label: 'The Nashik warehouse holds about 2,000 tonnes. The stock statement claims 28,400 tonnes.', doc: 'stock' },
  estamp: { label: 'Sale deed dated 12 August 2021 is engrossed on an e-stamp certificate issued on 3 January 2022.', doc: 'deed' },
  mehta: { label: 'Board minutes of 10 January 2022 carry the signature of Hemant Mehta, who left the board on 30 November 2021.', doc: 'minutes' },
  trail: { label: '₹47.3 crore went to Sarvam Trading LLP and Orion Impex within 48 hours of each drawal.', doc: 'audit' },
  address: { label: 'Sarvam, Orion and the company\'s accountant, CA Sandeep Rane, use the same office in Andheri East.', doc: 'audit' },
  balance: { label: '₹6.2 crore still sits in Sarvam Trading\'s account as on 9 January 2026.', doc: 'audit' },
  sanction: { label: 'Chief Manager S. Iyer sanctioned the enhancement although the stock inspection was never done.', doc: 'inspection' },
  flight: { label: 'Bajaj holds a ticket to Dubai, departing 03:15 on Friday 16 January.', doc: 'email' },
  redo: { label: 'Bajaj to Rane, 21 January 2022: redo the 10 January minutes with Hemant\'s signature.', doc: 'email' },
};

export const DOCS = {
  complaint: {
    title: 'Complaint from Western Meridian Bank',
    kind: 'Letter', date: '8 Jan 2026', read: 25,
    html: `
<div class="lh"><b>WESTERN MERIDIAN BANK</b><span>Stressed Assets Management Branch, Nariman Point, Mumbai 400021</span></div>
<p class="ref">Ref: SAMB/FRD/2025-26/117 &nbsp;·&nbsp; Date: 08.01.2026</p>
<p>To<br>The Head of Branch,<br>Central Bureau of Investigation, Bank Securities and Fraud Branch,<br>Bandra-Kurla Complex, Mumbai.</p>
<p class="sub">Sub: Complaint against M/s Vyom Agro Exports Pvt Ltd, its directors, guarantors and others, in respect of fraud of ₹212.64 crore.</p>
<p>1. [[~|M/s Vyom Agro Exports Pvt Ltd, Nashik (the company), manufactures and exports dehydrated onion powder and raisins.]] [[~|Its managing director is Shri Kunal Bajaj.]]</p>
<p>2. [[~|The company was sanctioned a cash credit limit of ₹185 crore and an inland letter of credit limit of ₹40 crore at our Fort branch, against hypothecation of stock and book debts, with collateral of a commercial property at Survey No. 41/2, Wagholi, Taluka Haveli, Pune.]]</p>
<p>3. [[dates|The facilities were drawn between March 2022 and November 2023. The account was classified as a non-performing asset on 31.03.2024.]] [[~|The outstanding as on 31.12.2025 is ₹212.64 crore with interest.]]</p>
<p>4. [[~|A forensic audit by M/s R. K. Bhagat &amp; Associates, Chartered Accountants, reported diversion of funds, inflated stock statements and doubtful title of the collateral.]]</p>
<p>5. [[~|The bank thereafter followed the procedure under the Master Directions on Fraud Risk Management in Commercial Banks, 2024.]]</p>
<p>6. [[hearing|A show-cause notice was issued to the company and its directors on 14.07.2025. The company replied through its counsel on 04.08.2025. After considering the reply, the account was declared a fraud on 19.11.2025 and reported to the Reserve Bank of India.]]</p>
<p>7. [[~|The bank requests that a case be registered and investigated against the company, Shri Kunal Bajaj, the persons who received the diverted funds, and any official of the bank found involved.]]</p>
<p>8. [[~|Copies of the forensic audit report, stock statements, title documents, board resolutions and the branch inspection note are enclosed.]]</p>
<p class="sign">(R. Venkataraman)<br>General Manager</p>`,
  },
  audit: {
    title: 'Forensic audit, findings',
    kind: 'Report extract', date: 'Jun 2025', read: 40,
    html: `
<div class="lh"><b>R. K. BHAGAT &amp; ASSOCIATES</b><span>Chartered Accountants · Forensic Audit of M/s Vyom Agro Exports Pvt Ltd · Chapter 6, Findings</span></div>
<p>6.1 [[~|We were given bank statements of the cash credit account for April 2021 to March 2024 and ledgers for the same period.]] [[~|The company did not produce its purchase invoices for FY 2022-23.]]</p>
<p>6.2 [[trail|Of the amounts drawn, ₹29.1 crore was transferred to Sarvam Trading LLP and ₹18.2 crore to Orion Impex, a proprietary concern, each time within 48 hours of the drawal.]] [[~|The ledgers describe these as advances for raw material.]] [[~|No raw material was received against them.]]</p>
<p>6.3 [[address|Sarvam Trading LLP and Orion Impex give their registered address as Office 12, Fourth Floor, Ashok Chambers, Andheri East. The company's statutory accountant, CA Sandeep Rane, practises from the same office.]]</p>
<p>6.4 [[~|From Sarvam and Orion, about ₹31 crore moved onward to four entities that are not traceable in the documents given to us.]]</p>
<p>6.5 [[balance|As on 09.01.2026, a balance of ₹6.2 crore stands in the current account of Sarvam Trading LLP with Shree Datta Sahakari Bank, Andheri.]] <span class="hand">added at bank's request, Jan 2026</span></p>
<p>6.6 [[~|Sales to two overseas buyers shown in FY 2022-23 could not be matched with shipping bills.]]</p>
<table class="t"><tr><th>Item</th><th>₹ crore</th></tr><tr><td>Drawn on the facilities</td><td>201.4</td></tr><tr><td>To Sarvam and Orion</td><td>47.3</td></tr><tr><td>Unexplained cash withdrawals</td><td>8.9</td></tr></table>`,
  },
  stock: {
    title: 'Stock statement and warehouse lease',
    kind: 'Two papers', date: 'Dec 2022', read: 15,
    html: `
<div class="lh"><b>STATEMENT OF STOCK AS ON 31.12.2022</b><span>Submitted to Western Meridian Bank, Fort branch, for drawing power</span></div>
<table class="t"><tr><th>Item</th><th>Quantity (MT)</th><th>Value (₹ crore)</th></tr>
<tr><td>Dehydrated onion powder</td><td>19,600</td><td>118.0</td></tr>
<tr><td>Raisins</td><td>8,800</td><td>66.0</td></tr>
<tr><td><b>Total</b></td><td><b>28,400</b></td><td><b>184.0</b></td></tr></table>
<p>[[~|Place of storage: Gat No. 117, Sinnar MIDC, Nashik.]] [[~|Certified true and correct. For Vyom Agro Exports Pvt Ltd, Kunal Bajaj, Managing Director.]]</p>
<hr>
<div class="lh"><b>LEAVE AND LICENCE AGREEMENT, EXTRACT</b><span>Gat No. 117, Sinnar MIDC, Nashik</span></div>
<p>[[~|Licensor: Shri Prakash Thorat. Licensee: Vyom Agro Exports Pvt Ltd. Period: 01.04.2021 to 31.03.2024.]]</p>
<p>[[capacity|Premises: single-storey godown, built-up area 18,000 sq ft, rated storage capacity about 2,000 metric tonnes.]]</p>`,
  },
  deed: {
    title: 'Collateral: sale deed and e-stamp',
    kind: 'Title papers', date: 'Aug 2021', read: 15,
    html: `
<div class="lh"><b>SALE DEED, FIRST PAGE</b><span>Office of the Sub-Registrar, Haveli No. 11, Pune</span></div>
<p>[[~|This deed of sale is made at Pune on this 12th day of August 2021.]] [[~|Vendor: Shri Dilip Shinde. Purchaser: Vyom Agro Exports Pvt Ltd, through its managing director Shri Kunal Bajaj.]]</p>
<p>[[~|Property: commercial land and building, Survey No. 41/2, Wagholi, Taluka Haveli, Pune, area 2,140 sq m.]] [[~|Consideration: ₹38,50,00,000.]]</p>
<div class="stamp">E-STAMP CERTIFICATE</div>
<p>[[estamp|Certificate No. IN-MH-58217734120416T. Issued on 03-Jan-2022 10:14 AM. Purpose: Conveyance. First party: Dilip Shinde.]] [[~|Stamp duty paid: ₹2,31,00,000.]]</p>
<p>[[~|The deed bears a registration number and the stamp of the Sub-Registrar, Haveli No. 11.]] [[~|The bank's legal opinion of 2022 relied on this deed.]]</p>`,
  },
  minutes: {
    title: 'Board minutes and MCA record',
    kind: 'Two papers', date: 'Jan 2022', read: 15,
    html: `
<div class="lh"><b>CERTIFIED EXTRACT OF MINUTES</b><span>Meeting of the Board of Directors of Vyom Agro Exports Pvt Ltd held on 10.01.2022 at Nashik</span></div>
<p>[[~|Present: Shri Kunal Bajaj (Managing Director), Smt. Neha Bajaj (Director), Shri Hemant Mehta (Independent Director).]]</p>
<p>[[~|Resolved that the company do borrow from Western Meridian Bank up to ₹225 crore and that the Managing Director be authorised to execute documents.]]</p>
<p>[[mehta|Signed: Kunal Bajaj, Neha Bajaj, Hemant Mehta.]]</p>
<hr>
<div class="lh"><b>MINISTRY OF CORPORATE AFFAIRS, DIRECTOR MASTER DATA</b><span>Company: Vyom Agro Exports Pvt Ltd</span></div>
<table class="t"><tr><th>Director</th><th>Appointed</th><th>Ceased</th></tr>
<tr><td>Kunal Bajaj</td><td>14.06.2016</td><td>-</td></tr>
<tr><td>Neha Bajaj</td><td>14.06.2016</td><td>-</td></tr>
<tr><td>Hemant Mehta</td><td>02.04.2019</td><td>[[~|30.11.2021 (Form DIR-12 filed 07.12.2021)]]</td></tr></table>`,
  },
  inspection: {
    title: 'Branch note on the enhancement',
    kind: 'Internal note', date: 'Feb 2022', read: 10,
    html: `
<div class="lh"><b>WESTERN MERIDIAN BANK, FORT BRANCH</b><span>Note for enhancement of cash credit limit, Vyom Agro Exports Pvt Ltd</span></div>
<p>[[~|Proposal to enhance the cash credit limit from ₹110 crore to ₹185 crore on the strength of increased export orders.]]</p>
<p>[[~|Stock audit for Q3 FY 2021-22: pending.]] [[~|Pre-sanction inspection of godown at Sinnar: to be done after sanction, due to urgency of export orders.]]</p>
<p>[[sanction|Sanctioned. S. Iyer, Chief Manager. 18.02.2022.]]</p>
<p class="hand">Inspection never carried out. Noted by the forensic auditors, para 7.2.</p>`,
  },
  email: {
    title: 'Seized emails, Bajaj\'s laptop',
    kind: 'Printout, hash verified', date: 'Seized 14 Jan', read: 10, hidden: true,
    html: `
<div class="lh"><b>PRINTOUT FROM SEIZED LAPTOP</b><span>Dell Latitude, serial 7XK2Q93. SHA-256 recorded at site. Certificate under s.63 BSA to follow.</span></div>
<p class="mail"><b>From:</b> kunal@vyomagro.in &nbsp; <b>To:</b> sandeep.rane.ca@… &nbsp; <b>Date:</b> 21 Jan 2022, 23:12</p>
<p>[[redo|Sandeep, the bank wants the 10 Jan board minutes again. Redo them with Hemant's signature, the old format. He won't know. Send to Iyer directly.]]</p>
<p class="mail"><b>From:</b> bookings@… &nbsp; <b>To:</b> kunal@vyomagro.in &nbsp; <b>Date:</b> 12 Jan 2026, 22:47</p>
<p>[[flight|Your e-ticket: Mumbai (BOM) to Dubai (DXB), departing Friday 16 January 2026, 03:15. One passenger: Mr Kunal Bajaj.]]</p>
<p class="mail"><b>From:</b> kunal@vyomagro.in &nbsp; <b>To:</b> neha@… &nbsp; <b>Date:</b> 13 Jan 2026, 08:05</p>
<p>[[~|Don't call me on this number. Sood says nothing happens for weeks.]]</p>`,
  },
};

// Steps. Each step has a type the engine knows: scene, desk, choose, pick, check, draft, court, calc, review.
// A step's `next` may be a function of the state; `on` runs after it is answered.
export const STEPS = [
  {
    id: 'open', type: 'scene', law: ['bnss173', 'lalita'],  at: [2026, 0, 12, 10, 40], place: 'CBI, Bank Securities and Fraud Branch, Bandra-Kurla Complex',
    lines: [
      ['mehra', 'Sit. Western Meridian Bank has sent us Vyom Agro. Two hundred and twelve crore. An onion-powder exporter from Nashik.'],
      ['you', 'Onion powder for two hundred crore?'],
      ['mehra', 'That\'s the first question. The bank took twenty months to call it a fraud, and the auditors took six more. The money has a two-year start on you.'],
      ['mehra', 'Bajaj has Raghav Sood. Sood doesn\'t win on facts. He waits for us to make one mistake on paper and then he walks his client out of court.'],
      ['you', 'Then there won\'t be a mistake on paper.'],
      ['mehra', 'Read the file before you promise me anything. I want to know by this evening what you\'re registering, and against whom.'],
    ],
  },
  {
    id: 'read1', type: 'desk', law: ['ipc420', 'ipc463', 'ipc464', 'ipc467', 'ipc468', 'ipc471', 'ipc120b'],  advance: 'd1',
    head: 'Read the file',
    text: 'Six papers came with the complaint. Open each one. Click any line a court would care about to flag it for your case notes. Each paper costs time to read.',
    docs: ['complaint', 'audit', 'stock', 'deed', 'minutes', 'inspection'],
    button: 'Decide on the complaint',
  },
  {
    id: 'd1', type: 'choose', at: [2026, 0, 12, 18, 30],
    head: 'How do you proceed on the complaint?',
    text: 'Mehra is waiting. Whatever you choose goes into the case diary under your name.',
    law: ['bnss173', 'lalita', 'art20', 'pc17a'],
    options: [
      { id: 'rc', text: 'Register a Regular Case now: IPC offences, BNSS procedure, against the company, Bajaj, the accountant Rane, unknown bank officials and others.', score: { legal: 3 }, fb: 'Right. The complaint and the audit disclose cognizable offences, so Lalita Kumari requires registration. Bank officials stay "unknown" until s.17A approval allows you to look at the sanction decision.' },
      { id: 'pe', text: 'Hold a 14-day preliminary enquiry under s.173(3) BNSS before registering.', score: { legal: 0 }, fb: 's.173(3) covers only offences punishable with 3 to under 7 years. Forgery of a valuable security under s.467 IPC carries life. The papers already disclose cognizable offences, and every day of delay helps Bajaj.' },
      { id: 'bns', text: 'Register under the BNS: ss.318(4), 336, 338 and 340, since the FIR is being registered after 1 July 2024.', score: { legal: 1 }, fb: 'Procedure follows the date of registration, so BNSS is right. But the offences were committed in 2022 and 2023. Article 20(1) and s.358 BNS mean the IPC governs them.' },
      { id: 'iyer', text: 'Register, and name Chief Manager Iyer as an accused for sanctioning without inspection.', score: { legal: 1 }, fb: 'Iyer is a public servant, and his sanction is a decision taken in his official functions. Once you look at him for an offence under the PC Act, s.17A bars any enquiry or investigation into that decision without prior approval of the authority competent to remove him. Keep him among "unknown officials" and seek approval first.' },
    ],
    on: (S, o) => { S.flags.registered = true; S.flags.pe = o.id === 'pe'; },
    diary: (o) => o.id === 'pe' ? 'Decided to hold a preliminary enquiry before registration.' : 'Decided to register a Regular Case on the bank\'s complaint.',
  },
  {
    id: 'pe_cost', type: 'scene', law: ['bnss173', 'lalita'],  at: [2026, 0, 12, 18, 45], place: 'DIG\'s office', when: (S) => S.flags.pe,
    lines: [
      ['mehra', 'An enquiry? On a forged sale deed? You\'d be the first officer in this branch to read a s.467 complaint and ask for two more weeks.'],
      ['mehra', 'Register it tonight. I\'ll note that you asked.'],
    ],
  },
  {
    id: 'minutes_law', type: 'choose', cat: 'legal', at: [2026, 0, 12, 20, 30],
    head: 'Which forgery is the board minutes?',
    text: 'Farah reads the minutes of 10 January 2022 aloud. They carry Hemant Mehta\'s signature, six weeks after he left the board. Before the FIR goes in, Mehra wants the minutes placed correctly.',
    law: ['ipc463', 'ipc464', 'ipc467', 'ipc468', 'ipc471'],
    options: [
      { id: 'first', text: 'A false document under the first clause of s.464 IPC: signed so that it would be believed Mehta signed it. Forgery for cheating under s.468, and used as genuine under s.471.', score: { legal: 2 }, fb: 'Right. Someone made the signature intending it to be believed it was made by Mehta, who did not sign it: the first clause of s.464 IPC (s.335(A) BNS). It was made to get the loan, so s.468, and it went to the bank, so s.471.' },
      { id: 'exp2', text: 'A false document under Explanation 2 to s.464, made in the name of a person who no longer exists.', score: { legal: 0 }, fb: 'Explanation 2 is for a fictitious person, or a dead person made to seem to have signed in his lifetime. Mehta is real and alive; he only left the board. Someone signed as him: the first clause of s.464.' },
      { id: 'exp1', text: 'Mehta signs his own name, so it is forgery only under Explanation 1 to s.464.', score: { legal: 0 }, fb: 'Explanation 1 covers a man who signs his own name to pass the paper off as another\'s. Here someone else signed as Mehta. That is the first clause of s.464.' },
      { id: 'none', text: 'Not forgery. Mehta is alive and can be asked; at worst it is a company law lapse.', score: { legal: 0 }, fb: 'Forgery needs a false document made with intent to defraud. Whether Mehta is alive is beside the point. The email of 21 January 2022, if you find it, will show who wanted his signature.' },
    ],
    diary: (o) => o.id === 'first' ? 'Board minutes of 10.01.2022: a false document under s.464 IPC; offences under ss.468 and 471 IPC.' : 'Considered how the board minutes of 10.01.2022 should be charged.',
  },
  {
    id: 'fir', type: 'draft', at: [2026, 0, 12, 21, 0],
    head: 'Draft the FIR particulars',
    text: 'Fill in the blanks. The Head of Branch signs what you put here.',
    law: ['art20', 'ipc120b', 'ipc420', 'ipc467', 'ipc468', 'ipc471', 'ipc405', 'ipc409', 'bnss531', 'pc17a'],
    doc: `<div class="lh"><b>FIRST INFORMATION REPORT</b><span>Central Bureau of Investigation · BS&amp;FB Mumbai · {{rc}}</span></div>
<p>Date and time of registration: 12.01.2026, 21:00. Procedure: {{proc}}.</p>
<p>Period of occurrence: {{period}}.</p>
<p>Offences: {{law}} sections {{secs}}.</p>
<p>Accused: A-1 Vyom Agro Exports Pvt Ltd; A-2 Kunal Bajaj, Managing Director; A-3 {{a3}}; and {{unknown}}.</p>`,
    blanks: {
      proc: { opts: ['Bharatiya Nagarik Suraksha Sanhita, 2023', 'Code of Criminal Procedure, 1973'], fix: 'A case registered after 1 July 2024 runs under the BNSS (s.531).' },
      period: { opts: ['March 2022 to November 2023', 'January 2026', 'November 2025, the date of the fraud declaration'], fix: 'The offence period is when the acts were done, not when the bank declared fraud.' },
      law: { opts: ['IPC, 1860', 'BNS, 2023'], fix: 'Acts done before 1 July 2024 are charged under the IPC.' },
      secs: { opts: ['120B r/w 420, 467, 468 and 471', '420 and 406', '120B r/w 420 only', '409 and 420'], fix: 'Forged deed and minutes used to cheat the bank: 467, 468 and 471, with 420 and conspiracy under 120B. There is no entrustment, so 406 and 409 do not fit.' },
      a3: { opts: ['Sandeep Rane, Chartered Accountant', 'Hemant Mehta, Independent Director', 'S. Iyer, Chief Manager'], fix: 'Mehta left the board before 10 January 2022. His signature was used, so he is a witness, not an accused. Iyer waits for s.17A approval before his sanction can be looked at.' },
      unknown: { opts: ['unknown officials of Western Meridian Bank and other unknown persons', 'no others'], fix: 'Keep unknown officials and others open: the money went to four untraced entities.' },
    },
  },
  {
    id: 'moves', type: 'pick', max: 3, at: [2026, 0, 12, 22, 0],
    head: 'First 48 hours: choose three moves',
    text: 'You have one team for the next two days. Inspector Farah Khan can run three moves. Choose them.',
    law: ['bnss185', 'bnss105', 'bnss106', 'neogy', 'bnss94', 'bnss35'],
    options: [
      { id: 'loc', text: 'Request Look Out Circulars against Bajaj and Rane.', score: { foresight: 2 } },
      { id: 'search', text: 'Search Bajaj\'s flat, the company office and Rane\'s office under s.185 BNSS, recorded on video.', score: { evidence: 2 } },
      { id: 'freeze', text: 'Freeze Sarvam Trading\'s account under s.106 BNSS and report it to the Magistrate.', score: { foresight: 2 } },
      { id: 'n94', text: 'Send the bank a s.94 BNSS notice for the original loan files and a s.63 BSA certificate.', score: { evidence: 0.5 } },
      { id: 'arrest', text: 'Arrest Bajaj tonight at his flat.', score: { legal: -1 } },
      { id: 'n35', text: 'Serve Bajaj a s.35(3) BNSS notice to appear on Monday.', score: { foresight: -1 } },
    ],
    best: ['loc', 'search', 'freeze'],
    fb: 'The three that matter are the LOC, the search and the freeze. The bank is your complainant and will give its files anyway. Arresting before you have searched gives the remand court nothing to hold him for. A s.35(3) notice suits offences up to 7 years, not a forgery punishable with life, and it tells Bajaj you are coming.',
    on: (S, sel) => { for (const k of sel) S.flags[k] = true; },
  },
  {
    id: 'ev_money', type: 'scene', law: ['bnss106', 'neogy'],  at: [2026, 0, 13, 11, 20], place: 'BS&FB, your desk',
    lines: (S) => S.flags.freeze ? [
      ['ps', 'Shree Datta Sahakari Bank confirms the freeze on Sarvam\'s account. Six crore twenty lakh. And sir, someone from Sarvam tried an RTGS to a Dubai account at ten this morning. It bounced.'],
      ['you', 'Report the seizure to the Magistrate today. I want it on record before Sood hears of it.'],
    ] : [
      ['ps', 'Sir, Shree Datta Sahakari Bank called back. Sarvam\'s account was emptied at ten this morning. Six crore twenty lakh, RTGS to a trading company in Dubai.'],
      ['you', 'Who signed it?'],
      ['ps', 'The authorised signatory is CA Rane.'],
    ],
    on: (S) => { S.flags.moneySafe = !!S.flags.freeze; },
  },
  {
    id: 'ev_notice', type: 'scene', law: ['bnss35', 'antil26'],  at: [2026, 0, 13, 17, 0], place: 'BS&FB, your desk', when: (S) => S.flags.n35 && !S.flags.arrested,
    lines: [
      ['ps', 'Reply to your notice, from Sood\'s chambers. Mr Bajaj is unwell and asks for two weeks.'],
      ['you', 'Unwell.'],
      ['ps', 'Unwell, sir.'],
    ],
  },
  {
    id: 'arrest_early', type: 'scene', law: ['bnss35', 'bnss47', 'mihir'],  at: [2026, 0, 12, 23, 30], place: 'Bajaj\'s flat, Worli', when: (S) => S.flags.arrest,
    lines: [
      ['bajaj', 'At midnight? I\'ve been answering the bank\'s letters for a year.'],
      ['you', 'Mr Bajaj, you are under arrest in RC 0072026E0003.'],
      ['bajaj', 'Then my lawyer will be very happy to see you tomorrow.'],
    ],
    on: (S) => { S.flags.arrested = true; S.flags.arrestAt = [2026, 0, 12, 23, 30]; S.flags.arrestPlace = 'his flat in Worli'; },
  },
  {
    id: 'search_door', type: 'check', cat: 'legal', at: [2026, 0, 14, 6, 50], when: (S) => S.flags.search,
    head: 'Outside Bajaj\'s flat, 06:50',
    text: 'Your team is at the door. Tick everything you will do before and during the search. Sood will read every page of the search list.',
    law: ['bnss185', 'bnss103', 'bnss105', 'bsa63'],
    options: [
      { id: 'grounds', text: 'Record in writing, before entering, the grounds for searching without a warrant.', ok: true },
      { id: 'video', text: 'Record the whole search, and the preparing of the seizure list, on video.', ok: true },
      { id: 'wit', text: 'Bring two independent witnesses from the locality.', ok: true },
      { id: 'hash', text: 'Take the SHA-256 hash of the laptop and phone at the site, in front of the witnesses.', ok: true },
      { id: 'later', text: 'Bag the laptop now and copy it at the office later.', ok: false, why: 'Without a hash at the site, Sood will say the data could have changed between his flat and your office.' },
      { id: 'novid', text: 'Skip the video: two witnesses are enough.', ok: false, why: 'Under the BNSS the search and the seizure list must be recorded on audio-video, and the recording sent to the Magistrate without delay.' },
    ],
    on: (S, ok) => { S.flags.searchClean = ok; S.flags.searched = true; S.unlock.push('email'); },
    diary: () => 'Searched the flat of A-2 at Worli under s.185 BNSS. Laptop and phone seized, hash values recorded.',
  },
  {
    id: 'search_find', type: 'scene', law: ['bnss185', 'bnss105', 'bsa63'],  at: [2026, 0, 14, 11, 40], place: 'Bajaj\'s flat, Worli', when: (S) => S.flags.search,
    lines: [
      ['ps', 'Sir, the laptop. Two things you\'ll want. An email to Rane from January 2022, and a ticket booked on Monday night.'],
      ['you', 'The night we registered.'],
      ['ps', 'Someone told him. The flight\'s Friday, three-fifteen in the morning.'],
      ['you', 'Print both. Hash first, then print. It\'s in the file under "Seized emails".'],
    ],
  },
  {
    id: 'read2', type: 'desk', law: ['bsa63'],  when: (S) => S.flags.searched,
    head: 'Read what you seized',
    text: 'The printouts from Bajaj\'s laptop are in the file. Flag what matters: Sood will ask where every claim in your remand papers comes from.',
    docs: ['email'],
    button: 'Back to the case',
  },
  {
    id: 'late_loc', type: 'choose', at: [2026, 0, 15, 23, 0],
    when: (S) => !S.flags.loc && !S.flags.arrested && S.found.has('flight'),
    head: 'Thursday, 23:00. The flight is in four hours.',
    text: 'You never asked for a Look Out Circular. You know about the ticket only because you read the seized emails.',
    law: ['bnss35'],
    options: [
      { id: 'now', text: 'Request an LOC tonight through the duty officer, and send a team to Terminal 2.', score: { foresight: 1 }, fb: 'It reaches Immigration at 01:30. Close, but in time.' },
      { id: 'wait', text: 'He has a return ticket. Wait for him to come back.', score: { foresight: 0 }, fb: 'The return was never used.' },
    ],
    on: (S, o) => { if (o.id === 'now') S.flags.loc = true; },
  },
  {
    id: 'escape', type: 'scene', at: [2026, 0, 16, 3, 15], place: 'Terminal 2, Mumbai', when: (S) => !S.flags.loc && !S.flags.arrested,
    lines: [
      ['imm', 'No circular against that name, sir. Passenger Kunal Bajaj cleared emigration at 01:58. The aircraft has pushed back.'],
      ['you', '…'],
      ['mehra', '(on the phone) Two hundred and twelve crore just left on a three-fifteen flight. Come and see me at nine.'],
    ],
    on: (S) => { S.flags.fled = true; },
  },
  {
    id: 'held', type: 'scene', law: ['bnss35', 'bnss47', 'mihir', 'bnss58'],  at: [2026, 0, 16, 1, 50], place: 'Terminal 2, Mumbai', when: (S) => S.flags.loc && !S.flags.arrested,
    lines: [
      ['imm', 'Sir, your LOC subject is with us. Kunal Bajaj, booked to Dubai at 03:15. We\'re holding him at the counter.'],
      ['you', 'Hold him. We\'re twenty minutes out.'],
      ['bajaj', '(at the counter) A business trip. I have a return ticket.'],
      ['you', 'Mr Bajaj, you are under arrest in RC 0072026E0003.'],
    ],
    on: (S) => { S.flags.arrested = true; S.flags.arrestAt = [2026, 0, 16, 2, 10]; S.flags.arrestPlace = 'Terminal 2 of Mumbai airport'; },
  },
  {
    id: 'arrest', type: 'check', cat: 'legal', when: (S) => S.flags.arrested && !S.flags.fled, atFlag: 'arrestAt', plus: 5,
    head: 'The arrest: what you do now',
    text: (S) => `Bajaj is in your custody at ${S.flags.arrestPlace}. Tick everything you will do before he is produced. He reads English and Gujarati.`,
    law: ['mihir', 'bnss47', 'bnss36', 'bnss48', 'bnss38', 'bnss53', 'bnss35', 'bnss192'],
    options: [
      { id: 'writ', text: 'Give him the grounds of arrest in writing, in English and Gujarati, and take his signed acknowledgement.', ok: true },
      { id: 'memo', text: 'Prepare an arrest memo attested by a witness and countersigned by him.', ok: true },
      { id: 'inform', text: 'Inform his wife, as his nominated person, and enter it in the register.', ok: true },
      { id: 'adv', text: 'Tell him he may meet his advocate during interrogation.', ok: true },
      { id: 'med', text: 'Have him medically examined.', ok: true },
      { id: 'reason', text: 'Write in the case diary why the arrest was made under s.35(1)(c): credible information of an offence punishable with more than 7 years.', ok: true },
      { id: 'oral', text: 'Read the grounds aloud now and attach them to the remand papers.', ok: false, why: 'After Mihir Rajesh Shah (Nov 2025), reading them aloud is not enough. They must be given to him in writing, in a language he understands.' },
      { id: 'warrant', text: 'Get a warrant from the Magistrate before taking him away.', ok: false, why: 'A cognizable offence: s.35 BNSS lets you arrest without a warrant.' },
      { id: 'night', text: 'Question him through the night at the office before making any diary entry.', ok: false, why: 'The diary is written day to day under s.192 BNSS. Gaps in it are exactly what Sood looks for.' },
    ],
    on: (S, ok, sel) => { S.flags.grounds = sel.includes('writ'); S.flags.arrestClean = ok; },
    diary: (S) => `Arrested A-2 Kunal Bajaj at ${S.flags.arrestPlace}.`,
  },
  {
    id: 'remand_app', type: 'draft', when: (S) => S.flags.arrested && !S.flags.fled, atFlag: 'arrestAt', plus: 300,
    head: 'Draft the remand application',
    text: 'You have to produce him before the Magistrate. Complete the application.',
    law: ['bnss58', 'bnss187', 'suda', 'bsa23'],
    doc: `<div class="lh"><b>APPLICATION FOR POLICE CUSTODY REMAND</b><span>Under s.187 BNSS · {{rc}}</span></div>
<p>The accused A-2 was arrested at {{arrestTime}} and is produced within {{limit}}.</p>
<p>The applicant prays for police custody of {{days}}.</p>
<p>Custody is needed {{need}}.</p>
<p>Police custody may be sought, in whole or in parts, during {{window}} of the detention period.</p>`,
    blanks: {
      limit: { cat: 'time', opts: ['24 hours, excluding the journey to court (s.58 BNSS)', '48 hours (s.58 BNSS)', '24 hours, including the journey (s.187 BNSS)'], fix: 's.58 BNSS: 24 hours, excluding the time of the journey to the Magistrate.' },
      days: { opts: ['7 days', '15 days', '14 days, judicial custody'], fix: 'Ask for what you can justify. Seven days with specific reasons is credible. Fifteen at the start invites the court to cut it.' },
      need: { opts: ['to confront him with the ₹47.3 crore routed through Sarvam and Orion, and with his email directing the back-dated minutes', 'because the fraud is large and the documents are many', 'to obtain his confession'], fix: 'Custody needs specific purposes. A confession to the police is not proved against him (s.23 BSA), so it can never be a reason.' },
      window: { cat: 'time', opts: ['the first 60 days', 'the first 15 days', 'the first 40 days'], fix: 's.467 IPC carries life, so this is a 90-day offence. Police custody can be sought within the first 60 days (s.187(2) BNSS; Suda Suresh, July 2026).' },
    },
    fill: (S) => ({ arrestTime: S.fmt(S.flags.arrestAt) }),
  },
  {
    id: 'court', type: 'court', when: (S) => S.flags.arrested && !S.flags.fled, atFlag: 'arrestAt', plus: 780,
    place: 'Court of the Judicial Magistrate First Class (CBI cases), Esplanade, Mumbai',
    head: 'Remand hearing',
    intro: [
      ['judge', 'RC 0072026E0003. The CBI seeks police custody of accused number two. Mr Sood?'],
      ['sood', 'Your Honour, three points, and the first one ends this.'],
    ],
    rounds: [
      {
        say: 'My client was arrested in the early hours. Where is the written copy of his grounds of arrest, in a language he understands? If it isn\'t on the record, Mihir Rajesh Shah says the arrest and any remand are illegal.',
        law: ['mihir', 'bnss47'], max: { legal: 3 },
        options: [
          { id: 'ack', text: 'The grounds were given to him in writing in English and Gujarati, Your Honour. His signed acknowledgement is at page 7 of the arrest papers.' },
          { id: 'read', text: 'The grounds were read out to him, and they are set out in full in our application.' },
          { id: 'pmla', text: 'Written grounds are a PMLA and UAPA requirement. This is an IPC case.' },
        ],
        rule: (S, o) => {
          if (o.id === 'ack' && S.flags.grounds) return { win: true, judge: 'The acknowledgement is on record, in both languages. The objection is rejected.', score: { legal: 3 } };
          if (o.id === 'ack') return { lose: true, sood: 'Then show it, please.', judge: 'There is no acknowledgement in these papers. The arrest is illegal. The accused is to be released forthwith.', score: { legal: 0 } };
          if (o.id === 'read') return { lose: !S.flags.grounds, judge: S.flags.grounds ? 'Reading them is not enough. But I see a written acknowledgement at page 7, so I\'ll let it pass. Be precise in my court, officer.' : 'Reading out the grounds does not meet Article 22(1) after Mihir Rajesh Shah. The arrest is illegal. Release him.', score: { legal: S.flags.grounds ? 1 : 0 } };
          return { lose: !S.flags.grounds, judge: S.flags.grounds ? 'That is wrong in law, officer: Mihir Rajesh Shah applies to every statute. Your written acknowledgement saves you. Rejected.' : 'Mihir Rajesh Shah applies to every offence under every statute. The arrest is illegal. Release him.', score: { legal: S.flags.grounds ? 1 : 0 } };
        },
      },
      {
        say: 'Second. The bank declared my client a fraud without hearing him. After SBI v Rajesh Agarwal, that declaration falls, and this whole FIR was built on it.',
        law: ['agarwal', 'lalita'], max: { legal: 2 },
        options: [
          { id: 'para6', text: 'Paragraph 6 of the complaint, Your Honour: show-cause notice on 14 July 2025, his counsel\'s reply on 4 August, considered before the declaration on 19 November.' },
          { id: 'indep', text: 'The FIR stands on its own. The audit and the papers disclose forgery and cheating. Those are cognizable whatever the bank\'s classification.' },
          { id: 'na', text: 'Rajesh Agarwal does not apply to criminal cases.' },
        ],
        rule: (S, o) => {
          if (o.id === 'para6') return { win: true, judge: S.found.has('hearing') ? 'Mr Sood, your client\'s own counsel replied to that notice. Rejected.' : 'I see it at paragraph 6. Rejected. Next time, officer, flag it before you stand up.', score: { legal: S.found.has('hearing') ? 2 : 1 } };
          if (o.id === 'indep') return { win: true, judge: 'The FIR does not rest on the classification. Rejected.', score: { legal: 2 } };
          return { win: false, judge: 'That is a sweeping statement, officer. What happened on the facts? Mr Sood, I\'ll look at the complaint myself. Paragraph 6 shows notice and reply. Rejected, no thanks to the CBI.', score: { legal: 0 } };
        },
      },
      {
        say: 'Third. Every paper is already seized. My client is fifty-four, a businessman with roots in this city. Custody is for harassment. Judicial custody, at the most.',
        law: ['bnss187', 'bsa23', 'suda'], max: { evidence: 3, draft: 1 },
        options: [
          { id: 'specific', text: 'Seven days, Your Honour: to confront him with ₹47.3 crore sent to Sarvam and Orion within 48 hours of each drawal, and with his own email directing the back-dated minutes.' },
          { id: 'big', text: 'Fifteen days. This is a ₹212 crore fraud and the documents run to thousands of pages.' },
          { id: 'flight', when: (S) => S.flags.arrestPlace && S.flags.arrestPlace.includes('airport'), text: 'He was caught leaving the country at two in the morning with a one-way intent. He must stay in custody.' },
          { id: 'conf', text: 'He has not confessed yet. Custody will help.' },
        ],
        rule: (S, o) => {
          const haveEmail = S.found.has('redo');
          const haveTrail = S.found.has('trail');
          if (o.id === 'specific' && haveEmail && haveTrail) { S.flags.pc = 7; return { win: true, judge: 'The purpose is specific and backed by the seized material. Police custody for seven days. The accused may meet his advocate for thirty minutes daily, not throughout interrogation.', score: { evidence: 3, draft: 1 } }; }
          if (o.id === 'specific') { S.flags.pc = 3; return { win: true, sood: 'What email, Your Honour? I see no seized email in these papers.', judge: haveEmail ? 'The fund trail is not in your case diary, officer. Three days.' : 'Without the email on record, I\'ll give three days for the fund trail alone.', score: { evidence: 1 } }; }
          if (o.id === 'big') { S.flags.pc = 3; return { win: false, judge: 'The size of the fraud is not a reason for custody. Three days.', score: { evidence: 0 } }; }
          if (o.id === 'flight') { S.flags.pc = 0; return { win: false, judge: 'Flight risk is an argument against bail, not a purpose for police custody. Judicial custody for fourteen days.', score: { legal: 1 } }; }
          S.flags.pc = 0; return { win: false, judge: 'A confession to the police is not even admissible against him, officer. Judicial custody for fourteen days.', score: { legal: 0 } };
        },
      },
    ],
    on: (S) => { S.flags.remandAt = S.flags.released ? null : S.clockDay(); },
  },
  {
    id: 'clock', type: 'calc', when: (S) => S.flags.arrested && !S.flags.fled && !S.flags.released,
    head: 'Count the clocks',
    text: (S) => `He was first remanded on ${S.fmtDay(S.flags.remandAt)}. Forgery of a valuable security (s.467 IPC) is punishable with life.`,
    law: ['bnss187', 'wadhawan', 'suda'],
    qs: [
      {
        id: 'cs', q: 'By which date must the charge sheet be filed to stop a claim for default bail?',
        opts: (S) => [89, 90, 59, 88].map(n => S.fmtDay(S.addDays(S.flags.remandAt, n))),
        right: (S) => S.fmtDay(S.addDays(S.flags.remandAt, 89)),
        fix: '90 days, because s.467 carries life. The day of the first remand counts as day one (Kapil Wadhawan, 2023), so day 90 is the last day.',
      },
      {
        id: 'pcw', q: 'If you need more police custody later, until when can you still ask for it?',
        opts: (S) => [59, 39, 14, 89].map(n => S.fmtDay(S.addDays(S.flags.remandAt, n))),
        right: (S) => S.fmtDay(S.addDays(S.flags.remandAt, 59)),
        fix: 'Up to 15 days in all, within the first 60 days of a 90-day case (s.187(2) BNSS; Suda Suresh, July 2026). The old CrPC rule limited it to the first 15 days.',
      },
    ],
  },
  { id: 'review', type: 'review' },
];

// The supervisor's review. Categories and how each reads.
export const REVIEW = {
  by: 'DIG Anand Mehra',
  cats: {
    legal: 'Legality',
    evidence: 'Evidence',
    foresight: 'Anticipation',
    draft: 'Drafting',
    time: 'Deadlines',
  },
  carry: [
    'Seek s.17A approval to examine Chief Manager Iyer\'s sanction.',
    'Get the s.63 BSA certificate for the laptop and phone before the charge sheet.',
    'Trace the ₹31 crore that went from Sarvam and Orion to four untraced entities.',
    'Record Hemant Mehta\'s statement: his signature on the minutes is the forgery.',
  ],
};

// Policies and credits. Everything here describes what the code really does: if the site changes, change this too.
const LEGAL_DATE='December 23, 2026',LEGAL_V='2026-12-23';
const LEGAL=[['privacy','Privacy'],['terms','Terms'],['cookies','Cookies'],['refunds','Refunds'],['accessibility','Accessibility'],['copyright','Copyright']];
const legalNav=()=>`<nav class="legalnav" aria-label="Policies">${LEGAL.map(l=>`<a href="#${l[0]}">${l[1]}</a>`).join('')}</nav>`;
const contactLine=()=>site().contact?esc(site().contact):'the <a href="#qa">Questions page</a> once you’re logged in. Don’t put anything private there, because other students can read it';
const founderNames=()=>lines(site().founders).map(l=>esc(l.split('::')[0].trim())).join(' and ')||'Apex Review';
const legalPage=(id,title,intro,body)=>head(title,[[title]])+`<p class="mut sm">Last updated ${LEGAL_DATE}</p><nav class="tabs" aria-label="Policies">${LEGAL.map(l=>`<a href="#${l[0]}" ${l[0]===id?'aria-current="page"':''}>${l[1]}</a>`).join('')}</nav><article class="prose legal"><p class="lede">${intro}</p>${body}</article>`;

P.privacy=()=>legalPage('privacy','Privacy policy','We keep what the site needs to track your learning. We don’t sell it, show ads or use analytics.',`
<h2>Who we are</h2><p>Apex Review is run by ${founderNames()}. To reach us about privacy, use ${contactLine()}.</p>
<h2>What we collect</h2><div class="scroll"><table><thead><tr><th>What</th><th>Why</th><th>Who can see it</th></tr></thead><tbody>
<tr><td>Email and password</td><td>To log you in and reset your password. The password is stored scrambled, and we can’t read it.</td><td>You. The people who run the site can see your email.</td></tr>
<tr><td>Your name, and what you’re studying for if you add it</td><td>To set up your profile</td><td>You and instructors</td></tr>
<tr><td>Courses, quiz and exam answers, scores, assignments, study time, game progress and badges</td><td>To show your progress and what to study next</td><td>You and instructors</td></tr>
<tr><td>Notes, flashcards and bookmarks</td><td>For your own studying</td><td>Shown only to you. Instructors can’t open them on the site.</td></tr>
<tr><td>Questions you post</td><td>So an instructor can answer</td><td>Everyone who is logged in, with your name</td></tr>
<tr><td>The name you type in a friend game, and your score</td><td>To run the live game</td><td>Players in that room. We don’t save it.</td></tr></tbody></table></div>
<p>We don’t ask for your phone number, address, student ID, payment details or date of birth. You can browse courses and play games without an account.</p>
<h2>Companies that help run the site</h2><ul><li><b>Supabase</b> stores accounts and progress, and carries live game messages.</li><li><b>GitHub Pages</b> delivers the pages.</li><li><b>Google Fonts</b> and <b>jsDelivr</b> deliver fonts and code.</li><li><b>YouTube</b> plays lecture videos, but only after you press play.</li></ul><p>When your browser loads something from one of these companies, it receives your IP address and basic browser details. Each has its own privacy policy.</p>
<h2>What we don’t do</h2><p>We don’t sell or share your information for advertising, and we don’t follow you to other sites. Because of that, the site works the same way if your browser sends a Do Not Track or Global Privacy Control signal.</p>
<h2>Your choices</h2><ul><li><b>See it:</b> download your data in <a href="#preferences">Settings</a>.</li><li><b>Fix it:</b> change your name and study goal in Settings.</li><li><b>Delete it:</b> delete your account in Settings. That removes your login, profile, results, notes and questions right away. Copies in our provider’s backups can last a short time longer.</li></ul><p>These choices are for everyone, wherever you live. If you live in a place that gives you more rights, contact us and we’ll help.</p>
<h2>How long we keep it</h2><p>We keep your account and progress until you delete them.</p>
<h2>Keeping it safe</h2><p>The site uses an encrypted connection, and the database checks who is asking before it shows a record. No website can promise perfect security. If a breach affects your information, we’ll tell you as the law requires.</p>
<h2>Children</h2><p>Apex Review is made for university students. Accounts are for people 13 and older. If you think a younger child has made one, contact us and we’ll delete it.</p>
<h2>Changes</h2><p>If we change this policy, we’ll update the date at the top. We’ll post an announcement for anything important.</p>`);

P.terms=()=>legalPage('terms','Terms of use','Use Apex Review to learn, treat other people well, and check important facts with your own course.',`
<h2>Agreeing to these terms</h2><p>These terms are between you and ${founderNames()}, who run Apex Review. By making an account or using the site, you agree to them. You must be at least 13. If you’re under 18, get permission from a parent or guardian.</p>
<h2>What Apex Review is</h2><p>It’s a study aid. It isn’t a school, it doesn’t give credit, and no university, textbook publisher or video channel endorses it. Your own instructor and course materials always come first.</p>
<h2>Accuracy</h2><p>We work to get the science right, but mistakes can happen. Some questions, cards and riddles were drafted with AI. They’re marked “AI draft” until an instructor has reviewed them.</p><p>Exam readiness is an estimate from your answers. It isn’t a promise about a grade or an exam result.</p><p>Medical examples are there to teach. They aren’t medical advice.</p>
<h2>Your account</h2><p>Keep your password to yourself, and use your own account. Tell us if you think someone else has used it.</p>
<h2>Fair use of the site</h2><p>Please don’t:</p><ul><li>use it to cheat or break your school’s academic honesty rules</li><li>post anything abusive, private, illegal or copied without permission, including exam questions your instructor hasn’t released</li><li>try to break in, overload the site or copy it in bulk</li></ul><p>We can remove posts or close accounts that break these rules.</p>
<h2>What you post</h2><p>Your questions and answers stay yours. You let us store them and show them on the site so it can work.</p>
<h2>Our content</h2><p>You can use the lessons, questions and games for your own studying. Please don’t resell or republish them. Videos belong to the people who made them. See <a href="#copyright">Copyright</a>.</p>
<h2>Cost</h2><p>Apex Review is free. See <a href="#refunds">Refunds</a>.</p>
<h2>No warranty</h2><p>The site is provided as it is. We can’t promise that it will always be online or free of errors. As far as the law allows, we aren’t responsible for losses that come from using it, such as a grade or lost work. Nothing here takes away rights that the law says you can’t give up.</p>
<h2>Law</h2><p>The laws of the State of Georgia, USA, apply to these terms.</p>
<h2>Contact</h2><p>Use ${contactLine()}.</p>`);

P.cookies=()=>legalPage('cookies','Cookies and storage','We don’t set advertising or tracking cookies. Your browser saves a few small things so the site can work.',`
<h2>What we save in your browser</h2><div class="scroll"><table><thead><tr><th>What</th><th>Why</th><th>How long</th></tr></thead><tbody>
<tr><td>Login token</td><td>Keeps you logged in</td><td>Until you log out</td></tr>
<tr><td>Display and sound settings</td><td>Remembers dark or light mode, the menu and the volume</td><td>Until you clear your browser</td></tr>
<tr><td>Game settings and results</td><td>Remembers how you like to play and your best scores</td><td>Until you clear your browser</td></tr>
<tr><td>Your YouTube choice</td><td>Remembers whether videos may load without asking</td><td>Until you change it below</td></tr></tbody></table></div>
<p>The site needs these or you asked for them, so there’s no pop-up about them.</p>
<h2>YouTube</h2><p>Lecture videos come from YouTube. Nothing loads from YouTube until you press play. After that, YouTube and Google may use cookies or similar storage under <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">Google’s privacy policy</a>. We use YouTube’s privacy-enhanced player.</p>
<div class="card"><h3>Your choice for videos</h3><p id="ytstate">${ls.get('yt')?'Videos load without asking.':'We ask before each video loads.'}</p><button data-a="ytAsk">${ls.get('yt')?'Ask me every time':'Load videos without asking'}</button></div>
<h2>Clearing everything</h2><p>You can clear site data in your browser’s settings at any time. That logs you out and resets your display and game settings.</p>`);

P.refunds=()=>legalPage('refunds','Refunds','Apex Review is free, so there’s nothing to refund.',`
<p>We don’t sell courses, subscriptions or anything inside the games, and we never ask for a card number.</p><p>If anyone asks you to pay for Apex Review, don’t. Please tell us through ${contactLine()}.</p><p>If we ever add something paid, we’ll show the price, how to cancel and the refund rules before you buy.</p>`);

P.accessibility=()=>legalPage('accessibility','Accessibility','We want every student to be able to use Apex Review.',`
<h2>What we do</h2><ul><li>Pages and forms work with a keyboard, and you can see which item is selected.</li><li>Text is checked for strong contrast in dark and light mode.</li><li>Pictures that carry meaning have descriptions, and buttons have names for screen readers.</li><li>If your device asks for less motion, animations stop and the game timing bar starts switched off.</li><li>You can mute game sounds, and nothing in a game depends on hearing.</li></ul>
<p>Our goal is the Web Content Accessibility Guidelines (WCAG) 2.2, level AA. We test the site ourselves, but it hasn’t had an outside audit.</p>
<h2>What isn’t perfect yet</h2><ul><li>The captions on YouTube videos depend on the channel that made them.</li><li>Games are timed. The same questions are in <a href="#quizzes">Practice quizzes</a>, where you can choose a mode without a timer.</li><li>The 3D models are decoration. Everything you need to know is in the text beside them.</li></ul>
<h2>Tell us about a problem</h2><p>If something is hard to use, contact us through ${contactLine()}. Tell us the page and what happened, and we’ll work on it or get you the material another way.</p>`);

P.copyright=()=>legalPage('copyright','Copyright and credits','Who made what, and how to tell us if something shouldn’t be here.',`
<h2>Ours</h2><p>© ${new Date().getFullYear()} ${founderNames()}. The 3D scenes, course pictures, game arenas, trophies and music were made for Apex Review with the help of AI tools. No stock photos or recorded songs are used in them.</p>
<h2>Videos</h2><p>Lecture videos play from YouTube and belong to the channels named beside them. We don’t copy or host them. Those channels aren’t connected with Apex Review and don’t endorse it.</p>
<h2>Open-source software and fonts</h2><ul><li>Line figures: <a href="https://github.com/lucasmarkes/hairline" target="_blank" rel="noopener">Hairline</a> by Lucas Marques, MIT License</li><li>Math: KaTeX, MIT License</li><li>Text safety: DOMPurify, Apache License 2.0 or MPL 2.0</li><li>Accounts: supabase-js, MIT License</li><li>Fonts: Manrope and Sora, SIL Open Font License</li></ul>
<h2>Names</h2><p>Course, book, company and channel names belong to their owners. We use them only to say what something is.</p>
<h2>Report a problem</h2><p>If you own something here and don’t want it used, contact us through ${contactLine()}. Tell us:</p><ul><li>what the work is, and where it appears on the site</li><li>how to reach you</li><li>that you own it or speak for the owner, and that what you’re saying is accurate</li></ul><p>We’ll look into it and take it down if it shouldn’t be here.</p>`);

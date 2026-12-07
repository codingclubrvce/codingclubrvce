import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, DATA } from './lib.mjs';

const RAW = 'https://raw.githubusercontent.com/codingclubrvce/codingclubrvce/output';

const [r0, r1, r2, r3] = DATA.repos;
const repoCell = (r) =>
  `<td width="50%"><a href="https://github.com/codingclubrvce/${r.slug}"><img src="${RAW}/repo-${r.slug}.svg" alt="${r.slug}: ${r.summary}" width="100%"></a></td>`;

const md = `<div align="center">

<a href="${DATA.website}"><img src="assets/hero.svg" alt="Coding Club RVCE poster wall and 3rd-floor hackathon bench. Shifts from 2 PM lab daylight to 3 AM overnight hackathon glow." width="100%"></a>

<p><a href="${DATA.website}"><img src="assets/btn-site.svg" alt="Visit codingclubrvce.com" width="32%"></a>&nbsp;<a href="${DATA.eventsUrl}"><img src="assets/btn-events.svg" alt="See upcoming events" width="32%"></a>&nbsp;<a href="${DATA.teamUrl}"><img src="assets/btn-team.svg" alt="Meet the Coding Club RVCE team" width="32%"></a></p>

</div>

Founded in 2016 at RV College of Engineering, Bengaluru, **Coding Club RVCE** is the campus community for students who learn by building. Across six verticals (AI/ML, Blockchain, Competitive Programming, Cybersecurity, Development, and Design), we organize workshops, overnight hackathons, CTFs, and weekly contests, and maintain open-source resources for every incoming batch. Explore events, projects, and the team at [codingclubrvce.com](${DATA.website}).

<p align="center"><img src="assets/plate-repos.svg" alt="Repositories: open-source kits, prep guides, and hackathon repos" width="100%"></p>

<table>
<tr>
${repoCell(r0)}
${repoCell(r1)}
</tr>
<tr>
${repoCell(r2)}
${repoCell(r3)}
</tr>
</table>

<p align="center"><img src="assets/divider.svg" alt="Perforated print line divider" width="100%"></p>

<p align="center"><img src="assets/plate-verticals.svg" alt="Six verticals: student-led technical and design tracks" width="100%"></p>

<p align="center"><img src="assets/verticals.svg" alt="Coding Club RVCE six verticals: AIML, Blockchain, Competitive Programming, Cybersecurity, Development, and Design." width="100%"></p>

<p align="center"><img src="assets/divider.svg" alt="Perforated print line divider" width="100%"></p>

<p align="center"><img src="assets/plate-log.svg" alt="Recent commits: latest public commits across club repositories" width="100%"></p>

<p align="center"><img src="${RAW}/log.svg" alt="Latest public commits across Coding Club RVCE repositories." width="100%"></p>

<p align="center"><img src="assets/divider.svg" alt="Perforated print line divider" width="100%"></p>

<p align="center"><img src="assets/plate-events.svg" alt="Events: flagship hackathons, CTFs, and weekly contests" width="100%"></p>

<p align="center"><img src="assets/events.svg" alt="Flagship Coding Club RVCE events and faculty advisors." width="100%"></p>

<p align="center"><img src="assets/plate-contact.svg" alt="Find us: official club website, socials, and email" width="100%"></p>

<p align="center"><a href="${DATA.website}"><img src="assets/tag-web.svg" alt="Website: codingclubrvce.com" width="24.5%"></a>&nbsp;<a href="${DATA.linkedin}"><img src="assets/tag-linkedin.svg" alt="LinkedIn: Coding Club RVCE" width="24.5%"></a>&nbsp;<a href="${DATA.instagram}"><img src="assets/tag-instagram.svg" alt="Instagram: @codingclubrvce" width="24.5%"></a>&nbsp;<a href="mailto:${DATA.email}"><img src="assets/tag-email.svg" alt="Email: codingclub@rvce.edu.in" width="24.5%"></a></p>

<p align="center"><img src="assets/footer.svg" alt="Coding Club RVCE, 2016 to 2026, 3rd Floor ISE Dept, Mysuru Road, Bengaluru." width="100%"></p>
`;

writeFileSync(join(ROOT, 'README.md'), md, 'utf8');
console.log('README.md generated.');

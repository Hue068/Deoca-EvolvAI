import { MIN_REPORTING_SIZE } from '../data/config';

export default function AnonymityNotice() {
  return (
    <section className="notice" aria-labelledby="anon-title">
      <h2 id="anon-title">Anonymity promise</h2>
      <ul>
        <li>No name, email or employee ID. No IP address, no cookies, no time of answering.</li>
        <li>Work location is asked only as a broad region, not a project.</li>
        <li>Only group results from {MIN_REPORTING_SIZE} or more responses are shown. No page or file lists individual answers.</li>
        <li>Results are never used to evaluate individuals, and people, teams or sites are never ranked.</li>
        <li>Working hours are self-reported and never used to evaluate individuals.</li>
      </ul>
    </section>
  );
}

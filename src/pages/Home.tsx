import AnonymityNotice from '../components/AnonymityNotice';

export default function Home() {
  return (
    <div className="page narrow">
      <h1>Measuring the Human–AI career transition</h1>
      <p className="lead">
        This site supports the proposed Human–AI Career Transition Programme for technical engineers at Deo Ca Group.
        Engineers answer a short anonymous pulse survey at baseline (month 0), month 6 and month 12. The site only shows
        group results, so the programme team can see whether engineers are becoming more confident with AI, better at
        checking AI output, spending more time on Category C work, and still thriving at work. This is a prototype with
        illustrative data; it uses no internal Deo Ca data.
      </p>
      <div className="button-row">
        <a className="btn btn-primary" href="#/survey">Take the survey</a>
        <a className="btn btn-secondary" href="#/results">View results</a>
      </div>
      <AnonymityNotice />
    </div>
  );
}

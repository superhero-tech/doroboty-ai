import { Link, Navigate, useParams } from "react-router";
import { BackLink } from "@/components/back-link";
import { buttonVariants } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { currentPerson, publishedJobs } from "./model";
import { usePrototype } from "./store";
import { Empty, NotFound, PageTitle } from "./shell";
import {
  calibrationPriorities,
  scoreCalibration,
  formatCalibrationPoints as points,
  type CalibrationResponse,
  type CalibrationConfiguration,
} from "./calibration";

const date = (value: string) =>
  new Intl.DateTimeFormat("pl-PL", { dateStyle: "medium", timeStyle: "short" }).format(
    new Date(value),
  );

export function CalibrationScore({ response }: { response?: CalibrationResponse }) {
  return (
    <span className="calibration-score">
      Kalibracja: {response ? `${points(scoreCalibration(response).total)} pkt` : "—"}
    </span>
  );
}

export function SubmittedAnswers({
  response,
  scored = false,
  headingLevel = 3,
}: {
  response: CalibrationResponse;
  scored?: boolean;
  headingLevel?: 3 | 4;
}) {
  const Heading = headingLevel === 4 ? "h4" : "h3";
  return (
    <div className="calibration-breakdown">
      {response.configuration.questions.map((question, index) => {
        const option = question.options.find((o) =>
          response.answers.some((a) => a.questionId === question.id && a.optionId === o.id),
        )!;
        const priority = calibrationPriorities[question.priority];
        return (
          <section key={question.id}>
            <Heading>
              {index + 1}. {question.text}
            </Heading>
            <p>{option.text}</p>
            {scored && (
              <p className="calibration-help">
                {priority.label} · {points(option.points)} pkt × {points(priority.weight)} ={" "}
                {points(
                  scoreCalibration({
                    configuration: { questions: [question] },
                    answers: [{ questionId: question.id, optionId: option.id }],
                  }).total,
                )}{" "}
                pkt
              </p>
            )}
          </section>
        );
      })}
      {response.configuration.openQuestion && (
        <section>
          <Heading>{response.configuration.openQuestion}</Heading>
          <p>{response.openAnswer || "Nie podano odpowiedzi."}</p>
          {scored && <p className="calibration-help">Pytanie otwarte · bez punktacji</p>}
        </section>
      )}
    </div>
  );
}

export function CandidateCalibration() {
  const { slug } = useParams();
  const { state } = usePrototype();
  const person = currentPerson(state)!;
  const job = publishedJobs(state).find((j) => j.slug === slug);
  const response = state.calibrations.find(
    (r) => r.jobId === job?.id && r.candidateId === person.id,
  );
  if (!response) return <Navigate to={`/aplikuj/${slug}`} replace />;
  if (!job) return <NotFound />;
  return (
    <section className="calibration-page">
      <BackLink to={`/oferty/${job.slug}`}>Wróć do oferty</BackLink>
      <PageTitle>Kalibracja wysłana</PageTitle>
      <div className="prototype-panel calibration-sent">
        <p>
          {response.jobTitle} · {response.candidateName} · {date(response.submittedAt)}
        </p>
        <SubmittedAnswers response={response} />
        <Link className={buttonVariants({ variant: "outline" })} to={`/aplikuj/${job.slug}`}>
          Przejdź do aplikacji
        </Link>
      </div>
    </section>
  );
}

export function ApplicationCalibration({
  configuration,
  response,
  answers,
  openAnswer,
  attempted,
  disabled,
  onAnswerChange,
  onOpenAnswerChange,
}: {
  configuration?: CalibrationConfiguration;
  response?: CalibrationResponse;
  answers: Record<string, string>;
  openAnswer: string;
  attempted: boolean;
  disabled: boolean;
  onAnswerChange: (questionId: string, optionId: string) => void;
  onOpenAnswerChange: (value: string) => void;
}) {
  const missing =
    configuration?.questions.filter((q) => !q.options.some((o) => o.id === answers[q.id])) ?? [];
  return (
    <section
      className="application-form-section application-calibration"
      aria-labelledby="application-calibration-title"
    >
      <h3 id="application-calibration-title">Kalibracja</h3>
      {response ? (
        <>
          <p className="application-help">
            Kalibracja została już wysłana. Zachowujemy Twoje zapisane odpowiedzi.
          </p>
          <SubmittedAnswers response={response} />
        </>
      ) : (
        configuration && (
          <>
            <p className="application-help">
              Wybierz jedną odpowiedź na każde pytanie. Odpowiedzi wyślesz razem z aplikacją.
            </p>
            <p className="calibration-help" role="status">
              Odpowiedziano na {configuration.questions.length - missing.length} z{" "}
              {configuration.questions.length} pytań.
            </p>
            {configuration.questions.map((question, index) => {
              const invalid = attempted && missing.some((q) => q.id === question.id);
              return (
                <fieldset
                  className="calibration-candidate-question"
                  key={question.id}
                  disabled={disabled}
                  aria-describedby={invalid ? `calibration-error-${question.id}` : undefined}
                >
                  <legend>
                    {index + 1}. {question.text}
                  </legend>
                  <div className="calibration-radio-options">
                    {question.options.map((option, optionIndex) => (
                      <label key={option.id}>
                        <input
                          type="radio"
                          name={question.id}
                          value={option.id}
                          required
                          id={optionIndex === 0 ? `calibration-answer-${question.id}` : undefined}
                          checked={answers[question.id] === option.id}
                          aria-invalid={invalid || undefined}
                          onChange={() => onAnswerChange(question.id, option.id)}
                        />
                        <span>{option.text}</span>
                      </label>
                    ))}
                  </div>
                  {invalid && (
                    <p
                      className="error-message"
                      id={`calibration-error-${question.id}`}
                      role="alert"
                    >
                      Wybierz jedną odpowiedź na to pytanie.
                    </p>
                  )}
                </fieldset>
              );
            })}
            {configuration.openQuestion && (
              <div className="field">
                <label htmlFor="calibration-open-answer">
                  {configuration.openQuestion} (opcjonalnie)
                </label>
                <Textarea
                  id="calibration-open-answer"
                  disabled={disabled}
                  maxLength={12000}
                  value={openAnswer}
                  onChange={(e) => onOpenAnswerChange(e.target.value)}
                />
              </div>
            )}
          </>
        )
      )}
    </section>
  );
}

export function EmployerCalibrations() {
  const { id } = useParams();
  const { state } = usePrototype();
  const person = currentPerson(state)!;
  const job = state.jobs.find((j) => j.id === id && j.companyId === person.companyId);
  if (!job) return <NotFound />;
  const responses = state.calibrations.filter(
    (r) => r.jobId === job.id && r.companyId === person.companyId,
  );
  const groups = new Map<string, CalibrationResponse[]>();
  for (const response of responses) {
    const key = JSON.stringify(response.configuration);
    groups.set(key, [...(groups.get(key) ?? []), response]);
  }
  return (
    <section className="calibration-results">
      <BackLink to="/app/oferty">Moje oferty</BackLink>
      <PageTitle>Wyniki kalibracji</PageTitle>
      <p className="calibration-results-intro">
        {job.title} · {responses.length} zgłoszeń
      </p>
      {!responses.length ? (
        <Empty>Kandydaci nie wysłali jeszcze kalibracji do tej oferty.</Empty>
      ) : (
        <>
          <p className="calibration-help">
            Kolejność według sumy punktów z uwzględnieniem wag pytań. Pytanie otwarte nie ma
            punktacji.
          </p>
          {groups.size > 1 && (
            <p className="calibration-help">
              Pytania lub punktacja zmieniły się po pierwszych zgłoszeniach. Porównujemy kandydatów
              osobno dla każdego zestawu.
            </p>
          )}
          {[...groups.values()].map((group, groupIndex) => (
            <section
              className="calibration-result-group"
              key={groupIndex}
              aria-label={`Zestaw pytań ${groupIndex + 1}`}
            >
              {groups.size > 1 && <h2>Zestaw pytań {groupIndex + 1}</h2>}
              <ol className="calibration-ranking">
                {[...group]
                  .sort(
                    (a, b) =>
                      scoreCalibration(b).total - scoreCalibration(a).total ||
                      a.submittedAt.localeCompare(b.submittedAt),
                  )
                  .map((response, index) => {
                    const score = scoreCalibration(response);
                    return (
                      <li className="prototype-panel" key={response.id}>
                        <header className="calibration-result-heading">
                          <div>
                            <h2>
                              {index + 1}. {response.candidateName}
                            </h2>
                            <p className="calibration-help">{date(response.submittedAt)}</p>
                          </div>
                          <p className="calibration-score">
                            {points(score.total)} / {points(score.maximum)} pkt
                          </p>
                        </header>
                        <details className="calibration-result-details">
                          <summary>Odpowiedzi kandydata — {response.candidateName}</summary>
                          <SubmittedAnswers response={response} scored />
                        </details>
                      </li>
                    );
                  })}
              </ol>
            </section>
          ))}
        </>
      )}
    </section>
  );
}

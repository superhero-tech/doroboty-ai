import { Link } from "react-router";
import type { ProjectAnswers } from "./model";

const declaration = "Odpowiedź kandydata z momentu aplikowania · deklaracja, nie weryfikacja";
const questions = [
  ["origin", "Od czego zaczynał(a) swój ostatni projekt"],
  ["ownWork", "Co zrobił(a) sam(a), a co zespół"],
  ["impact", "Kto tego używał i co się zmieniło"],
] as const;

export function ProjectAnswersCount({ answers }: { answers?: ProjectAnswers }) {
  if (!answers) return null;
  return (
    <span className="project-answers-count">
      Odpowiedzi 3/3{answers.reflection ? " · refleksja" : ""}
    </span>
  );
}

/** Compact employer list preview: own work in a contained block, the rest on single lines. */
export function ProjectAnswersPreview({
  answers,
  detailPath,
}: {
  answers?: ProjectAnswers;
  detailPath: string;
}) {
  if (!answers)
    return (
      <p className="project-answers-missing">
        Brak odpowiedzi o projekcie — kandydat pominął pytania.
      </p>
    );
  return (
    <div className="project-answers-preview">
      <section className="project-answers-block">
        <h3>Co kandydat zrobił sam</h3>
        <p className="project-answers-source">{declaration}</p>
        <p className="project-answers-own">{answers.ownWork}</p>
      </section>
      <ul className="project-answers-lines">
        <li>
          <strong>Punkt wyjścia:</strong> {answers.origin}
        </li>
        <li>
          <strong>Efekt:</strong> {answers.impact}
        </li>
      </ul>
      <Link className="project-answers-more" to={`${detailPath}?sekcja=projekt`}>
        Zobacz pełne odpowiedzi{answers.reflection ? " i refleksję" : ""}
      </Link>
    </div>
  );
}

/** Full answers in the application record; reflection stays collapsed by default. */
export function ProjectAnswersDetail({ answers }: { answers: ProjectAnswers }) {
  return (
    <>
      <h3>Odpowiedzi o ostatnim projekcie</h3>
      <p className="record-caption">{declaration}</p>
      <dl className="project-answers-list">
        {questions.map(([key, label]) => (
          <div key={key} data-own-work={key === "ownWork" || undefined}>
            <dt>{label}</dt>
            <dd>{answers[key]}</dd>
          </div>
        ))}
      </dl>
      {answers.reflection && (
        <details className="project-answers-reflection">
          <summary>Refleksja kandydata: co zrobił(a)by inaczej</summary>
          <p>{answers.reflection}</p>
        </details>
      )}
    </>
  );
}

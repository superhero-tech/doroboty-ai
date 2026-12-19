import { useLayoutEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FormSelect } from "@/components/ui/form-select";
import { calibrationPriorities, type CalibrationConfiguration } from "./calibration";

export function CalibrationEditor({
  value,
  onChange,
}: {
  value: CalibrationConfiguration;
  onChange: (value: CalibrationConfiguration) => void;
}) {
  const focusAfter = useRef<string | null>(null);
  const { questions } = value;
  useLayoutEffect(() => {
    if (focusAfter.current) document.getElementById(focusAfter.current)?.focus();
    focusAfter.current = null;
  }, [value]);
  function updateQuestion(
    index: number,
    patch: Partial<CalibrationConfiguration["questions"][number]>,
  ) {
    onChange({
      ...value,
      questions: questions.map((q, i) => (i === index ? { ...q, ...patch } : q)),
    });
  }
  return (
    <section className="calibration-editor" aria-labelledby="calibration-editor-title">
      <header className="calibration-section-heading">
        <h2 id="calibration-editor-title">
          Kalibracja <span className="calibration-optional">Opcjonalnie</span>
        </h2>
        <p>
          Dodaj pytania, które pomogą Ci poznać kandydatów przed aplikacją. Do każdego pytania
          przygotuj od 2 do 8 odpowiedzi i przypisz im punkty.
        </p>
        <p className="calibration-help">
          Wynik pytania = punkty wybranej odpowiedzi × waga priorytetu. Kandydat wybiera jedną
          odpowiedź; nie widzi punktów ani wag.
        </p>
      </header>
      {questions.map((question, index) => (
        <fieldset className="calibration-question-editor" key={question.id}>
          <legend>Pytanie {index + 1}</legend>
          <div className="calibration-question-fields">
            <div className="field">
              <label htmlFor={`calibration-${question.id}`}>Treść pytania {index + 1}</label>
              <Textarea
                id={`calibration-${question.id}`}
                required
                maxLength={2000}
                value={question.text}
                onChange={(e) => updateQuestion(index, { text: e.target.value })}
              />
            </div>
            <label className="field">
              <span>Priorytet pytania {index + 1}</span>
              <FormSelect
                value={question.priority}
                ariaLabel={`Priorytet pytania ${index + 1}`}
                options={Object.entries(calibrationPriorities).map(([key, p]) => ({
                  value: key,
                  label: `${p.label} · ×${String(p.weight).replace(".", ",")}`,
                }))}
                onValueChange={(priority) =>
                  updateQuestion(index, { priority: priority as typeof question.priority })
                }
              />
            </label>
          </div>
          <div className="calibration-options-editor">
            {question.options.map((option, optionIndex) => (
              <div className="calibration-option-editor" key={option.id}>
                <label className="field">
                  <span>Odpowiedź {optionIndex + 1}</span>
                  <Input
                    id={`calibration-option-${option.id}`}
                    required
                    maxLength={500}
                    value={option.text}
                    onChange={(e) =>
                      updateQuestion(index, {
                        options: question.options.map((o) =>
                          o.id === option.id ? { ...o, text: e.target.value } : o,
                        ),
                      })
                    }
                  />
                </label>
                <label className="field">
                  <span>Punkty</span>
                  <Input
                    aria-label={`Punkty za odpowiedź ${optionIndex + 1}`}
                    type="number"
                    required
                    min={0}
                    step="any"
                    value={Number.isNaN(option.points) ? "" : option.points}
                    onChange={(e) =>
                      updateQuestion(index, {
                        options: question.options.map((o) =>
                          o.id === option.id
                            ? { ...o, points: e.target.value === "" ? NaN : Number(e.target.value) }
                            : o,
                        ),
                      })
                    }
                  />
                </label>
                <Button
                  type="button"
                  variant="ghost"
                  disabled={question.options.length <= 2}
                  aria-label={`Usuń odpowiedź ${optionIndex + 1} z pytania ${index + 1}`}
                  onClick={() => {
                    const next =
                      question.options[optionIndex + 1] ?? question.options[optionIndex - 1];
                    focusAfter.current = `calibration-option-${next.id}`;
                    updateQuestion(index, {
                      options: question.options.filter((o) => o.id !== option.id),
                    });
                  }}
                >
                  Usuń
                </Button>
              </div>
            ))}
          </div>
          <div className="calibration-actions">
            <Button
              type="button"
              variant="outline"
              disabled={question.options.length >= 8}
              onClick={() => {
                const id = crypto.randomUUID();
                focusAfter.current = `calibration-option-${id}`;
                updateQuestion(index, {
                  options: [...question.options, { id, text: "", points: 0 }],
                });
              }}
            >
              Dodaj odpowiedź
            </Button>
            <span className="calibration-help" role="status">
              {question.options.length}/8 odpowiedzi
            </span>
            <Button
              type="button"
              variant="ghost"
              aria-label={`Usuń pytanie ${index + 1}`}
              onClick={() => {
                const next = questions[index + 1] ?? questions[index - 1];
                focusAfter.current = next ? `calibration-${next.id}` : "calibration-add-question";
                onChange({
                  ...value,
                  questions: questions.filter((q) => q.id !== question.id),
                  openQuestion: questions.length === 1 ? undefined : value.openQuestion,
                });
              }}
            >
              Usuń pytanie
            </Button>
          </div>
        </fieldset>
      ))}
      <Button
        id="calibration-add-question"
        type="button"
        variant="outline"
        onClick={() => {
          const id = crypto.randomUUID();
          focusAfter.current = `calibration-${id}`;
          onChange({
            ...value,
            questions: [
              ...questions,
              {
                id,
                text: "",
                priority: "must_have",
                options: Array.from({ length: 2 }, () => ({
                  id: crypto.randomUUID(),
                  text: "",
                  points: 0,
                })),
              },
            ],
          });
        }}
      >
        Dodaj pytanie
      </Button>
      {questions.length > 0 && (
        <div className="calibration-open-editor">
          <div className="field">
            <label htmlFor="calibration-open-question">
              Pytanie otwarte na końcu (opcjonalnie)
            </label>
            <Textarea
              id="calibration-open-question"
              maxLength={2000}
              value={value.openQuestion ?? ""}
              aria-describedby="calibration-open-help"
              placeholder="Jeśli chcesz, możesz skomentować odpowiedzi do powyższych pytań."
              onChange={(e) => onChange({ ...value, openQuestion: e.target.value })}
            />
          </div>
          <p id="calibration-open-help" className="calibration-help">
            Bez punktacji. Kandydat może dodać własny komentarz.
          </p>
        </div>
      )}
      {!questions.length && (
        <p className="calibration-help">Bez pytań opublikujesz ofertę bez kalibracji.</p>
      )}
    </section>
  );
}

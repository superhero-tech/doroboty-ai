import { describe, expect, it } from "vitest";
import { calibrationSchema, scoreCalibration, type CalibrationConfiguration } from "./calibration";
import { initialState, jobSchema, stateSchema, transition } from "./model";
import { parseState, serializeState } from "./storage";

const configuration: CalibrationConfiguration = {
  questions: (["must_have", "should_have", "nice_to_have"] as const).map((priority, index) => ({
    id: `question-${index}`,
    text: `Question ${index}`,
    priority,
    options: [
      { id: "yes", text: "Yes", points: 10 },
      { id: "no", text: "No", points: 0 },
    ],
  })),
  openQuestion: "Any additional context?",
};
const answers = configuration.questions.map((q, index) => ({
  questionId: q.id,
  optionId: index < 2 ? "yes" : "no",
}));
function ready() {
  const state = initialState();
  state.jobs[0].calibration = structuredClone(configuration);
  return transition(state, { type: "select_person", id: "candidate-anna" });
}
const action = {
  type: "submit_calibration" as const,
  jobId: initialState().jobs[0].id,
  answers,
  openAnswer: "Context, not scored.",
};

describe("optional job calibration", () => {
  it("submits application and calibration atomically, requiring complete answers and approval", () => {
    const state = ready();
    const submit = {
      type: "submit" as const,
      jobId: action.jobId,
      notes: "",
      generated: "",
      answer: "My application answer with sufficient detail.",
      consent: true,
      calibration: { answers, openAnswer: "Context" },
    };
    for (const invalid of [
      { ...submit, calibration: undefined },
      { ...submit, calibration: { answers: answers.slice(1), openAnswer: "" } },
      { ...submit, consent: false },
      { ...submit, answer: "short" },
    ])
      expect(() => transition(state, invalid)).toThrow();
    expect(state.applications).toHaveLength(1);
    expect(state.calibrations).toHaveLength(0);
    const sent = transition(state, submit);
    expect(sent.applications).toHaveLength(2);
    expect(sent.calibrations).toHaveLength(1);
    expect(scoreCalibration(sent.calibrations[0]).total).toBe(18);
    expect(sent.calibrations[0].submittedAt).toBe(sent.applications.at(-1)!.events[0].at);
  });

  it("saves partial calibration in application drafts and reuses an existing sent snapshot", () => {
    let state = ready();
    state = transition(state, {
      type: "draft",
      jobId: action.jobId,
      notes: "Legacy notes",
      generated: "Legacy generated",
      answer: "Work in progress",
      calibration: { answers: answers.slice(0, 1), openAnswer: "Comment draft" },
    });
    expect(parseState(serializeState(state)).drafts[0].calibration).toEqual({
      answers: answers.slice(0, 1),
      openAnswer: "Comment draft",
    });
    state = transition(state, action);
    const snapshot = structuredClone(state.calibrations[0]);
    state.jobs[0].calibration!.questions[0].options[0].points = 999;
    const sent = transition(state, {
      type: "submit",
      jobId: action.jobId,
      notes: "Legacy notes",
      generated: "Legacy generated",
      answer: "A complete application with an existing calibration.",
      consent: true,
    });
    expect(sent.calibrations).toEqual([snapshot]);
    expect(sent.applications.at(-1)!.sourceNotes).toBe("Legacy notes");
    expect(sent.drafts).toHaveLength(0);
  });

  it("accepts omitted calibration and 2–8 options, rejecting incomplete, duplicate and negative configurations", () => {
    expect(jobSchema.safeParse(initialState().jobs[0]).success).toBe(true);
    expect(calibrationSchema.safeParse(configuration).success).toBe(true);
    for (const count of [2, 8]) {
      const options = Array.from({ length: count }, (_, index) => ({
        id: `o-${index}`,
        text: `Choice ${index}`,
        points: index,
      }));
      expect(
        calibrationSchema.safeParse({ questions: [{ ...configuration.questions[0], options }] })
          .success,
      ).toBe(true);
    }
    for (const count of [1, 9]) {
      const options = Array.from({ length: count }, (_, index) => ({
        id: `o-${index}`,
        text: `Choice ${index}`,
        points: index,
      }));
      expect(
        calibrationSchema.safeParse({ questions: [{ ...configuration.questions[0], options }] })
          .success,
      ).toBe(false);
    }
    for (const patch of [{ text: "  " }, { points: -1 }, { id: "yes" }]) {
      const invalid = structuredClone(configuration);
      Object.assign(invalid.questions[0].options[1], patch);
      expect(calibrationSchema.safeParse(invalid).success).toBe(false);
    }
    expect(calibrationSchema.safeParse({ questions: [] }).success).toBe(false);
    expect(
      calibrationSchema.safeParse({
        questions: [configuration.questions[0], configuration.questions[0]],
      }).success,
    ).toBe(false);
  });

  it("calculates all three weights from the recruiter snapshot and preserves it after edits/export/import", () => {
    const sent = transition(ready(), action, "2026-11-12T18:00:00.000Z", "calibration-anna");
    const response = sent.calibrations[0];
    expect(scoreCalibration(response)).toMatchObject({ total: 18, maximum: 24 });
    expect(sent.applications).toHaveLength(1);
    let changed = transition(sent, { type: "select_person", id: "employer-brightlabs" });
    changed = transition(changed, {
      type: "publish",
      job: {
        ...changed.jobs[0],
        calibration: {
          questions: [
            {
              ...configuration.questions[0],
              options: [
                { id: "yes", text: "Changed", points: 999 },
                { id: "no", text: "No", points: 0 },
              ],
            },
          ],
        },
      },
    });
    changed = transition(changed, { type: "select_person", id: "candidate-anna" });
    changed = transition(changed, {
      type: "profile",
      value: { name: "Changed name", headline: "New headline", bio: "", location: "Warszawa" },
    });
    expect(changed.calibrations[0]).toEqual(response);
    expect(parseState(serializeState(changed)).calibrations[0]).toEqual(response);
    expect(scoreCalibration(changed.calibrations[0]).total).toBe(18);
  });

  it("requires exactly one valid choice per question, candidate role, an available calibration and one submission", () => {
    const state = ready();
    for (const invalid of [
      answers.slice(1),
      [...answers, answers[0]],
      answers.map(() => answers[0]),
      [{ questionId: "unknown", optionId: "yes" }, ...answers.slice(1)],
      [{ questionId: answers[0].questionId, optionId: "forged" }, ...answers.slice(1)],
    ]) {
      expect(() => transition(state, { ...action, answers: invalid })).toThrow("Wybierz jedną");
    }
    expect(() =>
      transition(transition(state, { type: "select_person", id: "employer-brightlabs" }), action),
    ).toThrow("profil kandydata");
    expect(() => transition(state, { ...action, jobId: state.jobs[1].id })).toThrow(
      "nie jest dostępna",
    );
    const sent = transition(state, action);
    expect(() => transition(sent, action)).toThrow("już wysłana");
    const hidden = structuredClone(state);
    hidden.jobs[0].publicationStatus = "hidden";
    expect(() => transition(hidden, action)).toThrow("nie jest dostępna");
  });

  it("migrates legacy saves and rejects broken calibration references, snapshots and duplicate submissions", () => {
    const legacy = initialState();
    const { calibrations: omitted, ...withoutCalibration } = legacy;
    expect(omitted).toEqual([]);
    expect(parseState(JSON.stringify(withoutCalibration))).toEqual(legacy);
    const sent = transition(ready(), action);
    for (const mutate of [
      (s: typeof sent) => {
        s.calibrations[0].candidateId = "missing";
      },
      (s: typeof sent) => {
        s.calibrations[0].companyId = s.jobs[1].companyId;
      },
      (s: typeof sent) => {
        s.calibrations.push({ ...s.calibrations[0], id: "duplicate" });
      },
      (s: typeof sent) => {
        s.calibrations[0].answers[0].optionId = "missing";
      },
    ]) {
      const invalid = structuredClone(sent);
      mutate(invalid);
      expect(stateSchema.safeParse(invalid).success).toBe(false);
    }
  });

  it("keeps zero-point questions and decimal scoring finite without scoring the open answer", () => {
    const state = ready();
    state.jobs[0].calibration!.questions.forEach((q) =>
      q.options.forEach((o) => {
        o.points = 0;
      }),
    );
    const response = transition(state, { ...action, openAnswer: "" }).calibrations[0];
    expect(scoreCalibration(response)).toMatchObject({ total: 0, maximum: 0 });
    response.configuration.questions[0].options[0].points = 0.1;
    response.configuration.questions[1].options[0].points = 0.2;
    expect(scoreCalibration(response).total).toBe(0.26);
  });
});

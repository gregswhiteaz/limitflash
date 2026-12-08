import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { REPO_ROOT } from './support/sandbox';

// TASK-7.14 (REQ-044.3, D-1): the e2e job's last step runs the card-speed spec on a push to main only.
const ci = readFileSync(join(REPO_ROOT, '.github/workflows/ci.yml'), 'utf8');

/** Each job's id and text under `jobs:` (2-space job ids). */
function jobsOf(workflow: string): Map<string, string> {
  const jobs = workflow.slice(workflow.indexOf('\njobs:\n') + 7);
  return new Map(
    jobs
      .split(/^(?= {2}[\w-]+:$)/m)
      .map((text) => [/^ {2}([\w-]+):$/m.exec(text)?.[1] ?? '', text] as const),
  );
}

/** The step blocks (`      - name: …`) of a job, in order. */
function stepsOf(job: string): string[] {
  return job.split(/^(?= {6}- )/m).slice(1);
}

it('ci.yml runs the card-speed measurement in the e2e job only on a push to main', () => {
  const jobs = jobsOf(ci);
  const steps = stepsOf(jobs.get('e2e') ?? '');
  const last = steps.at(-1) ?? '';
  const e2eIndex = steps.findIndex((step) => /^ {8}run: npm run e2e$/m.test(step));

  expect(last).toMatch(/^ {8}run: npm run e2e:slow -- e2e\/card-speed\.slow\.spec\.ts$/m);
  expect(last).toMatch(
    /^ {8}if: github\.event_name == 'push' && github\.ref == 'refs\/heads\/main'$/m,
  );
  expect(last).not.toContain('continue-on-error');
  expect(e2eIndex).toBeGreaterThanOrEqual(0);
  expect(e2eIndex).toBe(steps.length - 2);

  for (const [id, text] of jobs) {
    if (id !== 'e2e') expect(text, id).not.toContain('e2e:slow');
  }
  expect([...ci.matchAll(/e2e:slow/g)]).toHaveLength(1);
});

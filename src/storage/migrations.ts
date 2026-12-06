// REQ-043.3: the database schema as an ordered list of one-version migration steps. Every due step runs inside
// the one versionchange transaction, so a failure anywhere rolls back every change and the version (TASK-2.6).

export interface MigrationContext {
  /** The upgrading connection. */
  readonly db: IDBDatabase;
  /** The versionchange transaction. */
  readonly transaction: IDBTransaction;
}

export interface MigrationStep {
  /** Upgrades stored data from version `from` to `from + 1`. */
  readonly from: number;
  /** Makes its requests in `context.transaction` and calls `done()` once they have all succeeded
   *  (synchronously when it makes none). A throw aborts the whole upgrade. */
  readonly run: (context: MigrationContext, done: () => void) => void;
}

export interface Schema {
  /** A whole number >= 1. */
  readonly version: number;
  /** One step per version: `from` is 0, 1, …, version - 1, in order (checkSchema). */
  readonly steps: readonly MigrationStep[];
}

/** RangeError('Invalid schema: steps') unless the steps' froms are exactly 0, 1, …, version - 1 in order (A-7). */
export function checkSchema(schema: Schema): void {
  const { version, steps } = schema;
  if (
    !Number.isInteger(version) ||
    version < 1 ||
    steps.length !== version ||
    steps.some((step, i) => step.from !== i)
  ) {
    throw new RangeError('Invalid schema: steps');
  }
}

/** Runs steps[oldVersion..version-1] in order, each started only from the previous one's first done() (A-1),
 *  and calls onFinished() after the last one's done(). A step that throws synchronously calls fail(error).
 *  Returns a reader of the `from` of the step not yet done (schema.version once every step is done). */
export function runMigrations(
  context: MigrationContext,
  schema: Schema,
  oldVersion: number,
  fail: (error: unknown) => void,
  onFinished: () => void,
): () => number {
  let current = oldVersion;
  const run = (index: number): void => {
    current = index;
    if (index === schema.version) {
      onFinished();
      return;
    }
    let called = false;
    try {
      (schema.steps[index] as MigrationStep).run(context, () => {
        if (called) return;
        called = true;
        run(index + 1);
      });
    } catch (error) {
      fail(error);
    }
  };
  run(oldVersion);
  return () => current;
}

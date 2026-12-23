// Every unfinished function throws this. Delete this file when no stub is left.
export class NotImplementedError extends Error {
  constructor(task, name) {
    super(`Task ${task}: ${name}() is not implemented yet`);
    this.name = 'NotImplementedError';
  }
}

export function notImplemented(task, name) {
  throw new NotImplementedError(task, name);
}

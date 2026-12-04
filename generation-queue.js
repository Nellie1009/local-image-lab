(function initGenerationQueue(root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.GenerationQueue = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function createGenerationQueueApi() {
  function snapshotGenerationTask(task = {}) {
    return {
      ...task,
      selectedModels: [...(task.selectedModels || [])],
      sourceImages: [...(task.sourceImages || [])],
      sharedPayload: { ...(task.sharedPayload || {}) },
      savedPromptMetadata: task.savedPromptMetadata
        ? { ...task.savedPromptMetadata }
        : null
    };
  }

  function createGenerationQueue(options = {}) {
    if (typeof options.worker !== "function") {
      throw new TypeError("generation queue requires a worker");
    }

    const idleWaiters = [];
    let running = 0;

    const getState = () => ({
      running,
      pending: 0
    });

    const notify = () => options.onStateChange?.(getState());

    const resolveIdle = () => {
      if (running) return;
      idleWaiters.splice(0).forEach((resolve) => resolve());
    };

    async function run(task) {
      try {
        await options.worker(task);
      } catch (error) {
        options.onTaskError?.(error, task);
      } finally {
        running -= 1;
        notify();
        resolveIdle();
      }
    }

    return {
      enqueue(task) {
        const snapshot = snapshotGenerationTask(task);
        running += 1;
        notify();
        Promise.resolve().then(() => run(snapshot));
        return snapshot;
      },
      getState,
      whenIdle() {
        if (!running) return Promise.resolve();
        return new Promise((resolve) => idleWaiters.push(resolve));
      }
    };
  }

  return { createGenerationQueue, snapshotGenerationTask };
});


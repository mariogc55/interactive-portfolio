export type SceneId = string;

export type SceneContext = { readonly signal: AbortSignal };

export type SceneInstance = {
  readonly activate?: () => void | Promise<void>;
  readonly pause?: () => void | Promise<void>;
  readonly resume?: () => void | Promise<void>;
  readonly dispose: () => void | Promise<void>;
};

export type SceneDefinition = {
  readonly id: SceneId;
  readonly create: (context: SceneContext) => SceneInstance | Promise<SceneInstance>;
};

export class SceneManagerError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SceneManagerError';
  }
}

export class SceneNotFoundError extends SceneManagerError {
  readonly sceneId: SceneId;

  constructor(sceneId: SceneId) {
    super(`Scene "${sceneId}" does not exist.`);
    this.name = 'SceneNotFoundError';
    this.sceneId = sceneId;
  }
}

export class SceneLifecycleError extends SceneManagerError {
  readonly sceneId: SceneId;
  readonly operation: 'create' | 'activate' | 'pause' | 'resume' | 'dispose';
  readonly cause: unknown;

  constructor(sceneId: SceneId, operation: SceneLifecycleError['operation'], cause: unknown) {
    super(`Scene "${sceneId}" failed during ${operation}.`);
    this.name = 'SceneLifecycleError';
    this.sceneId = sceneId;
    this.operation = operation;
    this.cause = cause;
  }
}

type ActiveScene = { readonly id: SceneId; readonly instance: SceneInstance };

export class SceneManager {
  private readonly definitions = new Map<SceneId, SceneDefinition>();
  private active?: ActiveScene;
  private pendingController?: AbortController;
  private transition: Promise<void> = Promise.resolve();
  private requestVersion = 0;
  private disposed = false;

  register(definition: SceneDefinition): void {
    if (!definition.id.trim()) {
      throw new SceneManagerError('Scene identifiers cannot be empty.');
    }
    if (this.definitions.has(definition.id)) {
      throw new SceneManagerError(`Scene "${definition.id}" is already registered.`);
    }
    this.definitions.set(definition.id, definition);
  }

  has(sceneId: SceneId): boolean {
    return this.definitions.has(sceneId);
  }

  get activeSceneId(): SceneId | undefined {
    return this.active?.id;
  }

  activate(sceneId: SceneId): Promise<void> {
    this.assertUsable();
    if (!this.definitions.has(sceneId)) {
      return Promise.reject(new SceneNotFoundError(sceneId));
    }

    const version = ++this.requestVersion;
    this.pendingController?.abort();
    const operation = this.transition.then(
      () => this.performActivation(sceneId, version),
      () => this.performActivation(sceneId, version),
    );
    this.transition = operation.catch(() => undefined);
    return operation;
  }

  pause(): Promise<void> {
    return this.enqueueLifecycle('pause', async (active) => active.instance.pause?.());
  }

  resume(): Promise<void> {
    return this.enqueueLifecycle('resume', async (active) => active.instance.resume?.());
  }

  deactivate(): Promise<void> {
    this.assertUsable();
    ++this.requestVersion;
    this.pendingController?.abort();
    const operation = this.transition.then(() => this.disposeActive());
    this.transition = operation.catch(() => undefined);
    return operation;
  }

  async dispose(): Promise<void> {
    if (this.disposed) {
      return;
    }
    this.disposed = true;
    ++this.requestVersion;
    this.pendingController?.abort();
    const active = this.active;
    this.active = undefined;
    let activeDispose = Promise.resolve();
    if (active) {
      try {
        activeDispose = Promise.resolve(active.instance.dispose()).catch((error) => {
          throw new SceneLifecycleError(active.id, 'dispose', error);
        });
      } catch (error) {
        activeDispose = Promise.reject(new SceneLifecycleError(active.id, 'dispose', error));
      }
    }
    const operation = Promise.all([this.transition, activeDispose]).then(() => undefined);
    this.transition = operation.catch(() => undefined);
    await operation;
    this.definitions.clear();
  }

  private async performActivation(sceneId: SceneId, version: number): Promise<void> {
    if (this.disposed || version !== this.requestVersion || this.active?.id === sceneId) {
      return;
    }

    await this.disposeActive();
    if (this.disposed || version !== this.requestVersion) {
      return;
    }

    const controller = new AbortController();
    this.pendingController = controller;
    const definition = this.definitions.get(sceneId);
    if (!definition) {
      throw new SceneNotFoundError(sceneId);
    }

    let instance: SceneInstance;
    try {
      instance = await definition.create({ signal: controller.signal });
    } catch (error) {
      throw new SceneLifecycleError(sceneId, 'create', error);
    } finally {
      if (this.pendingController === controller) {
        this.pendingController = undefined;
      }
    }

    if (this.disposed || version !== this.requestVersion || controller.signal.aborted) {
      await safelyDispose(sceneId, instance);
      return;
    }

    try {
      await instance.activate?.();
      this.active = { id: sceneId, instance };
    } catch (error) {
      await safelyDispose(sceneId, instance);
      throw new SceneLifecycleError(sceneId, 'activate', error);
    }
  }

  private async disposeActive(): Promise<void> {
    const active = this.active;
    if (!active) {
      return;
    }
    this.active = undefined;
    try {
      await active.instance.dispose();
    } catch (error) {
      throw new SceneLifecycleError(active.id, 'dispose', error);
    }
  }

  private enqueueLifecycle(
    operation: 'pause' | 'resume',
    callback: (active: ActiveScene) => Promise<void>,
  ): Promise<void> {
    this.assertUsable();
    const task = this.transition.then(async () => {
      const active = this.active;
      if (!active) {
        return;
      }
      try {
        await callback(active);
      } catch (error) {
        throw new SceneLifecycleError(active.id, operation, error);
      }
    });
    this.transition = task.catch(() => undefined);
    return task;
  }

  private assertUsable(): void {
    if (this.disposed) {
      throw new SceneManagerError('Scene manager has been disposed.');
    }
  }
}

async function safelyDispose(sceneId: SceneId, instance: SceneInstance): Promise<void> {
  try {
    await instance.dispose();
  } catch (error) {
    throw new SceneLifecycleError(sceneId, 'dispose', error);
  }
}

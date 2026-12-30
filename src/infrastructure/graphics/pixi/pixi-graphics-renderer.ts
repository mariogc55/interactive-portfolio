import { Application, Container, Graphics } from 'pixi.js';
import type { AnimationTarget } from '../../../core/animation/types';
import { validateGeometry } from '../../../core/geometry/validation';
import type { GeometryNode, GeometryPrimitive } from '../../../core/geometry/types';

export type PixiGraphicsRendererOptions = {
  readonly maxResolution?: number;
  readonly stageLayout?: (size: { readonly width: number; readonly height: number }) => {
    readonly x: number;
    readonly y: number;
    readonly scale: number;
  };
};

export class PixiGraphicsRenderer {
  private readonly options: Required<PixiGraphicsRendererOptions>;
  private readonly displayObjects = new Map<string, Container | Graphics>();
  private application?: Application;
  private resizeObserver?: ResizeObserver;
  private mountedContainer?: HTMLElement;

  constructor(options: PixiGraphicsRendererOptions = {}) {
    this.options = {
      maxResolution: options.maxResolution ?? 2,
      stageLayout:
        options.stageLayout ??
        ((size) => ({
          x: size.width / 2,
          y: size.height / 2,
          scale: 1,
        })),
    };
  }

  async mount(container: HTMLElement, nodes: readonly GeometryNode[]): Promise<void> {
    if (this.application) {
      throw new Error('PixiGraphicsRenderer is already mounted.');
    }

    const application = new Application();
    await application.init({
      preference: 'webgl',
      backgroundAlpha: 0,
      antialias: true,
      autoStart: false,
      resolution: Math.min(window.devicePixelRatio || 1, this.options.maxResolution),
      resizeTo: container,
    });

    this.application = application;
    this.mountedContainer = container;
    container.appendChild(application.canvas);
    this.positionStage(container);
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => {
        this.positionStage(container);
        this.application?.render();
      });
      this.resizeObserver.observe(container);
    }
    this.render(nodes);
  }

  render(nodes: readonly GeometryNode[]): void {
    if (!this.application) {
      throw new Error('PixiGraphicsRenderer must be mounted before rendering.');
    }

    for (const node of nodes) {
      this.renderNode(node, this.application.stage);
    }

    this.application.render();
  }

  renderFrame(): void {
    this.application?.render();
  }

  renderDynamic(nodes: readonly GeometryNode[]): void {
    if (!this.application) {
      return;
    }
    for (const node of nodes) {
      this.renderNode(node, this.application.stage);
    }
    this.application.render();
  }

  setResolution(maxResolution: number): void {
    if (!this.application || !Number.isFinite(maxResolution) || maxResolution <= 0) {
      return;
    }
    this.application.renderer.resolution = Math.min(window.devicePixelRatio || 1, maxResolution);
    if (this.mountedContainer) {
      this.application.renderer.resize(
        this.mountedContainer.clientWidth,
        this.mountedContainer.clientHeight,
      );
      this.positionStage(this.mountedContainer);
    }
    this.application.render();
  }

  getAnimatableTarget(id: string): AnimationTarget | undefined {
    const displayObject = this.displayObjects.get(id);
    if (!displayObject) {
      return undefined;
    }

    return {
      get x() {
        return displayObject.x;
      },
      set x(value: number) {
        displayObject.x = value;
      },
      get y() {
        return displayObject.y;
      },
      set y(value: number) {
        displayObject.y = value;
      },
      get rotation() {
        return displayObject.rotation;
      },
      set rotation(value: number) {
        displayObject.rotation = value;
      },
      get scaleX() {
        return displayObject.scale.x;
      },
      set scaleX(value: number) {
        displayObject.scale.x = value;
      },
      get scaleY() {
        return displayObject.scale.y;
      },
      set scaleY(value: number) {
        displayObject.scale.y = value;
      },
      get alpha() {
        return displayObject.alpha;
      },
      set alpha(value: number) {
        displayObject.alpha = value;
      },
    };
  }

  destroy(): void {
    this.resizeObserver?.disconnect();
    this.resizeObserver = undefined;
    this.displayObjects.clear();
    this.application?.destroy({ removeView: true }, { children: true });
    this.application = undefined;
    this.mountedContainer = undefined;
  }

  private positionStage(container: HTMLElement): void {
    if (!this.application) {
      return;
    }

    const layout = this.options.stageLayout({
      width: container.clientWidth,
      height: container.clientHeight,
    });
    this.application.stage.position.set(layout.x, layout.y);
    this.application.stage.scale.set(layout.scale, layout.scale);
  }

  private renderNode(node: GeometryNode, parent: Container): void {
    const validation = validateGeometry(node);
    if (!validation.valid) {
      throw new Error(`Invalid geometry "${node.id}": ${validation.errors.join(' ')}`);
    }

    const displayObject = this.getOrCreateDisplayObject(node);
    if (displayObject.parent !== parent) {
      parent.addChild(displayObject);
    }

    applyTransform(displayObject, node);

    if (node.kind === 'group') {
      for (const child of node.children) {
        this.renderNode(child, displayObject);
      }
    } else {
      drawPrimitive(displayObject as Graphics, node);
    }
  }

  private getOrCreateDisplayObject(node: GeometryNode): Container | Graphics {
    const existing = this.displayObjects.get(node.id);
    if (existing) {
      return existing;
    }

    const displayObject = node.kind === 'group' ? new Container() : new Graphics();
    this.displayObjects.set(node.id, displayObject);
    return displayObject;
  }
}

function applyTransform(displayObject: Container | Graphics, node: GeometryNode): void {
  displayObject.position.set(node.transform.x, node.transform.y);
  displayObject.rotation = node.transform.rotation;
  displayObject.scale.set(node.transform.scaleX, node.transform.scaleY);
  displayObject.alpha = node.style.opacity;
  displayObject.visible = node.style.visible;
}

function drawPrimitive(graphics: Graphics, primitive: GeometryPrimitive): void {
  graphics.clear();

  switch (primitive.kind) {
    case 'circle':
      graphics.circle(0, 0, primitive.radius);
      break;
    case 'ellipse':
      graphics.ellipse(0, 0, primitive.radiusX, primitive.radiusY);
      break;
    case 'square':
      graphics.rect(-primitive.size / 2, -primitive.size / 2, primitive.size, primitive.size);
      break;
    case 'rectangle':
      graphics.rect(-primitive.width / 2, -primitive.height / 2, primitive.width, primitive.height);
      break;
    case 'triangle':
      graphics.poly(primitive.vertices.flatMap((point) => [point.x, point.y]));
      break;
    case 'polygon':
      graphics.regularPoly(0, 0, primitive.radius, primitive.sides);
      break;
    case 'line':
      graphics.moveTo(primitive.start.x, primitive.start.y);
      graphics.lineTo(primitive.end.x, primitive.end.y);
      break;
    case 'contour':
      graphics.moveTo(primitive.points[0].x, primitive.points[0].y);
      for (const point of primitive.points.slice(1)) graphics.lineTo(point.x, point.y);
      if (primitive.closed ?? true) graphics.closePath();
      break;
  }

  if ((primitive.style.fillOpacity ?? 0) > 0) {
    graphics.fill({ color: primitive.style.fill, alpha: primitive.style.fillOpacity });
  }
  graphics.stroke({ color: primitive.style.stroke, width: primitive.style.strokeWidth });
}

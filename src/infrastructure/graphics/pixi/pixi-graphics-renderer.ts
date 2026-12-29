import { Application, Container, Graphics } from 'pixi.js';
import { validateGeometry } from '../../../core/geometry/validation';
import type { GeometryNode, GeometryPrimitive } from '../../../core/geometry/types';

export type PixiGraphicsRendererOptions = {
  readonly maxResolution?: number;
};

export class PixiGraphicsRenderer {
  private readonly options: Required<PixiGraphicsRendererOptions>;
  private readonly displayObjects = new Map<string, Container | Graphics>();
  private application?: Application;
  private resizeObserver?: ResizeObserver;

  constructor(options: PixiGraphicsRendererOptions = {}) {
    this.options = { maxResolution: options.maxResolution ?? 2 };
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

  destroy(): void {
    this.resizeObserver?.disconnect();
    this.resizeObserver = undefined;
    this.displayObjects.clear();
    this.application?.destroy({ removeView: true }, { children: true });
    this.application = undefined;
  }

  private positionStage(container: HTMLElement): void {
    if (!this.application) {
      return;
    }

    const width = container.clientWidth;
    const height = container.clientHeight;
    const horizontalAnchor = width >= 768 ? width * 0.72 : width * 0.5;
    this.application.stage.position.set(horizontalAnchor, height * 0.5);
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
  }

  graphics.fill(primitive.style.fill);
  graphics.stroke({ color: primitive.style.stroke, width: primitive.style.strokeWidth });
}

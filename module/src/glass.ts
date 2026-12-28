/**
 * The frosted glass. Text on it stays readable because the glass darkens what is behind it, and it darkens more over a
 * bright scene. Each client can turn the glass off, for a computer that finds the blur heavy.
 */
import { MODULE_ID } from "./constants";

/** How much of the light behind it the glass lets through, for a scene this bright. Both go from 0 to 1. */
export const dimFor = (brightness: number): number =>
  Math.round(Math.min(0.7, Math.max(0.3, 0.34 / Math.max(brightness, 0.01))) * 100) / 100;

/** The brightness that nine tenths of the picture stays under, so a white corner counts for little but a snowfield counts. */
export function brightnessOf(pixels: Uint8ClampedArray): number {
  const all: number[] = [];
  for (let i = 0; i < pixels.length; i += 4) all.push((0.2126 * pixels[i] + 0.7152 * pixels[i + 1] + 0.0722 * pixels[i + 2]) / 255);
  return all.length ? all.sort((a, b) => a - b)[Math.floor((all.length - 1) * 0.9)] : 1;
}

/** A scene without a small picture, or one whose picture can't be read, counts as fairly bright. */
const UNKNOWN = 0.8;

async function measure(src: string, ground: string): Promise<number> {
  const picture = new Image();
  const page = Object.assign(document.createElement("canvas"), { width: 24, height: 24 });
  const pen = page.getContext("2d", { willReadFrequently: true })!;
  picture.crossOrigin = "anonymous";
  picture.src = src;
  await picture.decode();
  // The picture of a scene without a map is see-through, and the scene shows its background colour there.
  pen.fillStyle = ground;
  pen.fillRect(0, 0, 24, 24);
  pen.drawImage(picture, 0, 0, 24, 24);
  return brightnessOf(pen.getImageData(0, 0, 24, 24).data);
}

const setDim = (brightness: number) => document.documentElement.style.setProperty("--ed-dim", String(dimFor(brightness)));

async function followScene(): Promise<void> {
  const scene = canvas.scene;
  const thumb = scene?.thumb;
  // Until the picture is read, the last scene's glass could be too clear for this one.
  setDim(UNKNOWN);
  if (!thumb) return;
  // Pictures kept outside Foundry (S3, or inside the scene itself) already have a full address.
  const src = /^(https?|data|blob):/.test(thumb) ? thumb : foundry.utils.getRoute(thumb);
  // Foundry makes the picture from the scene's initial level.
  const ground = String(scene.initialLevel?.background?.color ?? "#999999");
  const brightness = await measure(src, ground).catch(() => UNKNOWN);
  // A slow picture mustn't set the glass for a scene the client has already left.
  if (canvas.scene === scene) setDim(brightness);
}

const show = (on: boolean) => document.documentElement.classList.toggle("ed-solid", !on);

/** Every client: players see the Carousel and the Combat tab. */
export function registerGlass(): void {
  game.settings.register(MODULE_ID, "glass", {
    name: "Frosted glass",
    hint: "Encounter Deck's windows and bars blur the scene behind them. Turn this off if Foundry feels slow with them open.",
    scope: "client",
    config: true,
    type: Boolean,
    default: true,
    onChange: show,
  });
  show(game.settings.get(MODULE_ID, "glass"));
  Hooks.on("canvasReady", () => void followScene());
}

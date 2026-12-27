import { createLand } from "./land";

const scope = self as unknown as {
  onmessage: ((e: MessageEvent<boolean>) => void) | null;
  postMessage(message: unknown, transfer: Transferable[]): void;
};

scope.onmessage = (e) => {
  const land = createLand(e.data);
  const { terrain, forest } = land;
  scope.postMessage(land, [
    terrain.vertexData.buffer,
    terrain.indices.buffer,
    terrain.ground.buffer,
    forest.vertexData.buffer,
    forest.indices.buffer,
  ] as Transferable[]);
};
